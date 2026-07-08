import { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie,
} from 'recharts'
import { THEME_COLORS } from '../data/loadData'

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <p className="font-semibold">{payload[0].payload.theme}</p>
      <p>{payload[0].value} chunk mentions</p>
    </div>
  )
}

export default function ThemeChart({ themeData }) {
  const [chartType, setChartType] = useState('bar')
  const [selected, setSelected] = useState(null)

  const dist = themeData?.theme_distribution || {}
  const data = Object.entries(dist).map(([theme, count]) => ({
    theme: theme.charAt(0).toUpperCase() + theme.slice(1),
    key: theme,
    count,
    fill: THEME_COLORS[theme] || '#64748b',
  }))

  const evidence = themeData?.chunk_details?.filter((c) =>
    selected ? c.theme_counts?.[selected] > 0 : false
  ) || []

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-800">Theme Distribution</h3>
          <p className="text-xs text-slate-400">Click a theme to see evidence</p>
        </div>
        <div className="flex gap-1 bg-slate-100 rounded-lg p-1">
          {['bar', 'pie'].map((t) => (
            <button
              key={t}
              onClick={() => setChartType(t)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition ${
                chartType === t ? 'bg-white shadow text-blue-600' : 'text-slate-500'
              }`}
            >
              {t === 'bar' ? 'Bar' : 'Pie'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 h-72">
          <ResponsiveContainer width="100%" height="100%">
            {chartType === 'bar' ? (
              <BarChart data={data} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="theme" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]} cursor="pointer"
                  onClick={(d) => setSelected(d.key)}>
                  {data.map((e, i) => (
                    <Cell key={i} fill={e.fill} opacity={!selected || selected === e.key ? 1 : 0.35} />
                  ))}
                </Bar>
              </BarChart>
            ) : (
              <PieChart>
                <Pie data={data} dataKey="count" nameKey="theme" cx="50%" cy="50%"
                  innerRadius={55} outerRadius={95} paddingAngle={3}
                  onClick={(d) => setSelected(d.key)}>
                  {data.map((e, i) => (
                    <Cell key={i} fill={e.fill} opacity={!selected || selected === e.key ? 1 : 0.35} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            )}
          </ResponsiveContainer>
        </div>

        <div className="bg-slate-50 rounded-lg p-4 overflow-y-auto max-h-72">
          <h4 className="text-sm font-semibold text-slate-700 mb-2">
            {selected ? `${selected.charAt(0).toUpperCase() + selected.slice(1)} Evidence` : 'Select a theme'}
          </h4>
          {selected && evidence.length === 0 && (
            <p className="text-xs text-slate-400">No chunk evidence for this theme.</p>
          )}
          {evidence.map((chunk) => (
            <div key={chunk.chunk_id} className="mb-3 pb-3 border-b border-slate-200 last:border-0">
              <span className="badge badge-blue mb-1">Chunk {chunk.chunk_id}</span>
              <p className="text-xs text-slate-600 leading-relaxed">
                {Object.values(chunk.evidence || {}).join(' ')}
              </p>
            </div>
          ))}
          {!selected && <p className="text-xs text-slate-400">Click a bar or pie slice to drill down.</p>}
        </div>
      </div>
    </div>
  )
}
