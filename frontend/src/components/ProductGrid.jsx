import ProductCard from './ProductCard.jsx';

export function ProductGrid({ products, layout = 'grid' }) {
  if (!products.length) {
    return (
      <div className="empty-state">
        <span className="empty-state__icon">⌕</span>
        <h3>No products found</h3>
        <p>Try a different search or clear some filters.</p>
      </div>
    );
  }

  return (
    <div className={`product-grid ${layout === 'list' ? 'product-grid--list' : ''}`}>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} layout={layout} />
      ))}
    </div>
  );
}

export function ProductSkeletons({ count = 8 }) {
  return (
    <div className="product-grid">
      {Array.from({ length: count }, (_, index) => (
        <div className="product-skeleton" key={index}>
          <div className="skeleton skeleton--image" />
          <div className="skeleton skeleton--line" />
          <div className="skeleton skeleton--line skeleton--short" />
          <div className="skeleton skeleton--button" />
        </div>
      ))}
    </div>
  );
}
