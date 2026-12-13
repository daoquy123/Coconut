"""Precompute Demo 2 Latent Inspector metrics (static JSON; no demo-time GPU).

Measures on checkpoint_best_stage6 (no retraining):
  1) Free generation after k=0..6 latent slots
  2) Teacher-forced conditional log-prob of each ProsQA answer option
     after the same k-slot prompt (prefix e.g. \"### Bob is a \")
  3) Logit-lens concept scores on continuous thoughts at k=6
  4) Symbolic BFS proof graph from the question (not Coconut's path)

See README / meta.metrics in the JSON for formulas and limits.
"""

from __future__ import annotations

import argparse
import json
import math
import re
import sys
from collections import defaultdict, deque
from pathlib import Path

import torch
import torch.nn.functional as F
from transformers import AutoModelForCausalLM, AutoTokenizer

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from coconut.coconut import Coconut  # noqa: E402

SPECIAL = ("<|start-latent|>", "<|end-latent|>", "<|latent|>")
FACT_RE = re.compile(r"^(\w+) is an? (\w+)\.?$", re.I)
RULE_RE = re.compile(r"^Every (\w+) is an? (\w+)\.?$", re.I)
ASK_RE = re.compile(r"^Is (\w+) an? (\w+) or (\w+)\??$", re.I)


def extract_answer(text: str) -> str:
    return text.split("#")[-1].replace(",", "").strip()


def parse_question(question: str):
    facts = []  # (entity, cls)
    rules = []  # (a, b) Every a is a b
    ask = None
    for raw in re.split(r"(?<=[.?!])\s+", question.strip()):
        s = raw.strip()
        if not s:
            continue
        m = ASK_RE.match(s)
        if m:
            ask = {
                "entity": m.group(1),
                "option_a": m.group(2),
                "option_b": m.group(3),
            }
            continue
        m = RULE_RE.match(s)
        if m:
            rules.append((m.group(1), m.group(2)))
            continue
        m = FACT_RE.match(s)
        if m:
            facts.append((m.group(1), m.group(2)))
    return facts, rules, ask


def concepts_from_parse(facts, rules, ask) -> list[str]:
    out = []
    for e, c in facts:
        for x in (e, c):
            if x not in out:
                out.append(x)
    for a, b in rules:
        for x in (a, b):
            if x not in out:
                out.append(x)
    if ask:
        for x in (ask["entity"], ask["option_a"], ask["option_b"]):
            if x not in out:
                out.append(x)
    return out


def proof_path_from_steps(steps: list[str], entity: str, target: str) -> list[str]:
    """Ordered class chain on the gold CoT path (entity skipped)."""
    chain = []
    for s in steps:
        m = FACT_RE.match(s.strip())
        if m and m.group(1) == entity:
            chain.append(m.group(2))
            continue
        m = RULE_RE.match(s.strip())
        if m:
            chain.append(m.group(2))
    if target and (not chain or chain[-1] != target):
        if target not in chain:
            chain.append(target)
    # unique preserve order
    seen = set()
    uniq = []
    for c in chain:
        if c not in seen:
            seen.add(c)
            uniq.append(c)
    return uniq


