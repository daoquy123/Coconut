(() => {
  const data = window.DEMO_DATA;
  if (!data) {
    document.body.insertAdjacentHTML(
      "afterbegin",
      "<p style='padding:2rem;font-family:sans-serif'>Thiếu data.js. Mở lại từ thư mục demo_site.</p>"
    );
    return;
  }

  const t = data.table;
  const testN = data.meta.test_n || 500;
  const methods = data.methods || {};
  const nocotCorrect = methods.nocot?.correct ?? 0;
  const cotCorrect = methods.cot?.correct ?? t.cot_correct_total;
  const coconutCorrect = methods.coconut?.correct ?? t.coconut_correct_total;
  const nocotAcc = (nocotCorrect / testN) * 100;
  const cotAcc = (cotCorrect / testN) * 100;
  const coconutAcc = (coconutCorrect / testN) * 100;

  const pct = (x) =>
    x.toLocaleString("vi-VN", { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + "%";

  document.getElementById("nocot-acc").textContent = pct(nocotAcc);
  document.getElementById("cot-acc").textContent = pct(cotAcc);
  document.getElementById("coconut-acc").textContent = pct(coconutAcc);
  document.getElementById("nocot-frac").textContent = `${nocotCorrect} / ${testN}`;
  document.getElementById("cot-frac").textContent = `${cotCorrect} / ${testN}`;
  document.getElementById("coconut-frac").textContent =
    `${coconutCorrect} / ${testN}`;

  requestAnimationFrame(() => {
    document.getElementById("bar-nocot").style.width = `${nocotAcc}%`;
    document.getElementById("bar-cot").style.width = `${cotAcc}%`;
    document.getElementById("bar-coconut").style.width = `${coconutAcc}%`;
  });

  document.getElementById("delta-line").textContent =
    `Thứ tự trên cùng test 500: Cơ bản ${pct(nocotAcc)} < CoT ${pct(cotAcc)} < Coconut ${pct(coconutAcc)}. Coconut hơn CoT ${coconutCorrect - cotCorrect} câu (+${(coconutAcc - cotAcc).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} pp); CoT hơn cơ bản ${cotCorrect - nocotCorrect} câu.`;

  const groups = [
    { key: "both_correct", label: "Cả hai đúng", n: t.both_correct },
    { key: "only_cot", label: "Chỉ CoT đúng", n: t.only_cot_correct },
    { key: "only_coconut", label: "Chỉ Coconut đúng", n: t.only_coconut_correct },
    { key: "both_wrong", label: "Cả hai sai", n: t.both_wrong },
  ];

  const grid = document.getElementById("group-grid");
  grid.innerHTML = groups
    .map(
      (g, i) => `
      <div class="group-cell ${g.key}" style="animation-delay:${0.08 + i * 0.06}s">
        <p class="label">${g.label}</p>
        <p class="n">${g.n}</p>
        <p class="label">${((g.n / t.total) * 100).toLocaleString("vi-VN", { maximumFractionDigits: 1 })}% test</p>
      </div>`
    )
    .join("");

  document.getElementById("mcnemar-line").textContent =
    `McNemar exact two-sided: p = ${t.mcnemar_exact_two_sided_p.toFixed(3)} (discordant n = ${t.mcnemar_discordant_n}). Chênh lệch có hướng thuận Coconut nhưng chưa đạt ngưỡng 0,05 trên 500 câu.`;

  const m = data.meta;
  document.getElementById("repo-link").href = m.repo;

  const filterLabels = {
    only_coconut: "Chỉ Coconut đúng",
    only_cot: "Chỉ CoT đúng",
    both_correct: "Cả hai đúng",
    both_wrong: "Cả hai sai",
  };

  const filterOrder = ["only_coconut", "only_cot", "both_correct", "both_wrong"];
  const filtersEl = document.getElementById("filters");
  const idList = document.getElementById("id-list");
  const panel = document.getElementById("sample-panel");

  let activeGroup = "only_coconut";
  let activeId = null;

  function renderFilters() {
    filtersEl.innerHTML = filterOrder
      .map(
        (key) => `
      <button type="button" class="filter-btn" role="tab" data-group="${key}"
        aria-selected="${key === activeGroup}">${filterLabels[key]}</button>`
      )
      .join("");
  }

  function renderIds() {
    const samples = data.samples[activeGroup] || [];
    if (!samples.length) {
      idList.innerHTML = "<p class='section-note'>Không có mẫu trong nhóm này.</p>";
      panel.hidden = true;
      return;
    }
    if (!samples.some((s) => s.id === activeId)) {
      activeId = samples[0].id;
    }
    idList.innerHTML = samples
      .map((s) => {
        const current = s.id === activeId ? ' aria-current="true"' : "";
        return `<button type="button" class="id-btn" data-id="${s.id}"${current}>${s.id}</button>`;
      })
      .join("");
    showSample(samples.find((s) => s.id === activeId));
  }

  function mark(ok) {
    return ok ? "ok" : "bad";
  }

  /** Dịch câu ProsQA kiểu cố định sang tiếng Việt (giữ tên thực thể/lớp). */
  function translateProsQALine(line) {
    const t = line.trim();
    if (!t) return "";

    if (/^#{1,3}\s*/.test(t)) {
      const rest = t.replace(/^#{1,3}\s*/, "");
      return "### " + translateProsQALine(rest);
    }

    let m = t.match(/^Every (\w+) is an? (\w+)\.?$/i);
    if (m) return `Mọi ${m[1]} đều là một ${m[2]}.`;

    m = t.match(/^Is (\w+) an? (\w+) or (\w+)\??$/i);
    if (m) return `${m[1]} là ${m[2]} hay ${m[3]}?`;

    m = t.match(/^(\w+) is an? (\w+)\.?$/i);
    if (m) return `${m[1]} là một ${m[2]}.`;

    return t;
  }

  function translateProsQAText(text, { nLatent = 6 } = {}) {
    if (!text) return "";
    // Gộp cụm latent thành một dòng chú thích tiếng Việt
    let s = text.replace(
      /<\|start-latent\|>(?:<\|latent\|>)+<\|end-latent\|>/g,
      `\n[ ${nLatent} bước suy nghĩ ẩn <|latent|> — không phải đáp án chữ ]\n`
    );
    s = s.replace(/<\|start-latent\|>/g, "[bắt đầu latent]");
    s = s.replace(/<\|end-latent\|>/g, "[hết latent]");
    s = s.replace(/<\|latent\|>/g, "·");

    return s
      .split(/\n/)
      .map((line) => {
        // Dòng đề có nhiều câu cùng một dòng
        if (line.includes(". ") && !line.includes("<|") && !line.startsWith("[")) {
          return line
            .split(/(?<=[.?!])\s+/)
            .map(translateProsQALine)
            .filter(Boolean)
            .join(" ");
        }
        if (line.trim().startsWith("[")) return line.trim();
        return translateProsQALine(line);
      })
      .filter((x, i, arr) => !(x === "" && arr[i - 1] === ""))
      .join("\n")
      .trim();
  }

  /** File prediction lưu raw = prompt (đề) + phần generate. Demo chỉ hiện phần model sinh. */
  function generationOnly(raw, question) {
    if (!raw) return "";
    let out = raw;
    if (question && raw.startsWith(question)) {
      out = raw.slice(question.length);
    } else if (question) {
      const i = raw.indexOf(question);
      if (i >= 0) out = raw.slice(i + question.length);
    }
    return out.replace(/^\s*\n?/, "").trim();
  }

  function showSample(s) {
    if (!s) {
      panel.hidden = true;
      return;
    }
    panel.hidden = false;
    document.getElementById("sample-id").textContent = s.id;
    const verdict =
      s.cot_correct && s.coconut_correct
        ? "Cả hai đúng"
        : s.cot_correct && !s.coconut_correct
          ? "Chỉ CoT đúng"
          : !s.cot_correct && s.coconut_correct
            ? "Chỉ Coconut đúng"
            : "Cả hai sai";
    document.getElementById("sample-verdict").textContent = verdict;
    document.getElementById("sample-question").textContent = s.question;
    document.getElementById("sample-question-vi").textContent =
      s.question_vi || "(chưa có bản dịch)";
    document.getElementById("sample-gold").textContent = s.gold;
    document.getElementById("sample-gold-vi").textContent =
      s.gold_vi || "(chưa có bản dịch)";

    const cotPred = document.getElementById("sample-cot-pred");
    cotPred.textContent =
      s.cot_pred + (s.cot_correct ? " (đúng)" : " (sai)");
    cotPred.className = "pred " + mark(s.cot_correct);
    document.getElementById("sample-cot-pred-vi").textContent = s.cot_pred_vi
      ? `Bản dịch: ${s.cot_pred_vi}`
      : "Bản dịch: (chưa có)";

    const cocoPred = document.getElementById("sample-coconut-pred");
    cocoPred.textContent =
      s.coconut_pred + (s.coconut_correct ? " (đúng)" : " (sai)");
    cocoPred.className = "pred " + mark(s.coconut_correct);
    document.getElementById("sample-coconut-pred-vi").textContent =
      s.coconut_pred_vi
        ? `Bản dịch: ${s.coconut_pred_vi}`
        : "Bản dịch: (chưa có)";

    const nLatent = s.coconut_latent_steps || 6;
    document.getElementById("sample-latent-explain").innerHTML =
      `<strong>&lt;|latent|&gt; không phải đáp án.</strong> ` +
      `Đó là ${nLatent} chỗ trống Coconut gắn sau đề để model “nghĩ” bằng vector ẩn (không viết chữ). ` +
      `Đáp án chữ thật nằm sau <code>###</code>: <em>${s.coconut_pred}</em>` +
      (s.coconut_pred_vi ? ` — <em>${s.coconut_pred_vi}</em>` : "") +
      `.`;

    const cotGen = generationOnly(s.cot_raw, s.question);
    const cocoGen = generationOnly(s.coconut_raw, s.question);

    document.getElementById("sample-cot-raw").textContent = cotGen;
    document.getElementById("sample-cot-raw-vi").textContent =
      translateProsQAText(cotGen);
    document.getElementById("sample-coconut-raw").textContent = cocoGen;
    document.getElementById("sample-coconut-raw-vi").textContent =
      translateProsQAText(cocoGen, {
        nLatent: s.coconut_latent_steps || 6,
      });
  }

  filtersEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-group]");
    if (!btn) return;
    activeGroup = btn.dataset.group;
    activeId = null;
    renderFilters();
    renderIds();
  });

  idList.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-id]");
    if (!btn) return;
    activeId = btn.dataset.id;
    renderIds();
  });

  renderFilters();
  renderIds();

  // Real prompt browser (full text, not placeholders)
  const promptEx = data.prompt_example;
  const promptFilters = document.getElementById("prompt-filters");
  const promptFull = document.getElementById("prompt-full");
  const promptMeta = document.getElementById("prompt-sample-meta");
  const compareId = document.getElementById("compare-sample-id");
  if (promptEx && compareId) compareId.textContent = promptEx.id;

  if (promptEx && promptFilters && promptFull) {
    if (promptMeta) {
      promptMeta.textContent =
        `Chuỗi đầy đủ mẫu ${promptEx.id}. Tab chỉ đổi phần sau đề — đề giữ nguyên.`;
    }
    const promptTabs = [
      { key: "nocot_train", label: "Cơ bản · train" },
      { key: "nocot_test", label: "Cơ bản · test" },
      { key: "cot_train", label: "CoT · train" },
      { key: "cot_test", label: "CoT · test" },
      { key: "coconut_stage0_train", label: "Coconut stage0 · train" },
      { key: "coconut_stage2_train", label: "Coconut stage2 · train" },
      { key: "coconut_test", label: "Coconut · test stage6" },
    ];
    let activePrompt = "cot_train";
    function renderPromptTabs() {
      promptFilters.innerHTML = promptTabs
        .map(
          (t) => `
        <button type="button" class="filter-btn" data-prompt="${t.key}"
          aria-selected="${t.key === activePrompt}">${t.label}</button>`
        )
        .join("");
      promptFull.textContent = promptEx.prompts[activePrompt] || "";
    }
    promptFilters.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-prompt]");
      if (!btn) return;
      activePrompt = btn.dataset.prompt;
      renderPromptTabs();
    });
    renderPromptTabs();
  }

  // Train / validation example browser
  const examples = data.examples || {};
  const exFilters = document.getElementById("example-filters");
  const exIds = document.getElementById("example-ids");
  const exPanel = document.getElementById("example-panel");
  let activeExSplit = examples.train ? "train" : Object.keys(examples)[0];
  let activeExId = null;

  const splitLabels = { train: "Train", valid: "Validation" };

  function renderExFilters() {
    if (!exFilters) return;
    exFilters.innerHTML = Object.keys(examples)
      .map(
        (key) => `
      <button type="button" class="filter-btn" data-ex-split="${key}"
        aria-selected="${key === activeExSplit}">${splitLabels[key] || key}</button>`
      )
      .join("");
  }

  function renderExIds() {
    if (!exIds || !exPanel) return;
    const items = examples[activeExSplit] || [];
    if (!items.length) {
      exIds.innerHTML = "<p class='section-note'>Không có ví dụ.</p>";
      exPanel.hidden = true;
      return;
    }
    if (!items.some((x) => x.id === activeExId)) {
      activeExId = items[0].id;
    }
    exIds.innerHTML = items
      .map((x) => {
        const current = x.id === activeExId ? ' aria-current="true"' : "";
        return `<button type="button" class="id-btn" data-ex-id="${x.id}"${current}>${x.id}</button>`;
      })
      .join("");
    showExample(items.find((x) => x.id === activeExId));
  }

  function showExample(x) {
    if (!x) {
      exPanel.hidden = true;
      return;
    }
    exPanel.hidden = false;
    document.getElementById("example-id").textContent = x.id;
    document.getElementById("example-meta").textContent =
      `${splitLabels[activeExSplit] || activeExSplit} · ${x.n_steps} bước giải`;
    document.getElementById("example-question").textContent = x.question;
    document.getElementById("example-question-vi").textContent =
      x.question_vi || "";
    document.getElementById("example-answer").textContent = x.answer;
    document.getElementById("example-answer-vi").textContent =
      x.answer_vi || "(chưa có bản dịch)";
    const stepsEl = document.getElementById("example-steps");
    const steps = x.steps || [];
    const stepsVi = x.steps_vi || [];
    stepsEl.innerHTML = steps
      .map((step, i) => {
        const vi = stepsVi[i] ? `<span class="step-vi">${stepsVi[i]}</span>` : "";
        return `<li>${step}${vi}</li>`;
      })
      .join("");
  }

  if (exFilters && exIds) {
    exFilters.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-ex-split]");
      if (!btn) return;
      activeExSplit = btn.dataset.exSplit;
      activeExId = null;
      renderExFilters();
      renderExIds();
    });
    exIds.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-ex-id]");
      if (!btn) return;
      activeExId = btn.dataset.exId;
      renderExIds();
    });
    renderExFilters();
    renderExIds();
  }

  // ——— Demo 2: Latent Inspector ———
  const d2Ids = document.getElementById("d2-ids");
  const d2Panel = document.getElementById("d2-panel");
  const d2K = document.getElementById("d2-k");
  const d2LensStep = document.getElementById("d2-lens-step");

  function pct01(x) {
    return (
      (100 * x).toLocaleString("vi-VN", {
        maximumFractionDigits: 1,
        minimumFractionDigits: 1,
      }) + "%"
    );
  }

  function scoreMapAtStep(sample, step) {
    const row = (sample.concept_heatmap?.rows || []).find((r) => r.step === step);
    const map = {};
    (row?.scores || []).forEach((s) => {
      map[s.concept] = s;
    });
    return map;
  }

  function renderAnswerChart(series) {
    const svg = document.getElementById("d2-ans-chart");
    const legend = document.getElementById("d2-ans-legend");
    if (!svg || !series?.length) return;
    const W = 640,
      H = 220,
      pad = { l: 48, r: 16, t: 16, b: 36 };
    const plotW = W - pad.l - pad.r;
    const plotH = H - pad.t - pad.b;
    const xs = series.map((s) => s.k);
    const gold = series.map((s) => s.gold_normalized_prob ?? 0);
    const alt = series.map((s) => s.alt_normalized_prob ?? 0);
    const xAt = (k) => pad.l + (k / 6) * plotW;
    const yAt = (p) => pad.t + (1 - p) * plotH;
    const poly = (arr, color) => {
      const pts = arr
        .map((p, i) => `${xAt(xs[i]).toFixed(1)},${yAt(p).toFixed(1)}`)
        .join(" ");
      return `<polyline fill="none" stroke="${color}" stroke-width="3" points="${pts}" />
        ${arr
          .map(
            (p, i) =>
              `<circle cx="${xAt(xs[i])}" cy="${yAt(p)}" r="4.5" fill="${color}" />`
          )
          .join("")}`;
    };
    const grid = [0, 0.25, 0.5, 0.75, 1]
      .map((p) => {
        const y = yAt(p);
        return `<line x1="${pad.l}" y1="${y}" x2="${W - pad.r}" y2="${y}" stroke="#c5d2cb" stroke-dasharray="3 4"/>
          <text x="${pad.l - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#5a6a78">${Math.round(p * 100)}%</text>`;
      })
      .join("");
    const xticks = xs
      .map(
        (k) =>
          `<text x="${xAt(k)}" y="${H - 12}" text-anchor="middle" font-size="12" fill="#5a6a78">k=${k}</text>`
      )
      .join("");
    svg.innerHTML = `${grid}${poly(gold, "#0f6b5c")}${poly(alt, "#c45c26")}${xticks}
      <text x="${pad.l}" y="14" font-size="12" fill="#5a6a78">normalized_prob</text>`;
    const gName = series[0].gold_option || "đúng";
    const aName = series[0].alt_option || "sai";
    if (legend) {
      legend.innerHTML = `
        <span class="leg gold">■ ${gName} (đáp án đúng)</span>
        <span class="leg alt">■ ${aName} (lựa chọn còn lại)</span>`;
    }
  }

  function renderHeatmap(sample) {
    const el = document.getElementById("d2-heat");
    if (!el) return;
    const heat = sample.concept_heatmap;
    if (!heat?.rows?.length) {
      el.innerHTML = "<p class='section-note'>Không có heatmap.</p>";
      return;
    }
    const concepts = heat.concepts || [];
    // Prefer gold-path concepts first, then options, then rest — cap rows for projector
    const pathSet = new Set(sample.logic_graph?.gold_path_classes || []);
    if (sample.entity) pathSet.add(sample.entity);
    const optSet = new Set(sample.answer_options || []);
    const ranked = [...concepts].sort((a, b) => {
      const sa = (pathSet.has(a) ? 0 : optSet.has(a) ? 1 : 2);
      const sb = (pathSet.has(b) ? 0 : optSet.has(b) ? 1 : 2);
      return sa - sb || a.localeCompare(b);
    });
    const show = ranked.slice(0, 16);
    let maxS = 1e-12;
    heat.rows.forEach((r) =>
      r.scores.forEach((s) => {
        if (show.includes(s.concept)) maxS = Math.max(maxS, s.score);
      })
    );
    const head =
      `<tr><th>Khái niệm</th>` +
      [1, 2, 3, 4, 5, 6].map((i) => `<th>L${i}</th>`).join("") +
      `</tr>`;
    const body = show
      .map((c) => {
        const onPath = pathSet.has(c);
        const cells = heat.rows
          .map((r) => {
            const s = r.scores.find((x) => x.concept === c);
            const v = s ? s.score : 0;
            const t = Math.sqrt(v / maxS); // ease small values
            const bg = `rgba(15,107,92,${(0.12 + 0.78 * t).toFixed(3)})`;
            return `<td style="background:${bg}" title="${c} @ L${r.step}: ${v.toExponential(2)}">${(v * 100).toFixed(2)}</td>`;
          })
          .join("");
        return `<tr class="${onPath ? "on-path" : ""}"><th>${c}${onPath ? " ★" : ""}</th>${cells}</tr>`;
      })
      .join("");
    el.innerHTML = `<table class="heat-table"><thead>${head}</thead><tbody>${body}</tbody></table>
      <p class="output-note">★ = trên đường chứng minh chuẩn · số trong ô = geo-mean BPE ×100 (không phải %). ${heat.limit || ""}</p>`;
  }

  function renderGraph(sample, lensStep) {
    const svg = document.getElementById("d2-graph");
    const info = document.getElementById("d2-node-info");
    if (!svg) return;
    const g = sample.logic_graph;
    if (!g) {
      svg.innerHTML = "";
      return;
    }
    const scores = scoreMapAtStep(sample, lensStep);
    const path = g.gold_path_classes || [];
    const entity = g.entity;
    // layout: entity left, path chain center, other nodes in a lower cloud
    const W = 720,
      H = 420;
    const pos = {};
    if (entity) pos[entity] = { x: 70, y: H / 2 };
    path.forEach((c, i) => {
      pos[c] = { x: 180 + i * 90, y: H / 2 };
    });
    const others = (g.nodes || [])
      .map((n) => n.id)
      .filter((id) => !pos[id]);
    others.forEach((id, i) => {
      const col = i % 6;
      const row = Math.floor(i / 6);
      pos[id] = { x: 120 + col * 100, y: 70 + row * 54 };
    });

    const allEdges = [...(g.fact_edges || []), ...(g.edges || [])];
    let maxS = 1e-12;
    Object.values(scores).forEach((s) => {
      maxS = Math.max(maxS, s.score || 0);
    });

    const marker = `
      <defs>
        <marker id="arrow-path" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
          <path d="M0,0 L7,3 L0,6 Z" fill="#0f6b5c" />
        </marker>
        <marker id="arrow-other" markerWidth="7" markerHeight="7" refX="6" refY="2.5" orient="auto">
          <path d="M0,0 L6,2.5 L0,5 Z" fill="#9aab9f" />
        </marker>
      </defs>`;

    const edgeSvg = allEdges
      .map((e) => {
        const a = pos[e.source],
          b = pos[e.target];
        if (!a || !b) return "";
        // shorten line so arrowhead sits outside node radius
        const dx = b.x - a.x,
          dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const rr = 24;
        const x1 = a.x + (dx / len) * rr;
        const y1 = a.y + (dy / len) * rr;
        const x2 = b.x - (dx / len) * rr;
        const y2 = b.y - (dy / len) * rr;
        const bold = e.on_gold_path ? 2.8 : 1.1;
        const col = e.on_gold_path ? "#0f6b5c" : "#b7c4bc";
        const mk = e.on_gold_path ? "url(#arrow-path)" : "url(#arrow-other)";
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${bold}" marker-end="${mk}" />`;
      })
      .join("");

    const nodeSvg = (g.nodes || [])
      .map((n) => {
        const p = pos[n.id];
        if (!p) return "";
        const sc = scores[n.id]?.score || 0;
        const t = Math.sqrt(sc / maxS);
        // Fill = Logit Lens only; stroke = gold path / answer markers
        const fill = `rgb(${Math.round(232 - 140 * t)},${Math.round(240 - 60 * t)},${Math.round(236 - 80 * t)})`;
        const stroke = n.on_gold_path || n.is_gold_option ? "#0f6b5c" : "#a8b8ae";
        const sw = n.on_gold_path || n.is_gold_option ? 3.5 : 1.4;
        const dash = n.on_gold_path ? "" : "";
        const r = n.kind === "entity" ? 28 : 22;
        return `<g class="gnode" data-id="${n.id}" data-score="${sc}" style="cursor:pointer">
          <circle cx="${p.x}" cy="${p.y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${dash}/>
          <text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-size="11" font-family="IBM Plex Mono, monospace">${n.id}</text>
        </g>`;
      })
      .join("");

    svg.innerHTML = `${marker}${edgeSvg}${nodeSvg}
      <text x="12" y="22" font-size="12" fill="#5a6a78">Viền đậm + mũi tên xanh = đường chứng minh chuẩn · màu nền = Logit Lens L${lensStep}</text>`;

    svg.querySelectorAll(".gnode").forEach((node) => {
      const show = () => {
        const id = node.getAttribute("data-id");
        const sc = Number(node.getAttribute("data-score"));
        const meta = (g.nodes || []).find((n) => n.id === id);
        if (info) {
          info.textContent =
            `${id}: Logit Lens L${lensStep} = ${sc.toExponential(3)}` +
            (meta?.on_gold_path ? " · trên đường chứng minh chuẩn" : " · ngoài đường chuẩn") +
            (meta?.is_gold_option ? " · đáp án đúng" : "");
        }
      };
      node.addEventListener("mouseenter", show);
      node.addEventListener("click", show);
    });
  }

  function renderTechTokens(sample) {
    const el = document.getElementById("d2-lens");
    if (!el) return;
    const steps = sample.technical_top_tokens_k6 || [];
    el.innerHTML = steps
      .map((st) => {
        const toks = (st.top_tokens || []).slice(0, 5);
        const maxP = Math.max(1e-9, ...toks.map((t) => t.prob));
        return `<div class="lens-card"><h5>Latent ${st.step}</h5>${toks
          .map(
            (t) => `<div class="lens-bar">
            <span class="name">${String(t.token).replace(/</g, "&lt;")}</span>
            <span class="track"><span class="fill" style="width:${(100 * t.prob) / maxP}%"></span></span>
            <span class="pct">${pct01(t.prob)}</span>
          </div>`
          )
          .join("")}</div>`;
      })
      .join("");
  }

  function showD2Sample(sample, k, lensStep, consistency) {
    if (!sample || !d2Panel) return;
    d2Panel.hidden = false;
    document.getElementById("d2-id").textContent = sample.id;
    document.getElementById("d2-meta").textContent =
      `Checkpoint stage 6 · không train lại · k sweep 0–6`;
    document.getElementById("d2-question").textContent = sample.question;
    document.getElementById("d2-question-vi").textContent = translateProsQAText(
      sample.question
    );
    document.getElementById("d2-gold").textContent = "Chuẩn: " + sample.gold;
    document.getElementById("d2-gold-vi").textContent =
      "Bản dịch: " + translateProsQALine(sample.gold);
    const path = (sample.logic_graph?.gold_path_classes || []).join(" → ");
    document.getElementById("d2-path").textContent = path
      ? `Đường chứng minh chuẩn: ${sample.entity} → ${path}`
      : "";

    const sweep =
      sample.sweeps.find((s) => s.k === k) ||
      sample.sweeps[sample.sweeps.length - 1];
    document.getElementById("d2-k-label").textContent = `k = ${sweep.k} / 6`;
    const predEl = document.getElementById("d2-pred");
    predEl.textContent =
      "Generate: " + sweep.pred_answer + (sweep.correct ? " (đúng)" : " (sai)");
    predEl.className = "pred " + mark(sweep.correct);
    document.getElementById("d2-pred-vi").textContent =
      "Bản dịch: " + translateProsQALine(sweep.pred_answer);
    document.getElementById("d2-gen").textContent = sweep.generation || "(rỗng)";
    document.getElementById("d2-gen-vi").textContent = translateProsQAText(
      sweep.generation || "",
      { nLatent: sweep.k }
    );
    const prefTok =
      sweep.answer_logprobs?.[0]?.prefix_tokens?.join(" ") ||
      `### Ġ${sample.entity} Ġis Ġa`;
    document.getElementById("d2-prefix").textContent = prefTok;

    renderAnswerChart(sample.answer_probability_series);
    const at = sample.answer_probability_series.find((s) => s.k === sweep.k);
    const atEl = document.getElementById("d2-ans-at-k");
    const tableEl = document.getElementById("d2-ans-table");
    const explainEl = document.getElementById("d2-ans-explain");
    if (atEl && at) {
      atEl.textContent =
        `Tại k=${at.k}: P̃(${at.gold_option})=${pct01(at.gold_normalized_prob || 0)} · ` +
        `P̃(${at.alt_option})=${pct01(at.alt_normalized_prob || 0)}.`;
    }
    if (tableEl && at) {
      tableEl.innerHTML = `
        <table class="ans-metrics">
          <thead>
            <tr>
              <th>Lựa chọn</th>
              <th>Số token BPE</th>
              <th>seq_logprob</th>
              <th>logprob / token</th>
              <th>P̃ (softmax)</th>
            </tr>
          </thead>
          <tbody>
            <tr class="gold-row">
              <td>${at.gold_option} (đúng)</td>
              <td>${at.gold_n_tokens ?? "—"}</td>
              <td>${at.gold_seq_logprob}</td>
              <td>${at.gold_length_normalized_logprob}</td>
              <td>${pct01(at.gold_normalized_prob || 0)}</td>
            </tr>
            <tr class="alt-row">
              <td>${at.alt_option}</td>
              <td>${at.alt_n_tokens ?? "—"}</td>
              <td>${at.alt_seq_logprob}</td>
              <td>${at.alt_length_normalized_logprob}</td>
              <td>${pct01(at.alt_normalized_prob || 0)}</td>
            </tr>
          </tbody>
        </table>`;
    }
    if (explainEl && at) {
      if (at.greedy_differs_from_seq_best) {
        explainEl.textContent =
          `Generate tham lam chọn “${at.greedy_pred_option}”, trong khi đuôi BPE có log-prob chuỗi cao nhất là “${at.seq_best_option}”. ` +
          `Tham lam tối ưu từng bước cục bộ; điểm chuỗi so cả ứng viên — hai phép đo khác mục tiêu, không ép số liệu khớp.`;
      } else {
        explainEl.textContent =
          `Generate tham lam và lựa chọn có log-prob chuỗi cao nhất cùng là “${at.greedy_pred_option || at.gold_option}” tại k này. ` +
          `Tiền tố BPE dùng phần chung của câu trả lời đầy đủ (tránh token Ġ đơn lẻ khi encode riêng dấu cách).`;
      }
    }

    renderHeatmap(sample);
    document.getElementById("d2-lens-step-label").textContent = String(lensStep);
    renderGraph(sample, lensStep);
    renderTechTokens(sample);

    const notes = document.getElementById("d2-notes");
    if (notes) {
      notes.innerHTML = (sample.auto_notes || [])
        .map((n) => `<li>${n}</li>`)
        .join("");
    }
    const cons = document.getElementById("d2-consistency");
    if (cons && consistency) {
      const row = consistency.find((c) => c.id === sample.id);
      cons.textContent = row
        ? `Khớp predictions_coconut.jsonl tại k=6: ${row.match_saved ? "có" : "không"} (saved=${row.saved_pred}).`
        : "";
    }
  }

  async function initDemo2() {
    if (!d2Ids || !d2Panel) return;
    try {
      const res = await fetch("./latent_inspector.json?v=18");
      if (!res.ok) throw new Error("HTTP " + res.status);
      const payload = await res.json();
      const samples = payload.samples || [];
      const consistency = payload.meta?.consistency_k6_vs_predictions || [];
      if (!samples.length) {
        d2Ids.innerHTML =
          "<p class='section-note'>Chưa có dữ liệu. Chạy scripts/analyze_latent_inspector.py</p>";
        return;
      }
      let active = samples[0].id;
      let k = 6;
      let lensStep = 6;

      function renderIdBtns() {
        d2Ids.innerHTML = samples
          .map((s) => {
            const cur = s.id === active ? ' aria-current="true"' : "";
            return `<button type="button" class="id-btn" data-d2-id="${s.id}"${cur}>${s.id}</button>`;
          })
          .join("");
      }

      function refresh() {
        const sample = samples.find((s) => s.id === active);
        if (d2K) d2K.value = String(k);
        if (d2LensStep) d2LensStep.value = String(lensStep);
        showD2Sample(sample, k, lensStep, consistency);
        renderIdBtns();
      }

      d2Ids.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-d2-id]");
        if (!btn) return;
        active = btn.dataset.d2Id;
        refresh();
      });
      if (d2K) {
        d2K.addEventListener("input", () => {
          k = Number(d2K.value);
          refresh();
        });
      }
      if (d2LensStep) {
        d2LensStep.addEventListener("input", () => {
          lensStep = Number(d2LensStep.value);
          refresh();
        });
      }
      refresh();
    } catch (err) {
      d2Ids.innerHTML = `<p class="section-note">Không tải latent_inspector.json (${err.message}). Dùng http.server trong demo_site.</p>`;
    }
  }

  initDemo2();
})();
