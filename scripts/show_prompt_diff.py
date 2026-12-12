"""Print real train/test prompt strings for no-CoT, CoT, Coconut on one ProsQA sample."""

from __future__ import annotations

import argparse
import json
from pathlib import Path


def pack_nocot(q: str, ans: str) -> str:
    return f"{q}\n### {ans}"


def pack_cot(q: str, steps: list[str], ans: str) -> str:
    return q + "\n" + "\n".join(steps) + f"\n### {ans}"


def pack_coconut_train(q: str, steps: list[str], ans: str, stage: int) -> str:
    latent = "<|start-latent|>" + ("<|latent|>" * stage) + "<|end-latent|>"
    rest = steps[stage:]
    body = ("\n".join(rest) + "\n") if rest else ""
    return f"{q}\n{latent}\n{body}### {ans}"


def pack_coconut_test(q: str, k: int = 6) -> str:
    return q + "\n" + "<|start-latent|>" + ("<|latent|>" * k) + "<|end-latent|>"


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--data", type=Path, default=Path("data/budget_3k/prosqa_train.json"))
    parser.add_argument("--id", type=str, default="")
    parser.add_argument("--which", choices=[
        "nocot_train", "nocot_test", "cot_train", "cot_test",
        "coconut_stage0", "coconut_stage2", "coconut_test", "all",
    ], default="all")
    args = parser.parse_args()

    rows = json.loads(args.data.read_text(encoding="utf-8"))
    if args.id:
        row = next(r for r in rows if r.get("stable_id") == args.id)
    else:
        row = sorted(rows, key=lambda r: (len(r["steps"]), len(r["question"])))[0]

    q, steps, ans = row["question"], row["steps"], row["answer"]
    print("id:", row.get("stable_id"))
    prompts = {
        "nocot_train": pack_nocot(q, ans),
        "nocot_test": q,
        "cot_train": pack_cot(q, steps, ans),
        "cot_test": q,
        "coconut_stage0": pack_coconut_train(q, steps, ans, 0),
        "coconut_stage2": pack_coconut_train(q, steps, ans, 2),
        "coconut_test": pack_coconut_test(q, 6),
    }
    keys = list(prompts) if args.which == "all" else [args.which]
    for k in keys:
        print("\n" + "=" * 20, k, "=" * 20)
        print(prompts[k])


if __name__ == "__main__":
    main()
