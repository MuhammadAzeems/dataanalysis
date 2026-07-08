import { useState, useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
} from 'recharts'
import { shortModel, MODEL_COLORS } from '../data/loadData'

const INDICATORS = {
  life_expectancy_years: { label: 'Life Expectancy', max: 85 },
  literacy_rate_percent: { label: 'Literacy %', max: 100 },
  mean_years_schooling: { label: 'Mean Schooling', max: 15 },
  expected_years_schooling: { label: 'Expected Schooling', max: 18 },
  gni_per_capita_ppp_usd: { label: 'GNI/Capita', max: 20000 },
  enrolment_rate_percent: { label: 'Enrolment %', max: 100 },
}

export default function ModelComparison({ modelComparison, modelAnalysis }) {
  const models = Object.keys(modelComparison?.model_outputs || {})
  const [selectedModels, setSelectedModels] = useState(models)
  const [view, setView] = useState('bar')

  const barData = useMemo(() => {
    const rows = []
    Object.entries(INDICATORS).forEach(([key, { label }]) => {
      const row = { indicator: label }
      let hasValue = false
      selectedModels.forEach((m) => {
        const val = modelComparison?.model_outputs?.[m]?.indicators?.[key]
        if (val != null) { row[shortModel(m)] = val; hasValue = true }
      })
      if (hasValue) rows.push(row)
    })
    return rows
  }, [modelComparison, selectedModels])

  const radarData = useMemo(() => {
    return Object.entries(INDICATORS).map(([key, { label, max }]) => {
      const row = { indicator: label, fullMark: 1 }
      selectedModels.forEach((m) => {
        const val = modelComparison?.model_outputs?.[m]?.indicators?.[key]
        row[shortModel(m)] = val != null ? Math.min(val / max, 1) : 0
      })
      return row
    })
  }, [modelComparison, selectedModels])

  const toggleModel = (m) => {
    setSelectedModels((prev) =>
      prev.includes(m) ? (prev.length > 1 ? prev.filter((x) => x !== m) : prev) : [...prev, m]
    )
  }

  return (
    <div className="space-y-4">
      {modelAnalysis && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card !p-4">
            <p className="text-xs text-slate-400 uppercase">Most Stable</p>
            <p className="text-lg font-bold text-slate-800">{shortModel(modelAnalysis.most_stable_model)}</p>
          </div>
          <div className="card !p-4">
            <p className="text-xs text-slate-400 uppercase">Richest Themes</p>
            <p className="text-lg font-bold text-slate-800">{shortModel(modelAnalysis.richest_thematic_model)}</p>
          </div>
          <div className="card !p-4">
            <p className="text-xs text-slate-400 uppercase">Analysis</p>
            <p className="text-sm text-slate-600">{modelAnalysis.summary}</p>
          </div>
        </div>
      )}

      <div className="card">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-semibold text-slate-800">Cross-LLM Indicator Comparison</h3>
          <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
            {['bar', 'radar'].map((v) => (
              <button key={v} onClick={() => setView(v)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition ${
                  view === v ? 'bg-white shadow text-blue-600' : 'text-slate-500'
                }`}>
                {v === 'bar' ? 'Grouped Bar' : 'Radar'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {models.map((m, i) => (
            <button key={m} onClick={() => toggleModel(m)}
              className={`px-3 py-1.5 text-xs font-medium rounded-full border transition ${
                selectedModels.includes(m)
                  ? 'text-white border-transparent'
                  : 'bg-white border-slate-200 text-slate-400'
              }`}
              style={selectedModels.includes(m) ? { backgroundColor: MODEL_COLORS[i % MODEL_COLORS.length] } : {}}>
              {shortModel(m)}
            </button>
          ))}
        </div>

        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            {view === 'bar' ? (
              <BarChart data={barData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="indicator" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: 'none' }} />
                <Legend />
                {selectedModels.map((m, i) => (
                  <Bar key={m} dataKey={shortModel(m)} fill={MODEL_COLORS[i % MODEL_COLORS.length]} radius={[4, 4, 0, 0]} />
                ))}
              </BarChart>
            ) : (
              <RadarChart data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="indicator" tick={{ fontSize: 10 }} />
                <PolarRadiusAxis domain={[0, 1]} tick={{ fontSize: 9 }} />
                <Tooltip contentStyle={{ borderRadius: 8, border: 'none' }} />
                <Legend />
                {selectedModels.map((m, i) => (
                  <Radar key={m} name={shortModel(m)} dataKey={shortModel(m)}
                    stroke={MODEL_COLORS[i % MODEL_COLORS.length]}
                    fill={MODEL_COLORS[i % MODEL_COLORS.length]} fillOpacity={0.2} />
                ))}
              </RadarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
