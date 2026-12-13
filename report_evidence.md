# Bằng chứng thí nghiệm ProsQA · CoT vs Coconut (ngân sách 3k)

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
| Tổng thời gian pipeline | **12 755 giây = 3 giờ 32 phút 35 giây** | Làm tròn từ `runs/budget_pipeline_status.json` → `total_seconds` = `12754.881776332855` |

Chi tiết cấu hình đã resolve khi train: `runs/budget_cot_3k_seed0/resolved_config.yaml`, `runs/budget_coconut_3k_seed0/resolved_config.yaml`.

## 2. Nguồn dữ liệu và cách chọn 3 000 mẫu

| Mục | Giá trị | Nguồn |
|---|---|---|
| Dataset | ProsQA splits chính thức từ upstream Coconut | `ATTRIBUTION.md`; file `data/prosqa_{train,valid,test}.json` |
| Upstream code SHA | `27273cb8cca4bb763c041a63b036d0c3b7cbbb48` | `ATTRIBUTION.md`; `git -C upstream_coconut rev-parse HEAD` |
| Paper | arXiv:2412.06769 (HTML v3) | `ATTRIBUTION.md`, `CURSOR_PROJECT.md` |
| Cách lấy train 3 000 | Shuffle toàn bộ index train bằng `random.Random(seed=0)`, lấy 3 000 index đầu sau shuffle, rồi **sort** lại để ổn định | `scripts/prepare_budget_data.py`; `data/budget_3k/manifest.json` → `seed`, `train_source_indices` |
| Valid / Test | Giữ nguyên **300 / 500** chính thức (không subsample) | `data/budget_3k/manifest.json` → `sizes`; script gán `stable_id` dạng `valid-{i}` / `test-{i}` |
| Overlap câu hỏi (smoke check) | train∩valid = 0, train∩test = 0, valid∩test = 0 | `data/budget_3k/manifest.json` → `question_overlaps` |
| Checksum tập budget | xem `data/budget_3k/manifest.json` → `checksums_sha256` | cùng file |

Hai nhánh CoT và Coconut dùng **cùng** `data/budget_3k/prosqa_train.json` (cùng ID/`source_index`).

## 3. Phiên bản mã nguồn

| Thành phần | Ghi chú | Nguồn |
|---|---|---|
| Upstream Coconut | `coconut/coconut.py`, `dataset.py`, `utils.py` (MIT); Windows `num_proc=1` | `ATTRIBUTION.md`, SHA `27273cb8cca4bb763c041a63b036d0c3b7cbbb48` |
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
| CoT | **0.7** (= 210/300 nếu 0.7) | best-val epoch ≈ `15` (stage 0) | `runs/budget_cot_3k_seed0/metrics.json` → `best_accuracy`; quét `epochs[].eval.accuracy` |
| Coconut (overall best) | **0.7533333333333333** | epoch `13`, stage `6` | `runs/budget_coconut_3k_seed0/metrics.json` → `best_accuracy` |
| Coconut stage-6 best (dùng cho test) | **0.7533333333333333** | epoch `13` (stage 6) | `runs/budget_coconut_3k_seed0/metrics.json` → `best_stage6_accuracy` |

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
| Cả hai đúng | **257** | `results/contingency_four_groups.json` → `table` |
| Chỉ CoT đúng | **90** | cùng file |
| Chỉ Coconut đúng | **110** | cùng file |
| Cả hai sai | **43** | cùng file |
| Tổng | **500** | `intersection_ids == 500`, gold khớp |

Kiểm tra: chỉ Coconut − chỉ CoT = 110 − 90 = **20**.

### McNemar exact (hai phía)

| Mục | Giá trị | Nguồn |
|---|---|---|
| Discordant n | 200 (b=90, c=110) | `results/contingency_four_groups.json` |
| p-value | **0.178964** ≈ **0,179** | cùng file; tính trong `scripts/analyze_paired_predictions.py` |

Ghép từng mẫu: `results/paired_predictions.jsonl`.

## 7. Ví dụ demo (output thật)

### 7.1 Chỉ Coconut đúng — `test-478`

Nguồn: `results/contingency_four_groups.json` → `demo_only_coconut` (trích từ predictions đã ghép).

**Đề đầy đủ:**

```
Every lempus is a gorpus. Bob is a bompus. Every sterpus is a terpus. Every yimpus is a rempus. Every yimpus is a wumpus. Every fompus is a felpus. Bob is a storpus. Every yimpus is a bompus. Every lempus is a fompus. Bob is a yimpus. Every sterpus is a shumpus. Every rempus is a storpus. Every rempus is a rorpus. Every rempus is a bompus. Fae is a fompus. Bob is a rempus. Every gorpus is a impus. Every rempus is a terpus. Every storpus is a sterpus. Fae is a lempus. Every storpus is a bompus. Every sterpus is a rorpus. Every shumpus is a gerpus. Is Bob a gerpus or impus?
```

