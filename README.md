# HTTM cuối kỳ. Tái lập Coconut trên ProsQA

Thông tin nộp bài theo yêu cầu giảng viên

Tên học phần: Các hệ thống thông minh

Lớp học phần: 22Nh15

Tên đề tài (bài báo): Training Large Language Models to Reason in a Continuous Latent Space (Hao et al., arXiv:2412.06769v3). Nhóm tái lập CoT so với Coconut trên ProsQA.

Danh sách thành viên nhóm (kèm GitHub ID để monitor contribution)

Đào Hữu Quý: daoquy123 (https://github.com/daoquy123)

Nguyễn Hồng Nhung: shun2195 (https://github.com/shun2195)

Repo nhóm: https://github.com/daoquy123/Coconut

Upstream: facebookresearch/coconut @ 27273cb8cca4bb763c041a63b036d0c3b7cbbb48 (xem ATTRIBUTION.md)

## Phạm vi

Ba dạng trên ProsQA, backbone GPT-2: cơ bản (no-CoT), CoT, Coconut. Train ngân sách 3000 mẫu (data/budget_3k), valid 300, test 500, seed 0, 16 epoch mỗi nhánh, 1× RTX 4070 Ti SUPER.

## Cài môi trường

```powershell
git clone https://github.com/daoquy123/Coconut.git
cd Coconut
python -m pip install -r requirements.txt
```

## Kết quả test 500 câu

Cơ bản (no-CoT): 313/500 = 62,6% (results/predictions_nocot.jsonl)

CoT: 347/500 = 69,4% (results/predictions_cot.jsonl)

Coconut: 367/500 = 73,4% (results/predictions_coconut.jsonl)

Thứ tự: cơ bản < CoT < Coconut. Chi tiết so cặp CoT–Coconut: results/contingency_four_groups.json. Bằng chứng: report_evidence.md, report_package_budget_3k.zip.

## Demo web

```powershell
cd demo_site
python -m http.server 18080
```

Mở http://127.0.0.1:18080

## Train / eval lại (nếu cần)

```powershell
python scripts/train_single_gpu.py configs/budget_nocot.yaml --measure-vram --eval-every 1
python scripts/train_single_gpu.py configs/budget_cot.yaml --measure-vram --eval-every 1
python scripts/train_single_gpu.py configs/budget_coconut.yaml --measure-vram --eval-every 1
python scripts/train_single_gpu.py configs/budget_nocot_eval.yaml --predictions results/predictions_nocot.jsonl
python scripts/train_single_gpu.py configs/budget_cot_eval.yaml --predictions results/predictions_cot.jsonl
python scripts/train_single_gpu.py configs/budget_coconut_eval.yaml --predictions results/predictions_coconut.jsonl
python scripts/score_predictions.py results/predictions_nocot.jsonl --run-id budget_nocot_3k --method nocot --seed 0
python scripts/score_predictions.py results/predictions_cot.jsonl --run-id budget_cot_3k --method cot --seed 0
python scripts/score_predictions.py results/predictions_coconut.jsonl --run-id budget_coconut_3k --method coconut --seed 0
python scripts/analyze_paired_predictions.py
```

Checkpoint lớn không commit (thư mục runs/ local).

## Đối chiếu bài gốc

Paper CoT 77,5% ± 1,9 · Coconut 97,0% ± 0,3 · Δ +19,5 pp.

Nhóm (3k train, 16 epoch, 1 seed): cơ bản 62,6% · CoT 69,4% · Coconut 73,4% · Δ CoT→Coconut +4,0 pp.
