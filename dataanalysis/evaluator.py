"""LLM-based evaluation of extraction quality using a second model."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from config import EVALUATOR_MODEL, EXTRACTOR_MODEL, OUTPUT_DIR
from extractors import _select_representative_text
from llm_client import call_llm_json
from prompts import EVALUATION_PROMPT, MODEL_COMPARISON_PROMPT


def evaluate_extraction(
    task_name: str,
    source_text: str,
    extracted_output: Any,
    evaluator_model: str | None = None,
    extractor_model: str | None = None,
) -> dict:
    """
    Use a different LLM to assess consistency, completeness, and factual alignment.
    """
    evaluator_model = evaluator_model or EVALUATOR_MODEL
    extractor_model = extractor_model or EXTRACTOR_MODEL

    if isinstance(extracted_output, dict):
        output_str = json.dumps(extracted_output, indent=2, ensure_ascii=False)
    else:
        output_str = str(extracted_output)

    prompt = EVALUATION_PROMPT.format(
        task_name=task_name,
        extractor_model=extractor_model,
        evaluator_model=evaluator_model,
        source_text=source_text[:6000],
        extracted_output=output_str[:4000],
    )

    result = call_llm_json(prompt, model=evaluator_model)
    result["evaluator_model"] = evaluator_model
    return result


def evaluate_all_tasks(
    cleaned_text: str,
    extractions: dict[str, Any],
) -> dict[str, dict]:
    """Run evaluation on each major extraction task."""
    source_excerpt = _select_representative_text(cleaned_text, max_chars=12000)
    evaluations: dict[str, dict] = {}

    task_map = {
        "key_results": extractions.get("key_results"),
        "chapter_summaries": extractions.get("chapter_summaries"),
        "theme_distribution": extractions.get("theme_distribution"),
        "strengths_challenges": extractions.get("strengths_challenges"),
        "numerical_indicators": extractions.get("numerical_indicators"),
        "demographic_trends": extractions.get("demographic_trends"),
    }

    for task_name, output in task_map.items():
        if output is None:
            continue
        extractor_model = output.get("extractor_model", EXTRACTOR_MODEL) if isinstance(output, dict) else EXTRACTOR_MODEL
        evaluations[task_name] = evaluate_extraction(
            task_name=task_name,
            source_text=source_excerpt,
            extracted_output=output,
            extractor_model=extractor_model,
        )

    return evaluations


def compare_models(model_outputs: dict[str, Any], task_name: str) -> dict:
    """Cross-LLM behaviour analysis using the evaluator model."""
    outputs_str = json.dumps(model_outputs, indent=2, ensure_ascii=False)[:8000]
    prompt = MODEL_COMPARISON_PROMPT.format(
        task_name=task_name,
        model_outputs=outputs_str,
    )
    return call_llm_json(prompt, model=EVALUATOR_MODEL)


def save_evaluations(evaluations: dict, filename: str = "evaluations.json") -> Path:
    """Persist evaluation results."""
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    eval_dir = OUTPUT_DIR / "evaluations"
    eval_dir.mkdir(exist_ok=True)
    path = eval_dir / filename
    path.write_text(json.dumps(evaluations, indent=2, ensure_ascii=False), encoding="utf-8")
    return path
