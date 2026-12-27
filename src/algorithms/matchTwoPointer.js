/**
 * Finds two different products whose prices add up to the voucher target.
 *
 * This approach sorts a copy of the products by price and then uses a left
 * pointer on the lowest price and a right pointer on the highest price.
 *
 * If the sum is too small, move left forward. If the sum is too large, move
 * right backward. This lets the scan examine at most N price positions.
 * Sorting does not mutate the original catalogue.
 *
 * Time complexity: O(N log N) including sorting, O(N) for the pointer scan
 * Auxiliary space: O(N) for sorted copy and sorting in JavaScript? 
 * In algorithmic terms excluding sorting internals: O(1) pointer scan.
 */
export function matchTwoPointer(products, targetAmount) {
  const sortedProducts = [...products].sort((first, second) => first.price - second.price);
  let leftIndex = 0;
  let rightIndex = sortedProducts.length - 1;
  let pairComparisons = 0;

  while (leftIndex < rightIndex) {
    pairComparisons += 1;

    const leftProduct = sortedProducts[leftIndex];
    const rightProduct = sortedProducts[rightIndex];
    const sum = leftProduct.price + rightProduct.price;

    if (leftProduct.id !== rightProduct.id && sum === targetAmount) {
      return {
        found: true,
        pair: [leftProduct, rightProduct],
        pairComparisons
      };
    }

    if (sum < targetAmount) {
      leftIndex += 1;
    } else {
      rightIndex -= 1;
    }
  }

  return {
    found: false,
    pair: null,
    pairComparisons
  };
}
