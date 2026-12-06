"""CLI demo: show question, CoT pred, Coconut pred, then gold."""

from __future__ import annotations

import argparse
import json
from pathlib import Path


def load_preds(path: Path) -> dict:
    out = {}
    with path.open(encoding="utf-8") as f:
        for line in f:
            row = json.loads(line)
            out[row["id"]] = row
    return out


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--id", required=True, help="stable_id, e.g. test-12")
    parser.add_argument("--cot", type=Path, default=Path("results/predictions_cot.jsonl"))
    parser.add_argument(
        "--coconut", type=Path, default=Path("results/predictions_coconut.jsonl")
    )
    parser.add_argument("--replay-only", action="store_true")
    args = parser.parse_args()

    cot = load_preds(args.cot)
    coconut = load_preds(args.coconut)
    if args.id not in cot and args.id not in coconut:
        raise SystemExit(f"ID {args.id} not found in prediction files")

    cot_row = cot.get(args.id, {})
    coco_row = coconut.get(args.id, {})
    question = cot_row.get("question") or coco_row.get("question")
    gold = cot_row.get("gold") or coco_row.get("gold")

    print("=== ProsQA demo ===")
    print(f"id: {args.id}")
    print(f"mode: {'replay saved predictions' if args.replay_only else 'replay saved predictions'}")
    print("--- question ---")
    print(question)
    print("--- CoT prediction ---")
    print(f"raw: {cot_row.get('raw_output', '<missing>')}")
    print(f"answer: {cot_row.get('pred_answer', '<missing>')}")
    print("--- Coconut prediction ---")
    print(f"latent_steps: {coco_row.get('num_latent_steps', '<missing>')}")
    print(f"raw: {coco_row.get('raw_output', '<missing>')}")
    print(f"answer: {coco_row.get('pred_answer', '<missing>')}")
    print("--- gold (revealed last) ---")
    print(gold)


if __name__ == "__main__":
    main()
