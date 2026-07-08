/* Albania HDR 2010 — Premium React Dashboard */
const { useState, useEffect, useRef, useMemo } = React;
const e = React.createElement;

const THEME_COLORS = {
  education: '#3b82f6', health: '#ef4444', inequality: '#f59e0b',
  economy: '#10b981', gender: '#8b5cf6', climate: '#06b6d4', employment: '#ec4899',
};
const MODEL_COLORS = ['#3b82f6', '#8b5cf6', '#f59e0b'];
const REGION_COLORS = { Tirana: '#3b82f6', Coast: '#10b981', Central: '#f59e0b', Mountainous: '#ef4444', Total: '#8b5cf6' };

const NAV = [
  { id: 'overview', label: 'Overview', desc: 'Executive summary & KPIs', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { id: 'themes', label: 'Themes', desc: 'Topic distribution analysis', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
  { id: 'trends', label: 'Trends', desc: 'Regional HDI & HPI trends', icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6' },
  { id: 'models', label: 'LLM Models', desc: 'Cross-model comparison', icon: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
  { id: 'evaluation', label: 'Evaluation', desc: 'Quality scores & chapters', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
];

const KPI_META = [
  { key: 'life', label: 'Life Expectancy', icon: '❤️', color: 'from-rose-500 to-pink-600', border: 'border-rose-200' },
  { key: 'lit', label: 'Literacy Rate', icon: '📚', color: 'from-blue-500 to-indigo-600', border: 'border-blue-200' },
  { key: 'gni', label: 'GNI per Capita', icon: '💰', color: 'from-emerald-500 to-teal-600', border: 'border-emerald-200' },
  { key: 'pop', label: 'Population', icon: '👥', color: 'from-violet-500 to-purple-600', border: 'border-violet-200' },
  { key: 'eval', label: 'Quality Score', icon: '⭐', color: 'from-amber-500 to-orange-600', border: 'border-amber-200' },
];

const shortModel = (n) => (n || '').split(':')[0];

Chart.defaults.font.family = "'Plus Jakarta Sans', system-ui, sans-serif";
Chart.defaults.color = '#64748b';

function showError(err) {
  const box = document.getElementById('error-box');
  const text = document.getElementById('error-text');
  if (box && text) { text.textContent = String(err.stack || err); box.classList.remove('hidden'); }
}
window.addEventListener('error', (ev) => showError(ev.error || ev.message));

async function loadData() {
  const files = ['key_results.json','chapter_summaries.json','theme_distribution.json',
    'strengths_challenges.json','numerical_indicators.json','model_comparison.json',
    'model_comparison_analysis.json','pipeline_metadata.json','evaluations.json','regional_data.json'];
  const out = {};
  await Promise.all(files.map(async (f) => {
    try { const r = await fetch('data/' + f); out[f] = r.ok ? await r.json() : null; } catch { out[f] = null; }
  }));
  return {
    keyResults: out['key_results.json'], chapterSummaries: out['chapter_summaries.json'],
    themeDistribution: out['theme_distribution.json'], strengthsChallenges: out['strengths_challenges.json'],
    indicators: out['numerical_indicators.json'], modelComparison: out['model_comparison.json'],
    modelAnalysis: out['model_comparison_analysis.json'], metadata: out['pipeline_metadata.json'],
    evaluations: out['evaluations.json'], regionalData: out['regional_data.json'],
  };
}

function useChart(renderFn, deps) {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);
  useEffect(() => {
    if (!canvasRef.current) return;
    if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null; }
    chartRef.current = renderFn(canvasRef.current);
    return () => { if (chartRef.current) chartRef.current.destroy(); };
  }, deps);
  return canvasRef;
}

function Icon({ path, className }) {
  return e('svg', { className: className || 'w-5 h-5', fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', strokeWidth: 2 },
    e('path', { strokeLinecap: 'round', strokeLinejoin: 'round', d: path }));
}

function Card({ title, subtitle, children, action, className }) {
  return e('div', { className: 'card-shine rounded-2xl border border-slate-200/80 dark:border-slate-700/60 shadow-sm hover:shadow-md transition-shadow duration-300 ' + (className || '') },
    (title || action) && e('div', { className: 'flex items-start justify-between px-6 pt-5 pb-2' },
      e('div', null,
        title && e('h3', { className: 'text-base font-bold text-slate-800 dark:text-white' }, title),
        subtitle && e('p', { className: 'text-xs text-slate-400 mt-0.5' }, subtitle)
      ),
      action
    ),
    e('div', { className: 'px-6 pb-6' }, children)
  );
}

function ToggleGroup({ options, value, onChange }) {
  return e('div', { className: 'flex gap-1 bg-slate-100 dark:bg-slate-800 rounded-xl p-1' },
    options.map(o => e('button', {
      key: o.id, onClick: () => onChange(o.id),
      className: 'px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 ' +
        (value === o.id ? 'bg-white dark:bg-slate-700 shadow-sm text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-700'),
    }, o.label))
  );
}

function Pill({ active, onClick, children, color }) {
  return e('button', {
    onClick, className: 'px-3.5 py-1.5 text-xs font-semibold rounded-full border transition-all duration-200 ' +
      (active ? 'text-white border-transparent shadow-sm scale-105' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-500 hover:border-blue-300'),
    style: active && color ? { backgroundColor: color } : {},
  }, children);
}

/* ── Sidebar ── */
function Sidebar({ page, setPage, metadata, dark, setDark, collapsed, setCollapsed }) {
  return e('aside', {
    className: 'fixed left-0 top-0 h-screen sidebar-gradient text-white flex flex-col z-50 transition-all duration-300 ' +
      (collapsed ? 'w-[72px]' : 'w-[260px]'),
  },
    e('div', { className: 'px-4 py-5 border-b border-white/10' },
      e('div', { className: 'flex items-center gap-3' },
        e('div', { className: 'w-10 h-10 rounded-xl bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-lg font-bold shadow-lg nav-glow shrink-0' }, '🇦🇱'),
        !collapsed && e('div', null,
          e('h1', { className: 'text-sm font-extrabold tracking-tight' }, 'Albania HDR'),
          e('p', { className: 'text-[10px] text-slate-400 uppercase tracking-widest' }, 'NHDR 2010 Intelligence')
        )
      )
    ),
    e('nav', { className: 'flex-1 px-3 py-4 space-y-1' },
      NAV.map(item => e('button', {
        key: item.id, onClick: () => setPage(item.id), title: collapsed ? item.label : '',
        className: 'flex items-center gap-3 w-full px-3 py-3 rounded-xl text-sm font-medium transition-all duration-200 ' +
          (page === item.id ? 'bg-blue-600/90 text-white nav-glow' : 'text-slate-400 hover:bg-white/5 hover:text-white'),
      },
        e(Icon, { path: item.icon, className: 'w-5 h-5 shrink-0' }),
        !collapsed && e('div', { className: 'text-left' },
          e('span', { className: 'block' }, item.label),
          page === item.id && e('span', { className: 'text-[10px] text-blue-200' }, item.desc)
        )
      ))
    ),
    e('div', { className: 'px-3 py-4 border-t border-white/10 space-y-2' },
      e('button', {
        onClick: () => setDark(!dark),
        className: 'flex items-center gap-3 w-full px-3 py-2 rounded-xl text-xs text-slate-400 hover:bg-white/5 hover:text-white transition',
      }, dark ? '☀️' : '🌙', !collapsed && (dark ? 'Light Mode' : 'Dark Mode')),
      e('button', {
        onClick: () => setCollapsed(!collapsed),
        className: 'flex items-center gap-3 w-full px-3 py-2 rounded-xl text-xs text-slate-400 hover:bg-white/5 transition',
      }, collapsed ? '→' : '←', !collapsed && 'Collapse'),
      !collapsed && e('div', { className: 'px-3 pt-2 text-[10px] text-slate-500' },
        e('p', null, 'Extractor: ' + shortModel(metadata?.extractor_model)),
        e('p', { className: 'mt-0.5' }, 'Evaluator: mistral')
      )
    )
  );
}

/* ── Hero Banner ── */
function HeroBanner({ metadata }) {
  return e('div', { className: 'gradient-hero rounded-2xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden' },
    e('div', { className: 'absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3' }),
    e('div', { className: 'absolute bottom-0 left-1/2 w-48 h-48 bg-white/5 rounded-full translate-y-1/2' }),
    e('div', { className: 'relative z-10' },
      e('div', { className: 'flex flex-wrap items-center gap-2 mb-3' },
        e('span', { className: 'px-2.5 py-1 bg-white/20 rounded-full text-[10px] font-bold uppercase tracking-wider' }, 'UNDP Report'),
        e('span', { className: 'px-2.5 py-1 bg-white/20 rounded-full text-[10px] font-bold uppercase tracking-wider' }, 'Local LLM Pipeline')
      ),
      e('h2', { className: 'text-2xl md:text-3xl font-extrabold tracking-tight' }, 'Capacity Development & EU Integration'),
      e('p', { className: 'text-blue-100 text-sm mt-2 max-w-2xl leading-relaxed' },
        'AI-extracted development intelligence from Albania\'s 2010 National Human Development Report. ' +
        'Powered by Llama 3.1 extraction and Mistral evaluation.'
      ),
      e('div', { className: 'flex flex-wrap gap-4 mt-5' },
        e('div', { className: 'bg-white/10 backdrop-blur rounded-xl px-4 py-2' },
          e('p', { className: 'text-[10px] text-blue-200 uppercase' }, 'Chapters'),
          e('p', { className: 'text-lg font-bold' }, metadata?.chapters_processed || 8)
        ),
        e('div', { className: 'bg-white/10 backdrop-blur rounded-xl px-4 py-2' },
          e('p', { className: 'text-[10px] text-blue-200 uppercase' }, 'Chunks Analysed'),
          e('p', { className: 'text-lg font-bold' }, metadata?.chunks_processed || '—')
        ),
        e('div', { className: 'bg-white/10 backdrop-blur rounded-xl px-4 py-2' },
          e('p', { className: 'text-[10px] text-blue-200 uppercase' }, 'LLM Models'),
          e('p', { className: 'text-lg font-bold' }, '3')
        )
      )
    )
  );
}

/* ── KPI Cards ── */
function KpiCards({ indicators, evaluations }) {
  const ind = indicators?.indicators || {};
  const scores = evaluations ? Object.values(evaluations).map(v => v.overall_score) : [];
  const avg = scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : '—';
  const values = [
    ind.life_expectancy_years ? ind.life_expectancy_years + ' yrs' : '—',
    ind.literacy_rate_percent ? ind.literacy_rate_percent + '%' : '—',
    ind.gni_per_capita_ppp_usd ? '$' + ind.gni_per_capita_ppp_usd.toLocaleString() : '—',
    ind.population ? (ind.population / 1e6).toFixed(1) + 'M' : '—',
    avg + '/5',
  ];

  return e('div', { className: 'grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4' },
    KPI_META.map((m, i) => e('div', {
      key: m.key,
      className: 'group relative bg-white dark:bg-slate-900 rounded-2xl border ' + m.border + ' dark:border-slate-700 p-4 kpi-glow transition-all duration-300 overflow-hidden',
    },
      e('div', { className: 'absolute top-0 left-0 w-1 h-full bg-gradient-to-b ' + m.color }),
      e('div', { className: 'flex items-center justify-between mb-2' },
        e('span', { className: 'text-lg' }, m.icon),
        e('span', { className: 'text-[10px] font-bold text-slate-400 uppercase tracking-wider' }, m.label)
      ),
      e('p', { className: 'text-2xl font-extrabold text-slate-900 dark:text-white' }, values[i])
    ))
  );
}

/* ── Theme Chart ── */
function ThemeChart({ themeData }) {
  const [chartType, setChartType] = useState('bar');
  const [selected, setSelected] = useState(null);
  const dist = themeData?.theme_distribution || {};
  const total = Object.values(dist).reduce((a, b) => a + b, 0);
  const data = Object.entries(dist).map(([k, v]) => ({
    key: k, theme: k.charAt(0).toUpperCase() + k.slice(1), count: v,
    color: THEME_COLORS[k] || '#64748b', pct: total ? Math.round(v / total * 100) : 0,
  }));
  const evidence = (themeData?.chunk_details || []).filter(c => selected && c.theme_counts?.[selected] > 0);

  const canvasRef = useChart((canvas) => {
    const labels = data.map(d => d.theme);
    const values = data.map(d => d.count);
    const colors = data.map(d => selected && selected !== d.key ? d.color + '44' : d.color);
    const opts = {
      responsive: true, maintainAspectRatio: false,
      onClick: (_, els) => { if (els[0]) setSelected(data[els[0].index].key); },
      plugins: { legend: { display: chartType === 'pie', position: 'right', labels: { boxWidth: 12, font: { size: 11, weight: '600' } } } },
      animation: { duration: 600, easing: 'easeOutQuart' },
    };
    if (chartType === 'pie') {
      return new Chart(canvas, { type: 'doughnut', data: { labels, datasets: [{ data: values, backgroundColor: colors, borderWidth: 3, borderColor: '#fff', hoverOffset: 8 }] }, options: opts });
    }
    return new Chart(canvas, {
      type: 'bar', data: { labels, datasets: [{ data: values, backgroundColor: colors, borderRadius: 8, borderSkipped: false }] },
      options: { ...opts, scales: { x: { grid: { display: false } }, y: { beginAtZero: true, ticks: { stepSize: 1 }, grid: { color: '#f1f5f9' } } } },
    });
  }, [chartType, selected, themeData]);

  return e(Card, {
    title: 'Thematic Distribution', subtitle: total + ' theme mentions across ' + (themeData?.chunks_analysed || 0) + ' chunks — click to explore',
    action: e(ToggleGroup, { options: [{ id: 'bar', label: 'Bar' }, { id: 'pie', label: 'Donut' }], value: chartType, onChange: setChartType }),
  },
    e('div', { className: 'grid grid-cols-1 lg:grid-cols-5 gap-5' },
      e('div', { className: 'lg:col-span-3 h-80 relative' }, e('canvas', { ref: canvasRef })),
      e('div', { className: 'lg:col-span-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 overflow-y-auto max-h-80' },
        e('h4', { className: 'text-sm font-bold text-slate-700 dark:text-slate-200 mb-3 flex items-center gap-2' },
          e('span', { className: 'w-2 h-2 rounded-full bg-blue-500 animate-pulse-soft' }),
          selected ? selected.charAt(0).toUpperCase() + selected.slice(1) + ' — Evidence' : 'Drill-down Panel'
        ),
        selected && e('p', { className: 'text-xs text-slate-400 mb-3' }, data.find(d => d.key === selected)?.pct + '% of theme mentions'),
        evidence.length ? evidence.map(c => e('div', { key: c.chunk_id, className: 'mb-3 p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-700' },
          e('span', { className: 'text-[10px] font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded-full' }, 'Chunk ' + c.chunk_id),
          e('p', { className: 'text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed' }, Object.values(c.evidence || {}).join(' '))
        )) : e('p', { className: 'text-xs text-slate-400 italic' }, 'Click any bar or donut segment to view supporting text from the report.')
      )
    )
  );
}

/* ── Trend Chart ── */
function TrendChart({ regionalData }) {
  const [metric, setMetric] = useState('hdi');
  const [regions, setRegions] = useState(['Total', 'Tirana', 'Mountainous']);
  const allRegions = [...new Set((regionalData?.regional_hdi || []).map(d => d.region))];
  const source = metric === 'hdi' ? regionalData?.regional_hdi : regionalData?.regional_hpi;
  const years = [...new Set((source || []).map(d => d.year))].sort();

  const canvasRef = useChart((canvas) => {
    const datasets = regions.map(r => ({
      label: r,
      data: years.map(y => { const pt = (source || []).find(d => d.region === r && d.year === y); return pt ? (metric === 'hdi' ? pt.hdi : pt.hpi1) : null; }),
      borderColor: REGION_COLORS[r], backgroundColor: REGION_COLORS[r] + '18',
      tension: 0.35, fill: true, pointRadius: 6, pointHoverRadius: 9, pointBorderWidth: 2, pointBackgroundColor: '#fff',
    }));
    return new Chart(canvas, {
      type: 'line', data: { labels: years, datasets },
      options: {
        responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
        plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, padding: 16, font: { weight: '600' } } } },
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: metric !== 'hdi', grid: { color: '#f1f5f9' } },
        },
        animation: { duration: 800 },
      },
    });
  }, [metric, regions, regionalData]);

  return e(Card, {
    title: 'Regional Development Trends', subtitle: 'HDI & HPI-1 by region (2002–2008)',
    action: e(ToggleGroup, { options: [{ id: 'hdi', label: 'HDI Index' }, { id: 'hpi', label: 'HPI-1' }], value: metric, onChange: setMetric }),
  },
    e('div', { className: 'flex flex-wrap gap-2 mb-5' },
      allRegions.map(r => e(Pill, { key: r, active: regions.includes(r), color: REGION_COLORS[r], onClick: () => setRegions(p => p.includes(r) ? (p.length > 1 ? p.filter(x => x !== r) : p) : [...p, r]) }, r))
    ),
    e('div', { className: 'h-[340px] relative' }, e('canvas', { ref: canvasRef }))
  );
}

