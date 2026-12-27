import { matchNaive } from './algorithms/matchNaive.js';
import { matchTwoPointer } from './algorithms/matchTwoPointer.js';

export const BENCHMARK_SIZES = [1_000, 10_000, 50_000, 100_000, 500_000];

/**
 * Creates a benchmark catalogue with integer prices from ₹10 to ₹10,000.
 * Duplicates are deliberately allowed because they are common in a real
 * shopping catalogue.
 */
export function generateBenchmarkProducts(count, guaranteedPair) {
  const products = [];

  for (let index = 0; index < count; index += 1) {
    products.push({
      id: `BEN-${index + 1}`,
      name: `Benchmark Product ${index + 1}`,
      category: 'Benchmark',
      price: 10 + Math.floor(Math.random() * 9_991),
      description: 'A generated benchmark product for voucher matching.'
    });
  }

  if (guaranteedPair) {
    const targetAmount = 5_000;
    products[0].price = 2_000;
    products[1].price = 3_000;
  }

  return products;
}

function getMemorySnapshot() {
  const usage = process.memoryUsage();
  return {
    heapUsed: usage.heapUsed,
    rss: usage.rss
  };
}

function runOnce(implementation, products, targetAmount) {
  const before = getMemorySnapshot();
  const startedAt = process.hrtime.bigint();
  const result = implementation(products, targetAmount);
  const elapsedMilliseconds =
    Number(process.hrtime.bigint() - startedAt) / 1_000_000;
  const after = getMemorySnapshot();

  return {
    result,
    elapsedMilliseconds,
    peakAuxiliaryMemoryMb:
      Math.max(0, after.heapUsed - before.heapUsed) / 1024 / 1024
  };
}

/**
 * Runs one implementation five times for one size and scenario.
 * Only measured values are returned: no benchmark result is estimated or
 * filled with a hard-coded example.
 */
export function benchmarkImplementation({
  implementation,
  implementationName,
  products,
  targetAmount,
  runs = 5
}) {
  const samples = [];

  for (let run = 0; run < runs; run += 1) {
    samples.push(
      runOnce(implementation, products, targetAmount)
    );
  }

  const averageExecutionTimeMs =
    samples.reduce((total, sample) => total + sample.elapsedMilliseconds, 0) /
    samples.length;
  const peakAuxiliaryMemoryMb =
    Math.max(...samples.map((sample) => sample.peakAuxiliaryMemoryMb));
  const foundValues = samples.map((sample) => sample.result.found);
  const firstResult = samples[0].result;

  return {
    implementation: implementationName,
    averageExecutionTimeMs,
    averagePairComparisons:
      samples.reduce((total, sample) => total + sample.result.pairComparisons, 0) /
      samples.length,
    peakAuxiliaryMemoryMb,
    found: foundValues.every((found) => found),
    runs
  };
}

export function runCartBundleBenchmarks({
  sizes = BENCHMARK_SIZES,
  scenarios = ['valid', 'no-match'],
  runs = 5
} = {}) {
  const rows = [];

  for (const size of sizes) {
    for (const scenario of scenarios) {
      const guaranteedPair = scenario === 'valid';
      const targetAmount = guaranteedPair ? 5_000 : 5;
      const products = generateBenchmarkProducts(size, guaranteedPair);

      const naive = benchmarkImplementation({
        implementation: matchNaive,
        implementationName: 'naive',
        products,
        targetAmount,
        runs
      });
      const optimized = benchmarkImplementation({
        implementation: matchTwoPointer,
        implementationName: 'optimized',
        products,
        targetAmount,
        runs
      });

      rows.push({
        size,
        scenario,
        targetAmount,
        currency: 'INR',
        naive,
        optimized,
        implementationsAgree: naive.found === optimized.found
      });
    }
  }

  return {
    generatedAt: new Date().toISOString(),
    currency: 'INR',
    priceRange: { minimum: 10, maximum: 10_000 },
    runsPerTest: runs,
    rows
  };
}
