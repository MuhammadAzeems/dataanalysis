const { useState, useEffect, useMemo } = React;
const {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} = Recharts;

const THEME_COLORS = {
  education: '#3b82f6', health: '#ef4444', inequality: '#f59e0b',
  economy: '#10b981', gender: '#8b5cf6', climate: '#06b6d4', employment: '#ec4899',
};
const MODEL_COLORS = ['#3b82f6', '#8b5cf6', '#f59e0b'];
const REGION_COLORS = {
  Tirana: '#3b82f6', Coast: '#10b981', Central: '#f59e0b',
  Mountainous: '#ef4444', Total: '#8b5cf6',
};

const shortModel = (n) => (n || '').split(':')[0];

async function loadData() {
  const files = [
    'key_results.json', 'chapter_summaries.json', 'theme_distribution.json',
    'strengths_challenges.json', 'numerical_indicators.json', 'demographic_trends.json',
    'model_comparison.json', 'model_comparison_analysis.json', 'pipeline_metadata.json',
    'evaluations.json', 'regional_data.json',
  ];
  const out = {};
  await Promise.all(files.map(async (f) => {
    try { const r = await fetch(`data/${f}`); out[f] = r.ok ? await r.json() : null; }
    catch { out[f] = null; }
  }));
  return {
    keyResults: out['key_results.json'],
    chapterSummaries: out['chapter_summaries.json'],
    themeDistribution: out['theme_distribution.json'],
    strengthsChallenges: out['strengths_challenges.json'],
    indicators: out['numerical_indicators.json'],
    modelComparison: out['model_comparison.json'],
    modelAnalysis: out['model_comparison_analysis.json'],
    metadata: out['pipeline_metadata.json'],
    evaluations: out['evaluations.json'],
    regionalData: out['regional_data.json'],
  };
}

/* ── Sidebar ── */
function Sidebar({ page, setPage, metadata }) {
  const nav = [
    { id: 'overview', label: 'Overview', icon: '◉' },
    { id: 'themes', label: 'Themes', icon: '▦' },
    { id: 'trends', label: 'Trends', icon: '↗' },
    { id: 'models', label: 'Models', icon: '⇄' },
    { id: 'evaluation', label: 'Evaluation', icon: '✓' },
  ];
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-sidebar text-white flex flex-col z-50">
      <div className="px-5 py-6 border-b border-slate-700">
        <h1 className="text-sm font-bold">🇦🇱 Albania HDR</h1>
        <p className="text-xs text-slate-400 mt-1">Development Intelligence 2010</p>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {nav.map(({ id, label, icon }) => (
          <button key={id} onClick={() => setPage(id)}
            className={`nav-btn ${page === id ? 'nav-active' : 'nav-inactive'}`}>
            <span>{icon}</span>{label}
          </button>
        ))}
      </nav>
      <div className="px-5 py-4 border-t border-slate-700 text-xs text-slate-400">
        <p>Extractor: {shortModel(metadata?.extractor_model) || 'llama3.1'}</p>
        <p className="text-slate-500 mt-1">Local LLM Pipeline</p>
      </div>
    </aside>
  );
}

/* ── KPI Cards ── */
function KpiCards({ indicators, evaluations }) {
  const ind = indicators?.indicators || {};
  const scores = evaluations ? Object.values(evaluations).map(e => e.overall_score) : [];
  const avg = scores.length ? (scores.reduce((a,b)=>a+b,0)/scores.length).toFixed(1) : '—';
  const items = [
    { label: 'Life Expectancy', value: ind.life_expectancy_years ? `${ind.life_expectancy_years} yrs` : '—' },
    { label: 'Literacy Rate', value: ind.literacy_rate_percent ? `${ind.literacy_rate_percent}%` : '—' },
    { label: 'GNI per Capita', value: ind.gni_per_capita_ppp_usd ? `$${ind.gni_per_capita_ppp_usd.toLocaleString()}` : '—' },
    { label: 'Population', value: ind.population ? ind.population.toLocaleString() : '—' },
    { label: 'Eval Score', value: `${avg}/5` },
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
      {items.map(item => (
        <div key={item.label} className="kpi">
          <p className="text-xs font-medium text-slate-400 uppercase">{item.label}</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{item.value}</p>
        </div>
      ))}
    </div>
  );
}