/* ── Regional Bar (overview) ── */
function RegionalBar({ regionalData }) {
  const canvasRef = useChart((canvas) => {
    const data08 = (regionalData?.regional_hdi || []).filter(d => d.year === 2008 && d.region !== 'Total');
    return new Chart(canvas, {
      type: 'bar',
      data: {
        labels: data08.map(d => d.region),
        datasets: [{ data: data08.map(d => d.hdi), backgroundColor: data08.map(d => REGION_COLORS[d.region]), borderRadius: 10, borderSkipped: false }],
      },
      options: {
        responsive: true, maintainAspectRatio: false, indexAxis: 'y',
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => 'HDI: ' + ctx.raw } } },
        scales: { x: { min: 0.6, max: 0.85, grid: { color: '#f1f5f9' } }, y: { grid: { display: false } } },
        animation: { duration: 700 },
      },
    });
  }, [regionalData]);

  return e(Card, { title: 'HDI by Region (2008)', subtitle: 'Sub-national human development comparison' },
    e('div', { className: 'h-64 relative' }, e('canvas', { ref: canvasRef }))
  );
}

/* ── Model Comparison ── */
const INDS = {
  life_expectancy_years: { l: 'Life Expectancy', m: 85 },
  literacy_rate_percent: { l: 'Literacy %', m: 100 },
  mean_years_schooling: { l: 'Mean Schooling', m: 15 },
  gni_per_capita_ppp_usd: { l: 'GNI/Capita', m: 20000 },
  enrolment_rate_percent: { l: 'Enrolment %', m: 100 },
};

