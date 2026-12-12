# HTTM cuối kỳ. Tái lập Coconut trên ProsQA

Thông tin nộp bài theo yêu cầu giảng viên

Tên học phần: Các hệ thống thông minh

Lớp học phần: 22Nh15

Tên đề tài (bài báo): Training Large Language Models to Reason in a Continuous Latent Space (Hao et al., arXiv:2412.06769v3). Nhóm tái lập CoT so với Coconut trên ProsQA.

Danh sách thành viên nhóm (kèm GitHub ID để monitor contribution)
Đào Hữu Quý: daoquy123 (https://github.com/daoquy123)

Nguyễn Hồng Nhung: shun2195, (https://github.com/shun2195)

Repo nhóm: https://github.com/daoquy123/Coconut

## Phạm vi

Thí nghiệm gồm hai nhánh CoT và Coconut, dataset ProsQA, backbone GPT-2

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

Cơ bản (no-CoT): 313 trên 500, accuracy 62,6%. Nguồn results/summary.csv và results/predictions_nocot.jsonl.

CoT: 347 trên 500, accuracy 69,4%. Nguồn results/summary.csv và results/predictions_cot.jsonl.

Coconut: 367 trên 500, accuracy 73,4%. Nguồn results/summary.csv và results/predictions_coconut.jsonl.

Thứ tự: cơ bản < CoT < Coconut. CoT hơn cơ bản 34 câu. Coconut hơn CoT 20 câu (+4,0 điểm phần trăm). Nguồn results/contingency_four_groups.json.

Khác nhau đầu vào (cùng đề, khác chuỗi học/sinh):

Cơ bản (no-CoT): train = đề + đáp án; test chỉ đưa đề.

CoT: train = đề + các bước chữ + đáp án; test chỉ đưa đề, mô hình tự sinh bước rồi đáp án.

Coconut: train thay dần bước chữ bằng token latent; test stage 6 đưa đề kèm start-latent, 6 latent, end-latent rồi sinh đáp án. Chi tiết trên demo_site mục Khác nhau đầu vào.

Bốn nhóm ghép theo ID: cả hai đúng 257, chỉ CoT đúng 90, chỉ Coconut đúng 110, cả hai sai 43. McNemar exact two-sided p khoảng 0,179.

Bằng chứng gom sẵn trong report_evidence.md và report_package_budget_3k.zip (không chứa checkpoint).

Demo: test-478 chỉ Coconut đúng, test-303 chỉ CoT đúng. Đề và output đầy đủ trong report_evidence.md.

Website demo kết quả (tĩnh, không cần GPU):

```powershell
cd demo_site
python -m http.server 8765
```

Mở http://localhost:8765 để xem thanh so sánh accuracy, bốn nhóm, và so đáp án thật từng câu (test-478, test-303, thêm mẫu mỗi nhóm).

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

Nhóm thêm baseline cơ bản (no-CoT): 62,6% (313 trên 500).

Paper chênh lệch Coconut trừ CoT: cộng 19,5 điểm phần trăm. Nhóm: cộng 4,0 điểm phần trăm.
