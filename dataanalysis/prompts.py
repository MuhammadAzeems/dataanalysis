"""Optimised prompts for extraction and evaluation tasks."""

# ---------------------------------------------------------------------------
# Task 1: PDF Processing Pipeline
# ---------------------------------------------------------------------------

KEY_RESULTS_PROMPT = """You are analysing the Albania National Human Development Report 2010
(Capacity Development and EU Integration).

Read the report excerpt below and produce 5-7 bullet points of the most important
findings for the FULL report. Focus on: EU integration progress, capacity development,
social inclusion, public administration reform, and human development outcomes.

Rules:
- Each bullet must be one concise sentence grounded in the text.
- Do not invent statistics not present in the source.
- Return ONLY a JSON object: {{"key_results": ["bullet 1", "bullet 2", ...]}}

REPORT TEXT:
{text}
"""

CHAPTER_SUMMARY_PROMPT = """You are summarising a chapter from the Albania National Human Development Report 2010.

Chapter title: {chapter_title}

Write a summary in fewer than 100 words. Cover the main argument, key evidence, and
policy implications mentioned in this chapter only.

Rules:
- Maximum 100 words.
- Be factual; do not add information not in the source.
- Return ONLY JSON: {{"chapter": "{chapter_title}", "summary": "...", "word_count": N}}

CHAPTER TEXT:
{text}
"""

# ---------------------------------------------------------------------------
# Task 2: Thematic Extraction
# ---------------------------------------------------------------------------

THEME_EXTRACTION_PROMPT = """Analyse this excerpt from the Albania NHDR 2010 and count how many times
each development theme is substantively discussed (not just mentioned in passing).

Themes: education, health, inequality, economy, gender, climate, employment

For each theme, count 1 if the excerpt contains meaningful discussion (policy, data, or analysis),
otherwise 0. Also provide a short evidence phrase if count=1.

Return ONLY JSON:
{{
  "chunk_id": {chunk_id},
  "theme_counts": {{
    "education": 0 or 1,
    "health": 0 or 1,
    "inequality": 0 or 1,
    "economy": 0 or 1,
    "gender": 0 or 1,
    "climate": 0 or 1,
    "employment": 0 or 1
  }},
  "evidence": {{"theme_name": "brief quote or paraphrase"}}
}}

TEXT:
{text}
"""

STRENGTHS_CHALLENGES_PROMPT = """Extract key development strengths and challenges for Albania from this
National Human Development Report 2010 excerpt.

Rules:
- Maximum 8 strengths and 8 challenges total across the full report context.
- Each item: short phrase (5-12 words), grounded in the report.
- Prioritise: EU integration, capacity development, social inclusion, poverty, governance.

Return ONLY JSON:
{{
  "strengths": ["item1", "item2", ...],
  "challenges": ["item1", "item2", ...]
}}

REPORT TEXT (representative sections):
{text}
"""

NUMERICAL_INDICATORS_PROMPT = """Extract core human development indicators for Albania from this report text.
Look for: HDI value, HDI rank, Life expectancy (years), Expected years of schooling,
Mean years of schooling, GNI/GDP per capita (PPP US$), Population, HPI-1, literacy rate,
enrolment rate, and any regional HDI breakdown.

Rules:
- Use null for indicators not found in the text.
- Include units in the indicator name where applicable.
- Add source_note if values come from a specific table/year.
- Return ONLY JSON:
{{
  "country": "Albania",
  "report_year": 2010,
  "indicators": {{
    "hdi_value": null or number,
    "hdi_rank": null or integer,
    "life_expectancy_years": null or number,
    "expected_years_schooling": null or number,
    "mean_years_schooling": null or number,
    "gni_per_capita_ppp_usd": null or number,
    "population": null or number,
    "hpi1": null or number,
    "literacy_rate_percent": null or number,
    "enrolment_rate_percent": null or number
  }},
  "regional_hdi": [
    {{"region": "Tirana", "hdi_2008": 0.819, "hdi_2005": 0.787, "hdi_2002": 0.771}}
  ],
  "source_note": "brief note"
}}

TEXT:
{text}
"""

DEMOGRAPHIC_TRENDS_PROMPT = """Identify time-series or trend data in this Albania NHDR 2010 text that can be plotted.
Examples: HDI/HPI by year, poverty rates over time, regional comparisons across years,
employment, migration, EU integration milestones.

Return ONLY JSON:
{{
  "trends": [
    {{
      "name": "descriptive name",
      "metric": "what is measured",
      "unit": "years/percent/index/etc",
      "data_points": [
        {{"year": 2002, "value": 0.771, "region": "Total"}},
        {{"year": 2005, "value": 0.787, "region": "Total"}}
      ],
      "plottable": true,
      "chart_type": "line or bar"
    }}
  ]
}}

TEXT:
{text}
"""

# ---------------------------------------------------------------------------
# Evaluation prompts (second LLM)
# ---------------------------------------------------------------------------

EVALUATION_PROMPT = """You are a strict quality evaluator for LLM-extracted development report data.

Compare the EXTRACTED OUTPUT against the SOURCE TEXT and score quality.

Evaluate on three dimensions (score 1-5 each):
1. consistency - internal logic, no contradictions
2. completeness - covers key information present in source
3. factual_alignment - numbers and claims match the source

Also list specific issues found (hallucinations, missing items, wrong values).

Return ONLY JSON:
{{
  "task": "{task_name}",
  "extractor_model": "{extractor_model}",
  "evaluator_model": "{evaluator_model}",
  "scores": {{
    "consistency": 1-5,
    "completeness": 1-5,
    "factual_alignment": 1-5
  }},
  "overall_score": average of three scores,
  "issues": ["issue1", ...],
  "strengths_of_extraction": ["positive1", ...]
}}

SOURCE TEXT (excerpt):
{source_text}

EXTRACTED OUTPUT:
{extracted_output}
"""

MODEL_COMPARISON_PROMPT = """Compare extraction outputs from multiple local LLMs on the same development report task.

Analyse:
- Which model is most stable (consistent structure, fewer errors)?
- Which produces the richest thematic outputs?
- Trade-offs between accuracy and verbosity.

Return ONLY JSON:
{{
  "task": "{task_name}",
  "most_stable_model": "model name",
  "richest_thematic_model": "model name",
  "accuracy_vs_verbosity": {{
    "model_name": {{"accuracy_score": 1-5, "verbosity_score": 1-5, "notes": "..."}}
  }},
  "summary": "2-3 sentence comparative analysis"
}}

MODEL OUTPUTS:
{model_outputs}
"""
