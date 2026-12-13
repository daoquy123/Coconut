"""
Single-GPU ProsQA runner for CoT / Coconut.

Upstream facebookresearch/coconut uses torchrun + NCCL + FSDP.
Windows (this lab machine) has no NCCL, so this script keeps the Coconut
module / dataset logic and runs a plain single-GPU loop instead.
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import time
from copy import deepcopy
from pathlib import Path

import torch
import torch.optim as optim
import yaml
from torch.utils.data import DataLoader
from tqdm import tqdm
from transformers import AutoModelForCausalLM, AutoTokenizer

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from coconut.coconut import Coconut  # noqa: E402
from coconut.dataset import (  # noqa: E402
    MyCollator,
    get_cot_latent_dataset,
    get_dataset,
    get_question_latent_dataset,
)
from coconut.utils import Config, set_seed  # noqa: E402


def load_config(path: Path) -> Config:
    with path.open(encoding="utf-8") as f:
        raw = yaml.safe_load(f)
    return Config(raw)


def resolve_stage(configs: Config, epoch: int) -> int:
    if getattr(configs, "force_stage", None) is not None:
        return int(configs.force_stage)
    if configs.cot or configs.no_cot:
        return 0
    counts = getattr(configs, "stage_epoch_counts", None)
    if counts:
        remaining = epoch
        for stage, n in enumerate(counts):
            if remaining < int(n):
                return stage
            remaining -= int(n)
        return len(counts) - 1
    return epoch // configs.epochs_per_stage


def planned_stages(configs: Config, num_epochs: int) -> list[int]:
    return [resolve_stage(configs, e) for e in range(num_epochs)]


def format_hms(seconds: float) -> str:
    seconds = max(0, int(seconds))
    h, rem = divmod(seconds, 3600)
    m, s = divmod(rem, 60)
    return f"{h:02d}:{m:02d}:{s:02d}"


def estimate_remaining(
    *,
    epochs_done: int,
    epoch_times: list[float],
    planned_epoch_count: int,
    reserved_test_seconds: float,
    wall_elapsed: float,
) -> dict:
    if not epoch_times:
        return {
            "eta_train_seconds": None,
            "eta_total_seconds": None,
            "avg_epoch_seconds": None,
        }
    avg = sum(epoch_times) / len(epoch_times)
    remaining_epochs = max(0, planned_epoch_count - epochs_done)
    eta_train = remaining_epochs * avg
    return {
        "avg_epoch_seconds": avg,
        "eta_train_seconds": eta_train,
        "eta_total_seconds": wall_elapsed + eta_train + reserved_test_seconds,
        "remaining_epochs": remaining_epochs,
    }


def build_model_and_tokenizer(configs: Config, device: torch.device):
    model = AutoModelForCausalLM.from_pretrained(configs.model_id)
    tokenizer = AutoTokenizer.from_pretrained(configs.model_id)
    tokenizer.pad_token = tokenizer.eos_token
    tokenizer.add_tokens("<|start-latent|>")
    tokenizer.add_tokens("<|end-latent|>")
    tokenizer.add_tokens("<|latent|>")
    latent_id = tokenizer.convert_tokens_to_ids("<|latent|>")
    start_id = tokenizer.convert_tokens_to_ids("<|start-latent|>")
    end_id = tokenizer.convert_tokens_to_ids("<|end-latent|>")

    loaded = False
    saved_weights = None
    if configs.load_model_path not in (None, "None"):
        saved_weights = torch.load(configs.load_model_path, map_location="cpu")
        if configs.coconut and not any(
            k.startswith("base_causallm") for k in saved_weights.keys()
        ):
            loaded = True
            print(model.load_state_dict(saved_weights, strict=False))
        elif not configs.coconut and any(
            k.startswith("base_causallm") for k in saved_weights.keys()
        ):
            raise ValueError("Cannot load coconut weights into a plain causal LM")
        elif configs.coconut and any(
            k.startswith("base_causallm") for k in saved_weights.keys()
        ):
            pass
        else:
            loaded = True
            print(model.load_state_dict(saved_weights, strict=False))

    if not (configs.cot or configs.no_thoughts or configs.no_cot):
        model.resize_token_embeddings(len(tokenizer))
        embeddings = model.get_input_embeddings()
        target_id = tokenizer.convert_tokens_to_ids("<<")
        for token_id in [latent_id, start_id, end_id]:
            embeddings.weight.data[token_id] = embeddings.weight.data[target_id]
            model.lm_head.weight.data[token_id] = model.lm_head.weight.data[target_id]

    if configs.no_thoughts:
        configs.c_thought = 0
        configs.coconut = False

    if configs.coconut:
        model = Coconut(model, latent_id, start_id, end_id, tokenizer.eos_token_id)

    if configs.load_model_path not in (None, "None") and not loaded:
        print(model.load_state_dict(saved_weights, strict=False))

    if configs.bf16:
        model = model.to(torch.bfloat16)

    model = model.to(device)
    return model, tokenizer, latent_id, start_id, end_id


def maybe_resume_from_dir(configs: Config, save_dir: Path) -> None:
    if configs.only_eval:
        return
    if not save_dir.exists():
        return
    checkpoints = [f for f in os.listdir(save_dir) if f.startswith("checkpoint_")]
    if not checkpoints:
        return
    checkpoints.sort(key=lambda x: int(x.split("_")[1]))
    latest = checkpoints[-1]
    configs.resume = int(latest.split("_")[1])
    configs.load_model_path = str(save_dir / latest)
    print(f"Resuming from {configs.load_model_path} (resume epoch={configs.resume})")


def extract_answer(text: str) -> str:
    return text.split("#")[-1].replace(",", "").strip()


@torch.no_grad()
def evaluate(
    model,
    tokenizer,
    configs: Config,
    scheduled_stage: int,
    base_dataset_valid,
    answers_val,
    cot_val,
    questions_val,
    ids_val,
    start_id,
    latent_id,
    end_id,
    device,
    predictions_path: Path | None,
    max_batches: int | None = None,
):
    collator = MyCollator(tokenizer, latent_id=latent_id, label_pad_token_id=-100)
    dataset_gen_val = get_question_latent_dataset(
        scheduled_stage,
        base_dataset_valid,
        configs,
        start_id,
        latent_id,
        end_id,
        no_special_marker=configs.cot or configs.no_cot or configs.no_thoughts,
    )
    loader = DataLoader(
        dataset_gen_val,
        batch_size=1,
        shuffle=False,
        collate_fn=collator,
        num_workers=0,
    )

    max_new_tokens = 64 if "gsm" in str(configs.val_path) else 128
    correct = 0
    total = 0
    pred_f = predictions_path.open("w", encoding="utf-8") if predictions_path else None

    # Expected latent steps for Coconut eval at this stage (matches dataset builder).
    if configs.coconut and not (configs.cot or configs.no_cot or configs.no_thoughts):
        k = min(configs.max_latent_stage, scheduled_stage) * configs.c_thought
    else:
        k = 0

    model.eval()
    pbar = tqdm(loader, desc="eval", dynamic_ncols=True)
    for batch_i, batch in enumerate(pbar):
        if max_batches is not None and batch_i >= max_batches:
            break
        test_idx = int(batch["idx"][0].item())
        batch_model = {
            key: value.to(device)
            for key, value in batch.items()
            if value is not None and key not in ["idx", "position_ids"]
        }
        gold = answers_val[test_idx]
        gold_cot = cot_val[test_idx]
        question = questions_val[test_idx]
        stable_id = ids_val[test_idx] if ids_val else str(test_idx)

        error = None
        raw_output = ""
        pred_answer = ""
        num_generated_tokens = 0
        try:
            if isinstance(model, Coconut):
                outputs = model.generate(
                    **batch_model,
                    max_new_tokens=max_new_tokens,
                    synced_gpus=False,
                )
            else:
                outputs = model.generate(
                    **batch_model,
                    max_new_tokens=max_new_tokens,
                    do_sample=False,
                )
            prompt_len = batch_model["input_ids"].shape[1]
            num_generated_tokens = int(outputs.shape[1] - prompt_len)
            raw_output = tokenizer.decode(outputs[0], skip_special_tokens=True)
            pred_answer = extract_answer(raw_output)
        except Exception as exc:  # keep scoring robust for smoke
            error = repr(exc)

        is_correct = (pred_answer == gold) and error is None
        correct += int(is_correct)
        total += 1
        pbar.set_description(f"eval acc={correct}/{total}")

        if pred_f:
            rec = {
                "id": stable_id,
                "idx": test_idx,
                "question": question,
                "gold": gold,
                "gold_cot": gold_cot,
                "raw_output": raw_output,
                "pred_answer": pred_answer,
                "correct": is_correct,
                "num_generated_tokens": num_generated_tokens,
                "num_latent_steps": k,
                "scheduled_stage": scheduled_stage,
                "error": error,
            }
            pred_f.write(json.dumps(rec, ensure_ascii=False) + "\n")

    if pred_f:
        pred_f.close()

    acc = correct / total if total else 0.0
    # timed by caller via wrapping; keep placeholder fields for older callers
    print(f"Accuracy: {correct}/{total} = {acc:.4f}")
    return {
        "correct": correct,
        "total": total,
        "accuracy": acc,
        "num_latent_steps": k,
    }


def train_one_epoch(
    model,
    optimizer,
    train_loader,
    configs: Config,
    device,
    epoch: int,
    measure_vram: bool = False,
    max_steps: int | None = None,
):
    model.train()
    if isinstance(model, Coconut):
        model.base_causallm.train()

    if measure_vram and device.type == "cuda":
        torch.cuda.reset_peak_memory_stats(device)
        torch.cuda.synchronize()

    t0 = time.perf_counter()
    samples = 0
    last_loss = None
    pbar = tqdm(
        colour="blue",
        desc=f"train epoch {epoch+1}",
        total=len(train_loader) // max(1, configs.gradient_accumulation_steps),
        dynamic_ncols=True,
    )

    for step, batch in enumerate(train_loader):
        if max_steps is not None and step >= max_steps:
            break
        batch = {k: v.to(device) for k, v in batch.items() if k != "idx"}
        outputs = model(**batch)
        loss = outputs.loss / configs.gradient_accumulation_steps
        loss.backward()
        last_loss = float(loss.detach().float() * configs.gradient_accumulation_steps)
        samples += batch["input_ids"].shape[0]

        if (step + 1) % configs.gradient_accumulation_steps == 0 or step == len(
            train_loader
        ) - 1:
            optimizer.step()
            optimizer.zero_grad()
            pbar.update(1)
            pbar.set_description(
                f"train epoch {epoch+1} loss={last_loss:.4f}"
            )

    if device.type == "cuda":
        torch.cuda.synchronize()
    elapsed = time.perf_counter() - t0
    peak_vram_mb = None
    if measure_vram and device.type == "cuda":
        peak_vram_mb = torch.cuda.max_memory_allocated(device) / (1024 ** 2)

    metrics = {
        "seconds": elapsed,
        "samples": samples,
        "samples_per_sec": samples / elapsed if elapsed > 0 else 0.0,
        "peak_vram_mb": peak_vram_mb,
        "last_loss": last_loss,
    }
    print(
        f"train metrics: samples/s={metrics['samples_per_sec']:.3f} "
        f"peak_vram_mb={peak_vram_mb} last_loss={last_loss}"
    )
    if last_loss is not None and (last_loss != last_loss or abs(last_loss) == float("inf")):
        raise RuntimeError(f"Non-finite loss: {last_loss}")
    return metrics


def save_checkpoint(model, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    torch.save(model.state_dict(), path)
    print(f"saved {path}")


def load_raw_split(path: Path):
    rows = json.loads(path.read_text(encoding="utf-8"))
    questions = [d["question"] for d in rows]
    answers = [d["answer"].replace(",", "").strip() for d in rows]
    cots = ["\n".join(d["steps"]) for d in rows]
    ids = [d.get("stable_id", str(i)) for i, d in enumerate(rows)]
    return questions, answers, cots, ids


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("config_file", type=Path)
    parser.add_argument("--predictions", type=Path, default=None)
    parser.add_argument("--metrics-json", type=Path, default=None)
    parser.add_argument("--max-train-steps", type=int, default=None)
    parser.add_argument("--max-eval-batches", type=int, default=None)
    parser.add_argument("--measure-vram", action="store_true")
    parser.add_argument("--save-every-epoch", action="store_true", default=True)
    parser.add_argument(
        "--deadline-unix",
        type=float,
        default=None,
        help="Unix timestamp hard stop; finish current epoch then stop safely.",
    )
    parser.add_argument(
        "--target-unix",
        type=float,
        default=None,
        help="Soft target timestamp used for ETA warnings (e.g. 8h aim).",
    )
    parser.add_argument(
        "--reserved-test-seconds",
        type=float,
        default=0.0,
        help="Seconds reserved after this run for later test scoring in the pipeline.",
    )
    parser.add_argument(
        "--eval-every",
        type=int,
        default=1,
        help="Run full validation generate every N epochs (always runs epoch 0).",
    )
    parser.add_argument(
        "--min-epochs-per-remaining-stage",
        type=int,
        default=1,
        help="When trimming under budget, keep at least this many epochs per remaining stage.",
    )
    args = parser.parse_args()

    configs = load_config(args.config_file)
    set_seed(configs.seed)
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"device={device} config={args.config_file}")
    if device.type == "cuda":
        print(f"gpu={torch.cuda.get_device_name(0)}")

    save_dir = Path(configs.save_path) / configs.name
    save_dir.mkdir(parents=True, exist_ok=True)
    resolved = save_dir / "resolved_config.yaml"
    with resolved.open("w", encoding="utf-8") as f:
        yaml.safe_dump(deepcopy(configs.__dict__), f)

    maybe_resume_from_dir(configs, save_dir)
    model, tokenizer, latent_id, start_id, end_id = build_model_and_tokenizer(
        configs, device
    )
    collator = MyCollator(tokenizer, latent_id=latent_id, label_pad_token_id=-100)

    questions_val, answers_val, cot_val, ids_val = load_raw_split(Path(configs.val_path))
    base_dataset_valid = get_dataset(
        configs.val_path,
        tokenizer,
        max_size=32 if configs.debug else 100000000,
    )

    base_dataset_train = None
    if not configs.only_eval:
        base_dataset_train = get_dataset(
            configs.train_path,
            tokenizer,
            max_size=5000 if configs.debug else 100000000,
        )

    optimizer = optim.AdamW(
        model.parameters(), lr=configs.lr, weight_decay=configs.weight_decay
    )

    planned = list(range(configs.resume, configs.num_epochs))
    stage_plan = [resolve_stage(configs, e) for e in planned]
    print(f"planned_epochs={len(planned)} stages={stage_plan}")

    all_metrics = {
        "run_id": configs.name,
        "seed": configs.seed,
        "device": str(device),
        "gpu_name": torch.cuda.get_device_name(0) if device.type == "cuda" else None,
        "planned_epochs": planned,
        "planned_stages": stage_plan,
        "epochs_actually_run": [],
        "schedule_changes": [],
        "epochs": [],
    }
    best_acc = -1.0
    best_path = save_dir / "checkpoint_best"
    best_stage6_acc = -1.0
    best_stage6_path = save_dir / "checkpoint_best_stage6"
    epoch_cycle_times: list[float] = []
    wall0 = time.time()
    prev_stage = None
    trimmed_plan = list(planned)
    plan_i = 0

    while plan_i < len(trimmed_plan):
        epoch = trimmed_plan[plan_i]
        if args.deadline_unix is not None and time.time() >= args.deadline_unix:
            msg = f"deadline reached before epoch {epoch}; stopping safely"
            print(msg)
            all_metrics["schedule_changes"].append(msg)
            break

        scheduled_stage = resolve_stage(configs, epoch)
        stage_changed = prev_stage is not None and scheduled_stage != prev_stage
        print(f"=== epoch {epoch} stage={scheduled_stage} ===")
        if stage_changed:
            print(f"STAGE_TRANSITION {prev_stage} -> {scheduled_stage}")

        epoch_metrics = {"epoch": epoch, "stage": scheduled_stage}
        cycle_t0 = time.perf_counter()

        if not configs.only_eval:
            if configs.reset_optimizer:
                optimizer = optim.AdamW(
                    model.parameters(), lr=configs.lr, weight_decay=configs.weight_decay
                )
            dataset_train = get_cot_latent_dataset(
                scheduled_stage,
                base_dataset_train,
                configs,
                start_id,
                latent_id,
                end_id,
                no_special_marker=configs.cot or configs.no_cot or configs.no_thoughts,
                shuffle=True,
            )
            train_loader = DataLoader(
                dataset_train,
                batch_size=configs.batch_size_training,
                shuffle=False,
                collate_fn=collator,
                num_workers=0,
            )
            if configs.coconut and scheduled_stage > 0:
                sample_ids = dataset_train[0]["input_ids"]
                n_latent = sum(1 for t in sample_ids if t == latent_id)
                print(f"stage {scheduled_stage}: sample latent tokens = {n_latent}")
                assert n_latent > 0, "Expected latent tokens for Coconut stage > 0"

            train_metrics = train_one_epoch(
                model,
                optimizer,
                train_loader,
                configs,
                device,
                epoch,
                measure_vram=args.measure_vram or scheduled_stage >= 6,
                max_steps=args.max_train_steps,
            )
            epoch_metrics["train"] = train_metrics
            epoch_metrics.update(
                {
                    "seconds": train_metrics["seconds"],
                    "samples_per_sec": train_metrics["samples_per_sec"],
                    "peak_vram_mb": train_metrics["peak_vram_mb"],
                    "last_loss": train_metrics["last_loss"],
                }
            )

            ckpt_path = save_dir / f"checkpoint_{epoch + 1}"
            if not configs.debug:
                save_checkpoint(model, ckpt_path)

        pred_path = args.predictions
        if pred_path is None and configs.only_eval:
            pred_path = Path("results") / f"predictions_{configs.name}.jsonl"
        if pred_path:
            pred_path.parent.mkdir(parents=True, exist_ok=True)

        do_eval = configs.only_eval or (
            (epoch - configs.resume) % max(1, args.eval_every) == 0
            or stage_changed
            or plan_i == len(trimmed_plan) - 1
        )
        if do_eval:
            ev_t0 = time.perf_counter()
            eval_metrics = evaluate(
                model,
                tokenizer,
                configs,
                scheduled_stage,
                base_dataset_valid,
                answers_val,
                cot_val,
                questions_val,
                ids_val,
                start_id,
                latent_id,
                end_id,
                device,
                predictions_path=pred_path if configs.only_eval else None,
                max_batches=args.max_eval_batches,
            )
            if device.type == "cuda":
                torch.cuda.synchronize()
            ev_seconds = time.perf_counter() - ev_t0
            n_eval = max(1, eval_metrics["total"])
            eval_metrics["seconds"] = ev_seconds
            eval_metrics["generate_samples_per_sec"] = n_eval / ev_seconds
            eval_metrics["estimated_test500_seconds"] = 500.0 / eval_metrics[
                "generate_samples_per_sec"
            ]
            print(
                f"val_generate: {ev_seconds:.1f}s for {n_eval} samples "
                f"({eval_metrics['generate_samples_per_sec']:.3f}/s); "
                f"est_test500={format_hms(eval_metrics['estimated_test500_seconds'])}"
            )
            epoch_metrics["eval"] = eval_metrics

            if (
                not configs.only_eval
                and not configs.debug
                and eval_metrics["accuracy"] > best_acc
            ):
                best_acc = eval_metrics["accuracy"]
                save_checkpoint(model, best_path)
                all_metrics["best_checkpoint"] = str(best_path)
                all_metrics["best_accuracy"] = best_acc

            if (
                configs.coconut
                and scheduled_stage >= configs.max_latent_stage
                and not configs.only_eval
                and not configs.debug
                and eval_metrics["accuracy"] > best_stage6_acc
            ):
                best_stage6_acc = eval_metrics["accuracy"]
                save_checkpoint(model, best_stage6_path)
                all_metrics["best_stage6_checkpoint"] = str(best_stage6_path)
                all_metrics["best_stage6_accuracy"] = best_stage6_acc
        else:
            epoch_metrics["eval"] = {"skipped": True}

        cycle_seconds = time.perf_counter() - cycle_t0
        epoch_metrics["cycle_seconds"] = cycle_seconds
        epoch_cycle_times.append(cycle_seconds)
        all_metrics["epochs"].append(epoch_metrics)
        all_metrics["epochs_actually_run"].append(epoch)

        wall_elapsed = time.time() - wall0
        est = estimate_remaining(
            epochs_done=len(all_metrics["epochs_actually_run"]),
            epoch_times=epoch_cycle_times,
            planned_epoch_count=len(trimmed_plan),
            reserved_test_seconds=args.reserved_test_seconds,
            wall_elapsed=wall_elapsed,
        )
        epoch_metrics["eta"] = est
        if est["eta_total_seconds"] is not None:
            print(
                f"ETA: avg_epoch={format_hms(est['avg_epoch_seconds'])} "
                f"remain_train={format_hms(est['eta_train_seconds'])} "
                f"projected_total={format_hms(est['eta_total_seconds'])} "
                f"elapsed={format_hms(wall_elapsed)}"
            )
            if args.target_unix is not None:
                over_target = (wall0 + est["eta_total_seconds"]) - args.target_unix
                if over_target > 0:
                    print(
                        f"ETA_OVER_TARGET by {format_hms(over_target)} "
                        f"(aim wall {format_hms(args.target_unix - wall0)})"
                    )

        # After first epoch, and on each stage change: maybe trim future epochs under deadline.
        if (
            not configs.only_eval
            and args.deadline_unix is not None
            and est["avg_epoch_seconds"]
            and (len(all_metrics["epochs_actually_run"]) == 1 or stage_changed)
        ):
            now = time.time()
            time_left = args.deadline_unix - now - args.reserved_test_seconds
            max_more = max(0, int(time_left // est["avg_epoch_seconds"]))
            already = list(all_metrics["epochs_actually_run"])
            future = [e for e in trimmed_plan[plan_i + 1 :]]
            if future and max_more < len(future):
                remain_stages = []
                for e in future:
                    st = resolve_stage(configs, e)
                    if st not in remain_stages:
                        remain_stages.append(st)
                kept: list[int] = []
                for st in remain_stages:
                    st_epochs = [e for e in future if resolve_stage(configs, e) == st]
                    take_n = min(
                        len(st_epochs), max(args.min_epochs_per_remaining_stage, 0)
                    )
                    kept.extend(st_epochs[:take_n])
                for e in future:
                    if len(kept) >= max_more:
                        break
                    if e not in kept:
                        kept.append(e)
                kept = sorted(set(kept))[:max_more]
                # Prefer keeping later stages if still over budget.
                if len(kept) < len(remain_stages):
                    kept = []
                    for st in remain_stages:
                        st_epochs = [e for e in future if resolve_stage(configs, e) == st]
                        if st_epochs:
                            kept.append(st_epochs[0])
                    kept = sorted(set(kept))[:max_more]
                new_plan = already + kept
                msg = (
                    f"TRIM_PLAN after epoch {epoch} stage {scheduled_stage}: "
                    f"future {future} -> {kept} "
                    f"(time_left={format_hms(time_left)}, max_more={max_more})"
                )
                print(msg)
                all_metrics["schedule_changes"].append(msg)
                trimmed_plan = new_plan

        metrics_path = args.metrics_json or (save_dir / "metrics.json")
        metrics_path.parent.mkdir(parents=True, exist_ok=True)
        metrics_path.write_text(json.dumps(all_metrics, indent=2), encoding="utf-8")

        if configs.only_eval:
            break
        prev_stage = scheduled_stage
        plan_i += 1
        # If plan was trimmed, ensure index still points at next unrun epoch.
        while plan_i < len(trimmed_plan) and trimmed_plan[plan_i] in all_metrics[
            "epochs_actually_run"
        ]:
            plan_i += 1


    for ep in reversed(all_metrics["epochs"]):
        if ep.get("peak_vram_mb") is not None:
            all_metrics["peak_vram_mb"] = ep.get("peak_vram_mb")
            all_metrics["samples_per_sec"] = ep.get("samples_per_sec")
            all_metrics["seconds"] = ep.get("seconds")
            break

    all_metrics["wall_seconds"] = time.time() - wall0
    all_metrics["epochs_actually_run_count"] = len(all_metrics["epochs_actually_run"])
    metrics_path = args.metrics_json or (save_dir / "metrics.json")
    metrics_path.write_text(json.dumps(all_metrics, indent=2), encoding="utf-8")
    print(
        f"wrote metrics {metrics_path}; "
        f"epochs_run={all_metrics['epochs_actually_run']}"
    )


if __name__ == "__main__":
    main()

