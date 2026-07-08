"""
Main pipeline orchestrator for Albania NHDR 2010 LLM extraction assignment.

Usage:
    python run_pipeline.py              # Full pipeline
    python run_pipeline.py --quick      # Faster run (fewer chunks)
    python run_pipeline.py --compare    # Include 3-model comparison
    python run_pipeline.py --skip-eval    # Skip evaluator LLM calls
"""

from __future__ import annotations

import argparse
import json
import sys
import time
from pathlib import Path

from config import COMPARISON_MODELS, MAX_CHUNKS_FOR_THEMES, OUTPUT_DIR
from evaluator import compare_models, evaluate_all_tasks, save_evaluations
from extractors import (
    extract_demographic_trends,
    extract_key_results,
    extract_numerical_indicators,
    extract_strengths_challenges,
    extract_theme_distribution,
    run_multi_model_extraction,
    save_json,
    summarise_chapters,
)
from pdf_processor import process_pdf


def check_ollama_models(required: list[str]) -> list[str]:
    """Return list of missing Ollama models."""
    import ollama

    response = ollama.list()
    available = {m.model for m in response.models}
    missing = []
    for model in required:
        if model not in available:
            base = model.split(":")[0]
            if not any(a.startswith(base) for a in available):
                missing.append(model)
    return missing


def run_pipeline(
    quick: bool = False,
    compare: bool = True,
    skip_eval: bool = False,
) -> None:
    """Execute the full PDF-to-dashboard extraction pipeline."""
    print("=" * 60)
    print("Albania NHDR 2010 — Local LLM Extraction Pipeline")
    print("=" * 60)

    required_models = ["llama3.1:latest", "mistral:latest"]
    if compare:
        required_models.extend(COMPARISON_MODELS)
    missing = check_ollama_models(list(set(required_models)))
    if missing:
        print(f"WARNING: Missing Ollama models: {missing}")
        print("Pull them with: ollama pull <model_name>")

    # Step 1: PDF Processing
    print("\n[1/4] Processing PDF...")
    pdf_data = process_pdf()
    print(f"  Pages processed: {pdf_data['cleaned_char_count']:,} chars")
    print(f"  Chapters found: {pdf_data['num_chapters']}")
    print(f"  Chunks created: {pdf_data['num_chunks']}")

    cleaned_text = pdf_data["cleaned_text"]
    chapters = pdf_data["chapters"]
    chunks = pdf_data["chunks"]

    if quick:
        chunks = chunks[:5]
        print("  (--quick mode: using first 5 chunks only)")

    extractions: dict = {}

    # Step 2: Task 1 — Summarisation
    print("\n[2/4] Task 1: Key results & chapter summaries...")
    t0 = time.time()
    key_results = extract_key_results(cleaned_text)
    save_json(key_results, "key_results.json")
    print(f"  Key results: {len(key_results.get('key_results', []))} bullets")

    chapter_summaries = summarise_chapters(chapters)
    save_json(chapter_summaries, "chapter_summaries.json")
    print(f"  Chapter summaries: {len(chapter_summaries)} chapters ({time.time()-t0:.0f}s)")

    extractions["key_results"] = key_results
    extractions["chapter_summaries"] = chapter_summaries

    # Step 3: Task 2 — Thematic & structured extraction
    print("\n[3/4] Task 2: Themes, indicators, trends...")
    t0 = time.time()

    theme_data = extract_theme_distribution(chunks)
    save_json(theme_data, "theme_distribution.json")
    print(f"  Theme distribution: {theme_data.get('theme_distribution', {})}")

    strengths = extract_strengths_challenges(cleaned_text)
    save_json(strengths, "strengths_challenges.json")
    print(f"  Strengths: {len(strengths.get('strengths', []))}, "
          f"Challenges: {len(strengths.get('challenges', []))}")

    indicators = extract_numerical_indicators(cleaned_text)
    save_json(indicators, "numerical_indicators.json")
    print(f"  Indicators extracted: {indicators.get('indicators', {})}")

    trends = extract_demographic_trends(cleaned_text)
    save_json(trends, "demographic_trends.json")
    print(f"  Plottable trends: {len(trends.get('trends', []))} ({time.time()-t0:.0f}s)")

    extractions.update({
        "theme_distribution": theme_data,
        "strengths_challenges": strengths,
        "numerical_indicators": indicators,
        "demographic_trends": trends,
    })

    # Step 4: Evaluation & model comparison
    print("\n[4/4] Evaluation & model comparison...")
    if not skip_eval:
        evaluations = evaluate_all_tasks(cleaned_text, extractions)
        save_evaluations(evaluations)
        print(f"  Evaluated {len(evaluations)} tasks")
        for task, ev in evaluations.items():
            score = ev.get("overall_score", ev.get("scores", {}))
            print(f"    {task}: {score}")
    else:
        print("  Skipped (--skip-eval)")

    if compare:
        print("  Running 3-model comparison on indicators...")
        comparison = run_multi_model_extraction(cleaned_text, task="indicators")
        save_json(comparison, "model_comparison.json")

        print("  Running 3-model comparison on themes...")
        theme_chunks = chunks[:MAX_CHUNKS_FOR_THEMES] if not quick else chunks[:5]
        theme_comparison = run_multi_model_extraction(
            cleaned_text, task="themes", chunks=theme_chunks,
        )
        save_json(theme_comparison, "model_comparison_themes.json")

        if not skip_eval:
            analysis = compare_models(comparison.get("model_outputs", {}), "numerical_indicators")
            save_json(analysis, "model_comparison_analysis.json")
            print(f"  Most stable (indicators): {analysis.get('most_stable_model', 'N/A')}")

            theme_analysis = compare_models(
                theme_comparison.get("model_outputs", {}), "theme_distribution",
            )
            save_json(theme_analysis, "model_comparison_themes_analysis.json")
            print(f"  Richest themes: {theme_analysis.get('richest_thematic_model', 'N/A')}")

    # Save pipeline metadata
    metadata = {
        "country": "Albania",
        "report_year": 2010,
        "extractor_model": key_results.get("extractor_model"),
        "chapters_processed": len(chapters),
        "chunks_processed": len(chunks),
        "output_dir": str(OUTPUT_DIR),
    }
    save_json(metadata, "pipeline_metadata.json")

    print("\n  Exporting static figures for report...")
    try:
        from export_figures import export_all_figures
        export_all_figures()
    except Exception as exc:
        print(f"  Figure export skipped: {exc}")

    print("\n" + "=" * 60)
    print("Pipeline complete! Outputs saved to:", OUTPUT_DIR)
    print("Launch dashboard:  python serve_react_dashboard.py")
    print("              or:  start_dashboard.bat")
    print("=" * 60)


def main() -> None:
    parser = argparse.ArgumentParser(description="Albania HDR 2010 LLM Pipeline")
    parser.add_argument("--quick", action="store_true", help="Faster run with fewer chunks")
    parser.add_argument("--compare", action="store_true", default=True, help="3-model comparison")
    parser.add_argument("--no-compare", action="store_true", help="Skip model comparison")
    parser.add_argument("--skip-eval", action="store_true", help="Skip evaluator LLM")
    args = parser.parse_args()

    run_pipeline(
        quick=args.quick,
        compare=not args.no_compare,
        skip_eval=args.skip_eval,
    )


if __name__ == "__main__":
    main()
