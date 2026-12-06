# HTTM cuối kỳ · Tái lập Coconut trên ProsQA

## Thông tin nộp bài (theo yêu cầu giảng viên)

| Trường | Nội dung |
|---|---|
| **Tên học phần** | HTTM (cuối kỳ) |
| **Lớp học phần** | _(nhóm điền mã lớp HP)_ |
| **Tên đề tài (bài báo)** | *Training Large Language Models to Reason in a Continuous Latent Space* (Hao et al., arXiv:2412.06769v3) — tái lập **CoT vs Coconut** trên **ProsQA** |
| **Thành viên nhóm** | xem bảng dưới (kèm GitHub ID để monitor contribution) |

| Họ và tên | GitHub ID |
|---|---|
| Đào Hữu Quý | [daoquy123](https://github.com/daoquy123) |
| _(điền họ tên thành viên 2)_ | `_(github-id)_` |
| _(điền họ tên thành viên 3)_ | `_(github-id)_` |
| _(điền họ tên thành viên 4)_ | `_(github-id)_` |

> Điền đủ **lớp HP** và **họ tên + GitHub ID** mọi thành viên trước khi mời giảng viên (`ninhkhanhduy@gmail.com`, cửa sổ 07:00–17:00 ngày 13/12/2026).

- **Upstream:** [facebookresearch/coconut](https://github.com/facebookresearch/coconut) @ `27273cb8cca4bb763c041a63b036d0c3b7cbbb48`
- **Thiết bị chạy chính:** NVIDIA GeForce RTX 4070 Ti SUPER 16 GB (Windows, PyTorch 2.6+cu124)
- **Repo nhóm:** https://github.com/daoquy123/Coconut

## Phạm vi

Hai nhánh **CoT** và **Coconut**, dataset **ProsQA**, backbone **GPT-2**.
Demo giữa kỳ (Qwen/Ollama) chỉ dùng để giới thiệu chọn đề tài — không phải thí nghiệm CK.

## Cài môi trường

```powershell
git clone https://github.com/daoquy123/Coconut.git
cd Coconut
python -m pip install -r requirements.txt
```

ProsQA đầy đủ: `data/prosqa_{train,valid,test}.json` (từ upstream). Tập train ngân sách: `data/budget_3k/` (3 000 mẫu, seed 0).

## Ngân sách train chính (đã chạy — 06/12/2026)

| Thành phần | Cấu hình thực |
|---|---|
| Train | **3 000** mẫu cố định (`data/budget_3k/`, seed 0) |
| Validation / Test | **300 / 500** chính thức |
| Microbatch / accum | **4 × 32 = 128** |
| CoT | **16 epoch** |
| Coconut | `stage_epoch_counts: [2,2,2,2,2,2,4]` (16 epoch; stage 0–6) |
| Tổng thời gian | **12 755 giây = 3 giờ 32 phút 35 giây** |

```powershell
python scripts/prepare_budget_data.py
python scripts/run_budget_pipeline.py --target-hours 8 --max-hours 9.5
```

## Kết quả chính (test 500 câu)

| Method | Đúng / Tổng | Accuracy | Nguồn |
|---|---:|---:|---|
| CoT | 347 / 500 | 69,4% | `results/summary.csv`, `results/predictions_cot.jsonl` |
| Coconut | 367 / 500 | 73,4% | `results/summary.csv`, `results/predictions_coconut.jsonl` |
| Δ (Coconut − CoT) | +20 câu | +4,0 pp | `results/contingency_four_groups.json` |

Bốn nhóm (ghép ID): cả hai đúng **257** · chỉ CoT **90** · chỉ Coconut **110** · cả hai sai **43**. McNemar exact two-sided **p ≈ 0,179**.

Bằng chứng gom sẵn: `report_evidence.md`, `report_package_budget_3k.zip` (không chứa checkpoint).

Demo ID: `test-478` (chỉ Coconut đúng), `test-303` (chỉ CoT đúng) — đầy đủ trong `report_evidence.md`.

```powershell
python scripts/demo.py --id test-478 --cot results/predictions_cot.jsonl --coconut results/predictions_coconut.jsonl --replay-only
python scripts/analyze_paired_predictions.py
```

## Lệnh smoke (kiểm tra phần mềm — không dùng làm Bảng 1)

```powershell
python scripts/prepare_smoke_data.py
python -m unittest tests.test_score_predictions -v
python scripts/train_single_gpu.py configs/smoke_cot.yaml --predictions results/predictions_cot.jsonl --metrics-json runs/smoke_cot/metrics.json --measure-vram
python scripts/train_single_gpu.py configs/smoke_coconut.yaml --predictions results/predictions_coconut_stage0.jsonl --metrics-json runs/smoke_coconut/metrics.json --measure-vram
python scripts/train_single_gpu.py configs/smoke_coconut_stage6.yaml --predictions results/predictions_coconut.jsonl --metrics-json runs/smoke_coconut_stage6/metrics.json --measure-vram
```

| Method (smoke) | Test | Accuracy | Peak VRAM |
|---|---:|---:|---:|
| CoT | 1/16 | 6.25% | ~3.95 GB |
| Coconut stage 6 | 9/16 | 56.25% | ~4.59 GB |

## Vì sao không dùng `torchrun` upstream?

Upstream `run.py` cần NCCL + FSDP. Windows máy nhóm **không có NCCL**. `scripts/train_single_gpu.py` giữ nguyên `coconut.py` / dataset logic, chạy 1 GPU. Chi tiết: `ATTRIBUTION.md`.

## Checkpoint trên Git

Checkpoint **không** commit (dung lượng lớn). Giữ local trong `runs/` (`checkpoint_best`, `checkpoint_best_stage6`). Đường dẫn và tiêu chí chọn ghi trong `report_evidence.md`.

## Bảng đối chiếu

| Setting | Paper (Bảng 1) | Nhóm (budget 3k, 16 epoch/nhánh, 1 seed) |
|---|---:|---:|
| CoT ProsQA | 77.5% ± 1.9 | **69.4%** (347/500) |
| Coconut ProsQA | 97.0% ± 0.3 | **73.4%** (367/500) |
| Δ (pp) | +19.5 | **+4.0** |
