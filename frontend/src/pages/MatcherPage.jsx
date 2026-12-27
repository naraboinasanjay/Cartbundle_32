import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  CircleHelp,
  LoaderCircle,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductImage from '../components/ProductImage.jsx';
import { formatCurrency, matchVoucher } from '../api.js';
import { useCartBundle } from '../context/CartBundleContext.jsx';

const algorithmOptions = [
  { id: 'optimized', title: 'Two-pointer', detail: 'Fastest for larger catalogues', complexity: 'O(N log N)' },
  { id: 'naive', title: 'Naive search', detail: 'Checks every distinct pair', complexity: 'O(N²)' }
];

export default function MatcherPage() {
  const { products, selectedProducts, removeFromBundle, clearBundle, addToBundle } = useCartBundle();
  const [targetAmount, setTargetAmount] = useState('1500');
  const [algorithm, setAlgorithm] = useState('optimized');
  const [result, setResult] = useState(null);
  const [isMatching, setIsMatching] = useState(false);
  const [error, setError] = useState('');
  const selectedTotal = useMemo(
    () => selectedProducts.reduce((total, product) => total + product.price, 0),
    [selectedProducts]
  );
  const difference = Number(targetAmount || 0) - selectedTotal;

  async function findBundle(event) {
    event.preventDefault();
    const target = Number(targetAmount);
    if (!Number.isInteger(target) || target <= 0) {
      setError('Enter a whole-number voucher amount greater than ₹0.');
      setResult(null);
      return;
    }

    setError('');
    setResult(null);
    setIsMatching(true);
    try {
      const match = await matchVoucher(target, algorithm);
      setResult(match);
    } catch (requestError) {
      console.error('Voucher match request failed:', requestError);
      setError(requestError.message);
    } finally {
      setIsMatching(false);
    }
  }

  function resetMatcher() {
    setTargetAmount('1500');
    setResult(null);
    setError('');
    clearBundle();
  }

  const suggestions = products.filter((product) => !selectedProducts.some((selected) => selected.id === product.id)).slice(0, 4);

  return (
    <main className="matcher-page shell">
      <div className="breadcrumbs"><Link to="/">Home</Link><i>/</i><strong>Voucher matcher</strong></div>
      <section className="matcher-intro">
        <div>
          <span className="section-kicker">YOUR VOUCHER, WORKING SMARTER</span>
          <h1>Find your perfect product pair.</h1>
          <p>Enter your voucher amount and discover two products that match it exactly.</p>
        </div>
        <div className="matcher-intro__stamp"><Sparkles size={21} /><span>Exact matches.<br /><strong>Zero guesswork.</strong></span></div>
      </section>

      <div className="matcher-layout">
        <section className="matcher-workspace">
          <form className="matcher-form card-surface" onSubmit={findBundle}>
            <div className="card-title-row">
              <div><span className="section-kicker">01 / SET YOUR VOUCHER</span><h2>What would you like to spend?</h2></div>
              <span className="currency-chip">INR · ₹</span>
            </div>

            <label className="amount-field" htmlFor="voucher-target">
              <span>Voucher amount</span>
              <div className="amount-field__input">
                <b>₹</b>
                <input id="voucher-target" type="number" min="1" step="1" inputMode="numeric" placeholder="1,500" value={targetAmount} onChange={(event) => { setTargetAmount(event.target.value); setResult(null); }} />
                <small>INR</small>
              </div>
            </label>

            <div className="algorithm-picker">
              <div className="algorithm-picker__heading"><span>Choose your matching method</span><span className="help-label"><CircleHelp size={14} /> We’ll use the same product catalogue</span></div>
              <div className="algorithm-options">
                {algorithmOptions.map((option) => (
                  <label className={`algorithm-option ${algorithm === option.id ? 'is-selected' : ''}`} key={option.id}>
                    <input type="radio" name="algorithm" value={option.id} checked={algorithm === option.id} onChange={() => { setAlgorithm(option.id); setResult(null); }} />
                    <span className="algorithm-radio"><span /></span>
                    <span className="algorithm-option__copy"><strong>{option.title}</strong><small>{option.detail}</small></span>
                    <code>{option.complexity}</code>
                  </label>
                ))}
              </div>
            </div>

            {error && <div className="inline-error" role="alert">{error}</div>}
            <div className="matcher-actions">
              <button className="button button--primary button--large" type="submit" disabled={isMatching}>
                {isMatching ? <><LoaderCircle className="spin" size={18} /> Finding your pair…</> : <><Sparkles size={17} /> Find matching bundle</>}
              </button>
              <button className="button button--ghost" type="button" onClick={resetMatcher}><RotateCcw size={16} /> Reset</button>
            </div>
          </form>

          <section className="selected-bundle card-surface">
            <div className="card-title-row">
              <div><span className="section-kicker">02 / YOUR PICKS</span><h2>Build a bundle as you browse</h2></div>
              <span className="bundle-count">{selectedProducts.length} of 2</span>
            </div>
            {selectedProducts.length ? (
              <div className="selected-bundle__items">
                {selectedProducts.map((product) => (
                  <article className="selected-bundle-item" key={product.id}>
                    <ProductImage product={product} className="selected-product-image" />
                    <div className="selected-bundle-item__details"><span>ID {product.id}</span><strong>{product.name}</strong><small>{formatCurrency(product.price)}</small></div>
                    <button className="icon-button remove-button" type="button" aria-label={`Remove ${product.name} from bundle`} onClick={() => removeFromBundle(product.id)}><Trash2 size={17} /></button>
                  </article>
                ))}
              </div>
            ) : (
              <div className="selected-empty">
                <span className="selected-empty__icon"><Plus size={18} /></span>
                <div><strong>No products selected yet</strong><small>Explore the shop and add up to two products.</small></div>
                <Link to="/shop" className="text-link">Browse shop <ArrowRight size={15} /></Link>
              </div>
            )}
            <div className="bundle-total">
              <div><span>Current bundle total</span><small>{selectedProducts.length ? `${selectedProducts.length} product${selectedProducts.length === 1 ? '' : 's'} selected` : 'Add products to see your total'}</small></div>
              <strong>{formatCurrency(selectedTotal)}</strong>
            </div>
            <div className={`bundle-difference ${difference === 0 && selectedProducts.length ? 'is-exact' : difference < 0 ? 'is-over' : ''}`}>
              <span>{difference === 0 && selectedProducts.length ? <CheckCircle2 size={16} /> : null}{difference >= 0 ? 'Remaining to voucher' : 'Over voucher amount'}</span>
              <strong>{formatCurrency(Math.abs(difference))}</strong>
            </div>
          </section>
        </section>

        <aside className="matcher-side">
          <section className="match-result-panel">
            <div className="match-result-panel__top">
              <span className="section-kicker">03 / YOUR RESULT</span>
              {result && <span className="result-method">{algorithm === 'naive' ? 'Naive' : 'Two-pointer'}</span>}
            </div>
            {!result && !isMatching && (
              <div className="result-empty">
                <div className="result-empty__art"><span>₹</span><i /><b /></div>
                <h2>Your perfect pair is one search away.</h2>
                <p>Set your voucher amount and we’ll look for two distinct products that match it exactly.</p>
                <div className="result-empty__promise"><Check size={15} /> Results come from the CartBundle matcher</div>
              </div>
            )}
            {isMatching && <div className="result-loading"><span className="loader-ring" /><strong>Finding your perfect pair</strong><small>Checking prices against your voucher…</small></div>}
            {result?.found && (
              <div className="match-success" key={`${result.algorithm}-${result.targetAmount}`}>
                <div className="success-message"><span className="success-check"><Check size={20} /></span><div><span>PERFECT MATCH</span><h2>Your bundle is right on the money.</h2></div></div>
                <p className="success-subtitle">These two distinct finds meet your voucher requirement exactly.</p>
                <div className="result-products">
                  {result.pair.map((product, index) => (
                    <article className="result-product" key={product.id}>
                      <ProductImage product={product} className="result-product-image" />
                      <div className="result-product__detail">
                        <span>PRODUCT {String(index + 1).padStart(2, '0')} · {product.category}</span>
                        <h3>{product.name}</h3>
                        <small>ID {product.id}</small>
                        <strong>{formatCurrency(product.price)}</strong>
                      </div>
                    </article>
                  ))}
                </div>
                <div className="result-arithmetic">
                  <span>{formatCurrency(result.pair[0].price)} <i>+</i> {formatCurrency(result.pair[1].price)}</span>
                  <b>=</b>
                  <strong>{formatCurrency(result.pair[0].price + result.pair[1].price)}</strong>
                </div>
                <div className="result-voucher-target"><span>Voucher target</span><strong>{formatCurrency(result.targetAmount)}</strong></div>
                <div className="result-measurements">
                  <span>Found with <b>{result.pairComparisons.toLocaleString('en-IN')}</b> pair checks</span>
                  <span><b>{result.executionTimeMs.toFixed(3)} ms</b> execution</span>
                </div>
                <p className="result-footnote">Perfect Match! Your bundle exactly meets the voucher requirement.</p>
              </div>
            )}
            {result && !result.found && (
              <div className="result-no-match">
                <div className="no-match-mark"><CircleHelp size={22} /></div>
                <h2>No exact bundle found.</h2>
                <p>Try another voucher amount or add products from the catalogue to your temporary bundle.</p>
                <div className="no-match-target">Searched for <strong>{formatCurrency(result.targetAmount)}</strong></div>
              </div>
            )}
            {!result && error && <p className="result-error">{error}</p>}
          </section>
          <div className="matcher-side-note"><span className="side-note-icon"><Sparkles size={17} /></span><p><strong>A fair match, every time.</strong><br />No made-up results. Every pair is returned by your selected backend algorithm.</p></div>
        </aside>
      </div>

      {suggestions.length > 0 && (
        <section className="matcher-suggestions">
          <div className="section-heading"><div><span className="section-kicker">A FEW IDEAS</span><h2>Start with a good find</h2></div><Link to="/shop" className="text-link">Shop all products <ArrowRight size={15} /></Link></div>
          <div className="suggestion-row">
            {suggestions.map((product) => (
              <button className="suggestion-pill" key={product.id} type="button" onClick={() => addToBundle(product)}>
                <span>+</span><b>{product.name}</b><small>{formatCurrency(product.price)}</small>
              </button>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
