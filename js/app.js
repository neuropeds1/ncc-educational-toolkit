/* Neurocritical Care Educational Toolkit: app shell. No framework, no build step. */
(function () {
  "use strict";
  const APP = "Neurocritical Care Educational Toolkit";
  const $ = (s, el = document) => el.querySelector(s);
  const view = $("#view");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const t = NCC.t;
  const strip = (html) => html.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").replace(/\s+/g, " ").trim();

  /* ---------- icons (line icons, stroke = currentColor) ---------- */
  const IC = {
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/><path d="M8 7h7M8 11h7"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/>',
    path: '<circle cx="6" cy="5" r="2"/><circle cx="18" cy="12" r="2"/><circle cx="6" cy="19" r="2"/><path d="M8 5h4a4 4 0 0 1 4 4v1M16 14v1a4 4 0 0 1-4 4H8"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    home: '<path d="M4 11 12 4l8 7v9a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    refs: '<path d="M7 3h8l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M15 3v4h4M9 12h6M9 16h6"/>'
  };
  const icon = (k) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
  document.querySelectorAll(".bottomnav a[data-ico]").forEach((a) => a.insertAdjacentHTML("afterbegin", icon(a.dataset.ico)));

  const BRAIN = `<svg viewBox="0 0 300 150" aria-hidden="true">
    <path d="M128 112c4 14 8 26 6 36h18c-2-12-2-24 2-34z" fill="#d98a00"/>
    <ellipse cx="190" cy="112" rx="30" ry="18" fill="#d98a00"/>
    <path d="M190 100c-6 6-4 14 2 18M200 100c-4 6-2 14 4 18" stroke="#1d2459" stroke-width="2" fill="none" opacity=".6"/>
    <path d="M62 82c-14-26 6-58 38-56 10-16 44-20 60-6 22-10 52 2 56 26 22 10 22 44-2 52-4 18-28 24-44 16-12 12-40 12-48 0-22 8-50-2-50-18-14-2-18-8-10-14z" fill="#f4a300"/>
    <path d="M70 92c18 6 40 8 64 2 30-6 56-2 78 6l4-6c-26-10-54-12-84-6-24 6-44 4-60-2z" fill="#d98a00" opacity=".7"/>
    <g stroke="#1d2459" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85">
      <path d="M88 44c10 8 4 18 16 24"/><path d="M122 30c-4 16 10 22 2 40"/><path d="M158 28c-12 14 6 22-4 38"/>
      <path d="M192 46c-12 8 4 18-8 30"/><path d="M80 70c14-4 24 6 38 2"/><path d="M140 80c10-8 26-4 34-10"/>
    </g>
    <path d="M0 136h40l8-14 8 22 10-30 10 22 6-8h40l8-12 8 20 10-26 10 20 6-6h40l8-14 8 22 10-30 10 22 6-8h44" stroke="#ff7a59" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  </svg>`;

  /* ---------- storage (on-device only) ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem("ncc." + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("ncc." + k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } }
  };

  const byId = (arr, id) => arr.find((x) => x.id === id);
  // Content can be replaced at runtime by a Firestore sync (js/content-sync.js); calculators are code.
  // M, Q, A are the content in the chosen language (see js/i18n.js); English is shown where no translation exists.
  let M, Q, A;
  const C = NCC.calculators;
  function localise() { M = NCC.modules.map(NCC.locModule); Q = NCC.quiz.map(NCC.locQuestion); A = NCC.algorithms.map(NCC.locPathway); }
  localise();
  function refreshContent() { localise(); index = null; buildMenu(); NCC.applyStaticText(); }

  /* ---------- bookmarks ---------- */
  const bm = {
    list() { return store.get("bookmarks", []); },
    has(key) { return bm.list().includes(key); },
    toggle(key) { const l = bm.list(); const i = l.indexOf(key); i >= 0 ? l.splice(i, 1) : l.unshift(key); store.set("bookmarks", l); return i < 0; }
  };
  function bmButton(key) {
    const on = bm.has(key);
    return `<button class="bookmark ${on ? "on" : ""}" data-bm="${key}" aria-pressed="${on}">${on ? t("★ Saved") : t("☆ Save")}</button>`;
  }
  view.addEventListener("click", (e) => {
    const b = e.target.closest("[data-bm]");
    if (!b) return;
    const on = bm.toggle(b.dataset.bm);
    b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.textContent = on ? t("★ Saved") : t("☆ Save");
  });

  const statusChip = (s) => s === "reviewed" ? `<span class="chip reviewed">${t("Faculty reviewed")}</span>` : `<span class="chip draft">${t("Draft: pending review")}</span>`;
  const enChip = (o) => (NCC.lang() !== "en" && !o._tr ? ` <span class="chip lang-en" title="${esc(t("Not yet translated; shown in English."))}">${t("English")}</span>` : "");
  // Full AMA reference from the library (js/citations.js), with the PMID linked to PubMed.
  const cite = (p, text) => (p || text ? NCC.citeHtml(p, text) : "");
  const head = (title, sub, extra) => `<div class="pagehead"><h1>${esc(title)}</h1>${sub ? `<p>${esc(sub)}</p>` : ""}${extra || ""}</div>`;
  const row = (href, ico, title, sub) => `<li><a href="${href}"><span class="ico">${icon(ico)}</span><span class="txt">${esc(title)}<span class="sub">${esc(sub)}</span></span></a></li>`;

  /* ---------- reading progress ---------- */
  const readOf = (id) => store.get("read", {})[id] || [];
  function markRead(id, i) {
    const r = store.get("read", {});
    const s = new Set(r[id] || []); s.add(i); r[id] = [...s].sort((a, b) => a - b);
    store.set("read", r); store.set("last", id);
  }

  /* ---------- question of the day (same for everyone on a given local date) ---------- */
  function todaysQuestion() {
    const d = new Date();
    const day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
    return Q[day % Q.length];
  }

  /* ---------- views ---------- */
  function home() {
    const last = byId(M, store.get("last", "")) || null;
    let cont;
    if (last) {
      const seen = readOf(last.id), n = last.sections.length;
      const next = last.sections.findIndex((_, i) => !seen.includes(i));
      const pct = Math.round((100 * seen.length) / n);
      cont = next >= 0
        ? `<a class="cont" href="#/module/${last.id}?s=${next}"><span class="chip draft">${t("Continue")}</span><b>${esc(last.title)}</b><small>${t("Section {a} of {b}", { a: next + 1, b: n })} · ${esc(last.sections[next].h)}</small><div class="bar"><i style="width:${pct}%"></i></div></a>`
        : `<a class="cont" href="#/quiz/${last.id}"><span class="chip draft">${t("Finished reading")}</span><b>${esc(last.title)}</b><small>${t("Test yourself: {n} questions", { n: Q.filter((q) => q.topic === last.id).length })}</small><div class="bar"><i style="width:100%"></i></div></a>`;
    } else {
      cont = `<a class="cont" href="#/module/${M[0].id}"><span class="chip draft">${t("Start here")}</span><b>${esc(M[0].title)}</b><small>${esc(M[0].short)}</small><div class="bar"><i style="width:0%"></i></div></a>`;
    }
    const qd = todaysQuestion();
    const st = quizStats();
    const featured = ["gcs", "cpp", "ichscore", "osm", "sodium", "sedose"].map((id) => byId(C, id)).filter(Boolean);
    return `
      <div class="hero"><small>${t("Welcome")}</small><h1>${t("Learn <em>neurocritical</em> care, anywhere")}</h1>${BRAIN}</div>
      <div class="hub-top">
        ${cont}
        ${qd ? `<a class="qod" href="#/quiz/qod"><b>${t("Question of the day")}</b><span>${esc(qd.stem)}</span><em>${t("Tap to answer")}</em></a>` : ""}
      </div>
      <div class="grid">
        <a class="tile" href="#/learn">${icon("book")}<span><b>${t("Learn")}</b><small>${t("{n} modules", { n: M.length })}</small></span></a>
        <a class="tile" href="#/quiz">${icon("quiz")}<span><b>${t("Quiz")}</b><small>${t("{a}/{b} answered", { a: st.seen, b: Q.length })}</small></span></a>
        <a class="tile" href="#/tools">${icon("calc")}<span><b>${t("Tools")}</b><small>${t("{n} calculators", { n: C.length })}</small></span></a>
        <a class="tile" href="#/algo">${icon("path")}<span><b>${t("Pathways")}</b><small>${t("{n} algorithms", { n: A.length })}</small></span></a>
      </div>

      <h2 class="hub-h">${t("Start here")}</h2>
      <p class="hub-sub">${t("Core topics in neurocritical care")}</p>
      <ul class="list">${M.map((m) => row(`#/module/${m.id}`, "book", m.title, m.short)).join("")}</ul>

      <h2 class="hub-h">${t("Bedside tools")}</h2>
      <p class="hub-sub">${t("Calculators that work offline")}</p>
      <div class="grid tools-grid">${featured.map((c) => `<a class="tile small" href="#/tool/${c.id}">${icon("calc")}<span><b>${esc(c.title)}</b></span></a>`).join("")}</div>
      <p><a href="#/tools">${t("All {n} tools ›", { n: C.length })}</a></p>

      <h2 class="hub-h">${t("Pathways")}</h2>
      <p class="hub-sub">${t("Step through a decision, one question at a time")}</p>
      <ul class="list">${A.map((a) => row(`#/algo/${a.id}`, "path", a.title, a.short)).join("")}</ul>

      <form id="homeSearch" class="search-home" role="search"><input type="search" name="q" placeholder="${esc(t("Search: nimodipine, ICP, reversal…"))}" aria-label="${esc(t("Search"))}"></form>
      <div class="callout draft" style="margin-top:1rem"><span class="tag">${t("Educational use")}</span>
        ${t("This toolkit supports learning. It does not replace clinical judgement or your institution's protocols. Content marked Draft has not yet been faculty reviewed.")}</div>
      <div class="site-stats" id="siteStats" aria-live="polite"></div>
      <footer class="page-foot"><a href="#/about">${t("About, sources and disclaimer")}</a></footer>`;
  }

  const groups = () => [...new Set(M.map((m) => m.group || "Topics"))];
  function learn() {
    return head(t("Learn"), t("Short topic modules")) + groups().map((g) =>
      `<div class="section-label">${esc(g)}</div><ul class="list">${M.filter((m) => (m.group || "Topics") === g).map((m) => {
        const r = readOf(m.id).length;
        return row(`#/module/${m.id}`, "book", m.title, m.short + (r ? " · " + t("{a}/{b} sections read", { a: r, b: m.sections.length }) : ""));
      }).join("")}</ul>`).join("");
  }

  /* ---------- menu column (desktop) / drawer (phone), built from content like the EVD toolkit sidebar ---------- */
  function buildMenu() {
    const link = (href, ico, text) => `<a href="${href}" data-href="${href}">${icon(ico)}<span>${esc(text)}</span></a>`;
    const sec = (title, items, open, key) => `<details data-key="${esc(key || title)}" ${open ? "open" : ""}><summary>${esc(title)}</summary>${items}</details>`;
    const open = store.get("menuOpen", null);
    const isOpen = (t, d) => (open && t in open ? open[t] : d);
    let html = link("#/", "home", t("Home"));
    groups().forEach((g) => { html += sec(g === "Topics" ? t("Topics") : g, M.filter((m) => (m.group || "Topics") === g).map((m) => link(`#/module/${m.id}`, "book", m.title)).join(""), isOpen(g, true), g); });
    html += sec(t("Practice"), link("#/quiz", "quiz", t("Quiz")) + link("#/quiz/qod", "quiz", t("Question of the day")) + link("#/quiz/missed", "quiz", t("Review missed")), isOpen("Practice", true), "Practice");
    html += sec(t("Bedside tools"), C.map((c) => link(`#/tool/${c.id}`, "calc", c.title)).join(""), isOpen("Bedside tools", false), "Bedside tools");
    html += sec(t("Pathways"), A.map((a) => link(`#/algo/${a.id}`, "path", a.title)).join(""), isOpen("Pathways", true), "Pathways");
    html += sec(t("More"), link("#/saved", "star", t("Saved")) + link("#/refs", "refs", t("References")) + link("#/about", "info", t("About")), isOpen("More", true), "More");
    html += `<div class="lang-switch" role="group" aria-label="${esc(t("Language"))}"><span>${esc(t("Language"))}</span>${Object.keys(NCC.LANGS).map((l) => `<button type="button" data-lang="${l}" class="${NCC.lang() === l ? "on" : ""}" aria-pressed="${NCC.lang() === l}">${esc(NCC.LANGS[l].name)}</button>`).join("")}</div>`;
    $("#sideMenu").innerHTML = html;
    markMenu();
  }
  function markMenu() {
    const h = location.hash.split("?")[0] || "#/";
    let best = null;
    document.querySelectorAll("#sideMenu a").forEach((a) => {
      a.classList.remove("on");
      const d = a.dataset.href;
      if (h === d || (d !== "#/" && h.startsWith(d + "/"))) { if (!best || d.length > best.dataset.href.length) best = a; }
    });
    if (h === "#/" || h === "") best = $('#sideMenu a[data-href="#/"]');
    if (best) best.classList.add("on");
  }
  $("#sideMenu").addEventListener("toggle", (e) => {
    const d = e.target.closest("details"); if (!d) return;
    const o = store.get("menuOpen", {}) || {}; o[d.dataset.key || d.querySelector("summary").textContent] = d.open; store.set("menuOpen", o);
  }, true);
  function setDrawer(open) {
    document.body.classList.toggle("drawer-open", open);
    $("#side").classList.toggle("open", open);
    $("#scrim").hidden = !open;
    $("#menuBtn").setAttribute("aria-expanded", open);
  }
  $("#menuBtn").addEventListener("click", () => setDrawer(!$("#side").classList.contains("open")));
  $("#scrim").addEventListener("click", () => setDrawer(false));
  $("#side").addEventListener("click", (e) => {
    const lb = e.target.closest("[data-lang]");
    if (lb) { switchLang(lb.dataset.lang); return; }
    if (e.target.closest("a")) setDrawer(false);
  });
  function switchLang(l) {
    if (l === NCC.lang()) return;
    NCC.setLang(l); session = null; refreshContent(); updateLangBtn(); render();
  }
  function updateLangBtn() {
    const b = $("#langBtn"); if (!b) return;
    const other = NCC.lang() === "en" ? "hi" : "en";
    b.textContent = NCC.LANGS[other].short; b.title = b.ariaLabel = NCC.LANGS[other].name;
  }
  if ($("#langBtn")) $("#langBtn").addEventListener("click", () => switchLang(NCC.lang() === "en" ? "hi" : "en"));
  updateLangBtn(); NCC.applyStaticText();
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setDrawer(false); });
  $("#sideSearch").addEventListener("submit", (e) => {
    e.preventDefault();
    location.hash = "#/search?q=" + encodeURIComponent(new FormData(e.target).get("q"));
    setDrawer(false);
  });

  function moduleView(id) {
    const m = byId(M, id);
    if (!m) return notFound();
    const rel = m.related || {};
    const relLinks = [
      ...(rel.tools || []).map((t) => byId(C, t)).filter(Boolean).map((t) => `<a class="btn small secondary" href="#/tool/${t.id}">${esc(t.title)}</a>`),
      ...(rel.algo || []).map((a) => byId(A, a)).filter(Boolean).map((a) => `<a class="btn small secondary" href="#/algo/${a.id}">${esc(a.title)}</a>`),
      rel.quiz ? `<a class="btn small" href="#/quiz/${rel.quiz}">${t("Quiz: {n} questions", { n: Q.filter((q) => q.topic === rel.quiz).length })}</a>` : ""
    ].join("");
    return head(m.title, m.short, `<div class="chips">${statusChip(m.status)}${m.audience.map((a) => `<span class="chip">${esc(t(a))}</span>`).join("")}${enChip(m)}</div>${bmButton("module:" + m.id)}`) + `
      ${m._tr ? `<div class="callout lang-note"><span class="tag">हिन्दी</span>${m._trStatus === "reviewed" && m._trReviewer ? esc(t("Hindi translation reviewed by {r}.", { r: m._trReviewer })) : t("Hindi translation: draft, awaiting clinical review. Drug names, doses and units are kept in English.")}</div>` : ""}
      ${m.status !== "reviewed" ? `<div class="callout draft"><span class="tag">${t("Draft")}</span>${t("Drafted from the cited guidelines and awaiting faculty review.")}</div>` : ""}
      <details class="card toc"><summary>${t("Contents")}</summary><ol>${m.sections.map((s, i) => `<li><a href="#/module/${m.id}?s=${i}">${esc(s.h)}</a></li>`).join("")}</ol></details>
      ${m.sections.map((s, i) => `<section id="s${i}" data-i="${i}"><h2>${esc(s.h)}</h2>${s.html}</section>`).join("")}
      ${relLinks ? `<h2>${t("Practise and apply")}</h2><div class="btn-row">${relLinks}</div>` : ""}
      <h2>${t("Sources")}</h2>
      <ol class="refs">${m.refs.map((r) => `<li>${cite(r.pmid, r.text)}</li>`).join("")}</ol>
      <p><a href="#/refs">${t("All references by category ›")}</a></p>
      <footer class="page-foot">${esc(t("Last updated {d}", { d: m.updated }))}${m.reviewer ? " · " + esc(t("Reviewed by {r} on {d}", { r: m.reviewer, d: m.reviewed })) : ""}</footer>`;
  }
  let readObs = null;
  function watchReading(id) {
    if (readObs) readObs.disconnect();
    if (!("IntersectionObserver" in window)) return;
    store.set("last", id);
    readObs = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { markRead(id, +en.target.dataset.i); readObs.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -40% 0px" });
    view.querySelectorAll("section[data-i]").forEach((s) => readObs.observe(s));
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
    return head(t("Quiz"), all.seen ? t("{a} of {b} answered · {p}% correct", { a: all.seen, b: Q.length, p: all.pct }) : t("Progress is stored on this device only")) + `
      <div class="btn-row">
        <a class="btn" href="#/quiz/all">${t("Mixed: all topics ({n})", { n: Q.length })}</a>
        <a class="btn secondary" href="#/quiz/missed" ${all.missed ? "" : 'aria-disabled="true" style="opacity:.5;pointer-events:none"'}>${t("Review missed ({n})", { n: all.missed })}</a>
      </div>
      <div class="section-label">${t("By topic")}</div>
      <ul class="list">${M.filter((m) => Q.some((q) => q.topic === m.id)).map((m) => {
        const s = quizStats(m.id);
        return row(`#/quiz/${m.id}`, "quiz", m.title, t("{a}/{b} answered", { a: s.seen, b: s.total }) + (s.seen ? t(" · {p}% correct", { p: s.pct }) : ""));
      }).join("")}</ul>
      <div class="btn-row"><button class="btn small secondary" id="resetQuiz">${t("Reset quiz progress")}</button></div>`;
  }
  let session = null;
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function startQuiz(key) {
    const st = store.get("quiz", {});
    let qs = key === "all" ? Q : key === "missed" ? Q.filter((q) => st[q.id] && !st[q.id].last) : key === "qod" ? (todaysQuestion() ? [todaysQuestion()] : []) : Q.filter((q) => q.topic === key);
    if (!qs.length) return false;
    session = { key, ids: shuffle(qs.map((q) => q.id)), i: 0, score: 0, answered: false };
    return true;
  }
  function quizRun(key) {
    if (!session || session.key !== key) { if (!startQuiz(key)) return head(t("Quiz")) + `<p>${t("No questions here yet.")}</p><a class="btn" href="#/quiz">${t("Back to quiz")}</a>`; }
    const s = session;
    if (s.i >= s.ids.length) {
      const pct = Math.round((100 * s.score) / s.ids.length);
      session = null;
      return `<h1>${t("Done")}</h1><div class="score"><div class="big">${pct}%</div>${t("{a} of {b} correct", { a: s.score, b: s.ids.length })}</div>
        <div class="btn-row">${key === "qod" ? "" : `<button class="btn" id="again">${t("Try again")}</button>`}<a class="btn secondary" href="#/quiz">${t("All quizzes")}</a></div>`;
    }
    const q = byId(Q, s.ids[s.i]);
    const mod = byId(M, q.topic);
    return `<div class="q-progress"><div style="width:${(100 * s.i) / s.ids.length}%"></div></div>
      <p class="muted">${key === "qod" ? t("Question of the day") : t("Question {a} of {b}", { a: s.i + 1, b: s.ids.length })} · ${esc(mod ? mod.title : q.topic)}${enChip(q)}</p>
      <h1 class="qstem">${esc(q.stem)}</h1>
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
    $("#explain").innerHTML = `<div class="callout ${ok ? "pearl" : "warn"} explain"><span class="tag">${ok ? t("Correct") : t("Not quite")}</span>
      <p>${esc(q.explain)}</p>${q.pmid ? `<p class="refs">${t("Source:")} ${cite(q.pmid)}</p>` : ""}
      <p><a href="#/module/${q.topic}">${t("Read the module")}</a></p></div>
      <div class="btn-row"><button class="btn" id="nextQ">${s.i + 1 < s.ids.length ? t("Next question") : t("See score")}</button></div>`;
    $("#nextQ").focus();
  }

  /* ---------- tools ---------- */
  function tools() {
    return head(t("Tools"), t("Bedside calculators. Confirm doses against your local formulary.")) + (NCC.lang() !== "en" ? `<p class="muted">${t("Calculators are shown in English so that doses and units stay unambiguous.")}</p>` : "") +
      `<ul class="list">${C.map((c) => row(`#/tool/${c.id}`, "calc", c.title, c.short)).join("")}</ul>`;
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
    return head(c.title, c.short, bmButton("tool:" + c.id)) + `
      <form class="card" id="calcForm" onsubmit="return false">${fieldHtml}</form>
      <div id="calcOut" aria-live="polite"></div>
      <div class="btn-row"><button class="btn small secondary" id="calcReset">${t("Clear")}</button>${mod ? `<a class="btn small secondary" href="#/module/${mod.id}">${esc(t("Module: {t}", { t: mod.title }))}</a>` : ""}</div>
      ${c.pmid ? `<p class="refs">${t("Source:")} ${cite(c.pmid)}</p>` : ""}`;
  }
  function recalc(c) {
    let out;
    try { out = c.compute(calcState); } catch (e) { out = null; }
    $("#calcOut").innerHTML = out ? `<div class="result ${out.alert ? "alert" : ""}"><div class="big">${out.big}</div><div>${esc(out.label || "")}</div>${out.html || ""}</div>` : `<p class="muted">${t("Complete the fields to see the result.")}</p>`;
  }

  /* ---------- pathways ---------- */
  function algoList() {
    return head(t("Pathways"), t("Step through an algorithm one decision at a time")) +
      `<ul class="list">${A.map((a) => row(`#/algo/${a.id}`, "path", a.title, a.short)).join("")}</ul>`;
  }
  function algoView(id, pathStr) {
    const a = byId(A, id);
    if (!a) return notFound();
    const path = pathStr ? pathStr.split(",").filter((n) => a.nodes[n]) : [a.start];
    if (!path.length) path.push(a.start);
    const node = a.nodes[path[path.length - 1]];
    const trail = path.map((n, i) => i < path.length - 1 ? `<a href="#/algo/${a.id}/${path.slice(0, i + 1).join(",")}">${esc(a.nodes[n].title)}</a>` : `<strong>${esc(a.nodes[n].title)}</strong>`).join(" › ");
    const opts = (node.options || []).map((o) => `<a class="btn secondary" href="#/algo/${a.id}/${path.concat(o.next).join(",")}"><span>${esc(o.label)}</span><span aria-hidden="true">→</span></a>`).join("");
    return head(a.title, a.short, `<div class="chips">${statusChip(a.status)}${enChip(a)}</div>${bmButton("algo:" + a.id)}`) + `
      <div class="path-trail">${trail}</div>
      <div class="card path-node"><h2>${esc(node.title)}</h2>${node.html}
        ${opts ? `<div class="path-opts">${opts}</div>` : `<p class="muted"><strong>${t("End of pathway.")}</strong></p>`}
      </div>
      <div class="btn-row">${path.length > 1 ? `<a class="btn small secondary" href="#/algo/${a.id}">${t("Restart")}</a>` : ""}<a class="btn small secondary" href="#/module/${a.module}">${t("Read the module")}</a></div>
      ${a.pmid ? `<p class="refs">${t("Based on:")} ${cite(a.pmid)}</p>` : ""}`;
  }

  /* ---------- saved ---------- */
  function saved() {
    const items = bm.list().map((k) => {
      const [type, id] = k.split(":");
      const src = type === "module" ? byId(M, id) : type === "tool" ? byId(C, id) : byId(A, id);
      if (!src) return "";
      const [ico, label] = type === "module" ? ["book", "Module"] : type === "tool" ? ["calc", "Tool"] : ["path", "Pathway"];
      return row(`#/${type}/${id}`, ico, src.title, t(label));
    }).join("");
    return head(t("Saved"), t("Your bookmarks, for quick access at the bedside")) +
      (items ? `<ul class="list">${items}</ul>` : `<p class="muted">${t("Tap ☆ Save on any module, tool or pathway to keep it here.")}</p>`);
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
  const KIND_ICO = { Module: "book", Section: "book", Tool: "calc", Pathway: "path", Question: "quiz" };
  function searchResults(q) {
    if (!index) buildIndex();
    const terms = (q || "").toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return "";
    const hits = index.map((it) => {
      const hay = (it.title + " " + it.text).toLowerCase();
      if (!terms.every((t) => hay.includes(t))) return null;
      return { it, score: terms.reduce((n, t) => n + (it.title.toLowerCase().includes(t) ? 3 : 1), 0) };
    }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 30);
    return hits.length
      ? `<ul class="list">${hits.map(({ it }) => `<li><a href="${it.href}"><span class="ico">${icon(KIND_ICO[it.kind])}</span><span class="txt">${esc(it.title)}<span class="sub">${t(it.kind)} · <span class="search-hit">${snippet(it.text, terms)}</span></span></span></a></li>`).join("")}</ul>`
      : `<p class="muted">${t("No results for \"{q}\".", { q: esc(q) })}</p>`;
  }
  function search(q) {
    return head(t("Search")) + `
      <form id="searchForm" role="search"><input type="search" name="q" value="${esc(q || "")}" placeholder="${esc(t("Search modules, tools, pathways, questions"))}" aria-label="${esc(t("Search"))}"></form>
      <div id="searchResults" style="margin-top:1rem">${searchResults(q)}</div>`;
  }

  /* ---------- about (sections live in Firestore "about"; review count and notice button are added here) ---------- */
  function about() {
    const reviewed = M.filter((m) => m.status === "reviewed").length;
    const secs = (NCC.about || []).map(NCC.locAbout);
    const status = `<h2>${t("Review status")}</h2><p>${t("{a} of {b} modules have been faculty reviewed. Draft content is labelled on every page.", { a: reviewed, b: M.length })}</p>`;
    const status2 = status + teamBlock();
    return head(t("About"), APP) + secs.map((s, i) => `${s.h ? `<h2>${esc(s.h)}</h2>` : ""}${s.html}${i === 0 ? status2 : ""}`).join("") + (secs.length ? "" : status2) + `
      <h2>${t("References")}</h2><p>${t("Every source cited in the toolkit, in AMA style and grouped by topic:")} <a href="#/refs">${t("References")}</a>.</p>
      <div class="btn-row"><button class="btn small secondary" id="showDisclaimer">${t("Show the first-launch notice")}</button></div>`;
  }

  /* ---------- content team + world map (Firestore "contributors") ---------- */
  function worldMap(people, cls) {
    const pin = (p) => [((p.lng + 180) / 360) * 1000, ((90 - p.lat) / 180) * 500];
    const places = new Map();
    people.filter((p) => isFinite(p.lat) && isFinite(p.lng) && (p.lat || p.lng)).forEach((p) => {
      const k = p.lat.toFixed(1) + "," + p.lng.toFixed(1);
      if (!places.has(k)) places.set(k, { lat: p.lat, lng: p.lng, where: [p.city, p.country].filter(Boolean).join(", "), names: [] });
      places.get(k).names.push(p.name);
    });
    const dots = [...places.values()].map((pl) => { const [x, y] = pin(pl); return `<g class="pin"><title>${esc(pl.where)}: ${esc(pl.names.join(", "))}</title><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" class="halo"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="6"/></g>`; }).join("");
    return `<svg class="${cls || "worldmap"}" viewBox="0 20 1000 400" role="img" aria-label="World map showing where the content team is based"><path d="${NCC.WORLD_PATH || ""}" class="land"/>${dots}</svg>`;
  }
  function teamBlock() {
    const T = NCC.team || [];
    if (!T.length) return "";
    const places = [...new Set(T.map((p) => p.country).filter(Boolean))];
    return `<h2>${t("Content team")}</h2>
      <p class="muted">${t(T.length === 1 ? "{n} contributor" : "{n} contributors", { n: T.length })}${places.length ? (places.length === 1 ? t(" in 1 country") : t(" in {n} countries", { n: places.length })) : ""}</p>
      <div class="card map-card">${worldMap(T)}</div>
      <ul class="team">${T.map((p) => `<li><b>${esc(p.name)}${p.credentials ? ", " + esc(p.credentials) : ""}</b>${p.role ? `<span class="chip">${esc(p.role)}</span>` : ""}
        ${p.affiliation ? `<span>${esc(p.affiliation)}</span>` : ""}${p.city || p.country ? `<small class="muted">${esc([p.city, p.country].filter(Boolean).join(", "))}</small>` : ""}</li>`).join("")}</ul>`;
  }

  /* ---------- references library, grouped by category (like the EVD toolkit) ---------- */
  function refsPage(q) {
    const R = NCC.references || [];
    const cats = [...new Set(R.map((r) => r.category || "Other"))];
    const needle = (q || "").trim().toLowerCase();
    const textOf = (r) => strip(r.pmid ? NCC.ama(NCC.citeFor(r.pmid) || {}) + " " + r.pmid : "") + " " + (r.text || "");
    const body = cats.map((c) => {
      const items = R.filter((r) => (r.category || "Other") === c && (!needle || textOf(r).toLowerCase().includes(needle) || c.toLowerCase().includes(needle)));
      if (!items.length) return "";
      return `<details class="refcat" ${needle ? "open" : ""} style="--cat:${NCC.categoryColor(c)}"><summary><span>${esc(c)}</span><b>${items.length}</b></summary>
        <ol class="refs">${items.map((r) => `<li>${cite(r.pmid, r.text)}${r.url ? ` <a class="pmid" href="${esc(r.url)}" target="_blank" rel="noopener">Link</a>` : ""}${r.note ? `<br><small class="muted">${esc(r.note)}</small>` : ""}</li>`).join("")}</ol></details>`;
    }).join("");
    return head(t("References"), t("{n} sources supporting the toolkit, grouped by topic", { n: R.length })) + `
      <form id="refsForm" role="search"><input type="search" name="q" value="${esc(q || "")}" placeholder="${esc(t("Filter: author, trial, journal, year…"))}" aria-label="${esc(t("Filter: author, trial, journal, year…"))}"></form>
      <div id="refsList" style="margin-top:1rem">${body || `<p class="muted">${t("No references match.")}</p>`}</div>
      <p class="muted" style="margin-top:1rem">${t("Citations follow AMA style. Each PMID opens the PubMed record.")}</p>`;
  }
  function notFound() { return head(t("Not found")) + `<p><a href="#/">${t("Go home")}</a></p>`; }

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
    if (readObs) { readObs.disconnect(); readObs = null; }
    switch (a) {
      case undefined: html = home(); after = () => { window.scrollTo(0, 0); showStats(); }; break;
      case "learn": html = learn(); tab = "learn"; break;
      case "module": html = moduleView(b); tab = "learn";
        after = () => {
          if (byId(M, b)) watchReading(b);
          const s = params.get("s"); if (s != null) { const el = $("#s" + s); if (el) el.scrollIntoView(); } else window.scrollTo(0, 0);
        };
        break;
      case "quiz": tab = "quiz";
        if (!b) { session = null; html = quizMenu(); } else html = quizRun(b);
        break;
      case "tools": html = tools(); tab = "tools"; break;
      case "tool": html = toolView(b); tab = "tools"; after = () => { const cc = byId(C, b); if (cc) recalc(cc); window.scrollTo(0, 0); }; break;
      case "algo": html = b ? algoView(b, c) : algoList(); tab = "algo"; break;
      case "saved": html = saved(); tab = "saved"; break;
      case "search": html = search(params.get("q"));
        after = () => { const i = $("#searchForm input", view); if (i) { i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) { /* ignore */ } } };
        break;
      case "about": html = about(); break;
      case "refs": html = refsPage(params.get("q")); break;
      default: html = notFound();
    }
    view.innerHTML = html;
    if (b && ["module", "tool", "algo", "quiz"].includes(a)) NCC.track(a, b);
    document.querySelectorAll(".bottomnav a").forEach((n) => n.classList.toggle("active", n.dataset.tab === tab));
    markMenu();
    $("#backBtn").hidden = !a || (["learn", "quiz", "tools", "algo", "saved"].includes(a) && !b);
    const h1 = $("h1", view);
    document.title = (h1 && a ? h1.textContent + " · " : "") + APP;
    NCC.pageview(document.title);
    NCC.fillCites(view);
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
      b.dataset.armed = "1"; b.textContent = t("Tap again to erase all quiz progress");
      setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = t("Reset quiz progress"); } }, 4000);
      return;
    }
    if (e.target.id === "showDisclaimer") return disclaimer(true);
    const seg = e.target.closest(".seg button");
    if (seg) {
      const c = byId(C, parse().parts[1]);
      const f = seg.dataset.f, v = JSON.parse(seg.dataset.v);
      calcState[f] = v;
      seg.parentElement.querySelectorAll("button").forEach((x) => { const on = x === seg; x.classList.toggle("on", on); x.setAttribute("aria-checked", on); });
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
    if (e.target.id === "refsForm") { e.preventDefault(); return; }
    if (e.target.id === "homeSearch" || e.target.id === "searchForm") {
      e.preventDefault();
      location.hash = "#/search?q=" + encodeURIComponent(new FormData(e.target).get("q"));
    }
  });
  let searchTimer;
  view.addEventListener("keyup", (e) => {
    if (e.target.closest("#refsForm")) {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        const q = e.target.value;
        history.replaceState(null, "", "#/refs" + (q ? "?q=" + encodeURIComponent(q) : ""));
        const tmp = document.createElement("div"); tmp.innerHTML = refsPage(q);
        $("#refsList").replaceWith($("#refsList", tmp));
        NCC.fillCites(view);
      }, 200);
      return;
    }
    if (e.target.closest("#searchForm")) {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        const q = e.target.value;
        history.replaceState(null, "", "#/search?q=" + encodeURIComponent(q));
        $("#searchResults").innerHTML = searchResults(q);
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
      <h2 id="dlgT" style="margin-top:0">${t("Before you start")}</h2>
      <p>${t("The {app} is for <strong>education</strong>. It does not replace clinical judgement, senior advice, or your hospital's protocols.", { app: APP })}</p>
      <p>${t("Verify every drug dose against current product information and your local formulary. Some content is still a <strong>draft</strong> awaiting faculty review and is labelled as such.")}</p>
      <p class="muted">${t("Visits and use of the educational content are tracked anonymously (visit counts, country, Google Analytics) to support outreach and engagement analysis. No names, emails, logins or patient information are collected. Details are on the About page.")}</p>
      <div class="btn-row"><button class="btn" id="dlgOk">${t("I understand")}</button></div></div>`;
    document.body.appendChild(wrap);
    $("#dlgOk", wrap).focus();
    $("#dlgOk", wrap).addEventListener("click", () => { store.set("disclaimer", true); wrap.remove(); });
  }

  /* ---------- home-page visitor stats ---------- */
  function showStats() {
    const el = $("#siteStats");
    if (!el) return;
    NCC.getStats().then((s) => {
      if (!s || !el.isConnected) return;
      let names = s.countries;
      try { const dn = new Intl.DisplayNames([NCC.lang()], { type: "region" }); names = s.countries.map((c) => dn.of(c) || c); } catch (e) { /* ignore */ }
      names = names.slice().sort();
      const fmt = (n) => Number(n).toLocaleString("en-IN");
      const bits = [];
      if (s.visits) bits.push(`<span><b>${fmt(s.visits)}</b> ${t("visits")}</span>`);
      if (names.length) bits.push(`<span title="${esc(names.join(", "))}"><b>${names.length}</b> ${names.length === 1 ? t("country") : t("countries")}</span>`);
      if (s.updated) bits.push(`<span>${esc(t("Content updated {d}", { d: new Date(s.updated).toLocaleDateString(NCC.lang() === "hi" ? "hi-IN" : "en-GB", { day: "numeric", month: "short", year: "numeric" }) }))}</span>`);
      if (!bits.length) return;
      el.innerHTML = `<div class="stats-row">${bits.join("")}</div>` +
        (names.length ? `<details><summary>${t("Countries reached")}</summary><p>${esc(names.join(" · "))}</p></details>` : "");
    });
  }

  /* ---------- offline support ---------- */
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }

  buildMenu();
  render();
  // Pull newer content from Firestore (if set up); refresh unless the user is mid-quiz or mid-calculation.
  NCC.syncContent(() => {
    refreshContent();
    const a = parse().parts[0];
    if (a !== "quiz" && a !== "tool") render();
  });
  // When previewed on claude.ai, keep the current screen across page reloads.
  const hot = window.claude && window.claude.hot;
  if (hot) {
    try {
      hot.snapshot(() => ({ hash: location.hash }));
      hot.ready((d) => { if (d && d.hash && d.hash !== location.hash) location.hash = d.hash; });
    } catch (e) { /* preview helper unavailable */ }
  }
  disclaimer(false);
})();