def build_logic_graph(facts, rules, ask, gold_option: str, steps: list[str]):
    """BFS symbolic graph + gold proof path. Independent of Coconut latents."""
    adj = defaultdict(list)
    for a, b in rules:
        adj[a].append(b)
    entity = ask["entity"] if ask else None
    starts = [c for e, c in facts if e == entity] if entity else []
    nodes = set()
    for e, c in facts:
        nodes.add(e)
        nodes.add(c)
    for a, b in rules:
        nodes.add(a)
        nodes.add(b)

    # BFS from start classes to gold option
    parent = {}
    q = deque()
    for s in starts:
        q.append(s)
        parent[s] = None
    reached = None
    while q:
        cur = q.popleft()
        if cur == gold_option:
            reached = cur
            break
        for nxt in adj[cur]:
            if nxt not in parent:
                parent[nxt] = cur
                q.append(nxt)

    bfs_path_classes = []
    if reached is not None:
        cur = reached
        while cur is not None:
            bfs_path_classes.append(cur)
            cur = parent.get(cur)
        bfs_path_classes.reverse()

    gold_path = (
        proof_path_from_steps(steps, entity, gold_option)
        if entity and steps
        else bfs_path_classes
    )
    on_path = set(gold_path)
    if entity:
        on_path.add(entity)

    node_list = []
    for n in sorted(nodes, key=lambda x: (0 if x == entity else 1, x)):
        kind = "entity" if n == entity else "class"
        node_list.append(
            {
                "id": n,
                "kind": kind,
                "on_gold_path": n in on_path,
                "is_start_class": n in starts,
                "is_answer_option": ask is not None
                and n in (ask["option_a"], ask["option_b"]),
                "is_gold_option": n == gold_option,
            }
        )
    edges = [{"source": a, "target": b, "on_gold_path": a in on_path and b in on_path} for a, b in rules]
    fact_edges = [
        {"source": e, "target": c, "fact": True, "on_gold_path": e == entity and c in on_path}
        for e, c in facts
    ]

    return {
        "entity": entity,
        "starts": starts,
        "options": [ask["option_a"], ask["option_b"]] if ask else [],
        "gold_option": gold_option,
        "gold_path_classes": gold_path,
        "bfs_path_classes": bfs_path_classes,
        "nodes": node_list,
        "edges": edges,
        "fact_edges": fact_edges,
        "note": (
            "BFS/gold path is a symbolic proof from the question text. "
            "It is NOT Coconut's latent trajectory."
        ),
    }


def load_coconut(ckpt: Path, model_id: str, device: torch.device):
    tokenizer = AutoTokenizer.from_pretrained(model_id)
    tokenizer.pad_token = tokenizer.eos_token
    for tok in SPECIAL:
        tokenizer.add_tokens(tok)
    latent_id = tokenizer.convert_tokens_to_ids("<|latent|>")
    start_id = tokenizer.convert_tokens_to_ids("<|start-latent|>")
    end_id = tokenizer.convert_tokens_to_ids("<|end-latent|>")

    base = AutoModelForCausalLM.from_pretrained(model_id)
    base.resize_token_embeddings(len(tokenizer))
    emb = base.get_input_embeddings()
    target_id = tokenizer.convert_tokens_to_ids("<<")
    for token_id in (latent_id, start_id, end_id):
        emb.weight.data[token_id] = emb.weight.data[target_id]
        base.lm_head.weight.data[token_id] = base.lm_head.weight.data[target_id]

    model = Coconut(base, latent_id, start_id, end_id, tokenizer.eos_token_id)
    state = torch.load(ckpt, map_location="cpu")
    print("load_state_dict", model.load_state_dict(state, strict=False))
    model = model.to(device)
    model.eval()
    return model, tokenizer, latent_id, start_id, end_id