function ModelComparison({ modelComparison, modelAnalysis }) {
  const models = Object.keys(modelComparison?.model_outputs || {});
  const [sel, setSel] = useState(models);
  const [view, setView] = useState('bar');
  const avv = modelAnalysis?.accuracy_vs_verbosity || {};

  const canvasRef = useChart((canvas) => {
    const labelKeys = Object.entries(INDS).filter(([k]) => sel.some(m => modelComparison?.model_outputs?.[m]?.indicators?.[k] != null));
    const labels = labelKeys.map(([, v]) => v.l);
    if (view === 'radar') {
      return new Chart(canvas, {
        type: 'radar',
        data: { labels, datasets: sel.map((m, i) => ({
          label: shortModel(m),
          data: labelKeys.map(([k, v]) => { const raw = modelComparison?.model_outputs?.[m]?.indicators?.[k]; return raw != null ? Math.min(raw / v.m, 1) : 0; }),
          borderColor: MODEL_COLORS[i % 3], backgroundColor: MODEL_COLORS[i % 3] + '25', pointRadius: 5, borderWidth: 2,
        })) },
        options: { responsive: true, maintainAspectRatio: false, scales: { r: { min: 0, max: 1, ticks: { display: false }, grid: { color: '#e2e8f0' } } } },
      });
    }
    return new Chart(canvas, {
      type: 'bar',
      data: { labels, datasets: sel.map((m, i) => ({
        label: shortModel(m), data: labelKeys.map(([k]) => modelComparison?.model_outputs?.[m]?.indicators?.[k] ?? null),
        backgroundColor: MODEL_COLORS[i % 3], borderRadius: 6,
      })) },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } }, scales: { y: { beginAtZero: true } } },
    });
  }, [sel, view, modelComparison]);

  return e('div', { className: 'space-y-5' },
    e('div', { className: 'grid grid-cols-1 md:grid-cols-4 gap-4' },
      [
        { t: 'Most Stable', v: shortModel(modelAnalysis?.most_stable_model), c: 'from-blue-500 to-blue-700' },
        { t: 'Richest Output', v: shortModel(modelAnalysis?.richest_thematic_model), c: 'from-violet-500 to-purple-700' },
      ].map(c => e('div', { key: c.t, className: 'rounded-2xl p-5 text-white bg-gradient-to-br shadow-lg ' + c.c },
        e('p', { className: 'text-[10px] uppercase tracking-widest opacity-80' }, c.t),
        e('p', { className: 'text-xl font-extrabold mt-1' }, c.v || '—')
      )),
      modelAnalysis?.summary && e('div', { className: 'md:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5' },
        e('p', { className: 'text-[10px] uppercase tracking-widest text-slate-400' }, 'Cross-LLM Analysis'),
        e('p', { className: 'text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed' }, modelAnalysis.summary)
      )
    ),
    Object.keys(avv).length > 0 && e('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-4' },
      Object.entries(avv).map(([model, scores], i) => e('div', { key: model, className: 'bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 p-4' },
        e('p', { className: 'text-sm font-bold', style: { color: MODEL_COLORS[i % 3] } }, shortModel(model)),
        e('div', { className: 'grid grid-cols-2 gap-3 mt-3' },
          e('div', null, e('p', { className: 'text-[10px] text-slate-400 uppercase' }, 'Accuracy'), e('p', { className: 'text-2xl font-extrabold text-emerald-600' }, scores.accuracy_score + '/5')),
          e('div', null, e('p', { className: 'text-[10px] text-slate-400 uppercase' }, 'Verbosity'), e('p', { className: 'text-2xl font-extrabold text-amber-600' }, scores.verbosity_score + '/5'))
        )
      ))
    ),
    e(Card, {
      title: 'Indicator Extraction Comparison', subtitle: 'Toggle models and chart type',
      action: e(ToggleGroup, { options: [{ id: 'bar', label: 'Grouped Bar' }, { id: 'radar', label: 'Radar' }], value: view, onChange: setView }),
    },
      e('div', { className: 'flex flex-wrap gap-2 mb-5' },
        models.map((m, i) => e(Pill, { key: m, active: sel.includes(m), color: MODEL_COLORS[i % 3],
          onClick: () => setSel(p => p.includes(m) ? (p.length > 1 ? p.filter(x => x !== m) : p) : [...p, m]) }, shortModel(m)))
      ),
      e('div', { className: 'h-[400px] relative' }, e('canvas', { ref: canvasRef }))
    )
  );
}

