"""Verify Answer Probability Analysis vs greedy generate (test-478 focus).

Does NOT change training results. Prints tokenization, per-step generate
logprobs, and teacher-forced scores using Coconut.forward embeds (same as generate).
"""

from __future__ import annotations

import json
import math
import sys
from pathlib import Path

import torch
import torch.nn.functional as F

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from scripts.analyze_latent_inspector import (  # noqa: E402
    answer_prefix_and_tails,
    extract_answer,
    load_coconut,
    parse_question,
)


@torch.no_grad()
def filled_embeds_via_forward(model, input_ids):
    """Exact same latent fill as Coconut.generate (model.forward)."""
    labels = input_ids.clone()
    outputs = model.forward(
        input_ids,
        torch.ones_like(input_ids, device=input_ids.device),
        labels,
        torch.arange(0, input_ids.shape[1], dtype=torch.long, device=input_ids.device).reshape(
            1, -1
        ),
    )
    return outputs.inputs_embeds, outputs.logits


@torch.no_grad()
def greedy_trace(model, tokenizer, input_ids, max_new_tokens=32):
    """Mirror Coconut.generate but record per-step chosen token probs."""
    embeds, logits0 = filled_embeds_via_forward(model, input_ids)
    prompt_len = input_ids.shape[1]
    tokens = input_ids[0].detach().tolist()
    steps = []

    log_probs = F.log_softmax(logits0[0, -1].float(), dim=-1)
    probs = F.softmax(logits0[0, -1].float(), dim=-1)
    next_token = int(torch.argmax(logits0[0, -1]).item())
    steps.append(
        {
            "pos": 0,
            "token_id": next_token,
            "token": tokenizer.convert_ids_to_tokens(next_token),
            "text": tokenizer.decode([next_token]),
            "prob": float(probs[next_token]),
            "logprob": float(log_probs[next_token]),
            "source": "after_latent_block_via_Coconut.forward",
        }
    )
    tokens.append(next_token)
    embeds = torch.cat(
        [embeds, model.embedding(torch.tensor([next_token], device=input_ids.device)).view(1, 1, -1)],
        dim=1,
    )

    for i in range(1, max_new_tokens):
        out = model.base_causallm(inputs_embeds=embeds)
        lp = F.log_softmax(out.logits[0, -1].float(), dim=-1)
        pr = F.softmax(out.logits[0, -1].float(), dim=-1)
        next_token = int(torch.argmax(out.logits[0, -1]).item())
        if next_token == model.eos_token_id:
            break
        steps.append(
            {
                "pos": i,
                "token_id": next_token,
                "token": tokenizer.convert_ids_to_tokens(next_token),
                "text": tokenizer.decode([next_token]),
                "prob": float(pr[next_token]),
                "logprob": float(lp[next_token]),
                "source": "base_causallm_greedy",
            }
        )
        tokens.append(next_token)
        embeds = torch.cat(
            [
                embeds,
                model.embedding(torch.tensor([next_token], device=input_ids.device)).view(
                    1, 1, -1
                ),
            ],
            dim=1,
        )

    full = torch.tensor([tokens], device=input_ids.device)
    gen_text = tokenizer.decode(full[0, prompt_len:], skip_special_tokens=True)
    return {
        "generation": gen_text.strip(),
        "pred": extract_answer(tokenizer.decode(full[0], skip_special_tokens=True)),
        "token_ids": tokens[prompt_len:],
        "steps": steps,
        "seq_logprob_of_greedy_path": sum(s["logprob"] for s in steps),
        "filled_embeds_from_forward": True,
    }


