import test from 'node:test';
import assert from 'node:assert/strict';

import { app } from '../src/server.js';

async function withServer(runTest) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const address = server.address();

  try {
    await runTest(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
}

test('health endpoint reports an operational CartBundle API', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/health`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.status, 'ok');
    assert.equal(body.currency, 'INR');
  });
});

test('products endpoint supports search and category filters', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/products?category=Grocery&search=rice`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.currency, 'INR');
    assert.equal(body.total, 1);
    assert.equal(body.products[0].category, 'Grocery');
  });
});

test('every catalogue product includes a photo URL and local fallback asset', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/products`);
    const body = await response.json();

    assert.equal(body.total, body.products.length);
    assert.ok(body.total >= 50);
    assert.ok(
      body.products.every(
        (product) =>
          product.imageUrl.startsWith('https://images.unsplash.com/photo-') &&
          product.imageUrl.endsWith('?auto=format&fit=crop&w=600&q=80')
      )
    );
  });
});

test('naive and optimized endpoints return valid matching pairs', async () => {
  await withServer(async (baseUrl) => {
    for (const algorithm of ['naive', 'optimized']) {
      const response = await fetch(`${baseUrl}/api/match/${algorithm}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ targetAmount: 998 })
      });
      const body = await response.json();

      assert.equal(response.status, 200);
      assert.equal(body.currency, 'INR');
      assert.equal(body.found, true);
      assert.equal(body.pair[0].price + body.pair[1].price, 998);
      assert.notEqual(body.pair[0].id, body.pair[1].id);
    }
  });
});

test('matching endpoints reject invalid voucher targets', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/match/naive`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ targetAmount: -500 })
    });
    const body = await response.json();

    assert.equal(response.status, 400);
    assert.match(body.error, /positive integer/);
  });
});

test('benchmark endpoint accepts a small real benchmark run', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/benchmark`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ sizes: [1000], runs: 2 })
    });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.currency, 'INR');
    assert.equal(body.runsPerTest, 2);
    assert.equal(body.rows.length, 2);
    assert.ok(body.rows.every((row) => row.implementationsAgree));
  });
});

test('benchmark endpoint defaults to a bounded JSON response', async () => {
  await withServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/benchmark`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({})
    });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.runsPerTest, 5);
    assert.deepEqual([...new Set(body.rows.map((row) => row.size))], [1000, 10000]);
    assert.ok(body.rows.every((row) => row.implementationsAgree));
  });
});
