import { useState } from 'react'

export default function EvaluationPanel({ evaluations, chapterSummaries, keyResults }) {
  const [activeTask, setActiveTask] = useState(Object.keys(evaluations || {})[0] || '')
  const [search, setSearch] = useState('')

  const tasks = Object.keys(evaluations || {})
  const active = evaluations?.[activeTask]

  const filteredChapters = (chapterSummaries || []).filter((c) => {
    if (!search) return true
    return (c.summary || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.chapter || '').toLowerCase().includes(search.toLowerCase())
  })

  const scoreColor = (s) => s >= 4.5 ? 'text-emerald-600' : s >= 3.5 ? 'text-amber-600' : 'text-red-500'

  return (
    <div className="space-y-4">
      <div className="card">
        <h3 className="text-base font-semibold text-slate-800 mb-4">Evaluator LLM Quality Scores</h3>
        <div className="flex flex-wrap gap-2 mb-4">
          {tasks.map((t) => (
            <button key={t} onClick={() => setActiveTask(t)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition ${
                activeTask === t
                  ? 'bg-blue-50 border-blue-300 text-blue-700'
                  : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
              }`}>
              {t.replace(/_/g, ' ')}
              <span className={`ml-2 font-bold ${scoreColor(evaluations[t]?.overall_score)}`}>
                {evaluations[t]?.overall_score?.toFixed(1)}
              </span>
            </button>
          ))}
        </div>

        {active && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(active.scores || {}).map(([dim, score]) => (
              <div key={dim} className="bg-slate-50 rounded-lg p-4 text-center">
                <p className="text-xs text-slate-400 uppercase">{dim.replace(/_/g, ' ')}</p>
                <p className={`text-3xl font-bold ${scoreColor(score)}`}>{score}/5</p>
                <div className="mt-2 h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full transition-all"
                    style={{ width: `${(score / 5) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}

        {active?.issues?.length > 0 && (
          <div className="mt-4 p-3 bg-red-50 rounded-lg">
            <p className="text-xs font-semibold text-red-700 mb-1">Issues</p>
            {active.issues.map((issue, i) => (
              <p key={i} className="text-xs text-red-600">• {issue}</p>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-slate-800">Chapter Summaries</h3>
          <input
            type="text" placeholder="Search chapters..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-56"
          />
        </div>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {filteredChapters.map((ch, i) => (
            <div key={i} className="p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition cursor-default">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-semibold text-slate-700">{ch.chapter}</span>
                <span className="badge badge-blue">{ch.word_count || '—'} words</span>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">{ch.summary}</p>
            </div>
          ))}
        </div>
      </div>

      {keyResults?.key_results && (
        <div className="card">
          <h3 className="text-base font-semibold text-slate-800 mb-3">Key Report Findings</h3>
          <ul className="space-y-2">
            {keyResults.key_results.map((bullet, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-600">
                <span className="text-blue-500 font-bold mt-0.5">•</span>
                {bullet}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