@torch.no_grad()
def fill_latents_and_lens(model: Coconut, input_ids: torch.Tensor):
    """Return filled inputs_embeds + per-latent (thought, lm_logits)."""
    device = input_ids.device
    latent_id = model.latent_token_id
    latent_positions = (input_ids[0] == latent_id).nonzero(as_tuple=False).view(-1)
    n = int(latent_positions.numel())
    attention_mask = torch.ones_like(input_ids)
    position_ids = torch.arange(0, input_ids.shape[1], device=device).view(1, -1)
    inputs_embeds = model.embedding(input_ids)
    thoughts, lens_logits = [], []
    if n == 0:
        return inputs_embeds, thoughts, lens_logits

    next_compute_range = (0, int(latent_positions.min().item()))
    kv_cache = None
    pos_list = latent_positions.tolist()

    for pass_idx in range(n):
        if kv_cache is None:
            outputs = model.base_causallm(
                inputs_embeds=inputs_embeds[:, next_compute_range[0] : next_compute_range[1], :],
                attention_mask=attention_mask[:, next_compute_range[0] : next_compute_range[1]],
                position_ids=position_ids[:, next_compute_range[0] : next_compute_range[1]],
                output_hidden_states=True,
            )
            hidden_states_offset = 0
        else:
            past_key_values = [
                (k[:, :, : next_compute_range[0], :], v[:, :, : next_compute_range[0], :])
                for k, v in kv_cache
            ]
            outputs = model.base_causallm(
                inputs_embeds=inputs_embeds[:, next_compute_range[0] : next_compute_range[1], :],
                attention_mask=attention_mask[:, : next_compute_range[1]],
                position_ids=position_ids[:, next_compute_range[0] : next_compute_range[1]],
                past_key_values=past_key_values,
                output_hidden_states=True,
            )
            hidden_states_offset = next_compute_range[0]

        hidden_states = outputs.hidden_states[-1]
        kv_cache = outputs.past_key_values
        token_idx = pos_list[pass_idx]
        h = hidden_states[0, token_idx - 1 - hidden_states_offset, :]
        thoughts.append(h.detach())
        lens_logits.append(model.base_causallm.lm_head(h).detach())

        next_compute_range = (
            next_compute_range[1],
            input_ids.shape[1] if pass_idx + 1 >= n else next_compute_range[1] + 1,
        )
        seq = [inputs_embeds[0, pos, :] for pos in range(inputs_embeds.shape[1])]
        seq[token_idx] = h
        inputs_embeds = torch.stack(seq).unsqueeze(0)

    # final pass through remaining tokens (end-latent) so last position is ready
    if next_compute_range[0] < inputs_embeds.shape[1]:
        if kv_cache is None:
            outputs = model.base_causallm(
                inputs_embeds=inputs_embeds[:, next_compute_range[0] :, :],
                attention_mask=attention_mask[:, next_compute_range[0] :],
                position_ids=position_ids[:, next_compute_range[0] :],
                output_hidden_states=True,
            )
        else:
            past_key_values = [
                (k[:, :, : next_compute_range[0], :], v[:, :, : next_compute_range[0], :])
                for k, v in kv_cache
            ]
            outputs = model.base_causallm(
                inputs_embeds=inputs_embeds[:, next_compute_range[0] :, :],
                attention_mask=attention_mask,
                position_ids=position_ids[:, next_compute_range[0] :],
                past_key_values=past_key_values,
                output_hidden_states=True,
            )
        # keep filled embeds; generation/teacher-force will re-run from embeds

    return inputs_embeds, thoughts, lens_logits


def top_tokens(logits: torch.Tensor, tokenizer, k: int = 8) -> list[dict]:
    probs = F.softmax(logits.float(), dim=-1)
    vals, idxs = torch.topk(probs, k)
    out = []
    for p, i in zip(vals.tolist(), idxs.tolist()):
        tok = tokenizer.convert_ids_to_tokens(i).replace("Ġ", " ").replace("Ċ", "\n")
        out.append({"token": tok, "token_id": int(i), "prob": round(float(p), 6)})
    return out


def concept_geo_mean(logits: torch.Tensor, tokenizer, concept: str) -> dict:
    """Geometric mean of BPE-piece probs under one marginal (logit-lens limit)."""
    ids = tokenizer.encode(" " + concept, add_special_tokens=False)
    if not ids:
        ids = tokenizer.encode(concept, add_special_tokens=False)
    probs = F.softmax(logits.float(), dim=-1)
    piece_probs = [max(float(probs[i].item()), 1e-12) for i in ids]
    geo = math.exp(sum(math.log(p) for p in piece_probs) / len(piece_probs))
    return {
        "concept": concept,
        "score": round(geo, 8),
        "n_pieces": len(ids),
        "pieces": [
            tokenizer.convert_ids_to_tokens(i).replace("Ġ", " ") for i in ids
        ],
        "piece_probs": [round(p, 8) for p in piece_probs],
        "aggregation": "geometric_mean_of_marginal_BPE_piece_probs",
    }


