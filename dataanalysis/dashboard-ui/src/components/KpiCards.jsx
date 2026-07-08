import { Activity, BookOpen, DollarSign, Users, Star } from 'lucide-react'

const ICONS = [Activity, BookOpen, DollarSign, Users, Star]

export default function KpiCards({ indicators, evaluations }) {
  const ind = indicators?.indicators || {}
  const scores = evaluations ? Object.values(evaluations).map((e) => e.overall_score) : []
  const avgEval = scores.length ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : '—'

  const items = [
    { label: 'Life Expectancy', value: ind.life_expectancy_years ? `${ind.life_expectancy_years} yrs` : '—', sub: 'National average' },
    { label: 'Literacy Rate', value: ind.literacy_rate_percent ? `${ind.literacy_rate_percent}%` : '—', sub: 'Adult literacy' },
    { label: 'GNI per Capita', value: ind.gni_per_capita_ppp_usd ? `$${ind.gni_per_capita_ppp_usd.toLocaleString()}` : '—', sub: 'PPP US$' },
    { label: 'Population', value: ind.population ? ind.population.toLocaleString() : '—', sub: 'Estimated' },
    { label: 'Eval Score', value: `${avgEval}/5`, sub: 'Mistral evaluator' },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
      {items.map((item, i) => {
        const Icon = ICONS[i]
        return (
          <div key={item.label} className="kpi-card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">{item.label}</span>
              <Icon className="w-4 h-4 text-blue-500" />
            </div>
            <p className="text-2xl font-bold text-slate-900">{item.value}</p>
            <p className="text-xs text-slate-400">{item.sub}</p>
          </div>
        )
      })}
    </div>
  )
}