**Gold:** `Bob is a gerpus.`

**CoT raw output:**

```
Every lempus is a gorpus. Bob is a bompus. Every sterpus is a terpus. Every yimpus is a rempus. Every yimpus is a wumpus. Every fompus is a felpus. Bob is a storpus. Every yimpus is a bompus. Every lempus is a fompus. Bob is a yimpus. Every sterpus is a shumpus. Every rempus is a storpus. Every rempus is a rorpus. Every rempus is a bompus. Fae is a fompus. Bob is a rempus. Every gorpus is a impus. Every rempus is a terpus. Every storpus is a sterpus. Fae is a lempus. Every storpus is a bompus. Every sterpus is a rorpus. Every shumpus is a gerpus. Is Bob a gerpus or impus?
Bob is a yimpus.
Every yimpus is a rempus.
Every rempus is a bompus.
Every bompus is a fompus.
Every fompus is a felpus.
### Bob is a felpus.
```

**CoT pred:** `Bob is a felpus.` (sai)

**Coconut raw output:**

```
Every lempus is a gorpus. Bob is a bompus. Every sterpus is a terpus. Every yimpus is a rempus. Every yimpus is a wumpus. Every fompus is a felpus. Bob is a storpus. Every yimpus is a bompus. Every lempus is a fompus. Bob is a yimpus. Every sterpus is a shumpus. Every rempus is a storpus. Every rempus is a rorpus. Every rempus is a bompus. Fae is a fompus. Bob is a rempus. Every gorpus is a impus. Every rempus is a terpus. Every storpus is a sterpus. Fae is a lempus. Every storpus is a bompus. Every sterpus is a rorpus. Every shumpus is a gerpus. Is Bob a gerpus or impus?
<|start-latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|end-latent|>### Bob is a gerpus.
```

**Coconut pred:** `Bob is a gerpus.` (đúng)

### 7.2 Chỉ CoT đúng — `test-303`

Nguồn: `results/contingency_four_groups.json` → `demo_only_cot`.

**Đề đầy đủ:**

```
Sally is a boompus. Every jompus is a storpus. Every brimpus is a timpus. Every brimpus is a vumpus. Every boompus is a grimpus. Every timpus is a numpus. Every worpus is a brimpus. Sam is a timpus. Sally is a yimpus. Every quimpus is a dumpus. Every jompus is a quimpus. Sally is a gorpus. Every grimpus is a storpus. Every worpus is a timpus. Every gorpus is a yerpus. Every yerpus is a dumpus. Sam is a worpus. Every chorpus is a vumpus. Every worpus is a chorpus. Every jompus is a tumpus. Every brimpus is a chorpus. Every yimpus is a terpus. Sally is a jompus. Is Sally a dumpus or numpus?
```

**Gold:** `Sally is a dumpus.`

**CoT raw output:**

```
Sally is a boompus. Every jompus is a storpus. Every brimpus is a timpus. Every brimpus is a vumpus. Every boompus is a grimpus. Every timpus is a numpus. Every worpus is a brimpus. Sam is a timpus. Sally is a yimpus. Every quimpus is a dumpus. Every jompus is a quimpus. Sally is a gorpus. Every grimpus is a storpus. Every worpus is a timpus. Every gorpus is a yerpus. Every yerpus is a dumpus. Sam is a worpus. Every chorpus is a vumpus. Every worpus is a chorpus. Every jompus is a tumpus. Every brimpus is a chorpus. Every yimpus is a terpus. Sally is a jompus. Is Sally a dumpus or numpus?
Sally is a yimpus.
Every yimpus is a terpus.
Every terpus is a worpus.
Every worpus is a brimpus.
Every brimpus is a dumpus.
### Sally is a dumpus.
```

**CoT pred:** `Sally is a dumpus.` (đúng)

**Coconut raw output:**

```
Sally is a boompus. Every jompus is a storpus. Every brimpus is a timpus. Every brimpus is a vumpus. Every boompus is a grimpus. Every timpus is a numpus. Every worpus is a brimpus. Sam is a timpus. Sally is a yimpus. Every quimpus is a dumpus. Every jompus is a quimpus. Sally is a gorpus. Every grimpus is a storpus. Every worpus is a timpus. Every gorpus is a yerpus. Every yerpus is a dumpus. Sam is a worpus. Every chorpus is a vumpus. Every worpus is a chorpus. Every jompus is a tumpus. Every brimpus is a chorpus. Every yimpus is a terpus. Sally is a jompus. Is Sally a dumpus or numpus?
<|start-latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|latent|><|end-latent|>### Sally is a numpus.
```

**Coconut pred:** `Sally is a numpus.` (sai)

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
