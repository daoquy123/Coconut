"""Unit checks for answer extraction / scoring rules (upstream-compatible)."""

from __future__ import annotations

import json
import tempfile
import unittest
from pathlib import Path

import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

from score_predictions import extract_answer, normalize_gold, score_file  # noqa: E402


class ScoreTests(unittest.TestCase):
    def test_extract_correct(self):
        text = "Q\nstep1\n### Tom is a zhorpus."
        self.assertEqual(extract_answer(text), "Tom is a zhorpus.")

    def test_extract_wrong(self):
        text = "Q\n### Sally is a sterpus."
        gold = normalize_gold("Tom is a zhorpus.")
        self.assertNotEqual(extract_answer(text), gold)

    def test_missing_answer_marker(self):
        # Upstream still takes split('#')[-1]; no marker => whole text.
        text = "no hash marker here"
        self.assertEqual(extract_answer(text), "no hash marker here")

    def test_score_file(self):
        rows = [
            {
                "id": "a",
                "gold": "Tom is a zhorpus.",
                "raw_output": "x\n### Tom is a zhorpus.",
                "pred_answer": "Tom is a zhorpus.",
                "num_generated_tokens": 5,
                "num_latent_steps": 0,
            },
            {
                "id": "b",
                "gold": "Tom is a zhorpus.",
                "raw_output": "x\n### wrong",
                "pred_answer": "wrong",
                "num_generated_tokens": 3,
                "num_latent_steps": 0,
            },
            {
                "id": "c",
                "gold": "Tom is a zhorpus.",
                "raw_output": "",
                "pred_answer": "",
                "error": "RuntimeError('boom')",
                "num_generated_tokens": 0,
                "num_latent_steps": 6,
            },
        ]
        with tempfile.TemporaryDirectory() as td:
            path = Path(td) / "pred.jsonl"
            path.write_text(
                "\n".join(json.dumps(r) for r in rows) + "\n", encoding="utf-8"
            )
            scored = score_file(path)
            self.assertEqual(scored["n"], 3)
            self.assertEqual(scored["correct"], 1)
            self.assertAlmostEqual(scored["accuracy"], 1 / 3)


if __name__ == "__main__":
    unittest.main()
