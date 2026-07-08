import {
  LayoutDashboard, BarChart3, TrendingUp, GitCompare, ClipboardCheck, Sparkles,
} from 'lucide-react'

const NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'themes', label: 'Themes', icon: BarChart3 },
  { id: 'trends', label: 'Trends', icon: TrendingUp },
  { id: 'models', label: 'Model Comparison', icon: GitCompare },
  { id: 'evaluation', label: 'Evaluation', icon: ClipboardCheck },
]

export default function Sidebar({ active, onNavigate, metadata }) {
  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-sidebar text-white flex flex-col z-50">
      <div className="px-5 py-6 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-blue-400" />
          <div>
            <h1 className="text-sm font-bold tracking-wide">Albania HDR</h1>
            <p className="text-xs text-slate-400">Development Intelligence</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`sidebar-link w-full text-left ${
              active === id ? 'sidebar-link-active' : 'sidebar-link-inactive'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </nav>

      <div className="px-5 py-4 border-t border-slate-700 text-xs text-slate-400 space-y-1">
        <p>Report: NHDR 2010</p>
        <p>Extractor: {metadata?.extractor_model?.split(':')[0] || 'llama3.1'}</p>
        <p className="text-slate-500">Local LLM Pipeline</p>
      </div>
    </aside>
  )
}
