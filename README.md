# CartBundle – Smart Shopping Voucher Matcher

CartBundle is a full-stack e-commerce voucher matching dashboard for Indian customers. It finds two distinct products whose prices add up exactly to a voucher amount and compares a naive O(N²) search with an optimized sorted two-pointer search.

## Problem statement

Customers often receive vouchers with fixed values, while product prices vary. A customer must decide which two products combine to the exact voucher amount. CartBundle accepts a target in Indian rupees and returns the first valid pair found by both implementations.

Example: if the target is ₹1,500 and the available products include a ₹700 Wireless Mouse and a ₹800 Mechanical Keyboard, the result is exactly ₹700 + ₹800 = ₹1,500.

## Real-world application

This pattern applies to checkout vouchers, shopping gift cards, offer bundles, price-based promo codes, inventory pairing, and reimbursement limits. The same two-sum problem is useful for optimizing combinations without reducing checkout value.

## Currency and localization

- Currency: INR
- Display format: `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })`
- Indian number separators are used, such as ₹1,499 and ₹1,00,000.
- No USD or other foreign-currency prices are displayed.

## Folder structure

```text
cartbundle/
├── data/
│   └── products.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── public/
│   │   └── images/products/  # 50 local SVG photo fallbacks
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── src/
│   ├── algorithms/
│   │   ├── matchNaive.js
│   │   └── matchTwoPointer.js
│   ├── benchmark.js
│   ├── benchmarkWorker.js
│   └── server.js
├── tests/
│   ├── benchmark.test.js
│   ├── matchAlgorithms.test.js
│   └── server.test.js
└── package.json
```

## Core algorithms

### Naive approach

The naive implementation uses two nested loops. It compares pairs until it finds two products with different IDs and the exact target sum.

**Pseudocode**

```text
for firstIndex from 0 to N - 1:
    for secondIndex from firstIndex + 1 to N - 1:
        add one pair comparison
        if product[firstIndex].id != product[secondIndex].id
           and product[firstIndex].price + product[secondIndex].price == target:
            return the pair
return no match
```

- Time: O(N²)
- Auxiliary space: O(1)

### Optimized two-pointer approach

The optimized implementation sorts a copy of the products by price. It keeps one pointer at the lowest price and another at the highest price. A sum below the target moves the left pointer right. A sum above the target moves the right pointer left.

**Pseudocode**

```text
sortedProducts = copy of products sorted by price
left = 0
right = N - 1

while left < right:
    add one pair comparison
    sum = sortedProducts[left].price + sortedProducts[right].price

    if IDs differ and sum == target:
        return the pair
    if sum < target:
        left = left + 1
    else:
        right = right - 1

return no match
```

- Matching scan time: O(N)
- Total time including sorting: O(N log N)
- Auxiliary space: O(1) for pointers; the sorted copy uses O(N)

## Major code sections

- `src/algorithms/matchNaive.js` explains the nested-loop method and counts each pair comparison.
- `src/algorithms/matchTwoPointer.js` copies and sorts products, so the original catalogue remains unchanged.
- `data/products.json` is the local JSON database and contains realistic Indian product categories and prices.
- Product cards use Unsplash photography from each product's `imageUrl`, with a matching local SVG before the category emoji fallback.
- `src/server.js` validates API inputs, loads the catalogue, records execution time, and exposes HTTP endpoints.
- `src/benchmark.js` generates benchmark data, executes both algorithms repeatedly, and converts measured heap differences into megabytes.
- `frontend/src/App.jsx` manages search, filters, matching, metrics, and benchmark chart state.
- `frontend/src/styles.css` provides the responsive white, purple, and blue e-commerce interface.

## API documentation

### `GET /api/health`

Returns API status and currency.

### `GET /api/products`

Optional query parameters:

- `search`: matches product name or description
- `category`: exact category name
- `minPrice`: minimum INR price
- `maxPrice`: maximum INR price

Example:

```text
GET /api/products?category=Grocery&search=rice
```

### `POST /api/match/naive`

```json
{ "targetAmount": 1500 }
```

### `POST /api/match/optimized`

```json
{ "targetAmount": 1500 }
```

Both matching responses include `found`, `pair`, `pairComparisons`, `executionTimeMs`, `targetAmount`, and `currency`.

### `POST /api/benchmark`

