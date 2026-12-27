import {
  ArrowDownRight,
  ArrowRight,
  Check,
  CircleDollarSign,
  PackageCheck,
  Sparkles,
  TimerReset,
  Zap
} from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductImage from '../components/ProductImage.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { useCartBundle } from '../context/CartBundleContext.jsx';
import { formatCurrency } from '../api.js';

const categoryConfig = [
  { title: 'Electronics', category: 'Electronics', subtitle: 'Everyday tech, thoughtfully picked', hue: 'lavender' },
  { title: 'Fashion', category: 'Fashion', subtitle: 'Wear what feels like you', hue: 'rose' },
  { title: 'Home & Kitchen', category: 'Home Appliances', subtitle: 'Small upgrades, happier homes', hue: 'blue' },
  { title: 'Beauty & Care', category: 'Beauty & Personal Care', subtitle: 'Little rituals, big feel-good', hue: 'peach' },
  { title: 'Grocery', category: 'Grocery', subtitle: 'Daily essentials, made easy', hue: 'mint' },
  { title: 'Accessories', category: 'Accessories', subtitle: 'The details that go everywhere', hue: 'sand' }
];

const trustPoints = [
  { icon: Sparkles, title: 'Smart voucher matching', detail: 'Exact-price pairs, no guesswork' },
  { icon: PackageCheck, title: 'A considered catalogue', detail: 'Everyday finds across India' },
  { icon: TimerReset, title: 'Instant results', detail: 'Get your bundle in a moment' },
  { icon: Zap, title: 'Optimized by design', detail: 'Thoughtful tech behind the scenes' }
];

