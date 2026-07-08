"""Ollama local LLM client with JSON parsing helpers."""

from __future__ import annotations

import json
import re
from typing import Any

import ollama

from config import EVALUATOR_MODEL, EXTRACTOR_MODEL, LLM_TEMPERATURE, LLM_TIMEOUT


def call_llm(
    prompt: str,
    model: str | None = None,
    temperature: float = LLM_TEMPERATURE,
    system: str | None = None,
) -> str:
    """
    Send a prompt to a local Ollama model and return the raw response text.
    """
    model = model or EXTRACTOR_MODEL
    messages: list[dict[str, str]] = []

    if system:
        messages.append({"role": "system", "content": system})
    messages.append({"role": "user", "content": prompt})

    response = ollama.chat(
        model=model,
        messages=messages,
        options={"temperature": temperature},
        keep_alive="10m",
    )
    return response["message"]["content"]


def parse_json_response(raw: str) -> Any:
    """
    Extract and parse JSON from an LLM response that may include markdown fences.
    """
    text = raw.strip()

    fence_match = re.search(r"```(?:json)?\s*([\s\S]*?)\s*```", text)
    if fence_match:
        text = fence_match.group(1).strip()

    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1:
        text = text[start : end + 1]

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        # Attempt to fix trailing commas
        cleaned = re.sub(r",\s*([}\]])", r"\1", text)
        return json.loads(cleaned)


def call_llm_json(
    prompt: str,
    model: str | None = None,
    temperature: float = LLM_TEMPERATURE,
    retries: int = 2,
) -> Any:
    """Call LLM and parse JSON output, retrying on parse failure."""
    model = model or EXTRACTOR_MODEL
    last_error: Exception | None = None

    for attempt in range(retries + 1):
        raw = call_llm(
            prompt,
            model=model,
            temperature=temperature if attempt == 0 else 0.0,
            system="You are a precise data extraction assistant. Always respond with valid JSON only.",
        )
        try:
            return parse_json_response(raw)
        except (json.JSONDecodeError, ValueError) as exc:
            last_error = exc
            prompt = (
                f"{prompt}\n\nYour previous response was not valid JSON. "
                f"Return ONLY a valid JSON object with no extra text."
            )

    raise ValueError(f"Failed to parse JSON from {model} after {retries + 1} attempts: {last_error}")


def get_extractor_model() -> str:
    return EXTRACTOR_MODEL


def get_evaluator_model() -> str:
    return EVALUATOR_MODEL
