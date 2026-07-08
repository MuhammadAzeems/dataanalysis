"""Interactive Streamlit dashboard for Albania HDR 2010 LLM extraction results."""

import json

import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
import streamlit as st

from config import COUNTRY, OUTPUT_DIR, REPORT_TITLE, REPORT_YEAR

# Regional HDI from report annex (Table 1.1.1) for interactive regional charts
REGIONAL_HDI_DATA = [
    {"region": "Tirana", "year": 2002, "hdi": 0.771},
    {"region": "Tirana", "year": 2005, "hdi": 0.787},
    {"region": "Tirana", "year": 2008, "hdi": 0.819},
    {"region": "Coast", "year": 2002, "hdi": 0.798},
    {"region": "Coast", "year": 2005, "hdi": 0.759},
    {"region": "Coast", "year": 2008, "hdi": 0.794},
    {"region": "Central", "year": 2002, "hdi": 0.725},
    {"region": "Central", "year": 2005, "hdi": 0.769},
    {"region": "Central", "year": 2008, "hdi": 0.810},
    {"region": "Mountainous", "year": 2002, "hdi": 0.632},
    {"region": "Mountainous", "year": 2005, "hdi": 0.759},
    {"region": "Mountainous", "year": 2008, "hdi": 0.794},
    {"region": "Total", "year": 2002, "hdi": 0.771},
    {"region": "Total", "year": 2005, "hdi": 0.787},
    {"region": "Total", "year": 2008, "hdi": 0.819},
]

HPI_REGIONAL_DATA = [
    {"region": "Tirana", "year": 2002, "hpi1": 6.65},
    {"region": "Tirana", "year": 2005, "hpi1": 5.53},
    {"region": "Tirana", "year": 2008, "hpi1": 4.5},
    {"region": "Coast", "year": 2002, "hpi1": 15.22},
    {"region": "Coast", "year": 2005, "hpi1": 14.09},
    {"region": "Coast", "year": 2008, "hpi1": 10.5},
    {"region": "Central", "year": 2002, "hpi1": 18.29},
    {"region": "Central", "year": 2005, "hpi1": 14.84},
    {"region": "Central", "year": 2008, "hpi1": 11.1},
    {"region": "Mountainous", "year": 2002, "hpi1": 19.67},
    {"region": "Mountainous", "year": 2005, "hpi1": 15.07},
    {"region": "Mountainous", "year": 2008, "hpi1": 10.7},
    {"region": "Total", "year": 2002, "hpi1": 14.86},
    {"region": "Total", "year": 2005, "hpi1": 13.40},
    {"region": "Total", "year": 2008, "hpi1": 9.38},
]

ALL_THEMES = [
    "education", "health", "inequality", "economy", "gender", "climate", "employment"
]

INDICATOR_LABELS = {
    "hdi_value": "HDI Value",
    "hdi_rank": "HDI Rank",
    "life_expectancy_years": "Life Expectancy (years)",
    "expected_years_schooling": "Expected Years of Schooling",
    "mean_years_schooling": "Mean Years of Schooling",
    "gni_per_capita_ppp_usd": "GNI per Capita (PPP US$)",
    "population": "Population",
    "hpi1": "HPI-1",
    "literacy_rate_percent": "Literacy Rate (%)",
    "enrolment_rate_percent": "Enrolment Rate (%)",
}

st.set_page_config(
    page_title=f"{COUNTRY} HDR {REPORT_YEAR} Dashboard",
    page_icon="📊",
    layout="wide",
    initial_sidebar_state="expanded",
)


@st.cache_data
def load_json(filename: str) -> dict | list | None:
    """Load a JSON file from outputs/ if it exists."""
    path = OUTPUT_DIR / filename
    if path.exists():
        return json.loads(path.read_text(encoding="utf-8"))
    eval_path = OUTPUT_DIR / "evaluations" / filename
    if eval_path.exists():
        return json.loads(eval_path.read_text(encoding="utf-8"))
    return None


def _short_model(name: str) -> str:
    return name.split(":")[0]