/* ── Eval Heatmap ── */
function EvalHeatmap({ evaluations }) {
  const tasks = Object.keys(evaluations || {});
  const dims = ['consistency', 'completeness', 'factual_alignment'];
  const canvasRef = useChart((canvas) => {
    const labels = tasks.map(t => t.replace(/_/g, ' '));
    return new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: dims.map((d, i) => ({
          label: d.replace(/_/g, ' '),
          data: tasks.map(t => evaluations[t]?.scores?.[d] || 0),
          backgroundColor: ['#3b82f6', '#8b5cf6', '#10b981'][i],
          borderRadius: 4,
        })),
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: 'bottom' } },
        scales: { y: { min: 0, max: 5, ticks: { stepSize: 1 } } },
      },
    });
  }, [evaluations]);

  return e(Card, { title: 'Evaluation Score Matrix', subtitle: 'Mistral evaluator — consistency, completeness, factual alignment' },
    e('div', { className: 'h-72 relative' }, e('canvas', { ref: canvasRef }))
  );
}

/* ── Insights ── */
function Insights({ strengthsChallenges, keyResults }) {
  return e('div', { className: 'grid grid-cols-1 lg:grid-cols-2 gap-5' },
    e(Card, { title: 'Key Strengths', subtitle: (strengthsChallenges?.strengths?.length || 0) + ' identified by LLM' },
      e('div', { className: 'space-y-2.5' },
        (strengthsChallenges?.strengths || []).map((s, i) => e('div', { key: i, className: 'flex gap-3 p-3.5 bg-gradient-to-r from-emerald-50 to-transparent dark:from-emerald-900/20 rounded-xl border border-emerald-100 dark:border-emerald-800/30 hover:shadow-sm transition' },
          e('span', { className: 'text-emerald-500 font-bold text-sm shrink-0' }, String(i + 1).padStart(2, '0')),
          e('p', { className: 'text-sm text-emerald-900 dark:text-emerald-200' }, s)
        ))
      )
    ),
    e(Card, { title: 'Key Challenges', subtitle: (strengthsChallenges?.challenges?.length || 0) + ' identified by LLM' },
      e('div', { className: 'space-y-2.5' },
        (strengthsChallenges?.challenges || []).map((c, i) => e('div', { key: i, className: 'flex gap-3 p-3.5 bg-gradient-to-r from-amber-50 to-transparent dark:from-amber-900/20 rounded-xl border border-amber-100 dark:border-amber-800/30 hover:shadow-sm transition' },
          e('span', { className: 'text-amber-500 font-bold text-sm shrink-0' }, String(i + 1).padStart(2, '0')),
          e('p', { className: 'text-sm text-amber-900 dark:text-amber-200' }, c)
        ))
      )
    ),
    keyResults?.key_results && e('div', { className: 'lg:col-span-2' },
      e(Card, { title: 'Executive Highlights', subtitle: 'Top findings from the full NHDR 2010 report' },
        e('div', { className: 'grid grid-cols-1 md:grid-cols-2 gap-3' },
          keyResults.key_results.map((b, i) => e('div', { key: i, className: 'p-4 rounded-xl border border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30 hover:border-blue-200 dark:hover:border-blue-700 transition group' },
            e('span', { className: 'inline-block w-6 h-6 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-blue-600 text-xs font-bold flex items-center justify-center mb-2' }, i + 1),
            e('p', { className: 'text-sm text-slate-600 dark:text-slate-300 leading-relaxed' }, b)
          ))
        )
      )
    )
  );
}

