import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import Footer from './components/Footer.jsx';
import Navbar from './components/Navbar.jsx';
import { CartBundleProvider, useCartBundle } from './context/CartBundleContext.jsx';
import HomePage from './pages/HomePage.jsx';
import MatcherPage from './pages/MatcherPage.jsx';
import ShopPage from './pages/ShopPage.jsx';

const BenchmarksPage = lazy(() => import('./pages/BenchmarksPage.jsx'));

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView());
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

function ToastNotification() {
  const { toast, setToast } = useCartBundle();
  if (!toast) return null;

  return (
    <div className="toast-notification" role="status">
      <span><Check size={16} /></span>
      <p>{toast}</p>
      <button type="button" aria-label="Dismiss notification" onClick={() => setToast('')}><X size={16} /></button>
    </div>
  );
}

function NotFoundPage() {
  return (
    <main className="not-found-page shell">
      <span className="section-kicker">PAGE NOT FOUND</span>
      <h1>That’s not in our catalogue.</h1>
      <p>The page may have moved. Let’s get you back to the good finds.</p>
      <Link to="/" className="button button--primary">Back to CartBundle</Link>
    </main>
  );
}

function AppLayout() {
  return (
    <>
      <ScrollToTop />
      <Navbar />
      <Suspense fallback={<main className="route-loading shell"><span className="loader-ring" />Loading CartBundle…</main>}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/matcher" element={<MatcherPage />} />
          <Route path="/benchmarks" element={<BenchmarksPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
      <Footer />
      <ToastNotification />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <CartBundleProvider>
        <AppLayout />
      </CartBundleProvider>
    </BrowserRouter>
  );
}