def build_theme_chart(
    theme_data: dict,
    selected_themes: list[str],
    chart_type: str,
) -> go.Figure:
    """Build an interactive theme chart filtered by user selection."""
    distribution = theme_data.get("theme_distribution", {})
    df = pd.DataFrame([
        {"Theme": t.title(), "Occurrences": distribution.get(t, 0)}
        for t in selected_themes
    ])

    if chart_type == "Pie":
        fig = px.pie(df, names="Theme", values="Occurrences", hole=0.35,
                     title="Theme Distribution (selected themes)")
    elif chart_type == "Horizontal Bar":
        fig = px.bar(df, x="Occurrences", y="Theme", orientation="h",
                     color="Occurrences", color_continuous_scale="Teal",
                     title="Theme Distribution (selected themes)")
    else:
        fig = px.bar(df, x="Theme", y="Occurrences", color="Occurrences",
                     color_continuous_scale="Blues",
                     title="Theme Distribution (selected themes)")

    fig.update_layout(showlegend=chart_type == "Pie", height=420)
    return fig


def build_trend_chart(
    metric: str,
    regions: list[str],
    year_range: tuple[int, int],
) -> go.Figure:
    """Interactive regional trend chart with user-selected metric and regions."""
    if metric == "HDI by Region":
        df = pd.DataFrame(REGIONAL_HDI_DATA)
        y_col, y_label = "hdi", "HDI Value"
    else:
        df = pd.DataFrame(HPI_REGIONAL_DATA)
        y_col, y_label = "hpi1", "HPI-1"

    df = df[df["region"].isin(regions)]
    df = df[(df["year"] >= year_range[0]) & (df["year"] <= year_range[1])]

    fig = px.line(
        df, x="year", y=y_col, color="region", markers=True,
        title=f"{metric} — {year_range[0]}–{year_range[1]}",
        labels={"year": "Year", y_col: y_label, "region": "Region"},
    )
    fig.update_layout(hovermode="x unified", height=420)
    return fig


def build_model_comparison_chart(
    comparison_data: dict,
    selected_models: list[str],
    selected_indicators: list[str],
) -> go.Figure:
    """Grouped bar chart with user-filtered models and indicators."""
    rows: list[dict] = []
    for model_name, output in comparison_data.get("model_outputs", {}).items():
        if model_name not in selected_models or "error" in output:
            continue
        for key in selected_indicators:
            val = output.get("indicators", {}).get(key)
            if val is not None:
                rows.append({
                    "Model": _short_model(model_name),
                    "Indicator": INDICATOR_LABELS.get(key, key),
                    "Value": val,
                })

    if not rows:
        return go.Figure().update_layout(title="No data for selected filters")

    df = pd.DataFrame(rows)
    fig = px.bar(
        df, x="Indicator", y="Value", color="Model", barmode="group",
        title="Cross-LLM Indicator Comparison (filtered)",
    )
    fig.update_layout(xaxis_tickangle=-25, height=420)
    return fig


def build_radar_chart(
    comparison_data: dict | None,
    indicators_data: dict | None,
    selected_models: list[str],
) -> go.Figure:
    """Multi-model radar chart — overlay models the user selects."""
    fig = go.Figure()
    norms = {
        "life_expectancy_years": 85.0,
        "literacy_rate_percent": 100.0,
        "enrolment_rate_percent": 100.0,
        "mean_years_schooling": 15.0,
        "expected_years_schooling": 18.0,
        "gni_per_capita_ppp_usd": 20000.0,
    }
    categories = [INDICATOR_LABELS[k] for k in norms]

    sources: list[tuple[str, dict]] = []
    if comparison_data:
        for model_name in selected_models:
            out = comparison_data.get("model_outputs", {}).get(model_name, {})
            if out and "error" not in out:
                sources.append((_short_model(model_name), out.get("indicators", {})))
    elif indicators_data:
        sources.append((COUNTRY, indicators_data.get("indicators", {})))

    colors = px.colors.qualitative.Set2
    for idx, (label, ind) in enumerate(sources):
        values = [
            min(ind.get(k, 0) / norms[k], 1.0) if ind.get(k) is not None else 0
            for k in norms
        ]
        fig.add_trace(go.Scatterpolar(
            r=values + [values[0]],
            theta=categories + [categories[0]],
            fill="toself",
            name=label,
            line_color=colors[idx % len(colors)],
            opacity=0.75,
        ))

    fig.update_layout(
        polar=dict(radialaxis=dict(visible=True, range=[0, 1])),
        title="Development Indicators Radar (normalised, interactive)",
        height=450,
    )
    return fig


