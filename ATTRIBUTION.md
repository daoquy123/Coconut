# Attribution

## Upstream Coconut

- Paper: Hao et al., *Training Large Language Models to Reason in a Continuous Latent Space*, arXiv:2412.06769 (HTML v3 used for Methods cross-check).
- Code: https://github.com/facebookresearch/coconut
- Upstream commit used in this repo setup: `27273cb8cca4bb763c041a63b036d0c3b7cbbb48`
- License: MIT (see `THIRD_PARTY_LICENSE_COCONUT.txt`)

### Files kept close to upstream

| File | Notes |
|---|---|
| `coconut/coconut.py` | Copied from upstream; continuous-thought forward/generate. |
| `coconut/dataset.py` | Copied from upstream; Windows `num_proc` reduced to 1. |
| `coconut/utils.py` | Copied from upstream. |
| `data/prosqa_*.json` | Official ProsQA splits from upstream `data/`. |

### Files written by the course group

| File | Notes |
|---|---|
| `scripts/train_single_gpu.py` | Single-GPU runner (Windows has no NCCL). Saves predictions JSONL + VRAM metrics. |
| `scripts/prepare_smoke_data.py` | Fixed smoke subset + manifest/checksums. |
| `scripts/score_predictions.py` | Recompute accuracy from JSONL. |
| `scripts/demo.py` | Replay demo CLI. |
| `configs/*` | Local smoke / pilot configs for 1× RTX 4070 Ti SUPER. |
| `tests/test_score_predictions.py` | Scoring unit tests. |
