import { useState } from 'react';
import { ImageOff } from 'lucide-react';

export default function ProductImage({ product, className = '' }) {
  const fallbackUrl = `/images/products/${product.id}.svg`;
  const [imageUrl, setImageUrl] = useState(product.imageUrl);
  const [isLoading, setIsLoading] = useState(true);
  const [isUnavailable, setIsUnavailable] = useState(false);

  function handleError() {
    if (imageUrl !== fallbackUrl) {
      setImageUrl(fallbackUrl);
      return;
    }
    setIsLoading(false);
    setIsUnavailable(true);
  }

  return (
    <div className={`product-image-frame ${className} ${isLoading ? 'is-loading' : ''}`}>
      {isUnavailable ? (
        <div className="image-unavailable" role="img" aria-label={`${product.name} image unavailable`}>
          <ImageOff size={28} strokeWidth={1.6} />
          <span>Image unavailable</span>
        </div>
      ) : (
        <img
          src={imageUrl}
          alt={product.name}
          loading="lazy"
          onLoad={() => setIsLoading(false)}
          onError={handleError}
        />
      )}
      {isLoading && <span className="image-shimmer" aria-hidden="true" />}
    </div>
  );
}