@torch.no_grad()
def teacher_force_logprob(
    model: Coconut,
    prompt_embeds: torch.Tensor,
    continuation_ids: list[int],
) -> dict:
    """Sequential log P(continuation | filled prompt embeds) via teacher forcing."""
    device = prompt_embeds.device
    embeds = prompt_embeds
    logps = []
    for tid in continuation_ids:
        out = model.base_causallm(inputs_embeds=embeds)
        logits = out.logits[0, -1].float()
        log_probs = F.log_softmax(logits, dim=-1)
        lp = float(log_probs[tid].item())
        logps.append(lp)
        tok_emb = model.embedding(torch.tensor([tid], device=device)).view(1, 1, -1)
        embeds = torch.cat([embeds, tok_emb], dim=1)
    total = sum(logps)
    n = len(logps)
    return {
        "token_logprobs": [round(x, 6) for x in logps],
        "seq_logprob": round(total, 6),
        "length_normalized_logprob": round(total / max(n, 1), 6),
        "n_tokens": n,
    }


def answer_strings(entity: str, option: str) -> str:
    # ProsQA surface form; GPT-2 BPE merges the space into the first option piece
    # (Ġger / Ġimp). Do NOT encode a trailing-space prefix alone — that inserts a
    # spurious lone Ġ token and breaks conditional scores.
    return f"### {entity} is a {option}."


def shared_prefix_and_option_tails(tokenizer, entity: str, options: list[str]):
    """Longest common BPE prefix of natural full answers; per-option tails.

    Example (GPT-2):
      '### Bob is a gerpus.' -> [###, ĠBob, Ġis, Ġa, Ġger, p, us, .]
      '### Bob is a impus.'  -> [###, ĠBob, Ġis, Ġa, Ġimp, us, .]
      shared prefix          -> [###, ĠBob, Ġis, Ġa]
    """
    fulls = {
        opt: tokenizer.encode(answer_strings(entity, opt), add_special_tokens=False)
        for opt in options
    }
    seqs = list(fulls.values())
    i = 0
    while i < min(len(s) for s in seqs) and all(s[i] == seqs[0][i] for s in seqs):
        i += 1
    pref = seqs[0][:i]
    tails = {opt: fulls[opt][i:] for opt in options}
    return pref, tails, fulls


@torch.no_grad()
def score_answer_options(
    model,
    tokenizer,
    prompt_embeds: torch.Tensor,
    entity: str,
    options: list[str],
    gold_option: str,
):
    """Teacher-forced answer probs; normalize softmax over options' seq_logprob."""
    pref_ids, tails, fulls = shared_prefix_and_option_tails(tokenizer, entity, options)
    device = prompt_embeds.device
    # Force shared natural prefix once context (same for both options)
    embeds_after_prefix = prompt_embeds
    for tid in pref_ids:
        _ = model.base_causallm(inputs_embeds=embeds_after_prefix)
        tok_emb = model.embedding(torch.tensor([tid], device=device)).view(1, 1, -1)
        embeds_after_prefix = torch.cat([embeds_after_prefix, tok_emb], dim=1)

    rows = []
    for opt in options:
        opt_ids = tails[opt]
        scored = teacher_force_logprob(model, embeds_after_prefix, opt_ids)
        # Also full-string seq logprob (prefix+option) for transparency
        full_scored = teacher_force_logprob(model, prompt_embeds, fulls[opt])
        token_detail = []
        # rebuild per-token rows with text (teacher_force already has logprobs)
        embeds = embeds_after_prefix
        for tid, lp in zip(opt_ids, scored["token_logprobs"]):
            out = model.base_causallm(inputs_embeds=embeds)
            logits = out.logits[0, -1].float()
            pr = float(F.softmax(logits, dim=-1)[tid])
            argmax_id = int(torch.argmax(logits).item())
            token_detail.append(
                {
                    "token_id": tid,
                    "token": tokenizer.convert_ids_to_tokens(tid),
                    "text": tokenizer.decode([tid]),
                    "prob": round(pr, 8),
                    "logprob": lp,
                    "argmax_id": argmax_id,
                    "argmax_token": tokenizer.convert_ids_to_tokens(argmax_id),
                    "chose_greedy": tid == argmax_id,
                }
            )
            embeds = torch.cat(
                [
                    embeds,
                    model.embedding(torch.tensor([tid], device=device)).view(1, 1, -1),
                ],
                dim=1,
            )
        rows.append(
            {
                "option": opt,
                "is_gold": opt == gold_option,
                "answer_string": answer_strings(entity, opt),
                "prefix_token_ids": pref_ids,
                "prefix_tokens": [
                    tokenizer.convert_ids_to_tokens(i) for i in pref_ids
                ],
                "option_token_ids": opt_ids,
                "option_tokens": [tokenizer.convert_ids_to_tokens(i) for i in opt_ids],
                "n_tokens": scored["n_tokens"],
                "seq_logprob": scored["seq_logprob"],
                "length_normalized_logprob": scored["length_normalized_logprob"],
                "token_logprobs": scored["token_logprobs"],
                "token_steps": token_detail,
                "full_seq_logprob": full_scored["seq_logprob"],
                "full_length_normalized_logprob": full_scored[
                    "length_normalized_logprob"
                ],
                "full_n_tokens": full_scored["n_tokens"],
                "tokenization_note": (
                    "Prefix = longest common BPE of natural full answers; "
                    "not encode('### entity is a ') which inserts a lone Ġ."
                ),
            }
        )
    max_lp = max(r["seq_logprob"] for r in rows)
    exps = [math.exp(r["seq_logprob"] - max_lp) for r in rows]
    z = sum(exps)
    for r, e in zip(rows, exps):
        r["normalized_prob"] = round(e / z, 6)
    # Also softmax over full-string scores
    max_f = max(r["full_seq_logprob"] for r in rows)
    fexps = [math.exp(r["full_seq_logprob"] - max_f) for r in rows]
    fz = sum(fexps)
    for r, e in zip(rows, fexps):
        r["full_normalized_prob"] = round(e / fz, 6)
    return rows


