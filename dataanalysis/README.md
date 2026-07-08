# Albania NHDR 2010 — Local LLM Extraction Pipeline

Assignment project: extract structured development indicators and insights from the UN Albania National Human Development Report 2010 using local LLMs (Ollama), evaluate extraction quality with a second model, and visualise results in an interactive dashboard.

## Prerequisites

1. **Python 3.10+**
2. **[Ollama](https://ollama.com/)** running locally (`ollama serve`)
3. **Three local models** pulled:

```bash
ollama pull llama3.1:latest
ollama pull mistral:latest
ollama pull phi3:mini
```



## Setup

```bash
cd dataanalysis
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

Place `albania_hdr_2010.pdf` in the project root (already included).

## Run the pipeline

Full extraction, evaluation, model comparison, and figure export:

```bash
python run_pipeline.py
```

Options:

| Flag | Description |
|---|---|
| `--quick` | Use only 5 chunks (faster, less accurate theme counts) |
| `--no-compare` | Skip 3-model cross-LLM comparison |
| `--skip-eval` | Skip evaluator LLM calls (faster) |

Outputs are saved to `outputs/`:

| File | Content |
|---|---|
| `key_results.json` | Bullet-point findings for the full report |
| `chapter_summaries.json` | Per-chapter summaries (<100 words each) |
| `theme_distribution.json` | Theme occurrence counts |
| `strengths_challenges.json` | Key strengths and challenges |
| `numerical_indicators.json` | HDI, life expectancy, GNI, etc. |
| `demographic_trends.json` | Plottable time-series data |
| `evaluations/evaluations.json` | Quality scores from evaluator LLM |
| `model_comparison.json` | 3-model indicator comparison |
| `model_comparison_themes.json` | 3-model theme comparison |
| `figures/*.png` | Static plots for the report |

## Launch the dashboard

### Option A — Streamlit

```bash
streamlit run dashboard.py
```

### Option B — React 

```bash
python prepare_dashboard_data.py
python serve_react_dashboard.py
```

### Option C — React dev mode

```bash
python prepare_dashboard_data.py
cd dashboard-ui && npm install && npm run dev
```

## Project structure

```
├── albania_hdr_2010.pdf      # Source UN report
├── config.py                 # Models, paths, chapter patterns
├── pdf_processor.py          # PDF load, clean, segment, chunk
├── extractors.py             # LLM extraction functions
├── evaluator.py              # Second-LLM quality evaluation
├── prompts.py                # Optimised prompts (for report)
├── llm_client.py             # Ollama client with JSON parsing
├── run_pipeline.py           # Main orchestrator
├── export_figures.py         # Static PNG export for report
├── dashboard.py              # Streamlit interactive dashboard
├── prepare_dashboard_data.py   # Copy JSON to React public folder
├── serve_react_dashboard.py  # Serve React dashboard via HTTP
└── dashboard-ui/               # React + Recharts dashboard
```

## Models used

| Role | Model | Purpose |
|---|---|---|
| Extractor | `llama3.1:latest` | Summarisation and structured extraction |
| Evaluator | `mistral:latest` | Quality assessment (consistency, completeness, factual alignment) |
| Comparison | `phi3:mini` | Third model for cross-LLM behaviour analysis |

## Dashboard plots (≥4 required)

1. **Theme distribution** — bar/pie chart of 7 development themes
2. **Regional HDI trends** — line chart (2002–2008)
3. **Cross-LLM indicator comparison** — grouped bar chart
4. **Development indicators radar** — normalised radar chart (extension)
5. **Evaluation quality heatmap** — evaluator scores by task and dimension

## Reproducing report figures

After running the pipeline, static PNGs are in `outputs/figures/`:

```bash
python export_figures.py
```

