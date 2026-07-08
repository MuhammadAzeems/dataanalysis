"""Configuration for the Albania HDR 2010 LLM extraction pipeline."""

from pathlib import Path

# Paths
PROJECT_ROOT = Path(__file__).resolve().parent
PDF_PATH = PROJECT_ROOT / "albania_hdr_2010.pdf"
OUTPUT_DIR = PROJECT_ROOT / "outputs"
FIGURES_DIR = OUTPUT_DIR / "figures"

# Local LLM models (Ollama)
EXTRACTOR_MODEL = "llama3.1:latest"   # Primary extraction & summarisation
EVALUATOR_MODEL = "mistral:latest"    # Quality assessment (different LLM)
COMPARISON_MODELS = [
    "llama3.1:latest",
    "mistral:latest",
    "phi3:mini",                       # Third model for cross-LLM analysis
]

# Ollama settings
OLLAMA_HOST = "http://localhost:11434"
LLM_TEMPERATURE = 0.1
LLM_TIMEOUT = 300

# PDF processing
CHUNK_SIZE = 3500          # Characters per chunk for LLM context
CHUNK_OVERLAP = 200
MAX_CHUNKS_FOR_THEMES = 20 # Limit theme extraction calls (cost/time)

# Report metadata
COUNTRY = "Albania"
REPORT_YEAR = 2010
REPORT_TITLE = "Capacity Development and Integration with the European Union"

# Body chapter headings (regex) — avoids matching TOC entries with page numbers
BODY_CHAPTER_PATTERNS: list[tuple[str, str]] = [
    ("Executive Summary", r"^EXECUTIVE SUMMARY\s*$"),
    ("1.0 INTRODUCTION", r"INTRODUCTION CHAPTER ONE"),
    ("2.0 CAPACITY DEVELOPMENT CONTEXT", r"CAPACITY DEVELOPMENT CONTEXT CHAPTER TWO"),
    ("3.0 REFORMING PUBLIC ADMINISTRATION", r"REFORMING PUBLIC ADMINISTRATION CHAPTER THREE"),
    ("4.0 SOCIAL INCLUSION", r"SOCIAL INCLUSION CHAPTER FOUR"),
    ("5.0 CONCLUSIONS AND RECOMMENDATIONS", r"CONCLUSIONS AND RECOMMENDATIONS CHAPTER FIVE"),
    ("ANNEX 1", r"^ANNEX 1\s*:\s"),
    ("ANNEX 2", r"^ANNEX 2\s*:\s"),
]

# Marker that separates the table of contents from report body text
BODY_START_MARKER = "FOREWORD REMARKS"

THEME_KEYWORDS = [
    "education",
    "health",
    "inequality",
    "economy",
    "gender",
    "climate",
    "employment",
]
