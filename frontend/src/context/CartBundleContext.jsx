import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { fetchProducts } from '../api.js';

const CartBundleContext = createContext(null);

export function CartBundleProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [catalogueError, setCatalogueError] = useState('');
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [wishlistIds, setWishlistIds] = useState(() => new Set());
  const [toast, setToast] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    fetchProducts(controller.signal)
      .then(({ products: catalogue }) => {
        if (!Array.isArray(catalogue)) {
          throw new Error('The catalogue response is not a product list.');
        }
        setProducts(catalogue);
        setCatalogueError('');
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          console.error('Unable to load the CartBundle catalogue:', error);
          setCatalogueError(error.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timeoutId = window.setTimeout(() => setToast(''), 2800);
    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  const addToBundle = useCallback((product) => {
    if (selectedProducts.some((item) => item.id === product.id)) {
      setToast('That product is already in your bundle.');
      return false;
    }
    if (selectedProducts.length >= 2) {
      setToast('A voucher bundle can include two products. Remove one to add another.');
      return false;
    }
    setSelectedProducts((current) => [...current, product]);
    setToast(`${product.name} added to your bundle.`);
    return true;
  }, [selectedProducts]);

  const removeFromBundle = useCallback((productId) => {
    setSelectedProducts((current) => current.filter((product) => product.id !== productId));
  }, []);

  const clearBundle = useCallback(() => setSelectedProducts([]), []);

  const toggleWishlist = useCallback((productId) => {
    const next = new Set(wishlistIds);
    if (next.has(productId)) {
      next.delete(productId);
      setToast('Removed from your wishlist.');
    } else {
      next.add(productId);
      setToast('Saved to your wishlist.');
    }
    setWishlistIds(next);
  }, [wishlistIds]);

  const value = useMemo(() => ({
    products,
    isLoading,
    catalogueError,
    selectedProducts,
    wishlistIds,
    toast,
    addToBundle,
    removeFromBundle,
    clearBundle,
    toggleWishlist,
    setToast
  }), [
    products,
    isLoading,
    catalogueError,
    selectedProducts,
    wishlistIds,
    toast,
    addToBundle,
    removeFromBundle,
    clearBundle,
    toggleWishlist
  ]);

  return <CartBundleContext.Provider value={value}>{children}</CartBundleContext.Provider>;
}

export function useCartBundle() {
  const context = useContext(CartBundleContext);
  if (!context) {
    throw new Error('useCartBundle must be used inside CartBundleProvider.');
  }
  return context;
}
