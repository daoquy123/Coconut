"""Create a fixed small ProsQA subset + manifest for smoke / pilot runs."""

from __future__ import annotations

import argparse
import hashlib
import json
import random
from pathlib import Path


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def sample_split(rows: list, n: int, seed: int, label: str) -> list:
    rng = random.Random(seed)
    idxs = list(range(len(rows)))
    rng.shuffle(idxs)
    chosen = sorted(idxs[:n])
    out = []
    for i in chosen:
        item = dict(rows[i])
        item["source_split"] = label
        item["source_index"] = i
        item["stable_id"] = f"{label}-{i}"
        out.append(item)
    return out


def overlap_report(a: list, b: list, key: str = "question") -> int:
    sa = {x[key] for x in a}
    sb = {x[key] for x in b}
    return len(sa & sb)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--data-dir", type=Path, default=Path("data"))
    parser.add_argument("--out-dir", type=Path, default=Path("data/smoke"))
    parser.add_argument("--train-n", type=int, default=64)
    parser.add_argument("--valid-n", type=int, default=16)
    parser.add_argument("--test-n", type=int, default=16)
    parser.add_argument("--seed", type=int, default=0)
    args = parser.parse_args()

    args.out_dir.mkdir(parents=True, exist_ok=True)

    splits = {}
    for name in ("train", "valid", "test"):
        path = args.data_dir / f"prosqa_{name}.json"
        with path.open(encoding="utf-8") as f:
            splits[name] = json.load(f)

    n_map = {"train": args.train_n, "valid": args.valid_n, "test": args.test_n}
    sampled = {
        name: sample_split(rows, n_map[name], args.seed + i, name)
        for i, (name, rows) in enumerate(splits.items())
    }

    for name, rows in sampled.items():
        out = args.out_dir / f"prosqa_{name}.json"
        # Keep upstream schema fields expected by training code.
        compact = [
            {
                "question": r["question"],
                "answer": r["answer"],
                "steps": r["steps"],
                "stable_id": r["stable_id"],
                "source_index": r["source_index"],
            }
            for r in rows
        ]
        with out.open("w", encoding="utf-8") as f:
            json.dump(compact, f, ensure_ascii=False, indent=2)

    # Length / step stats for the README and Methods section.
    stats = {}
    for name, rows in sampled.items():
        step_lens = [len(r["steps"]) for r in rows]
        q_chars = [len(r["question"]) for r in rows]
        stats[name] = {
            "n": len(rows),
            "steps_mean": sum(step_lens) / len(step_lens),
            "steps_min": min(step_lens),
            "steps_max": max(step_lens),
            "question_chars_mean": sum(q_chars) / len(q_chars),
            "ids": [r["stable_id"] for r in rows],
        }

    full_checksums = {
        name: sha256_file(args.data_dir / f"prosqa_{name}.json")
        for name in ("train", "valid", "test")
    }
    smoke_checksums = {
        name: sha256_file(args.out_dir / f"prosqa_{name}.json")
        for name in ("train", "valid", "test")
    }

    overlaps = {
        "train_valid_questions": overlap_report(sampled["train"], sampled["valid"]),
        "train_test_questions": overlap_report(sampled["train"], sampled["test"]),
        "valid_test_questions": overlap_report(sampled["valid"], sampled["test"]),
    }

    manifest = {
        "seed": args.seed,
        "source": "facebookresearch/coconut data/prosqa_*.json",
        "full_split_sizes": {k: len(v) for k, v in splits.items()},
        "full_checksums_sha256": full_checksums,
        "smoke_checksums_sha256": smoke_checksums,
        "smoke_sizes": {k: v["n"] for k, v in stats.items()},
        "stats": stats,
        "question_overlaps_in_smoke": overlaps,
        "note": (
            "Smoke subset is for software / VRAM checks only. "
            "Main experiments should use official splits or a larger fixed subset."
        ),
    }
    with (args.out_dir / "manifest.json").open("w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    print(json.dumps({k: manifest[k] for k in ("smoke_sizes", "question_overlaps_in_smoke", "smoke_checksums_sha256")}, indent=2))
    print(f"Wrote smoke data + manifest to {args.out_dir}")


if __name__ == "__main__":
    main()