```json
{
  "sizes": [1000, 10000, 50000, 100000, 500000],
  "runs": 5
}
```

When `sizes` is omitted, the API runs a quick benchmark with 1,000 and 10,000 products so browser requests return in a practical time. The 5,00,000 no-match naive scenario is exceptionally expensive; request larger sizes explicitly when you can wait for the full run. The benchmark response contains measured average execution time, average pair comparisons, peak auxiliary heap memory, valid/no-match status, and implementation agreement for every row.

## Installation

Requirements: Node.js 20 or newer.

```bash
cd cartbundle
npm install
npm --prefix frontend install
npm test
npm run build
```

## Run locally

Start API and frontend together:

```bash
npm run dev:all
```

- Frontend: `http://localhost:5173`
- API: `http://localhost:3001`

Run services separately:

```bash
npm run dev:server
npm run dev:frontend
```

## Benchmark methodology

The benchmark suite generates integer prices between ₹10 and ₹10,000, including duplicate values. It tests sizes of 1,000, 10,000, 50,000, 1,00,000, and 5,00,000 under guaranteed-valid and no-match scenarios. Each scenario runs five times. Execution times use `process.hrtime.bigint()`; memory reports are measured heap/RSS deltas exposed by Node.js.

Actual completed measurements are saved in `benchmark-results.json`. This project does not insert estimated or hard-coded benchmark values.

### Actual benchmark results

All values below are five-run averages from the current host. Times are in milliseconds and memory is measured peak heap/RSS delta in MB.

| N | Scenario | Naive ms | Naive comparisons | Naive peak MB | Naive found | Optimized ms | Optimized comparisons | Optimized peak MB | Optimized found | Agree |
|---:|---|---:|---:|---:|---|---:|---:|---:|---|---|
| 1,000 | Valid | 0.0085 | 1 | 0.0055 | Yes | 0.4977 | 533 | 0.0359 | Yes | Yes |
| 1,000 | No match | 3.9940 | 499,500 | 0.0310 | No | 0.1672 | 999 | 0.0261 | No | Yes |
| 10,000 | Valid | 0.0026 | 1 | 0.0008 | Yes | 2.4849 | 4,976 | 0.2495 | Yes | Yes |
| 10,000 | No match | 285.2899 | 49,995,000 | 0.0005 | No | 2.1514 | 9,999 | 0.2725 | No | Yes |
| 50,000 | Valid | 0.0014 | 1 | 0.0080 | Yes | 14.4510 | 25,015 | 1.2073 | Yes | Yes |
| 50,000 | No match | 6185.0017 | 1,249,975,000 | 0.0148 | No | 14.0084 | 49,999 | 1.2072 | No | Yes |
| 1,00,000 | Valid | 0.0002 | 1 | 0.0005 | Yes | 29.2248 | 50,094 | 2.5012 | Yes | Yes |
| 1,00,000 | No match | 27799.2878 | 4,999,950,000 | 2.8528 | No | 34.4932 | 99,999 | 2.5012 | No | Yes |
| 5,00,000 | Valid | 0.0205 | 1 | 0.0062 | Yes | 176.1460 | 250,728 | 12.0233 | Yes | Yes |

The 5,00,000 no-match run was not completed in this environment. The mandatory implementation remains available at `/api/benchmark`; running it is intentionally left as an explicit benchmark action because the naive nested-loop implementation must inspect approximately 125 billion pairs for this scenario.

## Screenshots

Screenshots of the running dashboard should be placed in `docs/screenshots/`:

- `dashboard.png`
- `voucher-match.png`
- `benchmark-chart.png`

## Tests

```bash
npm test
```

The test suite covers valid matches, no matches, duplicate prices, self-pair prevention, API validation, filters, and benchmark agreement.

## Deployment

### Frontend

Build the React application:

```bash
npm run build
```

Deploy `frontend/dist` to Vercel, Netlify, GitHub Pages, or a static web server. Set `VITE_API_URL` to the public API origin when the frontend and backend use different hosts.

### Backend

Deploy `src/server.js`, `src/algorithms`, `src/benchmark.js`, and `data/products.json` to Render, Railway, Azure App Service, or another Node.js host.

Set:

```text
PORT=<host-provided-port>
VITE_API_URL=<public-backend-url>
```

Start with:

```bash
npm start
```
