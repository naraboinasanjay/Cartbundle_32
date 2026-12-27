import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Clock3,
  Cpu,
  Layers3,
  LoaderCircle,
  Play,
  Sparkles
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { fetchBenchmark, formatCurrency } from '../api.js';

const colors = { naive: '#f59e0b', optimized: '#4f46e5' };

function IndianNumber({ value }) {
  return Number(value).toLocaleString('en-IN');
}

function MetricCard({ icon: Icon, label, value, note, accent }) {
  return (
    <article className={`benchmark-metric ${accent || ''}`}>
      <span className="benchmark-metric__icon"><Icon size={17} /></span>
      <span className="benchmark-metric__label">{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  );
}

function ChartEmpty() {
  return <div className="chart-empty"><BarChart3 size={22} /><span>Run a benchmark to see measured data here.</span></div>;
}

export default function BenchmarksPage() {
  const [size, setSize] = useState(1_000);
  const [scenario, setScenario] = useState('valid');
  const [runs, setRuns] = useState(5);
  const [acknowledged, setAcknowledged] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState([]);
  const isLargeNoMatch = size >= 50_000 && scenario === 'no-match';
  const latest = results.find((result) => result.size === size && result.scenario === scenario);
  const improvement = latest?.naive.averageExecutionTimeMs > 0
    ? ((latest.naive.averageExecutionTimeMs - latest.optimized.averageExecutionTimeMs) /
       latest.naive.averageExecutionTimeMs) * 100
    : null;

  const comparisonData = latest ? [
    { algorithm: 'Naive', time: latest.naive.averageExecutionTimeMs, comparisons: latest.naive.averagePairComparisons },
    { algorithm: 'Two-pointer', time: latest.optimized.averageExecutionTimeMs, comparisons: latest.optimized.averagePairComparisons }
  ] : [];
  const trendData = useMemo(() => results
    .filter((result) => result.scenario === scenario)
    .sort((first, second) => first.size - second.size)
    .map((result) => ({
      size: result.size,
      sizeLabel: Number(result.size).toLocaleString('en-IN'),
      Naive: result.naive.averageExecutionTimeMs,
      'Two-pointer': result.optimized.averageExecutionTimeMs
    })), [results, scenario]);
  const improvementData = improvement === null ? [] : [
    { label: 'Observed change', value: improvement, positive: improvement >= 0 }
  ];

  async function runSelectedBenchmark(event) {
    event.preventDefault();
    if (isLargeNoMatch && !acknowledged) return;
    setError('');
    setIsRunning(true);
    try {
      const response = await fetchBenchmark({
        size: Number(size),
        scenario,
        runs: Number(runs)
      });
      const row = response.rows?.[0];
      if (!row || !row.naive || !row.optimized) {
        throw new Error('The benchmark response did not include both algorithm measurements.');
      }
      const measuredRow = { ...row, generatedAt: response.generatedAt };
      setResults((current) => [
        measuredRow,
        ...current.filter((item) => item.size !== measuredRow.size || item.scenario !== measuredRow.scenario)
      ]);
    } catch (requestError) {
      console.error('Benchmark request failed:', requestError);
      setError(requestError.message);
    } finally {
      setIsRunning(false);
    }
  }

  return (
    <main className="benchmark-page shell">
      <div className="breadcrumbs"><span>Home</span><i>/</i><strong>Algorithm lab</strong></div>
      <section className="benchmark-hero">
        <div>
          <span className="section-kicker section-kicker--light"><Activity size={14} /> CARTBUNDLE ALGORITHM LAB</span>
          <h1>Small inputs.<br /><em>Smarter algorithms.</em></h1>
          <p>See how two ways of finding a voucher pair perform against real, generated product catalogues.</p>
        </div>
        <div className="benchmark-hero__art" aria-hidden="true">
          <div className="lab-orbit lab-orbit--one" /><div className="lab-orbit lab-orbit--two" />
          <span className="lab-orbit__core"><Sparkles size={27} /></span>
          <span className="lab-chip lab-chip--n">N²</span><span className="lab-chip lab-chip--log">N log N</span>
          <span className="lab-dot lab-dot--one" /><span className="lab-dot lab-dot--two" />
        </div>
      </section>

      <section className="benchmark-runner card-surface">
        <div className="benchmark-runner__heading">
          <div><span className="section-kicker">LIVE MEASUREMENT</span><h2>Choose a test to run</h2><p>Every chart and metric below comes from the current backend response.</p></div>
          <span className="live-tag"><i /> ACTUAL DATA ONLY</span>
        </div>
        <form className="benchmark-controls" onSubmit={runSelectedBenchmark}>
          <label><span>Catalogue size</span><select value={size} onChange={(event) => { const nextSize = Number(event.target.value); setSize(nextSize); setRuns(nextSize >= 50_000 ? 1 : 5); setAcknowledged(false); }}><option value={1000}>1,000 products</option><option value={10000}>10,000 products</option><option value={50000}>50,000 products</option><option value={100000}>1,00,000 products</option><option value={500000}>5,00,000 products</option></select></label>
          <label><span>Scenario</span><select value={scenario} onChange={(event) => { setScenario(event.target.value); setAcknowledged(false); }}><option value="valid">Guaranteed valid pair</option><option value="no-match">No matching pair</option></select></label>
          <label><span>Repetitions</span><select value={runs} onChange={(event) => setRuns(Number(event.target.value))}><option value={1}>1 run</option><option value={3}>3 runs</option><option value={5}>5 runs</option></select></label>
          <button className="button button--primary benchmark-run-button" type="submit" disabled={isRunning || (isLargeNoMatch && !acknowledged)}>
            {isRunning ? <><LoaderCircle className="spin" size={17} /> Measuring…</> : <><Play size={16} fill="currentColor" /> Run selected test</>}
          </button>
        </form>
        {isLargeNoMatch && (
          <label className="benchmark-warning">
            <input type="checkbox" checked={acknowledged} onChange={(event) => setAcknowledged(event.target.checked)} />
            <span>This naive no-match run checks up to {(Number(size) * (Number(size) - 1) / 2).toLocaleString('en-IN')} pairs per repetition and can take a long time. I understand and want to run it anyway.</span>
          </label>
        )}
        {size >= 50_000 && scenario !== 'no-match' && (
          <p className="benchmark-caution"><Cpu size={15} /> Large sets need more time. One repetition is selected by default; change it if you want repeated measurements.</p>
        )}
        {error && <div className="inline-error" role="alert">{error}</div>}
      </section>

      {latest ? (
        <>
          <div className="benchmark-result-heading">
            <div><span className="section-kicker">MEASURED RESULT</span><h2><IndianNumber value={latest.size} /> products · {latest.scenario === 'valid' ? 'valid pair' : 'no match'}</h2><p className="benchmark-target">Voucher target: {formatCurrency(latest.targetAmount)}</p></div>
            {latest.generatedAt && <span>Generated {new Date(latest.generatedAt).toLocaleString('en-IN')}</span>}
          </div>
          <section className="benchmark-algorithms">
            <article className="algorithm-card algorithm-card--naive">
              <div className="algorithm-card__heading"><span className="algorithm-dot" /><div><span>REFERENCE SEARCH</span><h3>Naive algorithm</h3></div><code>O(N²)</code></div>
              <div className="algorithm-card__metrics">
                <MetricCard icon={Clock3} label="Avg. execution" value={`${latest.naive.averageExecutionTimeMs.toFixed(3)} ms`} note={`${latest.naive.runs} measured run${latest.naive.runs === 1 ? '' : 's'}`} />
                <MetricCard icon={Layers3} label="Pair comparisons" value={<IndianNumber value={latest.naive.averagePairComparisons} />} note="Average comparisons" />
                <MetricCard icon={Cpu} label="Peak auxiliary memory" value={`${latest.naive.peakAuxiliaryMemoryMb.toFixed(2)} MB`} note="Measured heap delta" />
              </div>
            </article>
            <article className="algorithm-card algorithm-card--optimized">
              <div className="algorithm-card__heading"><span className="algorithm-dot" /><div><span>SORT + POINTER SCAN</span><h3>Two-pointer algorithm</h3></div><code>O(N log N)</code></div>
              <div className="algorithm-card__metrics">
                <MetricCard icon={Clock3} label="Avg. execution" value={`${latest.optimized.averageExecutionTimeMs.toFixed(3)} ms`} note={`${latest.optimized.runs} measured run${latest.optimized.runs === 1 ? '' : 's'}`} />
                <MetricCard icon={Layers3} label="Pair comparisons" value={<IndianNumber value={latest.optimized.averagePairComparisons} />} note="Average comparisons" />
                <MetricCard icon={Cpu} label="Peak auxiliary memory" value={`${latest.optimized.peakAuxiliaryMemoryMb.toFixed(2)} MB`} note="Includes sorted copy" />
              </div>
            </article>
          </section>

          <section className="benchmark-chart-grid">
            <article className="chart-panel">
              <div className="chart-panel__heading"><div><span className="section-kicker">TIMING</span><h3>Execution time</h3></div><span className="chart-unit">milliseconds</span></div>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={comparisonData} margin={{ top: 12, right: 12, bottom: 4, left: 3 }}>
                  <CartesianGrid stroke="#eef0f6" vertical={false} />
                  <XAxis dataKey="algorithm" axisLine={false} tickLine={false} tick={{ fill: '#7a8296', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#7a8296', fontSize: 11 }} />
                  <Tooltip formatter={(value) => [`${Number(value).toFixed(3)} ms`, 'Average']} />
                  <Bar dataKey="time" name="Execution time" radius={[8, 8, 0, 0]} barSize={54}>
                    {comparisonData.map((entry) => <Cell key={entry.algorithm} fill={entry.algorithm === 'Naive' ? colors.naive : colors.optimized} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </article>

            <article className="chart-panel">
              <div className="chart-panel__heading"><div><span className="section-kicker">SEARCH EFFORT</span><h3>Pair comparisons</h3></div><span className="chart-unit">pair checks</span></div>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={comparisonData} margin={{ top: 12, right: 12, bottom: 4, left: 3 }}>
                  <CartesianGrid stroke="#eef0f6" vertical={false} />
                  <XAxis dataKey="algorithm" axisLine={false} tickLine={false} tick={{ fill: '#7a8296', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#7a8296', fontSize: 11 }} tickFormatter={(value) => Number(value).toLocaleString('en-IN')} />
                  <Tooltip formatter={(value) => [Number(value).toLocaleString('en-IN'), 'Comparisons']} />
                  <Bar dataKey="comparisons" name="Pair comparisons" radius={[8, 8, 0, 0]} barSize={54}>
                    {comparisonData.map((entry) => <Cell key={entry.algorithm} fill={entry.algorithm === 'Naive' ? colors.naive : colors.optimized} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </article>

            <article className="chart-panel chart-panel--improvement">
              <div className="chart-panel__heading"><div><span className="section-kicker">OBSERVED CHANGE</span><h3>Performance improvement</h3></div><ArrowUpRight size={18} /></div>
              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={improvementData} margin={{ top: 12, right: 22, bottom: 4, left: 8 }}>
                  <CartesianGrid stroke="#ffffff30" vertical={false} />
                  <XAxis dataKey="label" hide />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#e0e7ff', fontSize: 11 }} tickFormatter={(value) => `${value}%`} />
                  <Tooltip formatter={(value) => [`${Number(value).toFixed(2)}%`, 'Optimized vs naive']} />
                  <Bar dataKey="value" radius={[8, 8, 8, 8]} barSize={62}>
                    {improvementData.map((entry) => <Cell key={entry.label} fill={entry.positive ? '#86efac' : '#fca5a5'} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <strong className="improvement-value">{improvement === null ? '—' : `${improvement > 0 ? '+' : ''}${improvement.toFixed(1)}%`}</strong>
              <span className="improvement-caption">{improvement !== null && improvement >= 0 ? 'less time than naive' : 'relative measured time change'}</span>
            </article>

            <article className="chart-panel chart-panel--trend">
              <div className="chart-panel__heading"><div><span className="section-kicker">YOUR RUN HISTORY</span><h3>Dataset size vs. execution time</h3></div><span className="chart-unit">milliseconds</span></div>
              {trendData.length > 1 ? (
                <ResponsiveContainer width="100%" height={290}>
                  <LineChart data={trendData} margin={{ top: 10, right: 18, bottom: 2, left: 5 }}>
                    <CartesianGrid stroke="#eef0f6" strokeDasharray="4 4" vertical={false} />
                    <XAxis dataKey="sizeLabel" axisLine={false} tickLine={false} tick={{ fill: '#7a8296', fontSize: 11 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#7a8296', fontSize: 11 }} />
                    <Tooltip formatter={(value) => [`${Number(value).toFixed(3)} ms`]} labelFormatter={(label) => `${label} products`} />
                    <Legend />
                    <Line type="monotone" dataKey="Naive" stroke={colors.naive} strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                    <Line type="monotone" dataKey="Two-pointer" stroke={colors.optimized} strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <ChartEmpty />
              )}
              <p className="chart-footnote">Trend points appear as you run more dataset sizes for this scenario.</p>
            </article>
          </section>
          <p className="benchmark-integrity"><CheckMark /> Both implementations found {latest.naive.found ? 'a valid pair' : 'no pair'}; agreement: {latest.implementationsAgree ? 'yes' : 'no'}.</p>
        </>
      ) : (
        <section className="benchmark-first-run">
          <div className="benchmark-first-run__mark"><BarChart3 size={23} /></div>
          <span className="section-kicker">NO RESULTS YET</span>
          <h2>Let’s measure it on your machine.</h2>
          <p>Choose a dataset size and scenario above. We’ll show only measurements returned by the real benchmark API—no sample or estimated chart values.</p>
        </section>
      )}
    </main>
  );
}

function CheckMark() {
  return <span className="integrity-dot" aria-hidden="true">✓</span>;
}
