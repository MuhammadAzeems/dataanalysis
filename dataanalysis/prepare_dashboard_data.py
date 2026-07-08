"""Copy pipeline JSON outputs into the React dashboard public folder."""

import json
import shutil
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent
OUTPUT_DIR = PROJECT_ROOT / "outputs"
PUBLIC_DATA = PROJECT_ROOT / "dashboard-ui" / "public" / "data"

FILES = [
    "key_results.json",
    "chapter_summaries.json",
    "theme_distribution.json",
    "strengths_challenges.json",
    "numerical_indicators.json",
    "demographic_trends.json",
    "model_comparison.json",
    "model_comparison_themes.json",
    "model_comparison_analysis.json",
    "model_comparison_themes_analysis.json",
    "pipeline_metadata.json",
    "evaluations/evaluations.json",
]

REGIONAL_DATA = {
    "regional_hdi": [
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
    ],
    "regional_hpi": [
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
    ],
}


def main() -> None:
    PUBLIC_DATA.mkdir(parents=True, exist_ok=True)
    copied = 0
    for rel_path in FILES:
        src = OUTPUT_DIR / rel_path
        dest_name = Path(rel_path).name
        dest = PUBLIC_DATA / dest_name
        if src.exists():
            shutil.copy2(src, dest)
            copied += 1
            print(f"  copied {rel_path}")
        else:
            print(f"  skipped (missing): {rel_path}")

    (PUBLIC_DATA / "regional_data.json").write_text(
        json.dumps(REGIONAL_DATA, indent=2), encoding="utf-8"
    )
    print(f"\nDone — {copied} files copied to {PUBLIC_DATA}")


if __name__ == "__main__":
    main()
