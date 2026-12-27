const API_BASE = import.meta.env.VITE_API_URL || '';

export const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
});

export function formatCurrency(amount) {
  return currencyFormatter.format(amount);
}

async function requestJson(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, options);
  let payload;

  try {
    payload = await response.json();
  } catch {
    throw new Error(
      response.ok
        ? 'The server returned an invalid response.'
        : `The request failed with status ${response.status}.`
    );
  }

  if (!response.ok) {
    throw new Error(payload.error || `The request failed with status ${response.status}.`);
  }

  return payload;
}

export function fetchProducts(signal) {
  return requestJson('/api/products', { signal });
}

export function matchVoucher(targetAmount, algorithm) {
  return requestJson(`/api/match/${algorithm}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ targetAmount })
  });
}

export function fetchBenchmark({ size, scenario, runs }) {
  return requestJson('/api/benchmark', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      sizes: [size],
      scenarios: [scenario],
      runs
    })
  });
}
