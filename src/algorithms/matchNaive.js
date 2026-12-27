/**
 * Finds two different products whose prices add up to the voucher target.
 *
 * The naive approach uses two nested loops. It compares every possible pair
 * exactly once. A pair is valid only when both products have different IDs,
 * so the same array item can never be paired with itself.
 *
 * Time complexity: O(N²)
 * Auxiliary space: O(1)
 */
export function matchNaive(products, targetAmount) {
  let pairComparisons = 0;

  for (let firstIndex = 0; firstIndex < products.length; firstIndex += 1) {
    for (let secondIndex = firstIndex + 1; secondIndex < products.length; secondIndex += 1) {
      pairComparisons += 1;

      const firstProduct = products[firstIndex];
      const secondProduct = products[secondIndex];

      if (
        firstProduct.id !== secondProduct.id &&
        firstProduct.price + secondProduct.price === targetAmount
      ) {
        return {
          found: true,
          pair: [firstProduct, secondProduct],
          pairComparisons
        };
      }
    }
  }

  return {
    found: false,
    pair: null,
    pairComparisons
  };
}