@torch.no_grad()
def tf_score_option(model, tokenizer, prompt_embeds, entity, option):
    pref, opt_ids = answer_prefix_and_tails(tokenizer, entity, option)
    device = prompt_embeds.device
    embeds = prompt_embeds
    # force prefix
    for tid in pref:
        out = model.base_causallm(inputs_embeds=embeds)
        embeds = torch.cat(
            [embeds, model.embedding(torch.tensor([tid], device=device)).view(1, 1, -1)],
            dim=1,
        )
    # score option tokens
    token_rows = []
    logps = []
    for tid in opt_ids:
        out = model.base_causallm(inputs_embeds=embeds)
        logits = out.logits[0, -1].float()
        lp_all = F.log_softmax(logits, dim=-1)
        pr_all = F.softmax(logits, dim=-1)
        lp = float(lp_all[tid])
        logps.append(lp)
        token_rows.append(
            {
                "token_id": tid,
                "token": tokenizer.convert_ids_to_tokens(tid),
                "text": tokenizer.decode([tid]),
                "prob": float(pr_all[tid]),
                "logprob": lp,
                "argmax_id": int(torch.argmax(logits).item()),
                "argmax_token": tokenizer.convert_ids_to_tokens(
                    int(torch.argmax(logits).item())
                ),
                "chose_greedy": tid == int(torch.argmax(logits).item()),
            }
        )
        embeds = torch.cat(
            [embeds, model.embedding(torch.tensor([tid], device=device)).view(1, 1, -1)],
            dim=1,
        )
    return {
        "option": option,
        "prefix_ids": pref,
        "prefix_tokens": [tokenizer.convert_ids_to_tokens(i) for i in pref],
        "option_ids": opt_ids,
        "option_tokens": [tokenizer.convert_ids_to_tokens(i) for i in opt_ids],
        "n_tokens": len(opt_ids),
        "token_rows": token_rows,
        "seq_logprob": sum(logps),
        "length_normalized_logprob": sum(logps) / max(len(logps), 1),
    }


@torch.no_grad()
def tf_score_full_string(model, tokenizer, prompt_embeds, text: str):
    """Teacher-force entire answer string; return total seq logprob + per token."""
    ids = tokenizer.encode(text, add_special_tokens=False)
    device = prompt_embeds.device
    embeds = prompt_embeds
    rows = []
    logps = []
    for tid in ids:
        out = model.base_causallm(inputs_embeds=embeds)
        logits = out.logits[0, -1].float()
        lp_all = F.log_softmax(logits, dim=-1)
        pr_all = F.softmax(logits, dim=-1)
        lp = float(lp_all[tid])
        logps.append(lp)
        rows.append(
            {
                "token_id": tid,
                "token": tokenizer.convert_ids_to_tokens(tid),
                "text": tokenizer.decode([tid]),
                "prob": float(pr_all[tid]),
                "logprob": lp,
                "argmax_id": int(torch.argmax(logits).item()),
                "chose_greedy": tid == int(torch.argmax(logits).item()),
            }
        )
        embeds = torch.cat(
            [embeds, model.embedding(torch.tensor([tid], device=device)).view(1, 1, -1)],
            dim=1,
        )
    return {
        "text": text,
        "ids": ids,
        "tokens": [tokenizer.convert_ids_to_tokens(i) for i in ids],
        "n_tokens": len(ids),
        "rows": rows,
        "seq_logprob": sum(logps),
        "length_normalized_logprob": sum(logps) / max(len(logps), 1),
    }