def decode_generation(tokenizer, full_ids: torch.Tensor, prompt_len: int) -> str:
    return tokenizer.decode(full_ids[0, prompt_len:], skip_special_tokens=True)


def auto_notes(sample: dict) -> list[str]:
    notes = []
    sweeps = sample["sweeps"]
    gold = sample["gold_option"]
    corr = [s["correct"] for s in sweeps]
    if all(corr):
        notes.append(
            f"Khi generate kiểu tham lam (greedy), mô hình trả lời đúng ở mọi k = 0…{len(sweeps)-1}."
        )
    elif not any(corr):
        notes.append(
            f"Generate tham lam sai ở mọi k; câu trả lời ổn định quanh “{sweeps[-1]['pred_answer']}”."
        )
    else:
        first_ok = next(i for i, c in enumerate(corr) if c)
        notes.append(f"Generate chuyển sang đúng từ k = {first_ok}.")

    prefs = []
    diverge = []
    for s in sweeps:
        rows = s.get("answer_logprobs") or []
        if len(rows) < 2:
            continue
        best = max(rows, key=lambda r: r["seq_logprob"])
        prefs.append(best["option"] == gold)
        pred_opt = (
            s["pred_answer"].replace(".", "").split()[-1] if s["pred_answer"] else ""
        )
        diverge.append(pred_opt != best["option"])
    if prefs and all(prefs):
        notes.append(
            "Xác suất có điều kiện (teacher forcing, đúng ranh giới BPE) ưu tiên đáp án đúng ở mọi k."
        )
    elif prefs and not any(prefs):
        notes.append(
            "Xác suất có điều kiện vẫn ưu tiên đáp án sai ở mọi k — đây là tín hiệu chuỗi, không sửa số để khớp generate."
        )
    elif prefs:
        notes.append(
            "Xác suất có điều kiện đổi phía ưu tiên theo k; không giả định tăng k luôn tốt hơn."
        )

    if diverge and all(diverge):
        notes.append(
            "Generate tham lam và đáp án có log-prob chuỗi cao nhất khác nhau ở mọi k: "
            "tham lam chọn từng token cục bộ (ví dụ sau “a” chọn Ġger), "
            "trong khi điểm chuỗi so sánh cả đuôi BPE của từng lựa chọn. "
            "Hai phép đo khác mục tiêu — không ép chúng trùng nhau."
        )
    elif diverge and any(diverge):
        notes.append(
            "Ở một số k, generate tham lam khác lựa chọn có log-prob chuỗi cao nhất "
            "(tham lam cục bộ ≠ tối ưu xác suất toàn chuỗi)."
        )

    lens = sample.get("concept_heatmap")
    if lens and lens.get("rows"):
        last = lens["rows"][-1]["scores"]
        gold_s = next((x for x in last if x["concept"] == gold), None)
        other = (
            sample["answer_options"][1]
            if sample["answer_options"][0] == gold
            else sample["answer_options"][0]
        )
        other_s = next((x for x in last if x["concept"] == other), None)
        if gold_s and other_s:
            if gold_s["score"] >= other_s["score"]:
                notes.append(
                    "Ở latent 6, điểm Logit Lens (trung bình nhân mảnh BPE) của đáp án đúng ≥ đáp án sai — chỉ là tín hiệu chiếu, không phải xác suất tuần tự."
                )
            else:
                notes.append(
                    "Ở latent 6, Logit Lens cho điểm đáp án sai cao hơn đúng — hạn chế của chiếu từng mảnh BPE; xem mục xác suất đáp án."
                )
    notes.append(
        "Đổi k trên checkpoint stage 6 là can thiệp thực nghiệm, khác lịch huấn luyện theo stage."
    )
    notes.append(
        "Đường trên Logic Graph là chứng minh biểu tượng (BFS); màu nền nút chỉ phản ánh Logit Lens, không phải lộ trình ẩn của Coconut."
    )
    return notes


