"""Pair CoT vs Coconut predictions, contingency table, McNemar, demo examples."""

from __future__ import annotations

import json
import math
from pathlib import Path


def load_jsonl(path: Path) -> dict[str, dict]:
    rows: dict[str, dict] = {}
    dups = 0
    for line in path.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        r = json.loads(line)
        rid = r["id"]
        if rid in rows:
            dups += 1
        rows[rid] = r
    return rows, dups, sum(1 for _ in path.read_text(encoding="utf-8").splitlines() if _.strip())


def normalize_gold(answer: str) -> str:
    return answer.replace(",", "").strip()


def extract_answer(text: str) -> str:
    return text.split("#")[-1].replace(",", "").strip()


def binom_pmf(k: int, n: int, p: float = 0.5) -> float:
    return math.comb(n, k) * (p ** k) * ((1 - p) ** (n - k))


def mcnemar_exact_two_sided(b: int, c: int) -> float:
    """Exact McNemar two-sided p-value on discordant counts b,c with p=0.5."""
    n = b + c
    if n == 0:
        return 1.0
    # two-sided: sum probabilities of outcomes as or less likely than observed
    obs = binom_pmf(b, n, 0.5)
    total = 0.0
    for k in range(n + 1):
        pk = binom_pmf(k, n, 0.5)
        if pk <= obs + 1e-15:
            total += pk
    return min(1.0, total)


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    cot_path = root / "results" / "predictions_cot.jsonl"
    coco_path = root / "results" / "predictions_coconut.jsonl"
    out_dir = root / "results"
    out_dir.mkdir(parents=True, exist_ok=True)

    cot, cot_dups, cot_lines = load_jsonl(cot_path)
    coco, coco_dups, coco_lines = load_jsonl(coco_path)

    ids = sorted(set(cot) | set(coco))
    common = sorted(set(cot) & set(coco))

    report = {
        "cot_lines": cot_lines,
        "cot_unique_ids": len(cot),
        "cot_duplicate_id_overwrites": cot_dups,
        "coconut_lines": coco_lines,
        "coconut_unique_ids": len(coco),
        "coconut_duplicate_id_overwrites": coco_dups,
        "union_ids": len(ids),
        "intersection_ids": len(common),
        "only_cot_ids": sorted(set(cot) - set(coco)),
        "only_coconut_ids": sorted(set(coco) - set(cot)),
    }

    assert len(common) == 500, f"expected 500 shared IDs, got {len(common)}"
    assert len(cot) == 500 and len(coco) == 500
    assert cot_dups == 0 and coco_dups == 0
    assert not report["only_cot_ids"] and not report["only_coconut_ids"]

    both_correct = []
    only_cot = []
    only_coco = []
    both_wrong = []
    gold_mismatch = []
    paired = []

    cot_ok = 0
    coco_ok = 0

    for rid in common:
        a = cot[rid]
        b = coco[rid]
        gold_a = normalize_gold(a.get("gold", ""))
        gold_b = normalize_gold(b.get("gold", ""))
        if gold_a != gold_b:
            gold_mismatch.append(rid)
        gold = gold_a

        pred_a = a.get("pred_answer")
        if pred_a is None:
            pred_a = extract_answer(a.get("raw_output", ""))
        pred_b = b.get("pred_answer")
        if pred_b is None:
            pred_b = extract_answer(b.get("raw_output", ""))
        pred_a = normalize_gold(str(pred_a))
        pred_b = normalize_gold(str(pred_b))

        ca = (not a.get("error")) and pred_a == gold
        cb = (not b.get("error")) and pred_b == gold
        cot_ok += int(ca)
        coco_ok += int(cb)

        row = {
            "id": rid,
            "gold": gold,
            "question": a.get("question") or b.get("question"),
            "cot_pred": pred_a,
            "coconut_pred": pred_b,
            "cot_correct": ca,
            "coconut_correct": cb,
            "cot_raw": a.get("raw_output", ""),
            "coconut_raw": b.get("raw_output", ""),
            "cot_latent_steps": a.get("num_latent_steps"),
            "coconut_latent_steps": b.get("num_latent_steps"),
            "cot_gen_tokens": a.get("num_generated_tokens"),
            "coconut_gen_tokens": b.get("num_generated_tokens"),
        }
        paired.append(row)
        if ca and cb:
            both_correct.append(row)
        elif ca and not cb:
            only_cot.append(row)
        elif cb and not ca:
            only_coco.append(row)
        else:
            both_wrong.append(row)

    assert not gold_mismatch, f"gold mismatch on {gold_mismatch[:5]}"
    assert cot_ok == 347, f"cot rescore {cot_ok} != 347"
    assert coco_ok == 367, f"coconut rescore {coco_ok} != 367"

    n_both = len(both_correct)
    n_only_cot = len(only_cot)
    n_only_coco = len(only_coco)
    n_both_wrong = len(both_wrong)
    delta_discordant = n_only_coco - n_only_cot
    assert n_both + n_only_cot + n_only_coco + n_both_wrong == 500
    assert delta_discordant == 20, f"only_coco - only_cot = {delta_discordant} != 20"

    p_value = mcnemar_exact_two_sided(n_only_cot, n_only_coco)

    # Prefer short-ish demo examples with clear answer difference
    def pick(rows: list[dict]) -> dict | None:
        if not rows:
            return None
        ranked = sorted(
            rows,
            key=lambda r: (
                abs(len(r["question"] or "") - 400),
                len(r.get("cot_raw") or "") + len(r.get("coconut_raw") or ""),
            ),
        )
        return ranked[0]

    demo_coco = pick(only_coco)
    demo_cot = pick(only_cot)

    table = {
        "both_correct": n_both,
        "only_cot_correct": n_only_cot,
        "only_coconut_correct": n_only_coco,
        "both_wrong": n_both_wrong,
        "total": 500,
        "cot_correct_total": cot_ok,
        "coconut_correct_total": coco_ok,
        "only_coconut_minus_only_cot": delta_discordant,
        "mcnemar_exact_two_sided_p": p_value,
        "mcnemar_discordant_n": n_only_cot + n_only_coco,
        "mcnemar_b_only_cot": n_only_cot,
        "mcnemar_c_only_coconut": n_only_coco,
    }

    # Write artifacts
    paired_path = out_dir / "paired_predictions.jsonl"
    with paired_path.open("w", encoding="utf-8") as f:
        for row in paired:
            f.write(json.dumps(row, ensure_ascii=False) + "\n")

    contingency_path = out_dir / "contingency_four_groups.json"
    contingency_path.write_text(
        json.dumps(
            {
                "verification": report,
                "table": table,
                "demo_only_coconut": {
                    "id": demo_coco["id"],
                    "question": demo_coco["question"],
                    "gold": demo_coco["gold"],
                    "cot_pred": demo_coco["cot_pred"],
                    "coconut_pred": demo_coco["coconut_pred"],
                    "cot_raw": demo_coco["cot_raw"],
                    "coconut_raw": demo_coco["coconut_raw"],
                }
                if demo_coco
                else None,
                "demo_only_cot": {
                    "id": demo_cot["id"],
                    "question": demo_cot["question"],
                    "gold": demo_cot["gold"],
                    "cot_pred": demo_cot["cot_pred"],
                    "coconut_pred": demo_cot["coconut_pred"],
                    "cot_raw": demo_cot["cot_raw"],
                    "coconut_raw": demo_cot["coconut_raw"],
                }
                if demo_cot
                else None,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    # Config extract from existing logs/metrics/manifest
    manifest = json.loads((root / "data" / "budget_3k" / "manifest.json").read_text(encoding="utf-8"))
    cot_m = json.loads((root / "runs" / "budget_cot_3k_seed0" / "metrics.json").read_text(encoding="utf-8"))
    coco_m = json.loads(
        (root / "runs" / "budget_coconut_3k_seed0" / "metrics.json").read_text(encoding="utf-8")
    )
    pipe = json.loads((root / "runs" / "budget_pipeline_status.json").read_text(encoding="utf-8"))
    cot_cfg = (root / "configs" / "budget_cot.yaml").read_text(encoding="utf-8")
    coco_cfg = (root / "configs" / "budget_coconut.yaml").read_text(encoding="utf-8")

    # stage epoch counts from coconut planned_stages
    stage_counts: dict[int, int] = {}
    for st in coco_m.get("planned_stages", []):
        stage_counts[st] = stage_counts.get(st, 0) + 1

    config_extract = {
        "train_n": manifest.get("train_n"),
        "valid_n": manifest.get("sizes", {}).get("valid"),
        "test_n": manifest.get("sizes", {}).get("test"),
        "seed": cot_m.get("seed"),
        "cot_epochs_actually_run": cot_m.get("epochs_actually_run"),
        "cot_num_epochs": len(cot_m.get("epochs_actually_run") or []),
        "coconut_epochs_actually_run": coco_m.get("epochs_actually_run"),
        "coconut_stage_epoch_counts": stage_counts,
        "coconut_planned_stages_per_epoch": coco_m.get("planned_stages"),
        "cot_checkpoint_selected": pipe.get("cot_checkpoint"),
        "coconut_checkpoint_selected": pipe.get("coconut_checkpoint"),
        "cot_best_val_accuracy": cot_m.get("best_accuracy"),
        "coconut_best_val_accuracy": coco_m.get("best_accuracy"),
        "coconut_best_stage6_val_accuracy": coco_m.get("best_stage6_accuracy"),
        "pipeline_total_seconds": pipe.get("total_seconds"),
        "pipeline_total_hours": (pipe.get("total_seconds") or 0) / 3600,
        "batch_size_training": 4,
        "gradient_accumulation_steps": 32,
        "config_files": {
            "cot": "configs/budget_cot.yaml",
            "coconut": "configs/budget_coconut.yaml",
        },
        "notes": "No retraining; analysis only on existing predictions/checkpoints.",
    }
    (out_dir / "run_config_extract.json").write_text(
        json.dumps(config_extract, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    print(json.dumps({"table": table, "config_extract": config_extract}, indent=2))
    print("---DEMO_ONLY_COCONUT---")
    if demo_coco:
        print(json.dumps({k: demo_coco[k] for k in ["id", "gold", "cot_pred", "coconut_pred", "question", "cot_raw", "coconut_raw"]}, ensure_ascii=False, indent=2))
    print("---DEMO_ONLY_COT---")
    if demo_cot:
        print(json.dumps({k: demo_cot[k] for k in ["id", "gold", "cot_pred", "coconut_pred", "question", "cot_raw", "coconut_raw"]}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
