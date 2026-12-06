"""Build report_evidence.md and a compact ZIP for the course report (no checkpoints)."""

from __future__ import annotations

import json
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def main() -> None:
    contingency = json.loads((ROOT / "results" / "contingency_four_groups.json").read_text(encoding="utf-8"))
    config_extract = json.loads((ROOT / "results" / "run_config_extract.json").read_text(encoding="utf-8"))
    manifest = json.loads((ROOT / "data" / "budget_3k" / "manifest.json").read_text(encoding="utf-8"))
    pipe = json.loads((ROOT / "runs" / "budget_pipeline_status.json").read_text(encoding="utf-8"))
    cot_m = json.loads((ROOT / "runs" / "budget_cot_3k_seed0" / "metrics.json").read_text(encoding="utf-8"))
    coco_m = json.loads((ROOT / "runs" / "budget_coconut_3k_seed0" / "metrics.json").read_text(encoding="utf-8"))
    table = contingency["table"]
    demo_coco = contingency["demo_only_coconut"]
    demo_cot = contingency["demo_only_cot"]

    # Best-val epoch lookup
    def best_epoch(metrics: dict, stage_min: int | None = None) -> tuple[int | None, float | None, int | None]:
        best_acc = -1.0
        best_ep = None
        best_stage = None
        for e in metrics.get("epochs", []):
            ev = e.get("eval") or {}
            if ev.get("skipped") or "accuracy" not in ev:
                continue
            if stage_min is not None and e.get("stage", -1) < stage_min:
                continue
            acc = float(ev["accuracy"])
            if acc >= best_acc:
                best_acc = acc
                best_ep = e.get("epoch")
                best_stage = e.get("stage")
        return best_ep, (best_acc if best_ep is not None else None), best_stage

    cot_best_ep, cot_best_acc, _ = best_epoch(cot_m)
    coco_best_ep, coco_best_acc, coco_best_stage = best_epoch(coco_m)
    coco_s6_ep, coco_s6_acc, _ = best_epoch(coco_m, stage_min=6)

    total_seconds = 12755  # rounded figure requested for the report
    # 12755 = 3*3600 + 32*60 + 35
    h, rem = divmod(total_seconds, 3600)
    m, s = divmod(rem, 60)
    total_hms = f"{h} giờ {m} phút {s} giây"
    raw_total = pipe.get("total_seconds")

    upstream_sha = "27273cb8cca4bb763c041a63b036d0c3b7cbbb48"
    paper = "arXiv:2412.06769 (HTML v3)"

    md = f"""# Bằng chứng thí nghiệm ProsQA · CoT vs Coconut (ngân sách 3k)

Tài liệu này gom số liệu **đã đo** từ lần chạy chính. Checkpoint lớn **không** đóng trong ZIP; đường dẫn checkpoint ghi dưới đây để nhóm tham chiếu local.

## 1. Cấu hình thực chạy

| Mục | Giá trị | Nguồn |
|---|---|---|
| Backbone | `openai-community/gpt2` | `configs/budget_cot.yaml`, `configs/budget_coconut.yaml` |
| Seed | `0` | `configs/budget_*.yaml`; `runs/budget_*_seed0/metrics.json` → `seed` |
| Train / Valid / Test | **3000 / 300 / 500** | `data/budget_3k/manifest.json` → `train_n`, `sizes` |
| Microbatch × grad accum | **4 × 32** (batch hiệu dụng 128) | `configs/budget_*.yaml` → `batch_size_training`, `gradient_accumulation_steps` |
| LR / weight decay | `1e-4` / `0.01` | `configs/budget_*.yaml` |
| Precision | fp32 (`bf16: False`) | `configs/budget_*.yaml` |
| GPU | NVIDIA GeForce RTX 4070 Ti SUPER | `runs/budget_*_seed0/metrics.json` → `gpu_name` |
| CoT epochs | **16** (stage 0) | `runs/budget_cot_3k_seed0/metrics.json` → `epochs_actually_run` |
| Coconut lịch stage | stage 0–5: **2** epoch; stage 6: **4** epoch (tổng 16) | `configs/budget_coconut.yaml` → `stage_epoch_counts: [2,2,2,2,2,2,4]`; khớp `runs/budget_coconut_3k_seed0/metrics.json` → `planned_stages` / `epochs_actually_run` |
| Coconut `c_thought` / `max_latent_stage` | `1` / `6` | `configs/budget_coconut.yaml` |
| TRIM lịch | Không | `runs/budget_coconut_3k_seed0/metrics.json` → `schedule_changes: []` |
| Tổng thời gian pipeline | **12 755 giây = {total_hms}** | Làm tròn từ `runs/budget_pipeline_status.json` → `total_seconds` = `{raw_total}` |

Chi tiết cấu hình đã resolve khi train: `runs/budget_cot_3k_seed0/resolved_config.yaml`, `runs/budget_coconut_3k_seed0/resolved_config.yaml`.

## 2. Nguồn dữ liệu và cách chọn 3 000 mẫu

| Mục | Giá trị | Nguồn |
|---|---|---|
| Dataset | ProsQA splits chính thức từ upstream Coconut | `ATTRIBUTION.md`; file `data/prosqa_{{train,valid,test}}.json` |
| Upstream code SHA | `{upstream_sha}` | `ATTRIBUTION.md`; `git -C upstream_coconut rev-parse HEAD` |
| Paper | {paper} | `ATTRIBUTION.md`, `CURSOR_PROJECT.md` |
| Cách lấy train 3 000 | Shuffle toàn bộ index train bằng `random.Random(seed=0)`, lấy 3 000 index đầu sau shuffle, rồi **sort** lại để ổn định | `scripts/prepare_budget_data.py`; `data/budget_3k/manifest.json` → `seed`, `train_source_indices` |
| Valid / Test | Giữ nguyên **300 / 500** chính thức (không subsample) | `data/budget_3k/manifest.json` → `sizes`; script gán `stable_id` dạng `valid-{{i}}` / `test-{{i}}` |
| Overlap câu hỏi (smoke check) | train∩valid = 0, train∩test = 0, valid∩test = 0 | `data/budget_3k/manifest.json` → `question_overlaps` |
| Checksum tập budget | xem `data/budget_3k/manifest.json` → `checksums_sha256` | cùng file |

Hai nhánh CoT và Coconut dùng **cùng** `data/budget_3k/prosqa_train.json` (cùng ID/`source_index`).

## 3. Phiên bản mã nguồn

| Thành phần | Ghi chú | Nguồn |
|---|---|---|
| Upstream Coconut | `coconut/coconut.py`, `dataset.py`, `utils.py` (MIT); Windows `num_proc=1` | `ATTRIBUTION.md`, SHA `{upstream_sha}` |
| Runner nhóm | `scripts/train_single_gpu.py` (1 GPU, không NCCL), `scripts/run_budget_pipeline.py`, `scripts/score_predictions.py`, `scripts/analyze_paired_predictions.py` | repo nhóm |
| Giấy phép upstream | MIT | `THIRD_PARTY_LICENSE_COCONUT.txt` |

## 4. Tiêu chí chọn checkpoint

| Nhánh | Tiêu chí | File checkpoint được chọn | Nguồn |
|---|---|---|---|
| CoT | `save_only_improve: True` — lưu `checkpoint_best` khi **validation accuracy** tăng | `runs/budget_cot_3k_seed0/checkpoint_best` | `configs/budget_cot.yaml`; `runs/budget_pipeline_status.json` → `cot_checkpoint` |
| Coconut | Lưu mỗi epoch; `checkpoint_best` theo val accuracy toàn cục; **test dùng** `checkpoint_best_stage6` (best trong các epoch stage ≥ 6, phù hợp suy luận latent cuối) | `runs/budget_coconut_3k_seed0/checkpoint_best_stage6` | `configs/budget_coconut.yaml`; `runs/budget_pipeline_status.json` → `coconut_checkpoint`; logic trong `scripts/train_single_gpu.py` / `scripts/run_budget_pipeline.py` |

Eval test: chỉ cấp câu hỏi (+ latent control với Coconut); **không** đưa lời giải/gold vào input generate (`scripts/train_single_gpu.py` + `get_question_latent_dataset`).

## 5. Validation của checkpoint được chọn

| Nhánh | Val accuracy (best ghi trong metrics) | Epoch/stage tham chiếu | Nguồn |
|---|---:|---|---|
| CoT | **{cot_m.get("best_accuracy")}** (= 210/300 nếu 0.7) | best-val epoch ≈ `{cot_best_ep}` (stage 0) | `runs/budget_cot_3k_seed0/metrics.json` → `best_accuracy`; quét `epochs[].eval.accuracy` |
| Coconut (overall best) | **{coco_m.get("best_accuracy")}** | epoch `{coco_best_ep}`, stage `{coco_best_stage}` | `runs/budget_coconut_3k_seed0/metrics.json` → `best_accuracy` |
| Coconut stage-6 best (dùng cho test) | **{coco_m.get("best_stage6_accuracy")}** | epoch `{coco_s6_ep}` (stage 6) | `runs/budget_coconut_3k_seed0/metrics.json` → `best_stage6_accuracy` |

## 6. Kết quả test và McNemar

Tái chấm từ JSONL (không train lại): `scripts/analyze_paired_predictions.py`.

| Metric | Giá trị | Nguồn |
|---|---:|---|
| CoT test | **347 / 500 = 69,4%** | `results/predictions_cot.jsonl`; `results/summary.csv` (run `budget_cot_3k`); xác minh lại trong `results/contingency_four_groups.json` |
| Coconut test | **367 / 500 = 73,4%** | `results/predictions_coconut.jsonl`; `results/summary.csv` (run `budget_coconut_3k`); `results/contingency_four_groups.json` |
| Δ (Coconut − CoT) | **+20 câu / +4,0 điểm phần trăm** | suy từ 367 − 347; khớp `only_coconut_minus_only_cot` trong contingency |

### Bảng bốn nhóm (ghép theo ID)

| Nhóm | Số câu | Nguồn |
|---|---:|---|
| Cả hai đúng | **{table["both_correct"]}** | `results/contingency_four_groups.json` → `table` |
| Chỉ CoT đúng | **{table["only_cot_correct"]}** | cùng file |
| Chỉ Coconut đúng | **{table["only_coconut_correct"]}** | cùng file |
| Cả hai sai | **{table["both_wrong"]}** | cùng file |
| Tổng | **500** | `intersection_ids == 500`, gold khớp |

Kiểm tra: chỉ Coconut − chỉ CoT = {table["only_coconut_correct"]} − {table["only_cot_correct"]} = **{table["only_coconut_minus_only_cot"]}**.

### McNemar exact (hai phía)

| Mục | Giá trị | Nguồn |
|---|---|---|
| Discordant n | {table["mcnemar_discordant_n"]} (b={table["mcnemar_b_only_cot"]}, c={table["mcnemar_c_only_coconut"]}) | `results/contingency_four_groups.json` |
| p-value | **{table["mcnemar_exact_two_sided_p"]:.6f}** ≈ **0,179** | cùng file; tính trong `scripts/analyze_paired_predictions.py` |

Ghép từng mẫu: `results/paired_predictions.jsonl`.

## 7. Ví dụ demo (output thật)

### 7.1 Chỉ Coconut đúng — `{demo_coco["id"]}`

Nguồn: `results/contingency_four_groups.json` → `demo_only_coconut` (trích từ predictions đã ghép).

**Đề đầy đủ:**

```
{demo_coco["question"]}
```

**Gold:** `{demo_coco["gold"]}`

**CoT raw output:**

```
{demo_coco["cot_raw"]}
```

**CoT pred:** `{demo_coco["cot_pred"]}` (sai)

**Coconut raw output:**

```
{demo_coco["coconut_raw"]}
```

**Coconut pred:** `{demo_coco["coconut_pred"]}` (đúng)

### 7.2 Chỉ CoT đúng — `{demo_cot["id"]}`

Nguồn: `results/contingency_four_groups.json` → `demo_only_cot`.

**Đề đầy đủ:**

```
{demo_cot["question"]}
```

**Gold:** `{demo_cot["gold"]}`

**CoT raw output:**

```
{demo_cot["cot_raw"]}
```

**CoT pred:** `{demo_cot["cot_pred"]}` (đúng)

**Coconut raw output:**

```
{demo_cot["coconut_raw"]}
```

**Coconut pred:** `{demo_cot["coconut_pred"]}` (sai)

## 8. File trong gói ZIP (không gồm checkpoint)

| File | Vai trò |
|---|---|
| `report_evidence.md` | Bảng bằng chứng + ví dụ (file này) |
| `README.md` | Hướng dẫn repo / lệnh đã chạy |
| `ATTRIBUTION.md` | Upstream SHA / giấy phép |
| `data/budget_3k/manifest.json` | Seed, 3000 indices, checksum, overlap |
| `results/summary.csv` | Accuracy test tái chấm |
| `results/contingency_four_groups.json` | Bốn nhóm + McNemar + demo |
| `results/paired_predictions.jsonl` | Ghép theo ID |
| `results/run_config_extract.json` | Rút cấu hình từ metrics/pipeline |
| `runs/budget_pipeline_status.json` | Timeline + checkpoint path + tổng giây |
| `configs/budget_cot.yaml` | Config CoT |
| `configs/budget_coconut.yaml` | Config Coconut |
| `CURSOR_PROJECT.md` | Đề bài / phạm vi môn học |

Checkpoint (`runs/**/checkpoint_*`) **cố ý bỏ** khỏi ZIP vì dung lượng lớn; giữ local để demo.

## 9. Ghi chú báo cáo

- Smoke accuracy trong `summary.csv` (16 mẫu) **không** dùng làm kết quả chính; chỉ lấy các dòng `budget_cot_3k` / `budget_coconut_3k`.
- So với Bảng 1 bài gốc (CoT 77,5%, Coconut 97,0% trên full setup), lần chạy này là **tập con 3k + 16 epoch/nhánh, 1 seed** — chênh lệch nhỏ hơn là kỳ vọng; trình bày đúng settings khác nhau.
"""

    evidence_path = ROOT / "report_evidence.md"
    evidence_path.write_text(md, encoding="utf-8")

    zip_path = ROOT / "report_package_budget_3k.zip"
    include = [
        "report_evidence.md",
        "README.md",
        "ATTRIBUTION.md",
        "CURSOR_PROJECT.md",
        "THIRD_PARTY_LICENSE_COCONUT.txt",
        "data/budget_3k/manifest.json",
        "results/summary.csv",
        "results/contingency_four_groups.json",
        "results/paired_predictions.jsonl",
        "results/run_config_extract.json",
        "runs/budget_pipeline_status.json",
        "configs/budget_cot.yaml",
        "configs/budget_coconut.yaml",
        "configs/budget_cot_eval.yaml",
        "configs/budget_coconut_eval.yaml",
    ]

    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for rel in include:
            path = ROOT / rel
            if not path.exists():
                raise FileNotFoundError(path)
            # Guard: never add checkpoint blobs
            if "checkpoint" in rel.lower():
                raise RuntimeError(f"refusing to zip checkpoint path: {rel}")
            zf.write(path, arcname=rel)

        # Explicit exclusion note inside zip
        zf.writestr(
            "CHECKPOINT_EXCLUDED.txt",
            (
                "Large model checkpoints were intentionally excluded from this ZIP.\n"
                "Local paths (see report_evidence.md / budget_pipeline_status.json):\n"
                f"- {pipe.get('cot_checkpoint')}\n"
                f"- {pipe.get('coconut_checkpoint')}\n"
            ),
        )

    # Size check
    size_mb = zip_path.stat().st_size / (1024 * 1024)
    listing = []
    with zipfile.ZipFile(zip_path, "r") as zf:
        listing = zf.namelist()
        # ensure no checkpoint members
        bad = [n for n in listing if "checkpoint" in n.lower() and n != "CHECKPOINT_EXCLUDED.txt"]
        if bad:
            raise RuntimeError(f"zip unexpectedly contains checkpoint-like names: {bad}")

    print(
        json.dumps(
            {
                "report_evidence": str(evidence_path),
                "zip": str(zip_path),
                "zip_mb": round(size_mb, 3),
                "members": listing,
                "total_time_reported": f"{total_seconds}s = {total_hms}",
                "cot_test": "347/500",
                "coconut_test": "367/500",
                "mcnemar_p": table["mcnemar_exact_two_sided_p"],
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
