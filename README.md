# HTTM cuối kỳ. Tái lập Coconut trên ProsQA

Thông tin nộp bài theo yêu cầu giảng viên

Tên học phần: HTTM (cuối kỳ)

Lớp học phần: nhóm điền mã lớp HP

Tên đề tài (bài báo): Training Large Language Models to Reason in a Continuous Latent Space (Hao et al., arXiv:2412.06769v3). Nhóm tái lập CoT so với Coconut trên ProsQA.

Danh sách thành viên nhóm (kèm GitHub ID để monitor contribution)

Đào Hữu Quý: daoquy123 (https://github.com/daoquy123)

Thành viên 2: họ tên, github-id

Thành viên 3: họ tên, github-id

Thành viên 4: họ tên, github-id

Nhóm điền đủ lớp HP và họ tên kèm GitHub ID mọi thành viên trước khi mời giảng viên ninhkhanhduy@gmail.com trong cửa sổ 07:00 đến 17:00 ngày 13/12/2026.

Upstream: https://github.com/facebookresearch/coconut tại commit 27273cb8cca4bb763c041a63b036d0c3b7cbbb48

Thiết bị chạy chính: NVIDIA GeForce RTX 4070 Ti SUPER 16 GB, Windows, PyTorch 2.6+cu124

Repo nhóm: https://github.com/daoquy123/Coconut

## Phạm vi

Thí nghiệm gồm hai nhánh CoT và Coconut, dataset ProsQA, backbone GPT-2. Demo giữa kỳ dùng Qwen qua Ollama chỉ để giới thiệu quá trình chọn đề tài, không phải thí nghiệm cuối kỳ.

## Cài môi trường

```powershell
git clone https://github.com/daoquy123/Coconut.git
cd Coconut
python -m pip install -r requirements.txt
```

ProsQA đầy đủ nằm ở data/prosqa_train.json, data/prosqa_valid.json, data/prosqa_test.json (từ upstream). Tập train ngân sách nằm ở data/budget_3k/ với 3000 mẫu, seed 0.

## Ngân sách train chính (đã chạy 06/12/2026)

Train: 3000 mẫu cố định trong data/budget_3k/, seed 0.

Validation 300 mẫu và test 500 mẫu giữ nguyên split chính thức.

Microbatch 4, gradient accumulation 32, batch hiệu dụng 128.

CoT: 16 epoch.

Coconut: stage_epoch_counts [2,2,2,2,2,2,4], tổng 16 epoch qua stage 0 đến 6.

Tổng thời gian: 12755 giây bằng 3 giờ 32 phút 35 giây.

```powershell
python scripts/prepare_budget_data.py
python scripts/run_budget_pipeline.py --target-hours 8 --max-hours 9.5
```

## Kết quả chính (test 500 câu)

CoT: 347 trên 500, accuracy 69,4%. Nguồn results/summary.csv và results/predictions_cot.jsonl.

Coconut: 367 trên 500, accuracy 73,4%. Nguồn results/summary.csv và results/predictions_coconut.jsonl.

Chênh lệch Coconut trừ CoT: cộng 20 câu, cộng 4,0 điểm phần trăm. Nguồn results/contingency_four_groups.json.

Bốn nhóm ghép theo ID: cả hai đúng 257, chỉ CoT đúng 90, chỉ Coconut đúng 110, cả hai sai 43. McNemar exact two-sided p khoảng 0,179.

Bằng chứng gom sẵn trong report_evidence.md và report_package_budget_3k.zip (không chứa checkpoint).

Demo: test-478 chỉ Coconut đúng, test-303 chỉ CoT đúng. Đề và output đầy đủ trong report_evidence.md.

```powershell
python scripts/demo.py --id test-478 --cot results/predictions_cot.jsonl --coconut results/predictions_coconut.jsonl --replay-only
python scripts/analyze_paired_predictions.py
```

## Lệnh smoke (kiểm tra phần mềm, không dùng làm Bảng 1)

```powershell
python scripts/prepare_smoke_data.py
python -m unittest tests.test_score_predictions -v
python scripts/train_single_gpu.py configs/smoke_cot.yaml --predictions results/predictions_cot.jsonl --metrics-json runs/smoke_cot/metrics.json --measure-vram
python scripts/train_single_gpu.py configs/smoke_coconut.yaml --predictions results/predictions_coconut_stage0.jsonl --metrics-json runs/smoke_coconut/metrics.json --measure-vram
python scripts/train_single_gpu.py configs/smoke_coconut_stage6.yaml --predictions results/predictions_coconut.jsonl --metrics-json runs/smoke_coconut_stage6/metrics.json --measure-vram
```

Smoke CoT: 1 trên 16, accuracy 6,25%, peak VRAM khoảng 3,95 GB.

Smoke Coconut stage 6: 9 trên 16, accuracy 56,25%, peak VRAM khoảng 4,59 GB.

## Vì sao không dùng torchrun upstream

Upstream run.py cần NCCL và FSDP. Windows máy nhóm không có NCCL. scripts/train_single_gpu.py giữ nguyên coconut.py và dataset logic, chạy một GPU. Chi tiết kế thừa ghi trong ATTRIBUTION.md.

## Checkpoint trên Git

Checkpoint không commit vì dung lượng lớn. Giữ local trong runs/ (checkpoint_best, checkpoint_best_stage6). Đường dẫn và tiêu chí chọn ghi trong report_evidence.md.

## Đối chiếu với bài gốc

Paper Bảng 1 CoT ProsQA: 77,5% cộng trừ 1,9. Nhóm (budget 3k, 16 epoch mỗi nhánh, 1 seed): 69,4% (347 trên 500).

Paper Bảng 1 Coconut ProsQA: 97,0% cộng trừ 0,3. Nhóm: 73,4% (367 trên 500).

Paper chênh lệch: cộng 19,5 điểm phần trăm. Nhóm: cộng 4,0 điểm phần trăm.
