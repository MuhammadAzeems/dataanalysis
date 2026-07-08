"""PDF loading, text cleaning, and document segmentation."""

from __future__ import annotations

import json
import re
from pathlib import Path

import pdfplumber

from config import (
    BODY_CHAPTER_PATTERNS,
    BODY_START_MARKER,
    CHUNK_OVERLAP,
    CHUNK_SIZE,
    OUTPUT_DIR,
    PDF_PATH,
)


def load_pdf_text(pdf_path: Path | None = None) -> str:
    """Extract raw text from all pages of the UN HDR PDF."""
    pdf_path = pdf_path or PDF_PATH
    pages_text: list[str] = []

    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text() or ""
            pages_text.append(page_text)

    return "\n\n".join(pages_text)


def clean_text(raw_text: str) -> str:
    """Normalise whitespace, fix common OCR artefacts, and remove noise."""
    text = raw_text.replace("\x00", " ")
    text = re.sub(r"[^\S\n]+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    # Fix common mojibake from PDF encoding
    text = text.replace("\ufffd", "'")
    text = re.sub(r"(\w)-\s+(\w)", r"\1\2", text)
    return text.strip()


def _find_body_start(cleaned_text: str) -> int:
    """Return the character offset where report body text begins (after the TOC)."""
    idx = cleaned_text.find(BODY_START_MARKER)
    if idx >= 0:
        return idx

    bibliography = re.search(r"Bibliography\s+\d+", cleaned_text)
    if bibliography:
        return bibliography.end()

    return 0


def segment_into_chapters(cleaned_text: str) -> dict[str, str]:
    """
    Split the report into chapters using body section headings.
    Searches only after the table of contents to avoid false TOC matches.
    """
    body_start = _find_body_start(cleaned_text)
    body_text = cleaned_text[body_start:]
    positions: list[tuple[int, str]] = []

    for title, pattern in BODY_CHAPTER_PATTERNS:
        match = re.search(pattern, body_text, re.IGNORECASE | re.MULTILINE)
        if match:
            positions.append((body_start + match.start(), title))

    positions.sort(key=lambda x: x[0])

    chapters: dict[str, str] = {}
    for idx, (start, title) in enumerate(positions):
        end = positions[idx + 1][0] if idx + 1 < len(positions) else len(cleaned_text)
        body = cleaned_text[start:end].strip()
        if len(body) > 50:
            chapters[title] = body

    if not chapters:
        chapters["Full Report"] = cleaned_text

    return chapters


def chunk_text(text: str, chunk_size: int = CHUNK_SIZE, overlap: int = CHUNK_OVERLAP) -> list[dict]:
    """
    Split long text into overlapping chunks suitable for LLM context windows.
    Each chunk is a dict with id, text, and char count.
    """
    if len(text) <= chunk_size:
        return [{"chunk_id": 0, "text": text, "char_count": len(text)}]

    chunks: list[dict] = []
    start = 0
    chunk_id = 0

    while start < len(text):
        end = min(start + chunk_size, len(text))
        if end < len(text):
            break_point = text.rfind("\n\n", start, end)
            if break_point > start + chunk_size // 2:
                end = break_point

        chunk_body = text[start:end].strip()
        if chunk_body:
            chunks.append({
                "chunk_id": chunk_id,
                "text": chunk_body,
                "char_count": len(chunk_body),
            })
            chunk_id += 1

        start = max(end - overlap, start + 1)
        if end >= len(text):
            break

    return chunks


def process_pdf(pdf_path: Path | None = None, save_outputs: bool = True) -> dict:
    """
    Full PDF processing pipeline: load, clean, segment chapters, and chunk.
    Saves intermediate artefacts to outputs/ when save_outputs=True.
    """
    raw_text = load_pdf_text(pdf_path)
    cleaned = clean_text(raw_text)
    chapters = segment_into_chapters(cleaned)
    all_chunks = chunk_text(cleaned)

    result = {
        "pdf_path": str(pdf_path or PDF_PATH),
        "raw_char_count": len(raw_text),
        "cleaned_char_count": len(cleaned),
        "num_chapters": len(chapters),
        "num_chunks": len(all_chunks),
        "chapters": chapters,
        "chunks": all_chunks,
        "cleaned_text": cleaned,
    }

    if save_outputs:
        OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
        (OUTPUT_DIR / "raw_text.txt").write_text(raw_text, encoding="utf-8")
        (OUTPUT_DIR / "cleaned_text.txt").write_text(cleaned, encoding="utf-8")

        chapter_meta = {title: len(body) for title, body in chapters.items()}
        (OUTPUT_DIR / "chapters_meta.json").write_text(
            json.dumps(chapter_meta, indent=2), encoding="utf-8"
        )
        (OUTPUT_DIR / "chunks.json").write_text(
            json.dumps(all_chunks, indent=2), encoding="utf-8"
        )

    return result