def build_evaluation_chart(evaluations: dict, selected_tasks: list[str]) -> go.Figure:
    """Heatmap of evaluation scores for user-selected tasks."""
    rows = []
    for task in selected_tasks:
        eval_data = evaluations.get(task, {})
        for dim, score in eval_data.get("scores", {}).items():
            rows.append({"Task": task.replace("_", " ").title(),
                         "Dimension": dim.replace("_", " ").title(),
                         "Score": score})

    if not rows:
        return go.Figure()

    df = pd.DataFrame(rows)
    pivot = df.pivot(index="Task", columns="Dimension", values="Score")
    fig = px.imshow(
        pivot.values, x=list(pivot.columns), y=list(pivot.index),
        color_continuous_scale="RdYlGn", zmin=1, zmax=5,
        title="Evaluator LLM Quality Scores (1–5)", text_auto=".1f",
        aspect="auto",
    )
    fig.update_layout(height=380)
    return fig


def render_sidebar(
    theme_data: dict | None,
    comparison: dict | None,
    evaluations: dict | None,
) -> dict:
    """Render interactive sidebar controls and return user selections."""
    st.sidebar.header("Dashboard Controls")

    view = st.sidebar.radio(
        "Navigate to",
        ["Overview", "Themes & Insights", "Indicators & Trends",
         "Model Comparison", "Evaluation & Chapters"],
    )

    st.sidebar.divider()
    st.sidebar.subheader("Filters")

    theme_defaults = [t for t in ALL_THEMES
                      if theme_data and theme_data.get("theme_distribution", {}).get(t, 0) > 0]
    if not theme_defaults:
        theme_defaults = ALL_THEMES[:4]

    selected_themes = st.sidebar.multiselect(
        "Themes to display",
        ALL_THEMES,
        default=theme_defaults,
        format_func=lambda x: x.title(),
    )

    chart_type = st.sidebar.selectbox(
        "Theme chart type",
        ["Vertical Bar", "Horizontal Bar", "Pie"],
    )

    trend_metric = st.sidebar.selectbox(
        "Trend metric",
        ["HDI by Region", "HPI-1 by Region"],
    )

    all_regions = sorted({r["region"] for r in REGIONAL_HDI_DATA})
    selected_regions = st.sidebar.multiselect(
        "Regions",
        all_regions,
        default=["Total", "Tirana", "Mountainous"],
    )

    year_range = st.sidebar.slider(
        "Year range",
        min_value=2002, max_value=2008, value=(2002, 2008), step=1,
    )

    available_models = list(comparison.get("model_outputs", {}).keys()) if comparison else []
    selected_models = st.sidebar.multiselect(
        "LLM models",
        available_models,
        default=available_models,
        format_func=_short_model,
    )

    available_indicators = list(INDICATOR_LABELS.keys())
    selected_indicators = st.sidebar.multiselect(
        "Indicators",
        available_indicators,
        default=["life_expectancy_years", "literacy_rate_percent",
                 "gni_per_capita_ppp_usd", "mean_years_schooling"],
        format_func=lambda k: INDICATOR_LABELS[k],
    )

    eval_tasks = list(evaluations.keys()) if evaluations else []
    selected_eval_tasks = st.sidebar.multiselect(
        "Evaluation tasks",
        eval_tasks,
        default=eval_tasks,
        format_func=lambda x: x.replace("_", " ").title(),
    )

    show_strengths = st.sidebar.toggle("Show strengths", value=True)
    show_challenges = st.sidebar.toggle("Show challenges", value=True)

    return {
        "view": view,
        "selected_themes": selected_themes,
        "chart_type": chart_type,
        "trend_metric": trend_metric,
        "selected_regions": selected_regions,
        "year_range": year_range,
        "selected_models": selected_models,
        "selected_indicators": selected_indicators,
        "selected_eval_tasks": selected_eval_tasks,
        "show_strengths": show_strengths,
        "show_challenges": show_challenges,
    }


