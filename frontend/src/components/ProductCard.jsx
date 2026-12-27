import { Check, Heart, Plus } from 'lucide-react';
import { formatCurrency } from '../api.js';
import { useCartBundle } from '../context/CartBundleContext.jsx';
import ProductImage from './ProductImage.jsx';

export default function ProductCard({ product, layout = 'grid' }) {
  const {
    selectedProducts,
    wishlistIds,
    addToBundle,
    toggleWishlist
  } = useCartBundle();
  const selected = selectedProducts.some((item) => item.id === product.id);
  const wished = wishlistIds.has(product.id);
  const discount = product.originalPrice
    ? Math.max(0, Math.round((1 - product.price / product.originalPrice) * 100))
    : 0;

  return (
    <article className={`product-card product-card--${layout}`}>
      <div className="product-card__visual">
        <ProductImage product={product} />
        {discount > 0 && <span className="product-badge">{discount}% off</span>}
        <button
          className={`icon-button wishlist-button ${wished ? 'is-active' : ''}`}
          type="button"
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          aria-pressed={wished}
          onClick={() => toggleWishlist(product.id)}
        >
          <Heart size={18} fill={wished ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="product-card__content">
        <div className="product-card__meta">
          <span className="product-category">{product.category}</span>
          <span className="stock-status"><span /> In stock</span>
        </div>
        <p className="product-id">ID {product.id}</p>
        <h3>{product.name}</h3>
        <p className="product-description">{product.description}</p>
        <div className="product-price-row">
          <strong>{formatCurrency(product.price)}</strong>
          {product.originalPrice && (
            <del>{formatCurrency(product.originalPrice)}</del>
          )}
        </div>
        <button
          className={`button button--bundle ${selected ? 'is-added' : ''}`}
          type="button"
          onClick={() => !selected && addToBundle(product)}
          disabled={selected}
        >
          {selected ? <Check size={16} /> : <Plus size={16} />}
          {selected ? 'Added to bundle' : 'Add to bundle'}
        </button>
      </div>
    </article>
  );
}