/* ── Evaluation Page ── */
function Evaluation({ evaluations, chapterSummaries }) {
  const tasks = Object.keys(evaluations || {});
  const [task, setTask] = useState(tasks[0] || '');
  const [search, setSearch] = useState('');
  const active = evaluations?.[task];
  const scoreColor = s => s >= 4.5 ? 'text-emerald-500' : s >= 3.5 ? 'text-amber-500' : 'text-red-500';
  const scoreBg = s => s >= 4.5 ? 'from-emerald-500 to-teal-600' : s >= 3.5 ? 'from-amber-500 to-orange-600' : 'from-red-500 to-rose-600';
  const chapters = (chapterSummaries || []).filter(c =>
    !search || (c.summary || '').toLowerCase().includes(search.toLowerCase()) || (c.chapter || '').toLowerCase().includes(search.toLowerCase())
  );

  return e('div', { className: 'space-y-5' },
    e(EvalHeatmap, { evaluations }),
    e(Card, { title: 'Task Detail', subtitle: 'Select a task to inspect evaluator feedback' },
      e('div', { className: 'flex flex-wrap gap-2 mb-5' },
        tasks.map(t => e('button', {
          key: t, onClick: () => setTask(t),
          className: 'px-4 py-2 text-xs font-semibold rounded-xl border transition-all ' +
            (task === t ? 'bg-blue-600 text-white border-blue-600 shadow-md' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-600 text-slate-500'),
        }, t.replace(/_/g, ' '), ' ',
          e('span', { className: 'font-extrabold ' + (task === t ? 'text-blue-200' : scoreColor(evaluations[t]?.overall_score)) },
            evaluations[t]?.overall_score?.toFixed(1))
        ))
      ),
      active && e('div', { className: 'grid grid-cols-1 md:grid-cols-3 gap-4' },
        Object.entries(active.scores || {}).map(([d, s]) => e('div', { key: d, className: 'relative rounded-2xl overflow-hidden' },
          e('div', { className: 'absolute inset-0 bg-gradient-to-br opacity-10 ' + scoreBg(s) }),
          e('div', { className: 'relative p-5 text-center' },
            e('p', { className: 'text-[10px] font-bold text-slate-400 uppercase tracking-widest' }, d.replace(/_/g, ' ')),
            e('p', { className: 'text-4xl font-extrabold mt-1 ' + scoreColor(s) }, s),
            e('p', { className: 'text-xs text-slate-400' }, 'out of 5'),
            e('div', { className: 'mt-3 h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden' },
              e('div', { className: 'h-full rounded-full bg-gradient-to-r ' + scoreBg(s), style: { width: (s / 5 * 100) + '%' } })
            )
          )
        ))
      ),
      active?.issues?.length > 0 && e('div', { className: 'mt-4 p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-100 dark:border-red-800/30' },
        e('p', { className: 'text-xs font-bold text-red-600 uppercase mb-2' }, 'Issues Found'),
        active.issues.map((issue, i) => e('p', { key: i, className: 'text-sm text-red-700 dark:text-red-300' }, '• ' + issue))
      )
    ),
    e(Card, {
      title: 'Chapter Summaries', subtitle: chapters.length + ' chapters',
      action: e('div', { className: 'relative' },
        e('input', { value: search, onChange: ev => setSearch(ev.target.value), placeholder: 'Search chapters...',
          className: 'pl-9 pr-4 py-2 text-sm border border-slate-200 dark:border-slate-600 dark:bg-slate-800 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 w-52' }),
        e('span', { className: 'absolute left-3 top-2.5 text-slate-400 text-sm' }, '🔍')
      ),
    },
      e('div', { className: 'space-y-3 max-h-[420px] overflow-y-auto pr-1' },
        chapters.map((ch, i) => e('div', { key: i, className: 'p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 hover:border-blue-200 dark:hover:border-blue-700 transition' },
          e('div', { className: 'flex justify-between items-center mb-2' },
            e('span', { className: 'text-sm font-bold text-slate-800 dark:text-white' }, ch.chapter),
            e('span', { className: 'text-[10px] font-bold bg-blue-100 dark:bg-blue-900/40 text-blue-600 px-2.5 py-1 rounded-full' }, (ch.word_count || '—') + ' words')
          ),
          e('p', { className: 'text-sm text-slate-500 dark:text-slate-400 leading-relaxed' }, ch.summary)
        ))
      )
    )
  );
}

/* ── Header ── */
function Header({ page, dark }) {
  const item = NAV.find(n => n.id === page);
  return e('header', { className: 'sticky top-0 z-40 glass border-b border-slate-200/60 dark:border-slate-700/60 px-6 md:px-8 py-4' },
    e('div', { className: 'flex justify-between items-center' },
      e('div', null,
        e('h2', { className: 'text-xl font-extrabold text-slate-900 dark:text-white tracking-tight' }, item?.label || 'Dashboard'),
        e('p', { className: 'text-xs text-slate-400 mt-0.5' }, item?.desc)
      ),
      e('div', { className: 'flex items-center gap-2' },
        e('span', { className: 'hidden sm:inline text-[10px] font-bold bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 px-3 py-1.5 rounded-full' }, 'Llama 3.1 + Mistral'),
        e('span', { className: 'text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 px-3 py-1.5 rounded-full flex items-center gap-1' },
          e('span', { className: 'w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-soft' }), 'Live')
      )
    )
  );
}

/* ── Loading ── */
function LoadingScreen() {
  return e('div', { className: 'min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950' },
    e('div', { className: 'text-center' },
      e('div', { className: 'w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-2xl mx-auto mb-5 shadow-xl animate-pulse-soft' }, '🇦🇱'),
      e('p', { className: 'text-sm font-semibold text-slate-600 dark:text-slate-300' }, 'Loading Development Intelligence...'),
      e('div', { className: 'w-48 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mt-4 mx-auto overflow-hidden' },
        e('div', { className: 'h-full w-1/2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full animate-pulse' })
      )
    )
  );
}

/* ── Main App ── */
function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState('overview');
  const [dark, setDark] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => { document.documentElement.classList.toggle('dark', dark); }, [dark]);
  useEffect(() => { loadData().then(setData).catch(showError).finally(() => setLoading(false)); }, []);

  if (loading) return e(LoadingScreen);
  if (!data?.keyResults) return e('div', { className: 'min-h-screen flex items-center justify-center' },
    e('div', { className: 'card-shine rounded-2xl p-10 max-w-md text-center border' },
      e('p', { className: 'text-red-500 font-bold text-lg' }, '⚠ Data Not Found'),
      e('p', { className: 'text-sm text-slate-500 mt-3' }, 'Run: python prepare_dashboard_data.py')
    )
  );

  const ml = collapsed ? 'ml-[72px]' : 'ml-[260px]';

  return e('div', { className: 'min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors' },
    e(Sidebar, { page, setPage, metadata: data.metadata, dark, setDark, collapsed, setCollapsed }),
    e('main', { className: ml + ' transition-all duration-300' },
      e(Header, { page, dark }),
      e('div', { className: 'p-6 md:p-8 space-y-6 page-enter' },
        page === 'overview' && e(HeroBanner, { metadata: data.metadata }),
        (page === 'overview' || page === 'themes') && e(KpiCards, { indicators: data.indicators, evaluations: data.evaluations }),
        page === 'overview' && e(React.Fragment, null,
          e(Insights, { strengthsChallenges: data.strengthsChallenges, keyResults: data.keyResults }),
          e('div', { className: 'grid grid-cols-1 xl:grid-cols-2 gap-6' },
            e(ThemeChart, { themeData: data.themeDistribution }),
            e(TrendChart, { regionalData: data.regionalData })
          ),
          e(RegionalBar, { regionalData: data.regionalData })
        ),
        page === 'themes' && e(ThemeChart, { themeData: data.themeDistribution }),
        page === 'trends' && e('div', { className: 'space-y-6' },
          e(TrendChart, { regionalData: data.regionalData }),
          e(RegionalBar, { regionalData: data.regionalData })
        ),
        page === 'models' && e(ModelComparison, { modelComparison: data.modelComparison, modelAnalysis: data.modelAnalysis }),
        page === 'evaluation' && e(Evaluation, { evaluations: data.evaluations, chapterSummaries: data.chapterSummaries })
      ),
      e('footer', { className: 'px-8 py-4 text-center text-[10px] text-slate-400 border-t border-slate-100 dark:border-slate-800' },
        'Albania National Human Development Report 2010 — AI Extraction Dashboard — UNDP'
      )
    )
  );
}

try {
  ReactDOM.createRoot(document.getElementById('root')).render(e(App));
} catch (err) { showError(err); }
