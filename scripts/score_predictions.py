"""Recompute accuracy from a predictions JSONL without reloading the model."""

from __future__ import annotations

import argparse
import csv
import json
from pathlib import Path


def extract_answer(text: str) -> str:
    # Match upstream run.py: text_output.split("#")[-1]
    return text.split("#")[-1].replace(",", "").strip()


def normalize_gold(answer: str) -> str:
    return answer.replace(",", "").strip()


def score_file(path: Path) -> dict:
    rows = []
    with path.open(encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            rows.append(json.loads(line))

    n = len(rows)
    correct = 0
    missing = 0
    gen_tokens = []
    latent_steps = []
    for r in rows:
        gold = normalize_gold(r.get("gold", ""))
        pred = r.get("pred_answer")
        if pred is None:
            raw = r.get("raw_output", "")
            pred = extract_answer(raw) if raw else ""
            r["pred_answer"] = pred
        if r.get("error"):
            missing += 1
            r["correct"] = False
        else:
            r["correct"] = pred == gold
        correct += int(r["correct"])
        if r.get("num_generated_tokens") is not None:
            gen_tokens.append(r["num_generated_tokens"])
        if r.get("num_latent_steps") is not None:
            latent_steps.append(r["num_latent_steps"])

    return {
        "path": str(path),
        "n": n,
        "correct": correct,
        "accuracy": (correct / n) if n else 0.0,
        "errors": missing,
        "avg_generated_tokens": (sum(gen_tokens) / len(gen_tokens)) if gen_tokens else None,
        "avg_latent_steps": (sum(latent_steps) / len(latent_steps)) if latent_steps else None,
        "rows": rows,
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("predictions", type=Path, nargs="+")
    parser.add_argument("--summary-csv", type=Path, default=Path("results/summary.csv"))
    parser.add_argument("--run-id", type=str, default="")
    parser.add_argument("--method", type=str, default="")
    parser.add_argument("--seed", type=int, default=0)
    parser.add_argument("--extra-json", type=Path, default=None, help="Optional metrics json to merge")
    args = parser.parse_args()

    args.summary_csv.parent.mkdir(parents=True, exist_ok=True)
    extras = {}
    if args.extra_json and args.extra_json.exists():
        extras = json.loads(args.extra_json.read_text(encoding="utf-8"))

    fieldnames = [
        "run_id",
        "method",
        "seed",
        "predictions",
        "correct",
        "total",
        "accuracy",
        "avg_generated_tokens",
        "avg_latent_steps",
        "peak_vram_mb",
        "samples_per_sec",
        "seconds",
    ]

    write_header = not args.summary_csv.exists()
    with args.summary_csv.open("a", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        if write_header:
            writer.writeheader()
        for path in args.predictions:
            scored = score_file(path)
            method = args.method or path.stem.replace("predictions_", "")
            row = {
                "run_id": args.run_id or extras.get("run_id", ""),
                "method": method,
                "seed": args.seed if args.seed is not None else extras.get("seed", ""),
                "predictions": str(path),
                "correct": scored["correct"],
                "total": scored["n"],
                "accuracy": f"{scored['accuracy']:.6f}",
                "avg_generated_tokens": scored["avg_generated_tokens"],
                "avg_latent_steps": scored["avg_latent_steps"],
                "peak_vram_mb": extras.get("peak_vram_mb", ""),
                "samples_per_sec": extras.get("samples_per_sec", ""),
                "seconds": extras.get("seconds", ""),
            }
            writer.writerow(row)
            print(
                f"{path}: {scored['correct']}/{scored['n']} = {scored['accuracy']:.4f}"
            )


if __name__ == "__main__":
    main()
