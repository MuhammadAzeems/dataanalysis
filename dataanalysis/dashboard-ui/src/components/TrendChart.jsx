import { useState, useMemo } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'

const REGION_COLORS = {
  Tirana: '#3b82f6', Coast: '#10b981', Central: '#f59e0b',
  Mountainous: '#ef4444', Total: '#8b5cf6',
}

export default function TrendChart({ regionalData }) {
  const [metric, setMetric] = useState('hdi')
  const [regions, setRegions] = useState(['Total', 'Tirana', 'Mountainous'])

  const allRegions = [...new Set((regionalData?.regional_hdi || []).map((d) => d.region))]

  const chartData = useMemo(() => {
    const source = metric === 'hdi' ? regionalData?.regional_hdi : regionalData?.regional_hpi
    if (!source) return []
    const years = [...new Set(source.map((d) => d.year))].sort()
    return years.map((year) => {
      const row = { year }
      source.filter((d) => d.year === year && regions.includes(d.region)).forEach((d) => {
        row[d.region] = metric === 'hdi' ? d.hdi : d.hpi1
      })
      return row
    })
  }, [regionalData, metric, regions])

  const toggleRegion = (r) => {
    setRegions((prev) => prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r])
  }

  return (
    <div className="card">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-800">Regional Development Trends</h3>
          <p className="text-xs text-slate-400">HDI & HPI-1 by region over time</p>
        </div>
        <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
          {[{ id: 'hdi', label: 'HDI' }, { id: 'hpi', label: 'HPI-1' }].map((m) => (
            <button key={m.id} onClick={() => setMetric(m.id)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition ${
                metric === m.id ? 'bg-white shadow text-blue-600' : 'text-slate-500'
              }`}>
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {allRegions.map((r) => (
          <button key={r} onClick={() => toggleRegion(r)}
            className={`px-3 py-1 text-xs font-medium rounded-full border transition ${
              regions.includes(r)
                ? 'bg-blue-50 border-blue-300 text-blue-700'
                : 'bg-white border-slate-200 text-slate-400'
            }`}
            style={regions.includes(r) ? { borderColor: REGION_COLORS[r] } : {}}>
            {r}
          </button>
        ))}
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="year" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} domain={['auto', 'auto']} />
            <Tooltip
              contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,.1)' }}
            />
            <Legend />
            {regions.map((r) => (
              <Line key={r} type="monotone" dataKey={r} stroke={REGION_COLORS[r]}
                strokeWidth={2.5} dot={{ r: 5 }} activeDot={{ r: 7 }} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
