import test from 'node:test';
import assert from 'node:assert/strict';
import { Worker } from 'node:worker_threads';

import {
  benchmarkImplementation,
  generateBenchmarkProducts,
  runCartBundleBenchmarks
} from '../src/benchmark.js';
import { matchNaive } from '../src/algorithms/matchNaive.js';
import { matchTwoPointer } from '../src/algorithms/matchTwoPointer.js';

test('generated benchmark prices stay between ₹10 and ₹10,000', () => {
  const products = generateBenchmarkProducts(1000, false);

  assert.equal(products.length, 1000);
  assert.ok(products.every((product) => product.price >= 10));
  assert.ok(products.every((product) => product.price <= 10000));
});

test('guaranteed scenario contains a valid pair', () => {
  const products = generateBenchmarkProducts(1000, true);
  const naive = matchNaive(products, 5000);
  const optimized = matchTwoPointer(products, 5000);

  assert.equal(naive.found, true);
  assert.equal(optimized.found, true);
});

test('benchmark implementation reports measured averages', () => {
  const products = generateBenchmarkProducts(100, true);
  const result = benchmarkImplementation({
    implementation: matchNaive,
    implementationName: 'naive',
    products,
    targetAmount: 5000,
    runs: 2
  });

  assert.equal(result.runs, 2);
  assert.equal(result.found, true);
  assert.ok(result.averageExecutionTimeMs >= 0);
  assert.ok(result.averagePairComparisons >= 0);
  assert.ok(result.peakAuxiliaryMemoryMb >= 0);
});

test('benchmark suite agrees for valid and no-match scenarios', () => {
  const benchmark = runCartBundleBenchmarks({ sizes: [1000], runs: 2 });

  assert.equal(benchmark.rows.length, 2);
  assert.ok(benchmark.rows.every((row) => row.implementationsAgree));
});

test('benchmark worker serializes runtime errors as a structured message', async () => {
  const worker = new Worker(new URL('../src/benchmarkWorker.js', import.meta.url), {
    workerData: { sizes: null, runs: 1 }
  });
  const message = await new Promise((resolve, reject) => {
    worker.once('message', resolve);
    worker.once('error', reject);
  });

  assert.equal(message.ok, false);
  assert.match(message.error.message, /iterable/);
});
