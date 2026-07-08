const FILES = [
  'key_results.json',
  'chapter_summaries.json',
  'theme_distribution.json',
  'strengths_challenges.json',
  'numerical_indicators.json',
  'demographic_trends.json',
  'model_comparison.json',
  'model_comparison_analysis.json',
  'pipeline_metadata.json',
  'evaluations.json',
  'regional_data.json',
]

async function fetchJson(name) {
  const res = await fetch(`/data/${name}`)
  if (!res.ok) return null
  return res.json()
}

export async function loadDashboardData() {
  const entries = await Promise.all(FILES.map(async (f) => [f, await fetchJson(f)]))
  const map = Object.fromEntries(entries)

  return {
    keyResults: map['key_results.json'],
    chapterSummaries: map['chapter_summaries.json'],
    themeDistribution: map['theme_distribution.json'],
    strengthsChallenges: map['strengths_challenges.json'],
    indicators: map['numerical_indicators.json'],
    trends: map['demographic_trends.json'],
    modelComparison: map['model_comparison.json'],
    modelAnalysis: map['model_comparison_analysis.json'],
    metadata: map['pipeline_metadata.json'],
    evaluations: map['evaluations.json'],
    regionalData: map['regional_data.json'],
  }
}

export const THEME_COLORS = {
  education: '#3b82f6',
  health: '#ef4444',
  inequality: '#f59e0b',
  economy: '#10b981',
  gender: '#8b5cf6',
  climate: '#06b6d4',
  employment: '#ec4899',
}

export const MODEL_COLORS = ['#3b82f6', '#8b5cf6', '#f59e0b', '#10b981']

export function shortModel(name) {
  return (name || '').split(':')[0]
}
