"""
Budget pipeline: CoT then Coconut on shared 3k train, under a wall-clock limit.

Target finish: 8h. Hard stop: 9h30 (including validation during train + final test).
If ETA blows the budget, train_single_gpu trims epochs but keeps stages 0-6 coverage
and reserved time for scoring both checkpoints.
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def run(cmd: list[str]) -> None:
    print("\n>>>", " ".join(cmd), flush=True)
    subprocess.run(cmd, cwd=str(ROOT), check=True)


def pick_coconut_ckpt(run_dir: Path) -> Path:
    for name in ("checkpoint_best_stage6", "checkpoint_best"):
        p = run_dir / name
        if p.exists():
            return p
    ckpts = sorted(
        [p for p in run_dir.glob("checkpoint_*") if p.name.split("_")[1].isdigit()],
        key=lambda p: int(p.name.split("_")[1]),
    )
    if not ckpts:
        raise FileNotFoundError(f"No coconut checkpoint in {run_dir}")
    return ckpts[-1]


def pick_cot_ckpt(run_dir: Path) -> Path:
    best = run_dir / "checkpoint_best"
    if best.exists():
        return best
    ckpts = sorted(
        [p for p in run_dir.glob("checkpoint_*") if p.name.split("_")[1].isdigit()],
        key=lambda p: int(p.name.split("_")[1]),
    )
    if not ckpts:
        raise FileNotFoundError(f"No cot checkpoint in {run_dir}")
    return ckpts[-1]


def write_eval_config(template: Path, out: Path, load_path: Path) -> None:
    text = template.read_text(encoding="utf-8")
    lines = []
    for line in text.splitlines():
        if line.startswith("load_model_path:"):
            lines.append(f"load_model_path: {load_path.as_posix()}")
        else:
            lines.append(line)
    out.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--target-hours", type=float, default=8.0)
    parser.add_argument("--max-hours", type=float, default=9.5)
    parser.add_argument("--skip-prepare", action="store_true")
    parser.add_argument("--skip-cot", action="store_true")
    parser.add_argument("--skip-coconut", action="store_true")
    parser.add_argument("--skip-test", action="store_true")
    # Reserve enough wall time for two 500-sample generate passes + scoring.
    parser.add_argument("--initial-reserve-test-seconds", type=float, default=40 * 60)
    args = parser.parse_args()

    start = time.time()
    target_unix = start + args.target_hours * 3600
    deadline_unix = start + args.max_hours * 3600
    status = {
        "pipeline_start_unix": start,
        "target_unix": target_unix,
        "deadline_unix": deadline_unix,
        "target_hours": args.target_hours,
        "max_hours": args.max_hours,
        "steps": [],
    }
    status_path = ROOT / "runs" / "budget_pipeline_status.json"
    status_path.parent.mkdir(parents=True, exist_ok=True)

    def checkpoint_status(step: str, **extra):
        status["steps"].append({"step": step, "unix": time.time(), **extra})
        status["elapsed_seconds"] = time.time() - start
        status_path.write_text(json.dumps(status, indent=2), encoding="utf-8")
        print(
            f"[pipeline] {step} elapsed={status['elapsed_seconds']/3600:.2f}h",
            flush=True,
        )

    py = sys.executable

    if not args.skip_prepare:
        run([py, "scripts/prepare_budget_data.py"])
        checkpoint_status("prepare_budget_data")

    # Split reserve: after CoT keep reserve for Coconut train remainder + both tests.
    # During CoT, reserve = estimated Coconut block + tests.
    # Crude prior from smoke: Coconut slower ~6x train; use half remaining soft budget.
    cot_reserve = args.initial_reserve_test_seconds + 4.5 * 3600  # leave room for Coconut
    coconut_reserve = args.initial_reserve_test_seconds

    if not args.skip_cot:
        run(
            [
                py,
                "scripts/train_single_gpu.py",
                "configs/budget_cot.yaml",
                "--measure-vram",
                "--eval-every",
                "1",
                "--deadline-unix",
                str(deadline_unix),
                "--target-unix",
                str(target_unix),
                "--reserved-test-seconds",
                str(cot_reserve),
                "--metrics-json",
                "runs/budget_cot_3k_seed0/metrics.json",
            ]
        )
        checkpoint_status("cot_train")

    if not args.skip_coconut:
        # Refresh reserve using measured CoT val generate speed if available.
        cot_metrics = ROOT / "runs" / "budget_cot_3k_seed0" / "metrics.json"
        reserve = coconut_reserve
        if cot_metrics.exists():
            m = json.loads(cot_metrics.read_text(encoding="utf-8"))
            for ep in reversed(m.get("epochs", [])):
                ev = ep.get("eval") or {}
                if ev.get("estimated_test500_seconds"):
                    # two methods on test + a little slack
                    reserve = max(
                        reserve, 2.2 * float(ev["estimated_test500_seconds"]) + 600
                    )
                    break
        run(
            [
                py,
                "scripts/train_single_gpu.py",
                "configs/budget_coconut.yaml",
                "--measure-vram",
                "--eval-every",
                "1",
                "--deadline-unix",
                str(deadline_unix),
                "--target-unix",
                str(target_unix),
                "--reserved-test-seconds",
                str(reserve),
                "--min-epochs-per-remaining-stage",
                "1",
                "--metrics-json",
                "runs/budget_coconut_3k_seed0/metrics.json",
            ]
        )
        checkpoint_status("coconut_train", reserved_test_seconds=reserve)

    if not args.skip_test:
        cot_ckpt = pick_cot_ckpt(ROOT / "runs" / "budget_cot_3k_seed0")
        coco_ckpt = pick_coconut_ckpt(ROOT / "runs" / "budget_coconut_3k_seed0")
        cot_eval_cfg = ROOT / "configs" / "_budget_cot_eval_resolved.yaml"
        coco_eval_cfg = ROOT / "configs" / "_budget_coconut_eval_resolved.yaml"
        write_eval_config(ROOT / "configs" / "budget_cot_eval.yaml", cot_eval_cfg, cot_ckpt)
        write_eval_config(
            ROOT / "configs" / "budget_coconut_eval.yaml", coco_eval_cfg, coco_ckpt
        )
        status["cot_checkpoint"] = str(cot_ckpt)
        status["coconut_checkpoint"] = str(coco_ckpt)

        run(
            [
                py,
                "scripts/train_single_gpu.py",
                str(cot_eval_cfg.relative_to(ROOT)),
                "--predictions",
                "results/predictions_cot.jsonl",
                "--metrics-json",
                "runs/budget_cot_3k_eval/metrics.json",
            ]
        )
        checkpoint_status("cot_test", checkpoint=str(cot_ckpt))

        run(
            [
                py,
                "scripts/train_single_gpu.py",
                str(coco_eval_cfg.relative_to(ROOT)),
                "--predictions",
                "results/predictions_coconut.jsonl",
                "--metrics-json",
                "runs/budget_coconut_3k_eval/metrics.json",
            ]
        )
        checkpoint_status("coconut_test", checkpoint=str(coco_ckpt))

        run(
            [
                py,
                "scripts/score_predictions.py",
                "results/predictions_cot.jsonl",
                "--run-id",
                "budget_cot_3k",
                "--method",
                "cot",
                "--seed",
                "0",
                "--extra-json",
                "runs/budget_cot_3k_seed0/metrics.json",
            ]
        )
        run(
            [
                py,
                "scripts/score_predictions.py",
                "results/predictions_coconut.jsonl",
                "--run-id",
                "budget_coconut_3k",
                "--method",
                "coconut",
                "--seed",
                "0",
                "--extra-json",
                "runs/budget_coconut_3k_seed0/metrics.json",
            ]
        )
        checkpoint_status("score")

    status["finished_unix"] = time.time()
    status["total_seconds"] = status["finished_unix"] - start
    status_path.write_text(json.dumps(status, indent=2), encoding="utf-8")
    print(
        f"Pipeline done in {status['total_seconds']/3600:.2f}h "
        f"(limit {args.max_hours}h, target {args.target_hours}h)"
    )


if __name__ == "__main__":
    main()
