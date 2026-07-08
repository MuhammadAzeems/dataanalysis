import { CheckCircle, AlertTriangle } from 'lucide-react'

export default function InsightsPanel({ strengthsChallenges, keyResults }) {
  const strengths = strengthsChallenges?.strengths || []
  const challenges = strengthsChallenges?.challenges || []

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <CheckCircle className="w-5 h-5 text-emerald-500" />
          <h3 className="text-base font-semibold text-slate-800">Key Strengths</h3>
          <span className="badge badge-green ml-auto">{strengths.length}</span>
        </div>
        <div className="space-y-2">
          {strengths.map((s, i) => (
            <div key={i} className="flex gap-2 p-3 bg-emerald-50 rounded-lg text-sm text-emerald-800
              hover:bg-emerald-100 transition">
              <CheckCircle className="w-4 h-4 mt-0.5 shrink-0" />
              {s}
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="w-5 h-5 text-amber-500" />
          <h3 className="text-base font-semibold text-slate-800">Key Challenges</h3>
          <span className="badge badge-amber ml-auto">{challenges.length}</span>
        </div>
        <div className="space-y-2">
          {challenges.map((c, i) => (
            <div key={i} className="flex gap-2 p-3 bg-amber-50 rounded-lg text-sm text-amber-800
              hover:bg-amber-100 transition">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              {c}
            </div>
          ))}
        </div>
      </div>

      {keyResults?.key_results && (
        <div className="card lg:col-span-2">
          <h3 className="text-base font-semibold text-slate-800 mb-3">Executive Highlights</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {keyResults.key_results.map((bullet, i) => (
              <div key={i} className="p-3 border border-slate-100 rounded-lg text-sm text-slate-600
                hover:border-blue-200 hover:bg-blue-50/50 transition">
                {bullet}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
