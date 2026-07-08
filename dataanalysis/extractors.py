"""LLM-based extraction functions for summarisation and structured data."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from config import COMPARISON_MODELS, EXTRACTOR_MODEL, MAX_CHUNKS_FOR_THEMES, OUTPUT_DIR
from llm_client import call_llm_json
from prompts import (
    CHAPTER_SUMMARY_PROMPT,
    DEMOGRAPHIC_TRENDS_PROMPT,
    KEY_RESULTS_PROMPT,
    NUMERICAL_INDICATORS_PROMPT,
    STRENGTHS_CHALLENGES_PROMPT,
    THEME_EXTRACTION_PROMPT,
)


def extract_key_results(cleaned_text: str, model: str | None = None) -> dict:
    """Produce bullet-point key findings for the full report."""
    model = model or EXTRACTOR_MODEL
    # Use executive summary + conclusions for representative coverage
    excerpt = _select_representative_text(cleaned_text, max_chars=12000)
    prompt = KEY_RESULTS_PROMPT.format(text=excerpt)
    result = call_llm_json(prompt, model=model)
    result["extractor_model"] = model
    return result


def _enforce_word_limit(text: str, max_words: int = 100) -> tuple[str, int]:
    """Truncate summary text to the assignment word limit."""
    words = text.split()
    if len(words) <= max_words:
        return text, len(words)
    truncated = " ".join(words[:max_words])
    return truncated, max_words


def summarise_chapters(chapters: dict[str, str], model: str | None = None) -> list[dict]:
    """Summarise each chapter in fewer than 100 words."""
    model = model or EXTRACTOR_MODEL
    summaries: list[dict] = []

    for title, body in chapters.items():
        excerpt = body[:8000] if len(body) > 8000 else body
        prompt = CHAPTER_SUMMARY_PROMPT.format(chapter_title=title, text=excerpt)
        summary = call_llm_json(prompt, model=model)
        summary_text, word_count = _enforce_word_limit(summary.get("summary", ""), max_words=100)
        summary["summary"] = summary_text
        summary["word_count"] = word_count
        summary["extractor_model"] = model
        summaries.append(summary)

    return summaries


def extract_theme_distribution(chunks: list[dict], model: str | None = None) -> dict:
    """
    Count thematic distribution across document chunks.
    Aggregates binary theme presence counts from each chunk.
    """
    model = model or EXTRACTOR_MODEL
    theme_totals = {t: 0 for t in [
        "education", "health", "inequality", "economy", "gender", "climate", "employment"
    ]}
    chunk_results: list[dict] = []

    selected = chunks[:MAX_CHUNKS_FOR_THEMES]
    for chunk in selected:
        prompt = THEME_EXTRACTION_PROMPT.format(
            chunk_id=chunk["chunk_id"], text=chunk["text"][:3000]
        )
        parsed = call_llm_json(prompt, model=model)
        counts = parsed.get("theme_counts", {})
        for theme, count in counts.items():
            if theme in theme_totals:
                theme_totals[theme] += int(count)
        chunk_results.append(parsed)

    return {
        "extractor_model": model,
        "chunks_analysed": len(selected),
        "theme_distribution": theme_totals,
        "chunk_details": chunk_results,
    }


def extract_strengths_challenges(cleaned_text: str, model: str | None = None) -> dict:
    """Extract key strengths and challenges (max 5-8 each)."""
    model = model or EXTRACTOR_MODEL
    excerpt = _select_representative_text(cleaned_text, max_chars=15000)
    prompt = STRENGTHS_CHALLENGES_PROMPT.format(text=excerpt)
    result = call_llm_json(prompt, model=model)
    result["extractor_model"] = model
    result["strengths"] = result.get("strengths", [])[:8]
    result["challenges"] = result.get("challenges", [])[:8]
    return result


def extract_numerical_indicators(cleaned_text: str, model: str | None = None) -> dict:
    """Extract HDI and related indicators as structured JSON."""
    model = model or EXTRACTOR_MODEL
    # Prioritise annex sections with tables
    annex_match = cleaned_text.lower().find("annex")
    if annex_match > 0:
        excerpt = cleaned_text[max(0, annex_match - 2000) : annex_match + 12000]
    else:
        excerpt = cleaned_text[-15000:]

    prompt = NUMERICAL_INDICATORS_PROMPT.format(text=excerpt)
    result = call_llm_json(prompt, model=model)
    result["extractor_model"] = model
    return result


def extract_demographic_trends(cleaned_text: str, model: str | None = None) -> dict:
    """Identify plottable time-series trends from the report."""
    model = model or EXTRACTOR_MODEL
    excerpt = _select_representative_text(cleaned_text, max_chars=15000)
    prompt = DEMOGRAPHIC_TRENDS_PROMPT.format(text=excerpt)
    result = call_llm_json(prompt, model=model)
    result["extractor_model"] = model
    return result


def run_multi_model_extraction(
    cleaned_text: str,
    task: str = "indicators",
    chunks: list[dict] | None = None,
) -> dict:
    """
    Run the same extraction task across multiple local LLMs for comparison.
    Supported tasks: indicators, themes, strengths_challenges.
    """
    outputs: dict[str, Any] = {}
    theme_chunks = chunks or [{"chunk_id": 0, "text": cleaned_text[:3500]}]

    for model in COMPARISON_MODELS:
        try:
            if task == "indicators":
                outputs[model] = extract_numerical_indicators(cleaned_text, model=model)
            elif task == "themes":
                outputs[model] = extract_theme_distribution(theme_chunks, model=model)
            elif task == "strengths_challenges":
                outputs[model] = extract_strengths_challenges(cleaned_text, model=model)
            else:
                raise ValueError(f"Unknown task: {task}")
        except Exception as exc:
            outputs[model] = {"error": str(exc)}

    return {"task": task, "model_outputs": outputs}


def _select_representative_text(text: str, max_chars: int = 12000) -> str:
    """Select executive summary, intro, conclusions, and annex for LLM context."""
    sections: list[str] = []
    markers = [
        "Executive Summary",
        "1.0 INTRODUCTION",
        "5.0 CONCLUSIONS",
        "ANNEX 1",
        "Human Development Index",
    ]
    for marker in markers:
        idx = text.find(marker)
        if idx >= 0:
            sections.append(text[idx : idx + max_chars // len(markers)])

    combined = "\n\n".join(sections) if sections else text[:max_chars]
    return combined[:max_chars]


def save_json(data: Any, filename: str) -> Path:
    """Save extraction output to outputs/ directory."""
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    path = OUTPUT_DIR / filename
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")
    return path
