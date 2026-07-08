import { useState, useEffect } from 'react'
import { loadDashboardData } from './data/loadData'
import Sidebar from './components/Sidebar'
import KpiCards from './components/KpiCards'
import ThemeChart from './components/ThemeChart'
import TrendChart from './components/TrendChart'
import ModelComparison from './components/ModelComparison'
import EvaluationPanel from './components/EvaluationPanel'
import InsightsPanel from './components/InsightsPanel'

const PAGE_TITLES = {
  overview: 'Overview',
  themes: 'Thematic Analysis',
  trends: 'Development Trends',
  models: 'Model Comparison',
  evaluation: 'Evaluation & Chapters',
}

export default function App() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [page, setPage] = useState('overview')

  useEffect(() => {
    loadDashboardData()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-slate-500">Loading Albania HDR Dashboard...</p>
        </div>
      </div>
    )
  }

  if (error || !data?.keyResults) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="card max-w-md text-center">
          <p className="text-red-500 font-semibold mb-2">Data not found</p>
          <p className="text-sm text-slate-500 mb-4">Run the pipeline and prepare dashboard data first:</p>
          <code className="block bg-slate-100 p-3 rounded-lg text-xs text-left">
            python run_pipeline.py<br />
            python prepare_dashboard_data.py<br />
            cd dashboard-ui && npm run dev
          </code>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar active={page} onNavigate={setPage} metadata={data.metadata} />

      <main className="ml-64 min-h-screen">
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-slate-100 px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">{PAGE_TITLES[page]}</h2>
              <p className="text-sm text-slate-400">
                Albania National Human Development Report 2010
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="badge badge-blue">Local LLM</span>
              <span className="badge badge-green">Live Data</span>
            </div>
          </div>
        </header>

        <div className="p-8 space-y-6">
          {(page === 'overview' || page === 'themes') && (
            <KpiCards indicators={data.indicators} evaluations={data.evaluations} />
          )}

          {page === 'overview' && (
            <>
              <InsightsPanel strengthsChallenges={data.strengthsChallenges} keyResults={data.keyResults} />
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <ThemeChart themeData={data.themeDistribution} />
                <TrendChart regionalData={data.regionalData} />
              </div>
            </>
          )}

          {page === 'themes' && <ThemeChart themeData={data.themeDistribution} />}

          {page === 'trends' && <TrendChart regionalData={data.regionalData} />}

          {page === 'models' && (
            <ModelComparison
              modelComparison={data.modelComparison}
              modelAnalysis={data.modelAnalysis}
            />
          )}

          {page === 'evaluation' && (
            <EvaluationPanel
              evaluations={data.evaluations}
              chapterSummaries={data.chapterSummaries}
              keyResults={data.keyResults}
            />
          )}
        </div>
      </main>
    </div>
  )
}
