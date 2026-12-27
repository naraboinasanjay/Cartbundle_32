import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Heart,
  Menu,
  Search,
  ShoppingBag,
  X
} from 'lucide-react';
import { useCartBundle } from '../context/CartBundleContext.jsx';

const links = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Categories', to: '/shop#categories' },
  { label: 'Voucher matcher', to: '/matcher' },
  { label: 'Benchmarks', to: '/benchmarks' }
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { selectedProducts, wishlistIds } = useCartBundle();

  function submitSearch(event) {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/shop?q=${encodeURIComponent(query)}` : '/shop');
    setMobileOpen(false);
  }

  return (
    <header className="site-header">
      <div className="announcement">
        <span>Smart Shopping. Better Bundles.</span>
        <span>Thoughtful picks, right on your budget <b>✦</b></span>
      </div>
      <div className="navbar shell">
        <button
          className="mobile-menu-toggle icon-button"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? <X size={21} /> : <Menu size={21} />}
        </button>

        <Link className="brand-lockup" to="/" aria-label="CartBundle home">
          <span className="brand-symbol"><ShoppingBag size={21} strokeWidth={2.2} /></span>
          <span className="brand-copy">
            <strong>cartbundle</strong>
            <small>SHOP SMARTER</small>
          </span>
        </Link>

        <nav className={`main-nav ${mobileOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          {links.map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              end={link.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => {
                const isCategoriesLink = link.label === 'Categories';
                const isShopLink = link.label === 'Shop';
                const active = isCategoriesLink
                  ? isActive && location.hash === '#categories'
                  : isShopLink
                    ? isActive && location.hash !== '#categories'
                    : isActive;
                return active ? 'is-active' : '';
              }}
            >
              {link.label}
            </NavLink>
          ))}
          <form className="mobile-search" onSubmit={submitSearch}>
            <Search size={17} />
            <input
              aria-label="Search products"
              placeholder="Search products"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </form>
        </nav>

        <form className="nav-search" onSubmit={submitSearch}>
          <Search size={17} />
          <input
            aria-label="Search products"
            placeholder="Search products..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <kbd>↵</kbd>
        </form>

        <div className="nav-actions">
          <Link className="nav-action" to="/shop?wishlist=1" aria-label={`Wishlist, ${wishlistIds.size} items`}>
            <Heart size={20} />
            <span className="nav-action__label">Saved</span>
            {wishlistIds.size > 0 && <span className="count-badge">{wishlistIds.size}</span>}
          </Link>
          <Link className="nav-action nav-action--bag" to="/matcher" aria-label={`Bundle, ${selectedProducts.length} items`}>
            <ShoppingBag size={20} />
            <span className="nav-action__label">Bundle</span>
            {selectedProducts.length > 0 && <span className="count-badge">{selectedProducts.length}</span>}
          </Link>
        </div>
      </div>
    </header>
  );
}
