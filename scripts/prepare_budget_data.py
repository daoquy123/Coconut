"""Fixed ProsQA budget split: 3000 train (seeded), full 300 valid, full 500 test."""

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


def compact_rows(rows: list, label: str, indices: list[int] | None = None) -> list:
    out = []
    source_indices = indices if indices is not None else list(range(len(rows)))
    for i, src_i in enumerate(source_indices):
        r = rows[src_i]
        out.append(
            {
                "question": r["question"],
                "answer": r["answer"],
                "steps": r["steps"],
                "stable_id": f"{label}-{src_i}",
                "source_index": src_i,
            }
        )
    return out


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--data-dir", type=Path, default=Path("data"))
    parser.add_argument("--out-dir", type=Path, default=Path("data/budget_3k"))
    parser.add_argument("--train-n", type=int, default=3000)
    parser.add_argument("--seed", type=int, default=0)
    args = parser.parse_args()
    args.out_dir.mkdir(parents=True, exist_ok=True)

    train_full = json.loads((args.data_dir / "prosqa_train.json").read_text(encoding="utf-8"))
    valid_full = json.loads((args.data_dir / "prosqa_valid.json").read_text(encoding="utf-8"))
    test_full = json.loads((args.data_dir / "prosqa_test.json").read_text(encoding="utf-8"))

    assert len(valid_full) == 300, len(valid_full)
    assert len(test_full) == 500, len(test_full)
    assert args.train_n <= len(train_full)

    rng = random.Random(args.seed)
    idxs = list(range(len(train_full)))
    rng.shuffle(idxs)
    chosen = sorted(idxs[: args.train_n])

    train_rows = compact_rows(train_full, "train", chosen)
    valid_rows = compact_rows(valid_full, "valid")
    test_rows = compact_rows(test_full, "test")

    for name, rows in (
        ("train", train_rows),
        ("valid", valid_rows),
        ("test", test_rows),
    ):
        path = args.out_dir / f"prosqa_{name}.json"
        path.write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")

    q_train = {r["question"] for r in train_rows}
    q_valid = {r["question"] for r in valid_rows}
    q_test = {r["question"] for r in test_rows}

    manifest = {
        "seed": args.seed,
        "train_n": args.train_n,
        "train_source_indices": chosen,
        "sizes": {"train": len(train_rows), "valid": len(valid_rows), "test": len(test_rows)},
        "question_overlaps": {
            "train_valid": len(q_train & q_valid),
            "train_test": len(q_train & q_test),
            "valid_test": len(q_valid & q_test),
        },
        "checksums_sha256": {
            name: sha256_file(args.out_dir / f"prosqa_{name}.json")
            for name in ("train", "valid", "test")
        },
        "full_checksums_sha256": {
            name: sha256_file(args.data_dir / f"prosqa_{name}.json")
            for name in ("train", "valid", "test")
        },
        "schedule_note": (
            "Shared 3k train for CoT + Coconut. Official valid(300)/test(500) kept intact."
        ),
    }
    (args.out_dir / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(json.dumps({"sizes": manifest["sizes"], "overlaps": manifest["question_overlaps"]}, indent=2))
    print(f"Wrote {args.out_dir}")


if __name__ == "__main__":
    main()