export default function HomePage() {
  const { products, isLoading } = useCartBundle();
  const heroProduct = products.find((product) => product.id === 'FASH-011') || products[0];
  const categoryCards = categoryConfig.map((category) => ({
    ...category,
    product: products.find((product) => product.category === category.category)
  }));
  const trendingIds = ['ELEC-003', 'FASH-005', 'HOME-010', 'BEAU-001'];
  const trendingProducts = trendingIds
    .map((id) => products.find((product) => product.id === id))
    .filter(Boolean);

  return (
    <>
      <section className="home-hero shell">
        <div className="hero-copy">
          <div className="eyebrow-pill"><span /> THE SMARTER WAY TO SHOP</div>
          <h1>Your perfect shopping bundle <em>starts here.</em></h1>
          <p>Find two products that perfectly match your voucher amount. Shop smarter and make every rupee count.</p>
          <div className="hero-actions">
            <Link className="button button--primary button--large" to="/matcher">
              Find my bundle <ArrowRight size={17} />
            </Link>
            <Link className="button button--quiet button--large" to="/shop">
              Explore products <ArrowDownRight size={17} />
            </Link>
          </div>
          <div className="hero-social-proof">
            <span className="avatar-stack" aria-hidden="true">
              <i>R</i><i>A</i><i>S</i><i>K</i>
            </span>
            <span><strong>Good finds, smarter spends.</strong><small>Built around the way India shops.</small></span>
          </div>
        </div>

        <div className="hero-art">
          <div className="hero-art__wash" />
          {heroProduct && (
            <div className="hero-feature-product">
              <ProductImage product={heroProduct} className="hero-feature-image" />
              <div className="hero-feature-label">
                <span>CURATED FOR YOU</span>
                <strong>{heroProduct.name}</strong>
                <b>{formatCurrency(heroProduct.price)}</b>
              </div>
            </div>
          )}
          <div className="hero-note hero-note--voucher">
            <span className="hero-note__icon"><CircleDollarSign size={20} /></span>
            <div><small>YOUR VOUCHER</small><strong>₹1,500</strong></div>
            <span className="hero-note__check"><Check size={14} /></span>
          </div>
          <div className="hero-note hero-note--match">
            <span className="match-spark">✦</span>
            <div><small>THE PERFECT PAIR</small><strong>Found in a flash</strong></div>
          </div>
          <span className="hero-art-caption">Everyday finds. Perfectly paired.</span>
        </div>
      </section>

      <section className="trust-strip">
        <div className="shell trust-grid">
          {trustPoints.map(({ icon: Icon, title, detail }) => (
            <article className="trust-item" key={title}>
              <span className="trust-icon"><Icon size={19} strokeWidth={1.8} /></span>
              <div><strong>{title}</strong><small>{detail}</small></div>
            </article>
          ))}
        </div>
      </section>

      <section className="section shell" id="categories">
        <div className="section-heading">
          <div>
            <span className="section-kicker">A LITTLE BIT OF EVERYTHING</span>
            <h2>Shop by category</h2>
            <p>Good things for every corner of your day.</p>
          </div>
          <Link className="text-link" to="/shop">Browse all <ArrowRight size={16} /></Link>
        </div>
        <div className="category-grid">
          {categoryCards.map(({ title, category, subtitle, product, hue }) => (
            <Link
              className={`category-card category-card--${hue} ${!product ? 'category-card--soon' : ''}`}
              to={product ? `/shop?category=${encodeURIComponent(category)}` : '/shop'}
              key={category}
            >
              <div className="category-card__image">
                {product ? (
                  <ProductImage product={product} className="category-image" />
                ) : (
                  <span className="category-coming-soon">Arriving soon</span>
                )}
              </div>
              <div className="category-card__copy">
                <span>{title}</span>
                <small>{subtitle}</small>
              </div>
              <span className="category-arrow"><ArrowRight size={15} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section section--tint">
        <div className="shell">
          <div className="section-heading">
            <div>
              <span className="section-kicker">THE GOOD STUFF</span>
              <h2>Trending right now</h2>
              <p>Popular picks from across the CartBundle edit.</p>
            </div>
            <Link className="text-link" to="/shop">See everything <ArrowRight size={16} /></Link>
          </div>
          {isLoading ? (
            <div className="product-grid product-grid--featured">
              {Array.from({ length: 4 }, (_, index) => <div className="product-skeleton" key={index}><div className="skeleton skeleton--image" /><div className="skeleton skeleton--line" /><div className="skeleton skeleton--line skeleton--short" /></div>)}
            </div>
          ) : (
            <div className="product-grid product-grid--featured">
              {trendingProducts.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          )}
        </div>
      </section>

      <section className="section shell" id="how-it-works">
        <div className="how-heading">
          <span className="section-kicker">THOUGHTFULLY SIMPLE</span>
          <h2>Three steps to a perfect pair.</h2>
          <p>From voucher to just-right bundle in a few taps.</p>
        </div>
        <div className="steps-grid">
          <article className="step-card">
            <span className="step-number">01</span>
            <div className="step-icon"><CircleDollarSign size={25} /></div>
            <h3>Choose your voucher amount</h3>
            <p>Enter the value you want to make the most of. Every amount is in rupees.</p>
          </article>
          <article className="step-card step-card--featured">
            <span className="step-number">02</span>
            <div className="step-icon"><Sparkles size={25} /></div>
            <h3>Find your two-product match</h3>
            <p>Our matcher checks the catalogue for two distinct products that add up exactly.</p>
          </article>
          <article className="step-card">
            <span className="step-number">03</span>
            <div className="step-icon"><PackageCheck size={25} /></div>
            <h3>Enjoy your perfect bundle</h3>
            <p>See the pair, compare the algorithms and shop with your voucher in mind.</p>
          </article>
        </div>
        <div className="home-bottom-cta">
          <div><span className="section-kicker">READY WHEN YOU ARE</span><h2>Let’s find your just-right pair.</h2></div>
          <Link className="button button--primary" to="/matcher">Try the matcher <ArrowRight size={17} /></Link>
        </div>
      </section>
    </>
  );
}