def main():
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    ckpt = ROOT / "runs/budget_coconut_3k_seed0/checkpoint_best_stage6"
    model, tokenizer, latent_id, start_id, end_id = load_coconut(
        ckpt, "openai-community/gpt2", device
    )

    test = json.loads((ROOT / "data/budget_3k/prosqa_test.json").read_text(encoding="utf-8"))
    row = next(r for r in test if r.get("stable_id") == "test-478")
    q = row["question"]
    gold = row["answer"]
    _, _, ask = parse_question(q)
    entity = ask["entity"]
    opts = [ask["option_a"], ask["option_b"]]

    print("=== TOKENIZATION ===")
    for opt in opts:
        pref, tail = answer_prefix_and_tails(tokenizer, entity, opt)
        full = tokenizer.encode(f"### {entity} is a {opt}.", add_special_tokens=False)
        print(opt)
        print("  prefix", pref, [tokenizer.convert_ids_to_tokens(i) for i in pref])
        print("  option", tail, [tokenizer.convert_ids_to_tokens(i) for i in tail])
        print("  full  ", full, [tokenizer.convert_ids_to_tokens(i) for i in full])
        print("  decode full", repr(tokenizer.decode(full)))
        # space sensitivity
        for v in [f" {opt}.", f"{opt}.", f" {opt}", opt]:
            ids = tokenizer.encode(v, add_special_tokens=False)
            print("   ", repr(v), ids, [tokenizer.convert_ids_to_tokens(i) for i in ids])

    report = {"id": "test-478", "ks": {}}
    for k in range(0, 7):
        q_ids = tokenizer.encode(q, add_special_tokens=False)
        prompt_ids = (
            q_ids if k == 0 else q_ids + [start_id] + [latent_id] * k + [end_id]
        )
        input_ids = torch.tensor([prompt_ids], device=device)
        prompt_embeds, _ = filled_embeds_via_forward(model, input_ids)

        # Official generate
        gen_ids = model.generate(input_ids, attention_mask=None, max_new_tokens=32)
        gen_official = tokenizer.decode(gen_ids[0, len(prompt_ids) :], skip_special_tokens=True).strip()

        # Traced greedy (same forward embeds)
        traced = greedy_trace(model, tokenizer, input_ids, max_new_tokens=32)

        # Compare TF of the exact greedy token sequence on same embeds
        greedy_ids = traced["token_ids"]
        tf_greedy = tf_score_full_string(
            model, tokenizer, prompt_embeds, tokenizer.decode(greedy_ids)
        )
        # Also score by forcing exact ids (avoid re-encode drift)
        device = prompt_embeds.device
        embeds = prompt_embeds.clone()
        logps_exact = []
        for tid in greedy_ids:
            out = model.base_causallm(inputs_embeds=embeds)
            lp = float(F.log_softmax(out.logits[0, -1].float(), dim=-1)[tid])
            logps_exact.append(lp)
            embeds = torch.cat(
                [
                    embeds,
                    model.embedding(torch.tensor([tid], device=device)).view(1, 1, -1),
                ],
                dim=1,
            )
        tf_exact_ids_lp = sum(logps_exact)
        gen_path_lp = traced["seq_logprob_of_greedy_path"]

        opt_scores = [tf_score_option(model, tokenizer, prompt_embeds, entity, o) for o in opts]
        # full-string TF for both complete answers
        full_scores = [
            tf_score_full_string(model, tokenizer, prompt_embeds, f"### {entity} is a {o}.")
            for o in opts
        ]

        max_lp = max(s["seq_logprob"] for s in opt_scores)
        exps = [math.exp(s["seq_logprob"] - max_lp) for s in opt_scores]
        z = sum(exps)
        for s, e in zip(opt_scores, exps):
            s["normalized_prob"] = e / z

        print(f"\n=== k={k} ===")
        print("official_gen", repr(gen_official), "traced", repr(traced["generation"]))
        print("match_official_traced", gen_official == traced["generation"])
        print(
            "greedy_path_lp",
            gen_path_lp,
            "tf_exact_ids_lp",
            tf_exact_ids_lp,
            "delta",
            abs(gen_path_lp - tf_exact_ids_lp),
        )
        print("greedy steps:")
        for s in traced["steps"]:
            print(
                f"  {s['pos']}: id={s['token_id']} {s['token']!r} p={s['prob']:.4g} lp={s['logprob']:.4g}"
            )
        for s in opt_scores:
            print(
                f"option {s['option']}: n={s['n_tokens']} seq_lp={s['seq_logprob']:.6f} "
                f"len_norm={s['length_normalized_logprob']:.6f} P~={s['normalized_prob']:.4f}"
            )
            for r in s["token_rows"]:
                print(
                    f"    {r['token']!r} p={r['prob']:.4g} lp={r['logprob']:.4g} "
                    f"greedy_here={r['chose_greedy']} argmax={r['argmax_token']!r}"
                )
        for s in full_scores:
            print(
                f"fullTF {s['text']!r}: n={s['n_tokens']} seq_lp={s['seq_logprob']:.6f} "
                f"len_norm={s['length_normalized_logprob']:.6f}"
            )

        report["ks"][str(k)] = {
            "official_generation": gen_official,
            "traced_generation": traced["generation"],
            "greedy_steps": traced["steps"],
            "greedy_path_seq_logprob": gen_path_lp,
            "teacher_force_same_ids_seq_logprob": tf_exact_ids_lp,
            "abs_delta_generate_vs_tf_same_ids": abs(gen_path_lp - tf_exact_ids_lp),
            "option_scores": opt_scores,
            "full_answer_scores": [
                {
                    "text": s["text"],
                    "n_tokens": s["n_tokens"],
                    "seq_logprob": s["seq_logprob"],
                    "length_normalized_logprob": s["length_normalized_logprob"],
                    "rows": s["rows"],
                }
                for s in full_scores
            ],
        }

    # Verdict
    deltas = [report["ks"][str(k)]["abs_delta_generate_vs_tf_same_ids"] for k in range(7)]
    print("\n=== VERDICT ===")
    print("max |gen_path_lp - tf_same_ids_lp| over k:", max(deltas))
    # At k=6, which option wins TF vs greedy answer
    k6 = report["ks"]["6"]
    best_opt = max(k6["option_scores"], key=lambda x: x["seq_logprob"])
    print("k=6 greedy pred", k6["traced_generation"], "TF-best option", best_opt["option"])

    out = ROOT / "demo_site" / "answer_logprob_verify_test478.json"
    # strip non-serializable if any
    out.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print("wrote", out)


if __name__ == "__main__":
    main()
