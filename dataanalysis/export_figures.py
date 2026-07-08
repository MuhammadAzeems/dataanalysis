"""Export static PNG figures from pipeline JSON outputs for the report."""

from __future__ import annotations

import json
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

from config import COUNTRY, FIGURES_DIR, OUTPUT_DIR

REGIONAL_HDI = [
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

INDICATOR_LABELS = {
    "life_expectancy_years": "Life Expectancy",
    "literacy_rate_percent": "Literacy %",
    "mean_years_schooling": "Mean Schooling",
    "expected_years_schooling": "Expected Schooling",
    "gni_per_capita_ppp_usd": "GNI/Capita",
}


def _load_json(name: str) -> dict | list | None:
    path = OUTPUT_DIR / name
    if path.exists():
        return json.loads(path.read_text(encoding="utf-8"))
    eval_path = OUTPUT_DIR / "evaluations" / name
    if eval_path.exists():
        return json.loads(eval_path.read_text(encoding="utf-8"))
    return None


def _short_model(name: str) -> str:
    return name.split(":")[0]


def export_theme_distribution() -> Path | None:
    """Bar chart of thematic occurrence counts."""
    data = _load_json("theme_distribution.json")
    if not data:
        return None

    dist = data.get("theme_distribution", {})
    themes = list(dist.keys())
    counts = [dist[t] for t in themes]

    fig, ax = plt.subplots(figsize=(8, 5))
    ax.bar([t.title() for t in themes], counts, color="#3b82f6")
    ax.set_title(f"{COUNTRY} NHDR 2010 — Theme Distribution")
    ax.set_ylabel("Chunk mentions")
    ax.tick_params(axis="x", rotation=30)
    fig.tight_layout()

    out = FIGURES_DIR / "theme_distribution.png"
    fig.savefig(out, dpi=150)
    plt.close(fig)
    return out


def export_regional_hdi_trend() -> Path:
    """Line chart of regional HDI trends over time."""
    df = pd.DataFrame(REGIONAL_HDI)
    regions = ["Total", "Tirana", "Mountainous", "Central", "Coast"]

    fig, ax = plt.subplots(figsize=(8, 5))
    for region in regions:
        subset = df[df["region"] == region]
        ax.plot(subset["year"], subset["hdi"], marker="o", label=region)

    ax.set_title(f"{COUNTRY} — Regional HDI Trends (2002–2008)")
    ax.set_xlabel("Year")
    ax.set_ylabel("HDI Value")
    ax.legend()
    ax.grid(True, alpha=0.3)
    fig.tight_layout()

    out = FIGURES_DIR / "regional_hdi_trend.png"
    fig.savefig(out, dpi=150)
    plt.close(fig)
    return out


def export_model_comparison() -> Path | None:
    """Grouped bar chart comparing numerical indicators across LLMs."""
    data = _load_json("model_comparison.json")
    if not data:
        return None

    rows: list[dict] = []
    for model_name, output in data.get("model_outputs", {}).items():
        if "error" in output:
            continue
        for key, label in INDICATOR_LABELS.items():
            val = output.get("indicators", {}).get(key)
            if val is not None:
                rows.append({
                    "Model": _short_model(model_name),
                    "Indicator": label,
                    "Value": val,
                })

    if not rows:
        return None

    df = pd.DataFrame(rows)
    pivot = df.pivot(index="Indicator", columns="Model", values="Value")

    fig, ax = plt.subplots(figsize=(9, 5))
    pivot.plot(kind="bar", ax=ax, width=0.8)
    ax.set_title("Cross-LLM Numerical Indicator Comparison")
    ax.set_ylabel("Value")
    ax.tick_params(axis="x", rotation=25)
    ax.legend(title="Model")
    fig.tight_layout()

    out = FIGURES_DIR / "model_comparison.png"
    fig.savefig(out, dpi=150)
    plt.close(fig)
    return out


def export_radar_chart() -> Path | None:
    """Radar chart of normalised development indicators."""
    data = _load_json("model_comparison.json")
    if not data:
        return None

    norms = {
        "life_expectancy_years": 85.0,
        "literacy_rate_percent": 100.0,
        "mean_years_schooling": 15.0,
        "expected_years_schooling": 18.0,
        "gni_per_capita_ppp_usd": 20000.0,
    }
    categories = [INDICATOR_LABELS[k] for k in norms]
    n = len(categories)
    angles = np.linspace(0, 2 * np.pi, n, endpoint=False).tolist()
    angles += angles[:1]

    fig, ax = plt.subplots(figsize=(7, 7), subplot_kw=dict(polar=True))

    for model_name, output in data.get("model_outputs", {}).items():
        if "error" in output:
            continue
        ind = output.get("indicators", {})
        values = [
            min(ind.get(k, 0) / norms[k], 1.0) if ind.get(k) is not None else 0
            for k in norms
        ]
        values += values[:1]
        ax.plot(angles, values, marker="o", label=_short_model(model_name))
        ax.fill(angles, values, alpha=0.1)

    ax.set_xticks(angles[:-1])
    ax.set_xticklabels(categories, size=8)
    ax.set_title("Development Indicators Radar (normalised)")
    ax.legend(loc="upper right", bbox_to_anchor=(1.3, 1.1))
    fig.tight_layout()

    out = FIGURES_DIR / "radar_chart.png"
    fig.savefig(out, dpi=150, bbox_inches="tight")
    plt.close(fig)
    return out


def export_evaluation_heatmap() -> Path | None:
    """Heatmap of evaluator LLM quality scores."""
    data = _load_json("evaluations.json")
    if not data:
        return None

    rows = []
    for task, ev in data.items():
        for dim, score in ev.get("scores", {}).items():
            rows.append({
                "Task": task.replace("_", " ").title(),
                "Dimension": dim.replace("_", " ").title(),
                "Score": score,
            })

    if not rows:
        return None

    df = pd.DataFrame(rows)
    pivot = df.pivot(index="Task", columns="Dimension", values="Score")

    fig, ax = plt.subplots(figsize=(8, 5))
    im = ax.imshow(pivot.values, cmap="RdYlGn", vmin=1, vmax=5, aspect="auto")
    ax.set_xticks(range(len(pivot.columns)))
    ax.set_xticklabels(pivot.columns, rotation=30, ha="right")
    ax.set_yticks(range(len(pivot.index)))
    ax.set_yticklabels(pivot.index)
    ax.set_title("Evaluator LLM Quality Scores (1–5)")

    for i in range(len(pivot.index)):
        for j in range(len(pivot.columns)):
            ax.text(j, i, f"{pivot.values[i, j]:.1f}", ha="center", va="center", color="black")

    fig.colorbar(im, ax=ax, shrink=0.8)
    fig.tight_layout()

    out = FIGURES_DIR / "evaluation_scores.png"
    fig.savefig(out, dpi=150)
    plt.close(fig)
    return out


def export_all_figures() -> list[Path]:
    """Generate all static figures and return saved file paths."""
    FIGURES_DIR.mkdir(parents=True, exist_ok=True)
    saved: list[Path] = []

    for exporter in (
        export_theme_distribution,
        export_regional_hdi_trend,
        export_model_comparison,
        export_radar_chart,
        export_evaluation_heatmap,
    ):
        path = exporter()
        if path:
            saved.append(path)
            print(f"    saved {path.name}")

    return saved


if __name__ == "__main__":
    export_all_figures()