/* ── Theme Chart ── */
function ThemeChart({ themeData }) {
  const [type, setType] = useState('bar');
  const [selected, setSelected] = useState(null);
  const dist = themeData?.theme_distribution || {};
  const data = Object.entries(dist).map(([k,v]) => ({
    theme: k.charAt(0).toUpperCase()+k.slice(1), key: k, count: v,
    fill: THEME_COLORS[k] || '#64748b',
  }));
  const evidence = (themeData?.chunk_details || []).filter(c => selected && c.theme_counts?.[selected] > 0);

  return (
    <div className="card">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="font-semibold text-slate-800">Theme Distribution</h3>
          <p className="text-xs text-slate-400">Click a theme to drill down</p>
        </div>
        <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
          {['bar','pie'].map(t => (
            <button key={t} onClick={() => setType(t)}
              className={`px-3 py-1 text-xs rounded-md ${type===t?'bg-white shadow text-blue-600':'text-slate-500'}`}>
              {t==='bar'?'Bar':'Pie'}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 h-72">
          <ResponsiveContainer width="100%" height="100%">
            {type === 'bar' ? (
              <BarChart data={data} onClick={d => setSelected(d?.activePayload?.[0]?.payload?.key)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="theme" tick={{fontSize:11}} />
                <YAxis tick={{fontSize:11}} />
                <Tooltip />
                <Bar dataKey="count" radius={[6,6,0,0]}>
                  {data.map((e,i) => <Cell key={i} fill={e.fill} opacity={!selected||selected===e.key?1:0.3} />)}
                </Bar>
              </BarChart>
            ) : (
              <PieChart>
                <Pie data={data} dataKey="count" nameKey="theme" cx="50%" cy="50%"
                  innerRadius={55} outerRadius={95} paddingAngle={3}
                  onClick={(_,i) => setSelected(data[i]?.key)}>
                  {data.map((e,i) => <Cell key={i} fill={e.fill} opacity={!selected||selected===e.key?1:0.3} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            )}
          </ResponsiveContainer>
        </div>
        <div className="bg-slate-50 rounded-lg p-4 overflow-y-auto max-h-72">
          <h4 className="text-sm font-semibold mb-2">
            {selected ? `${selected} evidence` : 'Select a theme'}
          </h4>
          {evidence.map(c => (
            <div key={c.chunk_id} className="mb-2 pb-2 border-b border-slate-200 text-xs text-slate-600">
              <span className="text-blue-600 font-medium">Chunk {c.chunk_id}</span>
              <p className="mt-1">{Object.values(c.evidence||{}).join(' ')}</p>
            </div>
          ))}
          {!selected && <p className="text-xs text-slate-400">Click chart to see evidence.</p>}
        </div>
      </div>
    </div>
  );
}

/* ── Trend Chart ── */
function TrendChart({ regionalData }) {
  const [metric, setMetric] = useState('hdi');
  const [regions, setRegions] = useState(['Total','Tirana','Mountainous']);
  const allRegions = [...new Set((regionalData?.regional_hdi||[]).map(d=>d.region))];
  const source = metric==='hdi' ? regionalData?.regional_hdi : regionalData?.regional_hpi;
  const years = [...new Set((source||[]).map(d=>d.year))].sort();
  const chartData = years.map(year => {
    const row = { year };
    (source||[]).filter(d => d.year===year && regions.includes(d.region))
      .forEach(d => { row[d.region] = metric==='hdi' ? d.hdi : d.hpi1; });
    return row;
  });

  return (
    <div className="card">
      <div className="flex flex-wrap justify-between gap-3 mb-4">
        <div>
          <h3 className="font-semibold text-slate-800">Regional Trends</h3>
          <p className="text-xs text-slate-400">Toggle regions & metric</p>
        </div>
        <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
          {[{id:'hdi',l:'HDI'},{id:'hpi',l:'HPI-1'}].map(m => (
            <button key={m.id} onClick={() => setMetric(m.id)}
              className={`px-3 py-1 text-xs rounded-md ${metric===m.id?'bg-white shadow text-blue-600':'text-slate-500'}`}>{m.l}</button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        {allRegions.map(r => (
          <button key={r} onClick={() => setRegions(p => p.includes(r)?p.filter(x=>x!==r):[...p,r])}
            className={`pill ${regions.includes(r)?'pill-on':'pill-off'}`}
            style={regions.includes(r)?{borderColor:REGION_COLORS[r]}:{}}>{r}</button>
        ))}
      </div>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="year" /><YAxis />
            <Tooltip contentStyle={{borderRadius:8,border:'none',boxShadow:'0 4px 12px rgba(0,0,0,.1)'}} />
            <Legend />
            {regions.map(r => (
              <Line key={r} type="monotone" dataKey={r} stroke={REGION_COLORS[r]}
                strokeWidth={2.5} dot={{r:5}} activeDot={{r:7}} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/* ── Model Comparison ── */
const INDS = {
  life_expectancy_years:{l:'Life Expectancy',m:85},
  literacy_rate_percent:{l:'Literacy %',m:100},
  mean_years_schooling:{l:'Mean Schooling',m:15},
  gni_per_capita_ppp_usd:{l:'GNI/Capita',m:20000},
  enrolment_rate_percent:{l:'Enrolment %',m:100},
};

function ModelComparison({ modelComparison, modelAnalysis }) {
  const models = Object.keys(modelComparison?.model_outputs||{});
  const [sel, setSel] = useState(models);
  const [view, setView] = useState('bar');

  const barData = useMemo(() => {
    const rows = [];
    Object.entries(INDS).forEach(([k,{l}]) => {
      const row = { indicator: l }; let ok = false;
      sel.forEach(m => { const v = modelComparison?.model_outputs?.[m]?.indicators?.[k];
        if (v!=null) { row[shortModel(m)]=v; ok=true; } });
      if (ok) rows.push(row);
    });
    return rows;
  }, [modelComparison, sel]);

  const radarData = useMemo(() => Object.entries(INDS).map(([k,{l,m}]) => {
    const row = { indicator: l };
    sel.forEach(mod => { const v = modelComparison?.model_outputs?.[mod]?.indicators?.[k];
      row[shortModel(mod)] = v!=null ? Math.min(v/m,1) : 0; });
    return row;
  }), [modelComparison, sel]);

  return (
    <div className="space-y-4">
      {modelAnalysis && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {t:'Most Stable',v:shortModel(modelAnalysis.most_stable_model)},
            {t:'Richest Themes',v:shortModel(modelAnalysis.richest_thematic_model)},
            {t:'Summary',v:modelAnalysis.summary},
          ].map(c => (
            <div key={c.t} className="card !p-4">
              <p className="text-xs text-slate-400 uppercase">{c.t}</p>
              <p className="text-sm font-semibold text-slate-800 mt-1">{c.v}</p>
            </div>
          ))}
        </div>
      )}
      <div className="card">
        <div className="flex flex-wrap justify-between gap-3 mb-4">
          <h3 className="font-semibold text-slate-800">Cross-LLM Comparison</h3>
          <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
            {['bar','radar'].map(v => (
              <button key={v} onClick={() => setView(v)}
                className={`px-3 py-1 text-xs rounded-md ${view===v?'bg-white shadow text-blue-600':'text-slate-500'}`}>
                {v==='bar'?'Bar':'Radar'}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
          {models.map((m,i) => (
            <button key={m} onClick={() => setSel(p => p.includes(m)?(p.length>1?p.filter(x=>x!==m):p):[...p,m])}
              className={`pill ${sel.includes(m)?'text-white border-transparent':'pill-off'}`}
              style={sel.includes(m)?{backgroundColor:MODEL_COLORS[i]}:{}}>{shortModel(m)}</button>
          ))}
        </div>
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            {view==='bar' ? (
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="indicator" tick={{fontSize:10}} /><YAxis />
                <Tooltip /><Legend />
                {sel.map((m,i) => <Bar key={m} dataKey={shortModel(m)} fill={MODEL_COLORS[i%3]} radius={[4,4,0,0]} />)}
              </BarChart>
            ) : (
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="indicator" tick={{fontSize:10}} />
                <PolarRadiusAxis domain={[0,1]} />
                <Tooltip /><Legend />
                {sel.map((m,i) => (
                  <Radar key={m} name={shortModel(m)} dataKey={shortModel(m)}
                    stroke={MODEL_COLORS[i%3]} fill={MODEL_COLORS[i%3]} fillOpacity={0.2} />
                ))}
              </RadarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

/* ── Insights ── */
function Insights({ strengthsChallenges, keyResults }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="card">
        <h3 className="font-semibold text-emerald-700 mb-3">✅ Strengths ({strengthsChallenges?.strengths?.length||0})</h3>
        <div className="space-y-2">
          {(strengthsChallenges?.strengths||[]).map((s,i) => (
            <div key={i} className="p-3 bg-emerald-50 rounded-lg text-sm text-emerald-800 hover:bg-emerald-100 transition">{s}</div>
          ))}
        </div>
      </div>
      <div className="card">
        <h3 className="font-semibold text-amber-700 mb-3">⚠️ Challenges ({strengthsChallenges?.challenges?.length||0})</h3>
        <div className="space-y-2">
          {(strengthsChallenges?.challenges||[]).map((c,i) => (
            <div key={i} className="p-3 bg-amber-50 rounded-lg text-sm text-amber-800 hover:bg-amber-100 transition">{c}</div>
          ))}
        </div>
      </div>
      {keyResults?.key_results && (
        <div className="card lg:col-span-2">
          <h3 className="font-semibold text-slate-800 mb-3">Executive Highlights</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {keyResults.key_results.map((b,i) => (
              <div key={i} className="p-3 border border-slate-100 rounded-lg text-sm text-slate-600 hover:border-blue-200 hover:bg-blue-50/50 transition">{b}</div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Evaluation ── */
function Evaluation({ evaluations, chapterSummaries, keyResults }) {
  const tasks = Object.keys(evaluations||{});
  const [task, setTask] = useState(tasks[0]||'');
  const [search, setSearch] = useState('');
  const active = evaluations?.[task];
  const scoreColor = s => s>=4.5?'text-emerald-600':s>=3.5?'text-amber-600':'text-red-500';
  const chapters = (chapterSummaries||[]).filter(c =>
    !search || (c.summary||'').toLowerCase().includes(search.toLowerCase()) ||
    (c.chapter||'').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="card">
        <h3 className="font-semibold text-slate-800 mb-4">Evaluator Quality Scores</h3>
        <div className="flex flex-wrap gap-2 mb-4">
          {tasks.map(t => (
            <button key={t} onClick={() => setTask(t)}
              className={`pill ${task===t?'pill-on':'pill-off'}`}>
              {t.replace(/_/g,' ')}
              <span className={`ml-1 font-bold ${scoreColor(evaluations[t]?.overall_score)}`}>
                {evaluations[t]?.overall_score?.toFixed(1)}
              </span>
            </button>
          ))}
        </div>
        {active && (
          <div className="grid grid-cols-3 gap-4">
            {Object.entries(active.scores||{}).map(([d,s]) => (
              <div key={d} className="bg-slate-50 rounded-lg p-4 text-center">
                <p className="text-xs text-slate-400 uppercase">{d.replace(/_/g,' ')}</p>
                <p className={`text-3xl font-bold ${scoreColor(s)}`}>{s}/5</p>
                <div className="mt-2 h-2 bg-slate-200 rounded-full"><div className="h-full bg-blue-500 rounded-full" style={{width:`${s/5*100}%`}}/></div>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="card">
        <div className="flex justify-between mb-4">
          <h3 className="font-semibold text-slate-800">Chapter Summaries</h3>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search..."
            className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none w-48"/>
        </div>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {chapters.map((ch,i) => (
            <div key={i} className="p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition">
              <div className="flex justify-between mb-1">
                <span className="text-sm font-semibold">{ch.chapter}</span>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{ch.word_count} words</span>
              </div>
              <p className="text-sm text-slate-600">{ch.summary}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Main App ── */
function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState('overview');
  const titles = { overview:'Overview', themes:'Thematic Analysis', trends:'Development Trends', models:'Model Comparison', evaluation:'Evaluation & Chapters' };

  useEffect(() => { loadData().then(setData).finally(() => setLoading(false)); }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"/>
        <p className="text-sm text-slate-500">Loading dashboard...</p>
      </div>
    </div>
  );

  if (!data?.keyResults) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="card max-w-md text-center">
        <p className="text-red-500 font-semibold">Data not found</p>
        <p className="text-sm text-slate-500 mt-2">Run: python prepare_dashboard_data.py</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar page={page} setPage={setPage} metadata={data.metadata} />
      <main className="ml-64">
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-slate-100 px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{titles[page]}</h2>
              <p className="text-sm text-slate-400">Albania NHDR 2010 — Capacity Development & EU Integration</p>
            </div>
            <div className="flex gap-2">
              <span className="text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full font-medium">Local LLM</span>
              <span className="text-xs bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full font-medium">Live Data</span>
            </div>
          </div>
        </header>
        <div className="p-8 space-y-6">
          {(page==='overview'||page==='themes') && <KpiCards indicators={data.indicators} evaluations={data.evaluations} />}
          {page==='overview' && <>
            <Insights strengthsChallenges={data.strengthsChallenges} keyResults={data.keyResults} />
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              <ThemeChart themeData={data.themeDistribution} />
              <TrendChart regionalData={data.regionalData} />
            </div>
          </>}
          {page==='themes' && <ThemeChart themeData={data.themeDistribution} />}
          {page==='trends' && <TrendChart regionalData={data.regionalData} />}
          {page==='models' && <ModelComparison modelComparison={data.modelComparison} modelAnalysis={data.modelAnalysis} />}
          {page==='evaluation' && <Evaluation evaluations={data.evaluations} chapterSummaries={data.chapterSummaries} keyResults={data.keyResults} />}
        </div>
      </main>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
