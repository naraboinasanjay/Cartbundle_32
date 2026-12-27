import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Grid2X2,
  List,
  SlidersHorizontal,
  X
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { ProductGrid, ProductSkeletons } from '../components/ProductGrid.jsx';
import { useCartBundle } from '../context/CartBundleContext.jsx';

const categoryLabels = {
  'Home Appliances': 'Home & Kitchen',
  'Beauty & Personal Care': 'Beauty & Care'
};

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { products, isLoading, catalogueError, wishlistIds } = useCartBundle();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('featured');
  const [layout, setLayout] = useState('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const wishlistOnly = searchParams.get('wishlist') === '1';

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setCategory(searchParams.get('category') || 'All');
  }, [searchParams]);

  const categories = useMemo(
    () => ['All', ...new Set(products.map((product) => product.category))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    const search = query.trim().toLowerCase();
    const minimum = minPrice === '' ? null : Number(minPrice);
    const maximum = maxPrice === '' ? null : Number(maxPrice);
    const result = products.filter((product) => {
      const matchesSearch =
        !search ||
        product.name.toLowerCase().includes(search) ||
        product.description.toLowerCase().includes(search) ||
        product.id.toLowerCase().includes(search);
      const matchesCategory = category === 'All' || product.category === category;
      const matchesMinimum = minimum === null || product.price >= minimum;
      const matchesMaximum = maximum === null || product.price <= maximum;
      const matchesWishlist = !wishlistOnly || wishlistIds.has(product.id);
      return matchesSearch && matchesCategory && matchesMinimum && matchesMaximum && matchesWishlist;
    });

    if (sort === 'price-low') result.sort((first, second) => first.price - second.price);
    if (sort === 'price-high') result.sort((first, second) => second.price - first.price);
    return result;
  }, [products, query, category, minPrice, maxPrice, sort, wishlistOnly, wishlistIds]);

  function chooseCategory(nextCategory) {
    setCategory(nextCategory);
    const nextParams = new URLSearchParams(searchParams);
    if (nextCategory === 'All') nextParams.delete('category');
    else nextParams.set('category', nextCategory);
    setSearchParams(nextParams, { replace: true });
  }

  function clearFilters() {
    setQuery('');
    setCategory('All');
    setMinPrice('');
    setMaxPrice('');
    setSort('featured');
    setSearchParams({}, { replace: true });
  }

  return (
    <main className="shop-page shell">
      <div className="breadcrumbs"><span>Home</span><i>/</i><strong>{wishlistOnly ? 'Saved items' : 'Shop'}</strong></div>
      <section className="shop-intro">
        <div>
          <span className="section-kicker">THE CARTBUNDLE EDIT</span>
          <h1>{wishlistOnly ? 'Your saved finds.' : 'Find something lovely.'}</h1>
          <p>Everyday favourites, good-value finds and little upgrades worth bringing home.</p>
        </div>
        <div className="shop-intro__count"><strong>{products.length}</strong><span>thoughtful picks<br />and counting</span></div>
      </section>

      <section className="shop-category-strip" id="categories" aria-label="Shop categories">
        {categories.filter((item) => item !== 'All').map((item) => (
          <button
            type="button"
            className={category === item ? 'is-selected' : ''}
            key={item}
            onClick={() => chooseCategory(category === item ? 'All' : item)}
          >
            {categoryLabels[item] || item}
          </button>
        ))}
      </section>

      <div className="shop-toolbar">
        <div className="shop-result-count">
          <strong>{filteredProducts.length} products</strong>
          <span>{category !== 'All' ? `in ${categoryLabels[category] || category}` : 'curated for your everyday'}</span>
        </div>
        <div className="shop-toolbar__controls">
          <button
            className={`filter-toggle button button--outline ${mobileFiltersOpen ? 'is-active' : ''}`}
            type="button"
            onClick={() => setMobileFiltersOpen((open) => !open)}
          >
            <SlidersHorizontal size={16} /> Filters
          </button>
          <label className="sort-control">
            <ArrowUpDown size={15} />
            <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort products">
              <option value="featured">Featured</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
            </select>
          </label>
          <div className="view-switch" aria-label="Product layout">
            <button type="button" className={layout === 'grid' ? 'is-selected' : ''} onClick={() => setLayout('grid')} aria-label="Grid view"><Grid2X2 size={17} /></button>
            <button type="button" className={layout === 'list' ? 'is-selected' : ''} onClick={() => setLayout('list')} aria-label="List view"><List size={18} /></button>
          </div>
        </div>
      </div>

      <div className="shop-layout">
        <aside className={`filter-sidebar ${mobileFiltersOpen ? 'is-open' : ''}`}>
          <div className="filter-sidebar__heading">
            <h2>Filters</h2>
            <button type="button" className="text-button" onClick={clearFilters}>Clear all</button>
            <button type="button" className="filter-close icon-button" aria-label="Close filters" onClick={() => setMobileFiltersOpen(false)}><X size={19} /></button>
          </div>

          <div className="filter-group">
            <label htmlFor="shop-search">Search products</label>
            <input id="shop-search" type="search" placeholder="Name, detail or ID" value={query} onChange={(event) => setQuery(event.target.value)} />
          </div>

          <fieldset className="filter-group">
            <legend>Department</legend>
            {categories.map((item) => (
              <label className="radio-row" key={item}>
                <input type="radio" name="category" checked={category === item} onChange={() => chooseCategory(item)} />
                <span>{categoryLabels[item] || item}</span>
                <small>{item === 'All' ? products.length : products.filter((product) => product.category === item).length}</small>
              </label>
            ))}
          </fieldset>

          <fieldset className="filter-group">
            <legend>Price range <span>(₹)</span></legend>
            <div className="price-inputs">
              <input aria-label="Minimum price" type="number" min="0" placeholder="Min" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} />
              <span>to</span>
              <input aria-label="Maximum price" type="number" min="0" placeholder="Max" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} />
            </div>
          </fieldset>
          <button type="button" className="button button--primary filter-apply" onClick={() => setMobileFiltersOpen(false)}>Show {filteredProducts.length} products</button>
        </aside>

        <section className="shop-results" aria-label="Product results">
          {catalogueError && <div className="inline-error" role="alert">Catalogue unavailable: {catalogueError}</div>}
          {isLoading ? (
            <ProductSkeletons />
          ) : (
            <>
              {(query || category !== 'All' || minPrice || maxPrice || wishlistOnly) && (
                <div className="active-filters">
                  {query && <button type="button" onClick={() => setQuery('')}>“{query}” <X size={13} /></button>}
                  {category !== 'All' && <button type="button" onClick={() => chooseCategory('All')}>{categoryLabels[category] || category} <X size={13} /></button>}
                  {wishlistOnly && <span>Saved items</span>}
                  <button className="active-filters__clear" type="button" onClick={clearFilters}>Clear filters</button>
                </div>
              )}
              <ProductGrid products={filteredProducts} layout={layout} />
            </>
          )}
        </section>
      </div>
    </main>
  );
}