def render_overview(
    indicators: dict | None,
    evaluations: dict | None,
    model_analysis: dict | None,
    strengths: dict | None,
    controls: dict,
) -> None:
    """Overview tab with KPI metrics and summary cards."""
    ind = indicators.get("indicators", {}) if indicators else {}

    c1, c2, c3, c4, c5 = st.columns(5)
    c1.metric("Life Expectancy", f"{ind.get('life_expectancy_years', '—')} yrs")
    c2.metric("Literacy Rate", f"{ind.get('literacy_rate_percent', '—')}%")
    c3.metric("GNI per Capita", f"${ind.get('gni_per_capita_ppp_usd', '—'):,}" if ind.get("gni_per_capita_ppp_usd") else "—")
    c4.metric("Population", f"{ind.get('population', 0):,}" if ind.get("population") else "—")
    avg_score = 0
    if evaluations:
        scores = [v.get("overall_score", 0) for v in evaluations.values()]
        avg_score = sum(scores) / len(scores) if scores else 0
    c5.metric("Avg Eval Score", f"{avg_score:.2f}/5")

    col_a, col_b = st.columns(2)
    with col_a:
        if controls["show_strengths"] and strengths:
            st.subheader("Key Strengths")
            for s in strengths.get("strengths", []):
                st.success(s)
    with col_b:
        if controls["show_challenges"] and strengths:
            st.subheader("Key Challenges")
            for c in strengths.get("challenges", []):
                st.warning(c)

    if model_analysis:
        st.subheader("Cross-LLM Summary")
        m1, m2, m3 = st.columns(3)
        m1.info(f"**Most stable:** {_short_model(model_analysis.get('most_stable_model', 'N/A'))}")
        m2.info(f"**Richest themes:** {_short_model(model_analysis.get('richest_thematic_model', 'N/A'))}")
        m3.info(model_analysis.get("summary", ""))


def render_themes_tab(theme_data: dict | None, controls: dict) -> None:
    """Themes tab with interactive chart and drill-down evidence."""
    if not theme_data:
        st.warning("No theme data available.")
        return

    col1, col2 = st.columns([3, 2])

    with col1:
        if controls["selected_themes"]:
            fig = build_theme_chart(theme_data, controls["selected_themes"], controls["chart_type"])
            event = st.plotly_chart(
                fig, use_container_width=True,
                on_select="rerun", selection_mode="points",
                key="theme_chart",
            )
            if event and event.selection and event.selection.points:
                pt = event.selection.points[0]
                clicked = pt.get("label") or pt.get("x") or pt.get("y")
                st.session_state["clicked_theme"] = str(clicked).lower()
        else:
            st.info("Select at least one theme in the sidebar.")

    with col2:
        st.subheader("Theme Evidence")
        clicked = st.session_state.get("clicked_theme")
        if clicked:
            st.markdown(f"**Selected theme:** {clicked.title()}")
        chunk_details = theme_data.get("chunk_details", [])
        shown = 0
        for chunk in chunk_details:
            if clicked and chunk.get("theme_counts", {}).get(clicked, 0) == 0:
                continue
            evidence = chunk.get("evidence", {})
            if evidence:
                for theme_key, quote in evidence.items():
                    if clicked and theme_key != clicked and theme_key != "theme_name":
                        continue
                    st.markdown(f"**Chunk {chunk.get('chunk_id')}**")
                    st.caption(quote if isinstance(quote, str) else str(quote))
                    shown += 1
        if shown == 0:
            st.caption("Click a bar/slice in the chart to see supporting evidence.")


def render_trends_tab(controls: dict, trends: dict | None) -> None:
    """Trends tab with regional interactive line chart."""
    col1, col2 = st.columns([3, 1])

    with col1:
        if controls["selected_regions"]:
            fig = build_trend_chart(
                controls["trend_metric"],
                controls["selected_regions"],
                controls["year_range"],
            )
            st.plotly_chart(fig, use_container_width=True, key="trend_chart")
        else:
            st.info("Select at least one region in the sidebar.")

    with col2:
        st.subheader("Trend Info")
        if trends:
            for t in trends.get("trends", []):
                if t.get("plottable"):
                    with st.expander(t.get("name", "Trend")):
                        st.write(f"**Metric:** {t.get('metric')}")
                        st.write(f"**Unit:** {t.get('unit')}")
                        st.write(f"**Chart type:** {t.get('chart_type', 'line')}")
        st.caption("Use sidebar to switch HDI ↔ HPI-1, filter regions and years.")


def render_model_tab(
    comparison: dict | None,
    indicators: dict | None,
    controls: dict,
) -> None:
    """Model comparison tab with filterable bar and radar charts."""
    col1, col2 = st.columns(2)

    with col1:
        if comparison and controls["selected_models"] and controls["selected_indicators"]:
            fig = build_model_comparison_chart(
                comparison, controls["selected_models"], controls["selected_indicators"],
            )
            st.plotly_chart(fig, use_container_width=True, key="model_bar")
        else:
            st.info("Select models and indicators in the sidebar.")

    with col2:
        if controls["selected_models"]:
            fig = build_radar_chart(comparison, indicators, controls["selected_models"])
            if fig.data:
                st.plotly_chart(fig, use_container_width=True, key="radar_chart")

    if comparison:
        st.subheader("Model Output Details")
        model_choice = st.selectbox(
            "Inspect model output",
            controls["selected_models"] or list(comparison["model_outputs"].keys()),
            format_func=_short_model,
        )
        if model_choice:
            out = comparison["model_outputs"].get(model_choice, {})
            st.json(out.get("indicators", {}))
            if out.get("source_note"):
                st.caption(f"Source note: {out['source_note']}")


