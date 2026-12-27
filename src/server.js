import fs from 'node:fs/promises';
import path from 'node:path';
import { Worker } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';

import { matchNaive } from './algorithms/matchNaive.js';
import { matchTwoPointer } from './algorithms/matchTwoPointer.js';
import { BENCHMARK_SIZES } from './benchmark.js';

const app = express();
const port = process.env.PORT || 3001;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const productsPath = path.join(__dirname, '..', 'data', 'products.json');
const QUICK_BENCHMARK_SIZES = [1_000, 10_000];
let benchmarkRunning = false;

app.use(cors());
app.use(express.json());

// The catalogue is loaded from a local JSON file to keep the initial project
// independent of an external database.
async function readProducts() {
  const fileContent = await fs.readFile(productsPath, 'utf8');
  return JSON.parse(fileContent);
}

function validateTargetAmount(body) {
  if (!body || typeof body.targetAmount !== 'number') {
    return null;
  }

  if (!Number.isInteger(body.targetAmount) || body.targetAmount <= 0) {
    return null;
  }

  return body.targetAmount;
}

app.get('/api/health', (_request, response) => {
  response.json({
    status: 'ok',
    service: 'CartBundle',
    currency: 'INR'
  });
});

// GET /api/products supports optional search, category and price range filters.
app.get('/api/products', async (request, response, next) => {
  try {
    const products = await readProducts();
    const search = String(request.query.search || '').trim().toLowerCase();
    const category = String(request.query.category || '').trim().toLowerCase();
    const minPrice = request.query.minPrice === undefined ? null : Number(request.query.minPrice);
    const maxPrice = request.query.maxPrice === undefined ? null : Number(request.query.maxPrice);

    const filteredProducts = products.filter((product) => {
      const matchesSearch =
        !search ||
        product.name.toLowerCase().includes(search) ||
        product.description.toLowerCase().includes(search);
      const matchesCategory = !category || product.category.toLowerCase() === category;
      const matchesMinimum = minPrice === null || product.price >= minPrice;
      const matchesMaximum = maxPrice === null || product.price <= maxPrice;

      return matchesSearch && matchesCategory && matchesMinimum && matchesMaximum;
    });

    response.json({
      currency: 'INR',
      total: filteredProducts.length,
      products: filteredProducts
    });
  } catch (error) {
    next(error);
  }
});

app.post('/api/match/naive', async (request, response, next) => {
  try {
    const targetAmount = validateTargetAmount(request.body);
    if (targetAmount === null) {
      return response.status(400).json({
        error: 'targetAmount must be a positive integer in INR.'
      });
    }

    const products = await readProducts();
    const startedAt = process.hrtime.bigint();
    const result = matchNaive(products, targetAmount);
    const executionTimeMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;

    return response.json({
      algorithm: 'naive',
      targetAmount,
      currency: 'INR',
      executionTimeMs,
      pairComparisons: result.pairComparisons,
      found: result.found,
      pair: result.pair
    });
  } catch (error) {
    next(error);
  }
});

app.post('/api/match/optimized', async (request, response, next) => {
  try {
    const targetAmount = validateTargetAmount(request.body);
    if (targetAmount === null) {
      return response.status(400).json({
        error: 'targetAmount must be a positive integer in INR.'
      });
    }

    const products = await readProducts();
    const startedAt = process.hrtime.bigint();
    const result = matchTwoPointer(products, targetAmount);
    const executionTimeMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;

    return response.json({
      algorithm: 'optimized',
      targetAmount,
      currency: 'INR',
      executionTimeMs,
      pairComparisons: result.pairComparisons,
      found: result.found,
      pair: result.pair
    });
  } catch (error) {
    next(error);
  }
});

// The default benchmark is short enough for browser requests. Larger runs
// remain available by explicitly providing the desired supported sizes.
app.post('/api/benchmark', (request, response) => {
  if (benchmarkRunning) {
    return response.status(503).json({
      error: 'A benchmark is already running. Please try again later.'
    });
  }

  const requestedSizes = Array.isArray(request.body?.sizes)
    ? request.body.sizes.filter(
        (size) => Number.isInteger(size) && BENCHMARK_SIZES.includes(size)
      )
    : QUICK_BENCHMARK_SIZES;
  const requestedScenarios = Array.isArray(request.body?.scenarios)
    ? [...new Set(request.body.scenarios.filter((scenario) => ['valid', 'no-match'].includes(scenario)))]
    : ['valid', 'no-match'];
  const requestedRuns = Number(request.body?.runs);
  const runs =
    Number.isInteger(requestedRuns) && requestedRuns >= 1 && requestedRuns <= 10
      ? requestedRuns
      : 5;

  benchmarkRunning = true;
  let completed = false;
  const workerEnvironment = { ...process.env };
  delete workerEnvironment.NODE_CHANNEL_FD;
  delete workerEnvironment.NODE_CHANNEL_SERIALIZATION_MODE;
  const worker = new Worker(new URL('./benchmarkWorker.js', import.meta.url), {
    execArgv: [],
    env: workerEnvironment,
    workerData: {
      sizes: requestedSizes,
      scenarios: requestedScenarios,
      runs
    }
  });

  const respondWithError = (error) => {
    if (completed) {
      return;
    }
    completed = true;
    benchmarkRunning = false;
    console.error('Benchmark worker failed:', error);
    if (!response.headersSent && !response.destroyed) {
      response.status(500).json({ error: 'The benchmark could not be completed.' });
    }
  };

  worker.once('message', (message) => {
    if (completed) {
      return;
    }
    if (message?.ok === false) {
      respondWithError(new Error(message.error?.message || 'Benchmark worker reported an error.'));
      return;
    }
    if (!message?.result || typeof message.result !== 'object') {
      respondWithError(
        new Error(`Worker returned an invalid response envelope: ${JSON.stringify(message)}`)
      );
      return;
    }

    completed = true;
    benchmarkRunning = false;
    response.json(message.result);
  });

  worker.once('error', respondWithError);

  worker.once('exit', (code) => {
    if (!completed) {
      respondWithError(new Error(`Worker exited before returning a result (exit code ${code}).`));
    }
  });

  response.once('close', () => {
    if (!completed) {
      completed = true;
      benchmarkRunning = false;
      worker.terminate();
    }
  });

  return undefined;
});

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({
    error: 'An internal server error occurred.'
  });
});

export { app };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  app.listen(port, () => {
    console.log(`CartBundle API listening on http://localhost:${port}`);
  });
}
