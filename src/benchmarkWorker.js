import { parentPort, workerData } from 'node:worker_threads';
import { runCartBundleBenchmarks } from './benchmark.js';

try {
  const result = runCartBundleBenchmarks(workerData);
  parentPort.postMessage({ ok: true, result });
} catch (error) {
  parentPort.postMessage({
    ok: false,
    error: {
      message: error instanceof Error ? error.message : String(error)
    }
  });
}
