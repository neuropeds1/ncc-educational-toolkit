/* NeuroCrit Learn: app shell. No framework, no build step. */
(function () {
  "use strict";
  const $ = (s, el = document) => el.querySelector(s);
  const view = $("#view");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const strip = (html) => html.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();

  /* ---------- storage (on-device only; no personal data leaves the phone) ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem("ncc." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("ncc." + k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } }
  };

  const byId = (arr, id) => arr.find((x) => x.id === id);
  const M = NCC.modules, Q = NCC.quiz, A = NCC.algorithms, C = NCC.calculators;

  /* ---------- bookmarks ---------- */
  const bm = {
    list() { return store.get("bookmarks", []); },
    has(key) { return bm.list().includes(key); },
    toggle(key) { const l = bm.list(); const i = l.indexOf(key); i >= 0 ? l.splice(i, 1) : l.unshift(key); store.set("bookmarks", l); return i < 0; }
  };
  function bmButton(key) {
    const on = bm.has(key);
    return `<button class="bookmark ${on ? "on" : ""}" data-bm="${key}" aria-pressed="${on}">${on ? "★ Saved" : "☆ Save"}</button>`;
  }
  view.addEventListener("click", (e) => {
    const b = e.target.closest("[data-bm]");
    if (!b) return;
    const on = bm.toggle(b.dataset.bm);
    b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.textContent = on ? "★ Saved" : "☆ Save";
  });

  const statusChip = (s) => s === "reviewed" ? `<span class="chip reviewed">Faculty reviewed</span>` : `<span class="chip draft">Draft: pending review</span>`;
  const pmidLink = (p) => p ? `<a class="pmid" href="https://pubmed.ncbi.nlm.nih.gov/${p}/" target="_blank" rel="noopener">PMID: ${p}</a>` : "";

  /* ---------- views ---------- */
  function home() {
    const progress = quizStats();
    return `
      <h1>Neurocritical care, at the bedside</h1>
      <p class="muted">Short modules, practice questions, calculators and step-by-step pathways. Works offline once opened.</p>
      <form id="homeSearch" role="search"><input type="search" name="q" placeholder="Search e.g. nimodipine, ICP, reversal" aria-label="Search"></form>
      <div class="section-label">Start here</div>
      <div class="grid">
        <a class="tile" href="#/learn"><strong>Learn</strong><span class="muted">${M.length} topic modules</span></a>
        <a class="tile" href="#/quiz"><strong>Quiz</strong><span class="muted">${progress.seen}/${Q.length} answered · ${progress.pct}% correct</span></a>
        <a class="tile" href="#/tools"><strong>Tools</strong><span class="muted">${C.length} bedside calculators</span></a>
        <a class="tile" href="#/algo"><strong>Pathways</strong><span class="muted">${A.length} step-through algorithms</span></a>
      </div>
      <div class="callout draft" style="margin-top:1rem"><span class="tag">Educational use</span>
        This app supports learning and does not replace clinical judgement or your institution's protocols. Content marked <em>Draft</em> has not yet been faculty reviewed.</div>
      <footer class="page-foot"><a href="#/about">About, sources and disclaimer</a></footer>`;
  }

  function learn() {
    return `<h1>Learn</h1>
      <ul class="list">${M.map((m) => `<li><a href="#/module/${m.id}"><span>${esc(m.title)}<span class="sub">${esc(m.short)}</span></span></a></li>`).join("")}</ul>`;
  }

  function moduleView(id) {
    const m = byId(M, id);
    if (!m) return notFound();
    const rel = m.related || {};
    const relLinks = [
      ...(rel.tools || []).map((t) => byId(C, t)).filter(Boolean).map((t) => `<a class="btn small secondary" href="#/tool/${t.id}">${esc(t.title)}</a>`),
      ...(rel.algo || []).map((a) => byId(A, a)).filter(Boolean).map((a) => `<a class="btn small secondary" href="#/algo/${a.id}">${esc(a.title)}</a>`),
      rel.quiz ? `<a class="btn small" href="#/quiz/${rel.quiz}">Quiz: ${Q.filter((q) => q.topic === rel.quiz).length} questions</a>` : ""
    ].join("");
    return `
      <h1>${esc(m.title)}</h1>
      <div class="chips">${statusChip(m.status)}${m.audience.map((a) => `<span class="chip">${esc(a)}</span>`).join("")}</div>
      ${bmButton("module:" + m.id)}
      ${m.status !== "reviewed" ? `<div class="callout draft"><span class="tag">Draft</span>Drafted from the cited guidelines and awaiting faculty review. Statements marked VERIFY need confirmation for Indian practice.</div>` : ""}
      <details class="card toc"><summary>Contents</summary><ol>${m.sections.map((s, i) => `<li><a href="#/module/${m.id}?s=${i}">${esc(s.h)}</a></li>`).join("")}</ol></details>
      ${m.sections.map((s, i) => `<section id="s${i}"><h2>${esc(s.h)}</h2>${s.html}</section>`).join("")}
      ${relLinks ? `<h2>Practise and apply</h2><div class="btn-row">${relLinks}</div>` : ""}
      <h2>Sources</h2>
      <ol class="refs">${m.refs.map((r) => `<li>${esc(r.text)} ${pmidLink(r.pmid)}</li>`).join("")}</ol>
      <footer class="page-foot">Last updated ${esc(m.updated)}${m.reviewer ? ` · Reviewed by ${esc(m.reviewer)} on ${esc(m.reviewed)}` : ""}</footer>`;
  }

  /* ---------- quiz ---------- */
  function quizStats(topic) {
    const st = store.get("quiz", {});
    const qs = topic ? Q.filter((q) => q.topic === topic) : Q;
    let seen = 0, right = 0, missed = 0;
    qs.forEach((q) => { const s = st[q.id]; if (s) { seen++; if (s.last) right++; else missed++; } });
    return { total: qs.length, seen, right, missed, pct: seen ? Math.round((100 * right) / seen) : 0 };
  }
  function quizMenu() {
    const all = quizStats();
    return `<h1>Quiz</h1>
      <p class="muted">Your progress is stored on this device only.</p>
      <div class="btn-row">
        <a class="btn" href="#/quiz/all">Mixed: all topics (${Q.length})</a>
        <a class="btn secondary" href="#/quiz/missed" ${all.missed ? "" : 'aria-disabled="true" style="opacity:.5;pointer-events:none"'}>Review missed (${all.missed})</a>
      </div>
      <div class="section-label">By topic</div>
      <ul class="list">${M.filter((m) => Q.some((q) => q.topic === m.id)).map((m) => {
        const s = quizStats(m.id);
        return `<li><a href="#/quiz/${m.id}"><span>${esc(m.title)}<span class="sub">${s.seen}/${s.total} answered${s.seen ? ` · ${s.pct}% correct` : ""}</span></span></a></li>`;
      }).join("")}</ul>
      <div class="btn-row"><button class="btn small secondary" id="resetQuiz">Reset quiz progress</button></div>`;
  }
  let session = null;
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function startQuiz(key) {
    const st = store.get("quiz", {});
    let qs = key === "all" ? Q : key === "missed" ? Q.filter((q) => st[q.id] && !st[q.id].last) : Q.filter((q) => q.topic === key);
    if (!qs.length) return false;
    session = { key, ids: shuffle(qs.map((q) => q.id)), i: 0, score: 0, answered: false };
    return true;
  }
  function quizRun(key) {
    if (!session || session.key !== key) { if (!startQuiz(key)) return `<h1>Quiz</h1><p>No questions here yet.</p><a class="btn" href="#/quiz">Back to quiz</a>`; }
    const s = session;
    if (s.i >= s.ids.length) {
      const pct = Math.round((100 * s.score) / s.ids.length);
      const again = key;
      session = null;
      return `<h1>Done</h1><div class="result"><div class="big">${pct}%</div>${s.score} of ${s.ids.length} correct</div>
        <div class="btn-row"><button class="btn" id="again">Try again</button><a class="btn secondary" href="#/quiz">All quizzes</a></div>`;
    }
    const q = byId(Q, s.ids[s.i]);
    const mod = byId(M, q.topic);
    return `<div class="q-progress"><div style="width:${(100 * s.i) / s.ids.length}%"></div></div>
      <p class="muted">Question ${s.i + 1} of ${s.ids.length} · ${esc(mod ? mod.title : q.topic)}</p>
      <h2 style="margin-top:0">${esc(q.stem)}</h2>
      <div id="opts">${q.options.map((o, i) => `<button class="opt" data-i="${i}">${esc(o)}</button>`).join("")}</div>
      <div id="explain"></div>`;
  }
  function answerQuiz(i) {
    const s = session; if (!s || s.answered) return;
    const q = byId(Q, s.ids[s.i]);
    s.answered = true;
    const ok = i === q.answer;
    if (ok) s.score++;
    const st = store.get("quiz", {});
    const prev = st[q.id] || { n: 0, right: 0 };
    st[q.id] = { n: prev.n + 1, right: prev.right + (ok ? 1 : 0), last: ok, t: Date.now() };
    store.set("quiz", st);
    view.querySelectorAll(".opt").forEach((b) => {
      b.disabled = true;
      const bi = +b.dataset.i;
      if (bi === q.answer) b.classList.add("correct");
      else if (bi === i) b.classList.add("wrong");
    });
    $("#explain").innerHTML = `<div class="callout ${ok ? "pearl" : "warn"} explain"><span class="tag">${ok ? "Correct" : "Not quite"}</span>
      <p>${esc(q.explain)}</p>${q.pmid ? `<p class="refs">${pmidLink(q.pmid)}</p>` : ""}
      <p><a href="#/module/${q.topic}">Read the module</a></p></div>
      <div class="btn-row"><button class="btn" id="nextQ">${s.i + 1 < s.ids.length ? "Next question" : "See score"}</button></div>`;
    $("#nextQ").focus();
  }

  /* ---------- tools ---------- */
  function tools() {
    return `<h1>Tools</h1>
      <ul class="list">${C.map((c) => `<li><a href="#/tool/${c.id}"><span>${esc(c.title)}<span class="sub">${esc(c.short)}</span></span></a></li>`).join("")}</ul>
      <p class="muted">Calculators support learning and bedside checks. Always confirm doses against your local formulary.</p>`;
  }
  let calcState = {};
  function toolView(id) {
    const c = byId(C, id);
    if (!c) return notFound();
    calcState = {};
    c.fields.forEach((f) => { if (f.def != null) calcState[f.id] = f.def; });
    const fieldHtml = c.fields.map((f) => {
      const hint = f.hint ? `<small class="muted" style="display:block;margin-top:.2rem">${f.hint}</small>` : "";
      if (f.type === "seg") {
        return `<label id="lb-${f.id}">${esc(f.label)}</label>
          <div class="seg ${f.stack ? "stack" : ""}" role="radiogroup" aria-labelledby="lb-${f.id}">
          ${f.options.map((o) => `<button type="button" role="radio" aria-checked="${calcState[f.id] === o.v}" class="${calcState[f.id] === o.v ? "on" : ""}" data-f="${f.id}" data-v='${JSON.stringify(o.v)}'>${esc(o.l)}</button>`).join("")}
          </div>${hint}`;
      }
      return `<label for="f-${f.id}">${esc(f.label)}${f.unit ? ` <span class="muted">(${esc(f.unit)})</span>` : ""}</label>
        <input type="number" inputmode="decimal" id="f-${f.id}" data-f="${f.id}" step="${f.step || "any"}" ${f.min != null ? `min="${f.min}"` : ""} ${f.max != null ? `max="${f.max}"` : ""}>${hint}`;
    }).join("");
    const mod = byId(M, c.module);
    return `<h1>${esc(c.title)}</h1>
      ${bmButton("tool:" + c.id)}
      <form class="card" id="calcForm" onsubmit="return false">${fieldHtml}</form>
      <div id="calcOut" aria-live="polite"></div>
      <div class="btn-row"><button class="btn small secondary" id="calcReset">Clear</button>${mod ? `<a class="btn small secondary" href="#/module/${mod.id}">Module: ${esc(mod.title)}</a>` : ""}</div>
      ${c.pmid ? `<p class="refs">Source: ${pmidLink(c.pmid)}</p>` : ""}`;
  }
  function recalc(c) {
    let out;
    try { out = c.compute(calcState); } catch (e) { out = null; }
    $("#calcOut").innerHTML = out ? `<div class="result ${out.alert ? "alert" : ""}"><div class="big">${out.big}</div><div>${esc(out.label || "")}</div>${out.html || ""}</div>` : `<p class="muted">Complete the fields to see the result.</p>`;
  }

  /* ---------- pathways ---------- */
  function algoList() {
    return `<h1>Pathways</h1>
      <ul class="list">${A.map((a) => `<li><a href="#/algo/${a.id}"><span>${esc(a.title)}<span class="sub">${esc(a.short)}</span></span></a></li>`).join("")}</ul>`;
  }
  function algoView(id, pathStr) {
    const a = byId(A, id);
    if (!a) return notFound();
    const path = pathStr ? pathStr.split(",").filter((n) => a.nodes[n]) : [a.start];
    if (!path.length) path.push(a.start);
    const curId = path[path.length - 1];
    const node = a.nodes[curId];
    const trail = path.map((n, i) => i < path.length - 1 ? `<a href="#/algo/${a.id}/${path.slice(0, i + 1).join(",")}">${esc(a.nodes[n].title)}</a>` : `<strong>${esc(a.nodes[n].title)}</strong>`).join(" › ");
    const opts = (node.options || []).map((o) => `<a class="btn secondary" href="#/algo/${a.id}/${path.concat(o.next).join(",")}">${esc(o.label)} →</a>`).join("");
    return `<h1>${esc(a.title)}</h1>
      <div class="chips">${statusChip(a.status)}</div>
      ${bmButton("algo:" + a.id)}
      <div class="path-trail" style="margin-top:.6rem">${trail}</div>
      <div class="card path-node"><h2>${esc(node.title)}</h2>${node.html}
        ${opts ? `<div class="path-opts">${opts}</div>` : `<p class="muted"><strong>End of pathway.</strong></p>`}
      </div>
      <div class="btn-row">${path.length > 1 ? `<a class="btn small secondary" href="#/algo/${a.id}">Restart</a>` : ""}<a class="btn small secondary" href="#/module/${a.module}">Read the module</a></div>
      ${a.pmid ? `<p class="refs">Based on ${pmidLink(a.pmid)}</p>` : ""}`;
  }

  /* ---------- saved ---------- */
  function saved() {
    const items = bm.list().map((k) => {
      const [type, id] = k.split(":");
      const src = type === "module" ? byId(M, id) : type === "tool" ? byId(C, id) : byId(A, id);
      if (!src) return "";
      const label = type === "module" ? "Module" : type === "tool" ? "Tool" : "Pathway";
      return `<li><a href="#/${type}/${id}"><span>${esc(src.title)}<span class="sub">${label}</span></span></a></li>`;
    }).join("");
    return `<h1>Saved</h1>${items ? `<ul class="list">${items}</ul>` : `<p class="muted">Tap ☆ Save on any module, tool or pathway to keep it here for quick access.</p>`}`;
  }

  /* ---------- search ---------- */
  let index = null;
  function buildIndex() {
    index = [];
    M.forEach((m) => {
      index.push({ href: `#/module/${m.id}`, title: m.title, kind: "Module", text: m.short });
      m.sections.forEach((s, i) => index.push({ href: `#/module/${m.id}?s=${i}`, title: `${m.title}: ${s.h}`, kind: "Section", text: strip(s.html) }));
    });
    C.forEach((c) => index.push({ href: `#/tool/${c.id}`, title: c.title, kind: "Tool", text: c.short + " " + c.fields.map((f) => f.label).join(" ") }));
    A.forEach((a) => index.push({ href: `#/algo/${a.id}`, title: a.title, kind: "Pathway", text: a.short + " " + Object.values(a.nodes).map((n) => n.title + " " + strip(n.html)).join(" ") }));
    Q.forEach((q) => index.push({ href: `#/quiz/${q.topic}`, title: q.stem, kind: "Question", text: q.explain }));
  }
  function snippet(text, terms) {
    const lower = text.toLowerCase();
    let pos = lower.indexOf(terms[0]);
    if (pos < 0) pos = 0;
    const start = Math.max(0, pos - 50);
    let s = esc((start > 0 ? "…" : "") + text.slice(start, start + 160) + (text.length > start + 160 ? "…" : ""));
    terms.forEach((t) => { if (t.length > 1) s = s.replace(new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), (m) => `<mark>${m}</mark>`); });
    return s;
  }
  function search(q) {
    if (!index) buildIndex();
    const terms = (q || "").toLowerCase().split(/\s+/).filter(Boolean);
    let results = "";
    if (terms.length) {
      const hits = index.map((it) => {
        const hay = (it.title + " " + it.text).toLowerCase();
        if (!terms.every((t) => hay.includes(t))) return null;
        const score = terms.reduce((n, t) => n + (it.title.toLowerCase().includes(t) ? 3 : 1), 0);
        return { it, score };
      }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 30);
      results = hits.length ? `<ul class="list">${hits.map(({ it }) => `<li><a href="${it.href}"><span>${esc(it.title)}<span class="sub">${it.kind} · <span class="search-hit">${snippet(it.text, terms)}</span></span></span></a></li>`).join("")}</ul>`
        : `<p class="muted">No results for "${esc(q)}".</p>`;
    }
    return `<h1>Search</h1>
      <form id="searchForm" role="search"><input type="search" name="q" value="${esc(q || "")}" placeholder="Search modules, tools, pathways, questions" aria-label="Search" autofocus></form>
      <div id="searchResults" style="margin-top:1rem">${results}</div>`;
  }

  /* ---------- about ---------- */
  function about() {
    const reviewed = M.filter((m) => m.status === "reviewed").length;
    return `<h1>About</h1>
      <p>NeuroCrit Learn is an educational resource for trainees, nurses, advanced practice providers and consultants caring for patients with acute neurological illness in India.</p>
      <h2>Review status</h2>
      <p>${reviewed} of ${M.length} modules have been faculty reviewed. Draft content is labelled on every page.</p>
      <h2>Disclaimer</h2>
      <p>For education only. This app does not provide medical advice, does not replace clinical judgement, and is not a substitute for institutional protocols or the full guidelines cited. Verify all drug doses against the current product information and your local formulary.</p>
      <h2>Privacy</h2>
      <p>The app does not collect names, logins, email addresses or patient information. Quiz progress, answers, bookmarks and text size are stored only in this browser on this device; clearing browser data removes them.</p>
      <p>To understand how the app is used, it records anonymous counts in Google Firebase: the number of times the app is opened, which sections are viewed, and the device's time-zone setting (for example, Asia/Kolkata). No cookies or advertising identifiers are used, and the counts cannot be linked to you. As with any website, Google's servers receive your connection details to record the count.</p>
      <h2>Offline use</h2>
      <p>After the first visit, the app works without an internet connection. To install it, choose <em>Add to Home screen</em> or <em>Install app</em> from the browser menu.</p>
      <div class="btn-row"><button class="btn small secondary" id="showDisclaimer">Show the first-launch notice</button></div>`;
  }
  function notFound() { return `<h1>Not found</h1><p><a href="#/">Go home</a></p>`; }

  /* ---------- router ---------- */
  function parse() {
    const h = location.hash.replace(/^#\/?/, "");
    const [path, qs] = h.split("?");
    const params = new URLSearchParams(qs || "");
    return { parts: path.split("/").filter(Boolean).map(decodeURIComponent), params };
  }
  function render() {
    const { parts, params } = parse();
    const [a, b, c] = parts;
    let html, tab = "", after = null;
    switch (a) {
      case undefined: html = home(); break;
      case "learn": html = learn(); tab = "learn"; break;
      case "module": html = moduleView(b); tab = "learn";
        after = () => { const s = params.get("s"); if (s != null) { const el = $("#s" + s); if (el) el.scrollIntoView(); } };
        break;
      case "quiz": tab = "quiz";
        if (!b) { session = null; html = quizMenu(); } else html = quizRun(b);
        break;
      case "tools": html = tools(); tab = "tools"; break;
      case "tool": html = toolView(b); tab = "tools"; after = () => { const cc = byId(C, b); if (cc) recalc(cc); }; break;
      case "algo": html = b ? algoView(b, c) : algoList(); tab = "algo"; break;
      case "saved": html = saved(); tab = "saved"; break;
      case "search": html = search(params.get("q"));
        after = () => { const i = $("#searchForm input", view); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } };
        break;
      case "about": html = about(); break;
      default: html = notFound();
    }
    view.innerHTML = html;
    if (b && ["module", "tool", "algo", "quiz"].includes(a)) NCC.track(a, b);
    document.querySelectorAll(".bottomnav a").forEach((n) => n.classList.toggle("active", n.dataset.tab === tab));
    $("#backBtn").hidden = !a || (["learn", "quiz", "tools", "algo", "saved"].includes(a) && !b);
    const h1 = $("h1", view);
    document.title = (h1 && a ? h1.textContent + " · " : "") + "NeuroCrit Learn";
    if (after) after(); else if (!(a === "algo" && c)) window.scrollTo(0, 0);
    if (a === "algo" && c) { const n = $(".path-node", view); if (n) n.scrollIntoView({ block: "nearest" }); }
  }
  window.addEventListener("hashchange", render);

  /* ---------- delegated events ---------- */
  view.addEventListener("click", (e) => {
    const opt = e.target.closest(".opt");
    if (opt && !opt.disabled) return answerQuiz(+opt.dataset.i);
    if (e.target.id === "nextQ") { session.i++; session.answered = false; return render(); }
    if (e.target.id === "again") { session = null; return render(); }
    if (e.target.id === "resetQuiz") {
      const b = e.target;
      if (b.dataset.armed) { store.set("quiz", {}); render(); return; }
      b.dataset.armed = "1"; b.textContent = "Tap again to erase all quiz progress";
      setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = "Reset quiz progress"; } }, 4000);
      return;
    }
    if (e.target.id === "showDisclaimer") return disclaimer(true);
    const seg = e.target.closest(".seg button");
    if (seg) {
      const c = byId(C, parse().parts[1]);
      const f = seg.dataset.f, v = JSON.parse(seg.dataset.v);
      calcState[f] = v;
      seg.parentElement.querySelectorAll("button").forEach((b) => { const on = b === seg; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
      return recalc(c);
    }
    if (e.target.id === "calcReset") { render(); }
  });
  view.addEventListener("input", (e) => {
    const inp = e.target.closest("input[data-f]");
    if (!inp) return;
    const c = byId(C, parse().parts[1]);
    calcState[inp.dataset.f] = inp.value === "" ? null : parseFloat(inp.value);
    recalc(c);
  });
  view.addEventListener("submit", (e) => {
    if (e.target.id === "homeSearch" || e.target.id === "searchForm") {
      e.preventDefault();
      const q = new FormData(e.target).get("q");
      location.hash = "#/search?q=" + encodeURIComponent(q);
    }
  });
  let searchTimer;
  view.addEventListener("keyup", (e) => {
    if (e.target.closest("#searchForm")) {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        const q = e.target.value;
        history.replaceState(null, "", "#/search?q=" + encodeURIComponent(q));
        const tmp = document.createElement("div"); tmp.innerHTML = search(q);
        $("#searchResults").innerHTML = $("#searchResults", tmp).innerHTML;
      }, 200);
    }
  });

  /* ---------- chrome ---------- */
  $("#backBtn").addEventListener("click", () => history.length > 1 ? history.back() : (location.hash = "#/"));
  const sizes = ["m", "l", "xl"];
  function applySize() { document.documentElement.dataset.size = store.get("size", "m"); }
  $("#textSizeBtn").addEventListener("click", () => {
    const cur = store.get("size", "m");
    store.set("size", sizes[(sizes.indexOf(cur) + 1) % sizes.length]);
    applySize();
  });
  applySize();

  function updateOnline() { $("#offlineBar").hidden = navigator.onLine; }
  window.addEventListener("online", updateOnline);
  window.addEventListener("offline", updateOnline);
  updateOnline();

  function disclaimer(force) {
    if (!force && store.get("disclaimer", false)) return;
    const wrap = document.createElement("div");
    wrap.className = "modal-back";
    wrap.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="dlgT">
      <h2 id="dlgT" style="margin-top:0">Before you start</h2>
      <p>NeuroCrit Learn is for <strong>education</strong>. It does not replace clinical judgement, senior advice, or your hospital's protocols.</p>
      <p>Verify every drug dose against current product information and your local formulary. Some content is still a <strong>draft</strong> awaiting faculty review and is labelled as such.</p>
      <p class="muted">No personal or patient data is collected. Your progress stays on this device; only anonymous usage counts are recorded (see About).</p>
      <div class="btn-row"><button class="btn" id="dlgOk">I understand</button></div></div>`;
    document.body.appendChild(wrap);
    $("#dlgOk", wrap).focus();
    $("#dlgOk", wrap).addEventListener("click", () => { store.set("disclaimer", true); wrap.remove(); });
  }

  /* ---------- offline support ---------- */
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }

  // When previewed on claude.ai, keep the current screen across page reloads.
  render();
  const hot = window.claude && window.claude.hot;
  if (hot) {
    try {
      hot.snapshot(() => ({ hash: location.hash }));
      hot.ready((d) => { if (d && d.hash && d.hash !== location.hash) location.hash = d.hash; });
    } catch (e) { /* preview helper unavailable */ }
  }
  disclaimer(false);
})();