def render_eval_tab(
    evaluations: dict | None,
    chapter_summaries: list | None,
    key_results: dict | None,
    controls: dict,
) -> None:
    """Evaluation scores and searchable chapter summaries."""
    if evaluations and controls["selected_eval_tasks"]:
        fig = build_evaluation_chart(evaluations, controls["selected_eval_tasks"])
        st.plotly_chart(fig, use_container_width=True, key="eval_chart")

        st.subheader("Evaluation Details")
        task = st.selectbox(
            "Select task to inspect",
            controls["selected_eval_tasks"],
            format_func=lambda x: x.replace("_", " ").title(),
        )
        if task and task in evaluations:
            ev = evaluations[task]
            s1, s2, s3 = st.columns(3)
            scores = ev.get("scores", {})
            s1.metric("Consistency", f"{scores.get('consistency', '—')}/5")
            s2.metric("Completeness", f"{scores.get('completeness', '—')}/5")
            s3.metric("Factual Alignment", f"{scores.get('factual_alignment', '—')}/5")
            if ev.get("issues"):
                st.markdown("**Issues**")
                for issue in ev["issues"]:
                    st.error(issue)
            if ev.get("strengths_of_extraction"):
                st.markdown("**Strengths**")
                for s in ev["strengths_of_extraction"]:
                    st.success(s)

    if chapter_summaries:
        st.subheader("Chapter Summaries")
        chapter_names = [c.get("chapter", "Unknown") for c in chapter_summaries]
        selected_chapter = st.selectbox("Select chapter", chapter_names)

        search = st.text_input("Search summaries", placeholder="e.g. EU, poverty, capacity...")

        rows = []
        for item in chapter_summaries:
            ch = item.get("chapter", "Unknown")
            summary = item.get("summary", "")
            if selected_chapter and ch != selected_chapter:
                continue
            if search and search.lower() not in summary.lower():
                continue
            rows.append({
                "Chapter": ch,
                "Words": item.get("word_count", len(summary.split())),
                "Summary": summary,
            })

        st.dataframe(
            pd.DataFrame(rows),
            use_container_width=True,
            hide_index=True,
            column_config={
                "Summary": st.column_config.TextColumn(width="large"),
            },
        )

    if key_results:
        with st.expander("Full Report Key Results"):
            for bullet in key_results.get("key_results", []):
                st.markdown(f"- {bullet}")


def main() -> None:
    st.title(f"🇦🇱 {COUNTRY} National Human Development Report {REPORT_YEAR}")
    st.caption(REPORT_TITLE)

    key_results = load_json("key_results.json")
    chapter_summaries = load_json("chapter_summaries.json")
    theme_data = load_json("theme_distribution.json")
    indicators = load_json("numerical_indicators.json")
    strengths = load_json("strengths_challenges.json")
    trends = load_json("demographic_trends.json")
    comparison = load_json("model_comparison.json")
    evaluations = load_json("evaluations.json")
    model_analysis = load_json("model_comparison_analysis.json")

    if not any([key_results, theme_data, indicators]):
        st.error("No outputs found. Run `python run_pipeline.py` first.")
        st.code("python run_pipeline.py")
        return

    controls = render_sidebar(theme_data, comparison, evaluations)

    if controls["view"] == "Overview":
        render_overview(indicators, evaluations, model_analysis, strengths, controls)
        if theme_data and controls["selected_themes"]:
            st.plotly_chart(
                build_theme_chart(theme_data, controls["selected_themes"], controls["chart_type"]),
                use_container_width=True, key="overview_theme",
            )
    elif controls["view"] == "Themes & Insights":
        render_themes_tab(theme_data, controls)
    elif controls["view"] == "Indicators & Trends":
        render_trends_tab(controls, trends)
    elif controls["view"] == "Model Comparison":
        render_model_tab(comparison, indicators, controls)
    elif controls["view"] == "Evaluation & Chapters":
        render_eval_tab(evaluations, chapter_summaries, key_results, controls)


if __name__ == "__main__":
    main()