@torch.no_grad()
def analyze_one(
    model,
    tokenizer,
    question: str,
    gold: str,
    steps: list[str],
    k: int,
    latent_id: int,
    start_id: int,
    end_id: int,
    device: torch.device,
    max_new_tokens: int = 64,
    collect_lens: bool = False,
):
    facts, rules, ask = parse_question(question)
    options = [ask["option_a"], ask["option_b"]] if ask else []
    entity = ask["entity"] if ask else ""
    gold_option = gold.replace(".", "").split()[-1] if gold else ""

    q_ids = tokenizer.encode(question, add_special_tokens=False)
    if k <= 0:
        prompt_ids = q_ids
    else:
        prompt_ids = q_ids + [start_id] + [latent_id] * k + [end_id]
    input_ids = torch.tensor([prompt_ids], device=device)

    # Latent fill identical to Coconut.generate: model.forward(...)
    labels = input_ids.clone()
    fwd = model.forward(
        input_ids,
        torch.ones_like(input_ids, device=device),
        labels,
        torch.arange(0, input_ids.shape[1], dtype=torch.long, device=device).reshape(
            1, -1
        ),
    )
    filled = fwd.inputs_embeds

    # Lens still uses explicit loop (same continuous-thought definition)
    _, thoughts, lens_logits = fill_latents_and_lens(model, input_ids)

    # Free generation (same Coconut.generate path)
    full = model.generate(input_ids, attention_mask=None, max_new_tokens=max_new_tokens)
    gen_text = decode_generation(tokenizer, full, len(prompt_ids)).strip()
    full_text = tokenizer.decode(full[0], skip_special_tokens=True)
    pred = extract_answer(full_text)

    answer_logprobs = []
    if ask and options:
        answer_logprobs = score_answer_options(
            model, tokenizer, filled, entity, options, gold_option
        )

    latent_steps = []
    if collect_lens:
        concepts = concepts_from_parse(facts, rules, ask)
        for i, logits in enumerate(lens_logits):
            latent_steps.append(
                {
                    "step": i + 1,
                    "top_tokens": top_tokens(logits, tokenizer, k=8),
                    "concepts": [
                        concept_geo_mean(logits, tokenizer, c) for c in concepts
                    ],
                    "answer_options_lens": [
                        concept_geo_mean(logits, tokenizer, o) for o in options
                    ],
                }
            )

    return {
        "k": k,
        "prompt_latent_slots": k,
        "generation": gen_text,
        "pred_answer": pred,
        "correct": pred == gold,
        "answer_logprobs": answer_logprobs,
        "latent_steps": latent_steps,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument(
        "--ckpt",
        type=Path,
        default=ROOT / "runs/budget_coconut_3k_seed0/checkpoint_best_stage6",
    )
    ap.add_argument("--test", type=Path, default=ROOT / "data/budget_3k/prosqa_test.json")
    ap.add_argument(
        "--predictions",
        type=Path,
        default=ROOT / "results/predictions_coconut.jsonl",
    )
    ap.add_argument(
        "--ids",
        nargs="+",
        default=[
            "test-478",
            "test-499",
            "test-260",
            "test-136",
            "test-303",
            "test-137",
            "test-229",
        ],
    )
    ap.add_argument("--max-k", type=int, default=6)
    ap.add_argument("--out", type=Path, default=ROOT / "demo_site/latent_inspector.json")
    ap.add_argument("--model-id", default="openai-community/gpt2")
    args = ap.parse_args()

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print("device", device)
    model, tokenizer, latent_id, start_id, end_id = load_coconut(
        args.ckpt, args.model_id, device
    )

    raw = json.loads(args.test.read_text(encoding="utf-8"))
    by_id = {row.get("stable_id", f"test-{i}"): row for i, row in enumerate(raw)}

    pred_by_id = {}
    if args.predictions.exists():
        with args.predictions.open(encoding="utf-8") as f:
            for line in f:
                o = json.loads(line)
                pred_by_id[o["id"]] = o

    samples = []
    consistency = []
    for sid in args.ids:
        row = by_id.get(sid)
        if row is None:
            print("missing", sid)
            continue
        question = row["question"]
        gold = row["answer"]
        steps = row.get("steps") or []
        facts, rules, ask = parse_question(question)
        options = [ask["option_a"], ask["option_b"]] if ask else []
        gold_option = gold.replace(".", "").split()[-1]
        graph = build_logic_graph(facts, rules, ask, gold_option, steps)

        print(f"=== {sid} ===")
        sweeps = []
        for k in range(0, args.max_k + 1):
            r = analyze_one(
                model,
                tokenizer,
                question,
                gold,
                steps,
                k,
                latent_id,
                start_id,
                end_id,
                device,
                collect_lens=(k == args.max_k),
            )
            print(
                f"  k={k} gen={r['pred_answer']!r} ok={r['correct']} "
                f"logprob_norm={[ (x['option'], x['normalized_prob']) for x in r['answer_logprobs'] ]}"
            )
            sweeps.append(r)

        # Heatmap matrix from k=max lens
        lens_steps = next(s["latent_steps"] for s in sweeps if s["k"] == args.max_k)
        concepts = concepts_from_parse(facts, rules, ask)
        heatmap_rows = []
        for st in lens_steps:
            by_c = {c["concept"]: c for c in st["concepts"]}
            heatmap_rows.append(
                {
                    "step": st["step"],
                    "scores": [
                        {
                            "concept": c,
                            "score": by_c[c]["score"] if c in by_c else 0.0,
                            "on_gold_path": c in set(graph["gold_path_classes"])
                            or c == graph["entity"],
                            "is_answer_option": c in options,
                        }
                        for c in concepts
                    ],
                }
            )

        # Answer probability series for chart
        answer_series = []
        for s in sweeps:
            entry = {"k": s["k"], "pred_answer": s["pred_answer"], "correct": s["correct"]}
            for row_lp in s["answer_logprobs"]:
                key = "gold" if row_lp["is_gold"] else "alt"
                entry[f"{key}_option"] = row_lp["option"]
                entry[f"{key}_n_tokens"] = row_lp["n_tokens"]
                entry[f"{key}_seq_logprob"] = row_lp["seq_logprob"]
                entry[f"{key}_length_normalized_logprob"] = row_lp[
                    "length_normalized_logprob"
                ]
                entry[f"{key}_normalized_prob"] = row_lp["normalized_prob"]
                entry[f"{key}_full_seq_logprob"] = row_lp.get("full_seq_logprob")
                entry[f"{key}_full_normalized_prob"] = row_lp.get(
                    "full_normalized_prob"
                )
            # Local greedy vs sequence preference
            if len(s["answer_logprobs"]) >= 2:
                best_seq = max(s["answer_logprobs"], key=lambda r: r["seq_logprob"])
                pred_opt = (
                    s["pred_answer"].replace(".", "").split()[-1]
                    if s["pred_answer"]
                    else ""
                )
                entry["greedy_pred_option"] = pred_opt
                entry["seq_best_option"] = best_seq["option"]
                entry["greedy_differs_from_seq_best"] = pred_opt != best_seq["option"]
            answer_series.append(entry)

        sample = {
            "id": sid,
            "question": question,
            "gold": gold,
            "gold_steps": steps,
            "answer_options": options,
            "gold_option": gold_option,
            "entity": graph["entity"],
            "checkpoint": args.ckpt.as_posix(),
            "logic_graph": graph,
            "sweeps": [
                {
                    "k": s["k"],
                    "generation": s["generation"],
                    "pred_answer": s["pred_answer"],
                    "correct": s["correct"],
                    "answer_logprobs": s["answer_logprobs"],
                }
                for s in sweeps
            ],
            "answer_probability_series": answer_series,
            "concept_heatmap": {
                "concepts": concepts,
                "aggregation": "geometric_mean_of_marginal_BPE_piece_probs",
                "limit": (
                    "One hidden state → one vocabulary distribution; multi-BPE names "
                    "use geometric mean of piece probs (not true sequential P(name)). "
                    "Latent i is NOT assumed to equal gold step i."
                ),
                "rows": heatmap_rows,
            },
            "technical_top_tokens_k6": [
                {"step": st["step"], "top_tokens": st["top_tokens"]} for st in lens_steps
            ],
        }
        sample["auto_notes"] = auto_notes(sample)
        samples.append(sample)

        # Consistency with saved predictions at k=6
        saved = pred_by_id.get(sid)
        k6 = next(s for s in sweeps if s["k"] == args.max_k)
        consistency.append(
            {
                "id": sid,
                "inspector_k6_pred": k6["pred_answer"],
                "saved_pred": saved.get("pred_answer") if saved else None,
                "match_saved": (
                    saved is not None and k6["pred_answer"] == saved.get("pred_answer")
                ),
                "saved_correct": saved.get("correct") if saved else None,
                "inspector_correct": k6["correct"],
            }
        )

    payload = {
        "meta": {
            "checkpoint": str(args.ckpt).replace("\\", "/"),
            "model_id": args.model_id,
            "max_k": args.max_k,
            "paper_ref": "Hao et al. arXiv:2412.06769 §§4.1–4.3",
            "intervention_note": (
                "Varying k on a stage-6 checkpoint is an experimental intervention; "
                "training used a curriculum of stages, while official test used k=6."
            ),
            "metrics": {
                "free_generation": "Coconut.generate after prompt with k latent slots; pred via extract_answer (#-split).",
                "seq_logprob": (
                    "sum_t log P(y_t | prompt_filled, shared_BPE_prefix, y_<t); "
                    "shared prefix = longest common BPE of natural strings "
                    "'### {entity} is a {option}.'; tails are option-specific pieces "
                    "(e.g. Ġger p us .). Avoid encode('### {entity} is a ') alone — "
                    "GPT-2 inserts a spurious lone Ġ token."
                ),
                "length_normalized_logprob": "seq_logprob / n_tokens(option tail)",
                "normalized_prob": (
                    "softmax over options of seq_logprob "
                    "(exp(lp_i - max) / sum_j); comparable preference between the two choices"
                ),
                "full_seq_logprob": "teacher-forced logprob of the entire natural answer string",
                "generate_vs_tf": (
                    "Greedy generate uses Coconut.forward embeds then argmax each step; "
                    "re-scoring the same generated token ids with teacher forcing matches "
                    "within numerical noise. Preferring another option by seq_logprob means "
                    "local greedy path ≠ highest full-candidate sequence probability."
                ),
                "logit_lens_concept_score": (
                    "softmax(W h_i); geometric mean of marginal probs of BPE pieces of "
                    "' {concept}' — interpretability signal only"
                ),
            },
            "consistency_k6_vs_predictions": consistency,
        },
        "samples": samples,
    }
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print("wrote", args.out)
    print("consistency", json.dumps(consistency, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
