import { ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-main">
        <div className="footer-brand">
          <Link className="brand-lockup brand-lockup--light" to="/">
            <span className="brand-symbol"><ShoppingBag size={20} /></span>
            <span className="brand-copy"><strong>cartbundle</strong><small>SMART SHOPPING. BETTER BUNDLES.</small></span>
          </Link>
          <p>Thoughtful finds, perfectly paired. Make every rupee work a little harder.</p>
        </div>
        <div className="footer-links">
          <div><h4>Explore</h4><Link to="/">Home</Link><Link to="/shop">Shop all</Link><Link to="/shop#categories">Categories</Link></div>
          <div><h4>Make it smarter</h4><Link to="/matcher">Voucher matcher</Link><Link to="/benchmarks">Algorithm lab</Link><Link to="/#how-it-works">About the project</Link></div>
        </div>
      </div>
      <div className="shell footer-bottom">
        <span>© {new Date().getFullYear()} CartBundle. Built for smarter shopping in India.</span>
        <span>Built with React, Node.js & the Two-Pointer Algorithm.</span>
      </div>
    </footer>
  );
}
