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

})();
