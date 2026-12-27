import test from 'node:test';
import assert from 'node:assert/strict';

import { matchNaive } from '../src/algorithms/matchNaive.js';
import { matchTwoPointer } from '../src/algorithms/matchTwoPointer.js';

const products = [
  { id: 'P001', name: 'Wireless Mouse', price: 700 },
  { id: 'P002', name: 'Mechanical Keyboard', price: 800 },
  { id: 'P003', name: 'Laptop Stand', price: 1499 },
  { id: 'P004', name: 'USB-C Hub', price: 1000 }
];

test('naive approach finds a valid two-product match', () => {
  const result = matchNaive(products, 1500);

  assert.equal(result.found, true);
  assert.deepEqual(
    result.pair.map((product) => product.id),
    ['P001', 'P002']
  );
  assert.ok(result.pairComparisons >= 1);
});

test('two-pointer approach finds a valid two-product match', () => {
  const result = matchTwoPointer(products, 1500);

  assert.equal(result.found, true);
  assert.equal(result.pair[0].price + result.pair[1].price, 1500);
  assert.notEqual(result.pair[0].id, result.pair[1].id);
  assert.ok(result.pairComparisons >= 1);
});

test('both approaches return no match when none exists', () => {
  const naiveResult = matchNaive(products, 7);
  const twoPointerResult = matchTwoPointer(products, 7);

  assert.equal(naiveResult.found, false);
  assert.equal(naiveResult.pair, null);
  assert.equal(twoPointerResult.found, false);
  assert.equal(twoPointerResult.pair, null);
});

test('an item is never paired with itself', () => {
  const duplicatePriceProducts = [
    { id: 'P100', name: 'Wireless Earbuds', price: 999 },
    { id: 'P101', name: 'Type-C Cable', price: 500 }
  ];

  assert.equal(matchNaive(duplicatePriceProducts, 1998).found, false);
  assert.equal(matchTwoPointer(duplicatePriceProducts, 1998).found, false);
});

test('duplicate prices can form a valid pair using different products', () => {
  const duplicatePriceProducts = [
    { id: 'P200', name: 'Steel Bottle', price: 499 },
    { id: 'P201', name: 'Coffee Mug', price: 499 }
  ];

  const naiveResult = matchNaive(duplicatePriceProducts, 998);
  const twoPointerResult = matchTwoPointer(duplicatePriceProducts, 998);

  assert.equal(naiveResult.found, true);
  assert.equal(twoPointerResult.found, true);
  assert.notEqual(naiveResult.pair[0].id, naiveResult.pair[1].id);
  assert.notEqual(twoPointerResult.pair[0].id, twoPointerResult.pair[1].id);
});
