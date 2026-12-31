/*
  CONTENT EDITOR for the Neurocritical Care Educational Toolkit.
  - Google sign-in; only people listed in the Firestore "editors" collection can save (enforced by security rules).
  - Edits modules, questions, pathways, the reference library and the About page stored in Firestore.
  - Saving does NOT reach phones until an editor presses "Publish update to all phones".
  - Calculators are code and are not edited here.
*/
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, getDocs, doc, getDoc, setDoc, deleteDoc, writeBatch, increment, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const $ = (s, el = document) => el.querySelector(s);
const adm = $("#adm");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const slug = (s) => /^[a-z0-9-]{2,40}$/.test(s);
const plain = (o) => JSON.parse(JSON.stringify(o, (k, v) => (v === undefined ? null : v)));
const list = (s) => String(s || "").split(",").map((x) => x.trim()).filter(Boolean);
const SEED = window.NCC_SEED, CALCS = window.NCC.calculators;
const clean = window.NCC.cleanHtml;

const cfg = window.NCC_FIREBASE;
if (!cfg) {
  adm.innerHTML = `<h1>Not set up yet</h1><p>Paste the Firebase web config into <code>js/firebase-config.js</code> and publish the site, then reload this page.</p>`;
  throw new Error("no firebase config");
}
const app = initializeApp(cfg);
const auth = getAuth(app);
const db = getFirestore(app);
let me = null;
let tab = "modules";
const data = { modules: [], questions: [], pathways: [], references: [], about: [], contributors: [], pearls: [] };

/* ---------- sign-in ---------- */
function signInView(msg) {
  $("#tabs").hidden = true; $("#who").textContent = "";
  adm.innerHTML = `<h1>Sign in</h1>${msg ? `<p class="err">${esc(msg)}</p>` : ""}
    <p>Sign in with the Google account that has been added as an editor.</p>
    <button class="btn" id="signin">Sign in with Google</button>`;
  $("#signin").onclick = async () => {
    const p = new GoogleAuthProvider();
    try { await signInWithPopup(auth, p); } catch (e) { if (/popup/.test(e.code || "")) await signInWithRedirect(auth, p); else signInView(e.message); }
  };
}
onAuthStateChanged(auth, async (u) => {
  if (!u) { me = null; return signInView(); }
  const email = (u.email || "").toLowerCase();
  let ok = false;
  try { ok = (await getDoc(doc(db, "editors", email))).exists(); } catch (e) { ok = false; }
  if (!ok) {
    await signOut(auth);
    return signInView(`${email} is not on the editors list. Ask the toolkit owner to add it in Firestore (collection "editors", document ID = your email).`);
  }
  me = email;
  $("#who").innerHTML = `${esc(email)} <button class="btn small" id="out">Sign out</button>`;
  $("#out").onclick = () => signOut(auth);
  $("#tabs").hidden = false;
  await loadAll();
  show();
});

async function loadAll() {
  for (const c of ["modules", "questions", "pathways", "references", "about", "contributors", "pearls"]) {
    let s;
    try { s = await getDocs(collection(db, c)); } catch (e) { if (c === "pearls") { data.pearls = []; data.pearlsBlocked = true; continue; } throw e; }
    data[c] = s.docs.map((d) => Object.assign({ id: d.id }, d.data())).sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.id.localeCompare(b.id));
  }
}
$("#tabs").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-tab]"); if (!b) return;
  tab = b.dataset.tab;
  document.querySelectorAll("#tabs button").forEach((x) => x.classList.toggle("on", x === b));
  show();
});
function show() { ({ modules: listModules, questions: listQuestions, pathways: listPathways, references: listRefs, pearls: listPearls, about: listAbout, team: listTeam, publish: publishView })[tab](); window.scrollTo(0, 0); }

const chip = (o) => `${o.hidden ? `<span class="chip">Hidden</span>` : ""}<span class="chip ${o.status === "reviewed" ? "reviewed" : "draft"}">${o.status === "reviewed" ? "Reviewed" : "Draft"}</span>`;
function twoTap(btn, label, fn) {
  btn.onclick = () => {
    if (btn.dataset.armed) return fn();
    btn.dataset.armed = "1"; const t = btn.textContent; btn.textContent = label;
    setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armed; btn.textContent = t; } }, 4000);
  };
}
async function save(coll, id, obj, msgEl) {
  try {
    await setDoc(doc(db, coll, id), plain(Object.assign(obj, { updated: today(), updatedBy: me })));
    await loadAll();
    msgEl.innerHTML = `<span class="okmsg">Saved ${esc(today())}. Phones get it after you Publish.</span>`;
  } catch (e) { msgEl.innerHTML = `<span class="err">Not saved: ${esc(e.message)}</span>`; }
}

/* ================= MODULES ================= */
function listModules() {
  adm.innerHTML = `<h1>Modules</h1><div class="btn-row"><button class="btn" id="new">New module</button></div>
    ${data.modules.length ? "" : `<p class="muted">No modules in Firestore yet. Use <strong>Publish → Import starter content</strong> once.</p>`}
    <ul class="alist">${data.modules.map((m) => `<li><span class="t"><b>${esc(m.title)}</b><small class="muted">${m.kind === "case" ? "Case · " : ""}${esc(m.group || "Topics")} · ${esc(m.id)} · updated ${esc(m.updated || "")}</small></span>${chip(m)}<button class="btn small secondary" data-edit="${esc(m.id)}">Edit</button></li>`).join("")}</ul>`;
  $("#new").onclick = () => editModule(null);
  adm.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => editModule(data.modules.find((m) => m.id === b.dataset.edit))));
}

const SNIPS = {
  "Key points": `<div class="callout pearl"><span class="tag">Key points</span><ul>\n  <li>...</li>\n</ul></div>`,
  "Local practice note": `<div class="callout india"><span class="tag">Local practice</span>\n  <p>...</p>\n</div>`,
  "Warning": `<div class="callout warn"><span class="tag">Safety</span>\n  <p>...</p>\n</div>`,
  "Bullet list": `<ul>\n  <li>...</li>\n  <li>...</li>\n</ul>`,
  "Table": `<div class="table-wrap"><table>\n  <tr><th>Heading</th><th>Heading</th></tr>\n  <tr><td>...</td><td>...</td></tr>\n</table></div>`,
  "Link to tool": `<a href="#/tool/gcs">GCS calculator</a>`
};
function sectionHtml(s, i) {
  return `<div class="sect" data-sec="${i}">
    <div class="two"><div class="f"><label>Section heading</label><input type="text" class="sh" value="${esc(s.h)}"></div>
      <div class="f stab-f"><label>Case tab (case presentations only)</label><select class="stab">${[["", "Above the tabs (intro)"], ["hp", "Initial H&P"], ["progress", "Progress note"], ["rounds", "Rounds"]].map(([v, l]) => `<option value="${v}" ${(s.tab || "") === v ? "selected" : ""}>${l}</option>`).join("")}</select></div></div>
    <div class="snips">${Object.keys(SNIPS).map((k) => `<button type="button" class="btn small secondary" data-snip="${esc(k)}">+ ${esc(k)}</button>`).join("")}</div>
    <div class="split">
      <div class="f"><label>Content (HTML)</label><textarea class="sx" rows="14">${esc(s.html)}</textarea></div>
      <div><label>Preview</label><div class="prev">${clean(s.html)}</div></div>
    </div>
    <div class="btn-row"><button type="button" class="btn small secondary" data-mv="-1">Move up</button><button type="button" class="btn small secondary" data-mv="1">Move down</button><button type="button" class="btn small secondary" data-rm>Remove section</button></div>
  </div>`;
}
function editModule(m) {
  const isNew = !m;
  m = m || { id: "", title: "", short: "", group: "", audience: ["Residents/fellows", "Nurses/APPs", "Attendings"], status: "draft", order: data.modules.length, hidden: true, related: { tools: [], algo: [], quiz: "" }, sections: [{ h: "Key points", html: SNIPS["Key points"] }], refs: [] };
  const groups = [...new Set(data.modules.map((x) => x.group).filter(Boolean))];
  let sections = (m.sections || []).map((s) => ({ ...s }));
  let refs = (m.refs || []).map((r) => ({ ...r }));
  const rel = m.related || {};
  adm.innerHTML = `<p><a href="#" id="back">‹ All modules</a></p><h1>${isNew ? "New module" : esc(m.title)}</h1>
    <div class="two">
      <div class="f"><label>ID (letters, numbers, hyphens; cannot change later)</label><input type="text" id="mid" value="${esc(m.id)}" ${isNew ? "" : "readonly"}></div>
      <div class="f"><label>Title</label><input type="text" id="mtitle" value="${esc(m.title)}"></div>
      <div class="f"><label>Menu group</label><input type="text" id="mgroup" list="glist" value="${esc(m.group || "")}"><datalist id="glist">${groups.map((g) => `<option value="${esc(g)}">`).join("")}</datalist></div>
      <div class="f"><label>Order (lower = earlier)</label><input type="number" id="morder" value="${esc(m.order ?? 0)}"></div>
      <div class="f"><label>Type</label><select id="mkind"><option value="">Topic module</option><option value="case" ${m.kind === "case" ? "selected" : ""}>Case presentation (sections go in H&amp;P / Progress note / Rounds tabs)</option></select></div>
    </div>
    <div class="f"><label>One-line summary</label><input type="text" id="mshort" value="${esc(m.short)}"></div>
    <div class="f"><label>Audience (comma separated)</label><input type="text" id="maud" value="${esc((m.audience || []).join(", "))}"></div>
    <div class="two">
      <div class="f"><label>Review status</label><select id="mstatus"><option value="draft">Draft: pending review</option><option value="reviewed" ${m.status === "reviewed" ? "selected" : ""}>Faculty reviewed</option></select></div>
      <div class="f"><label>Reviewer (name, credentials)</label><input type="text" id="mrev" value="${esc(m.reviewer || "")}"></div>
      <div class="f"><label>Review date</label><input type="date" id="mrevd" value="${esc(m.reviewed || "")}"></div>
      <div class="f"><label>Visibility</label><div class="checks"><label><input type="checkbox" id="mhidden" ${m.hidden ? "checked" : ""}> Hidden from the toolkit</label></div></div>
    </div>
    <div class="f"><label>Related tools</label><div class="checks">${CALCS.map((c) => `<label><input type="checkbox" class="rtool" value="${c.id}" ${(rel.tools || []).includes(c.id) ? "checked" : ""}> ${esc(c.title)}</label>`).join("")}</div></div>
    <div class="f"><label>Related pathways</label><div class="checks">${data.pathways.map((a) => `<label><input type="checkbox" class="ralgo" value="${esc(a.id)}" ${(rel.algo || []).includes(a.id) ? "checked" : ""}> ${esc(a.title)}</label>`).join("") || `<span class="muted">None yet</span>`}</div></div>
    <h2>Sections</h2><div id="secs"></div><button type="button" class="btn secondary" id="addsec">Add section</button>
    <h2>Sources</h2><div id="refs"></div><button type="button" class="btn small secondary" id="addref">Add source</button>
    <div class="sticky-save"><div class="btn-row"><button class="btn" id="save">Save module</button>${isNew ? "" : `<button class="btn secondary" id="del">Delete module</button>`}</div><div id="msg"></div></div>`;
  const drawSecs = () => {
    $("#secs").innerHTML = sections.map(sectionHtml).join("");
    $("#secs").querySelectorAll(".sect").forEach((el) => {
      const i = +el.dataset.sec;
      $(".sh", el).oninput = (e) => (sections[i].h = e.target.value);
      $(".stab", el).onchange = (e) => (sections[i].tab = e.target.value);
      $(".sx", el).oninput = (e) => { sections[i].html = e.target.value; $(".prev", el).innerHTML = clean(e.target.value); };
      el.querySelectorAll("[data-snip]").forEach((b) => (b.onclick = () => { const ta = $(".sx", el); const p = ta.selectionStart ?? ta.value.length; ta.value = ta.value.slice(0, p) + SNIPS[b.dataset.snip] + ta.value.slice(p); ta.dispatchEvent(new Event("input")); }));
      el.querySelectorAll("[data-mv]").forEach((b) => (b.onclick = () => { const j = i + +b.dataset.mv; if (j < 0 || j >= sections.length) return; [sections[i], sections[j]] = [sections[j], sections[i]]; drawSecs(); }));
      twoTap($("[data-rm]", el), "Tap again to remove", () => { sections.splice(i, 1); drawSecs(); });
    });
  };
  const drawRefs = () => {
    $("#refs").innerHTML = refs.map((r, i) => `<div class="optrow" data-ref="${i}"><input type="text" class="rp" placeholder="PMID" value="${esc(r.pmid || "")}" style="max-width:9em"><input type="text" class="rt" placeholder="Citation" value="${esc(r.text || "")}"><button type="button" class="btn small secondary rr">Remove</button></div>`).join("");
    $("#refs").querySelectorAll("[data-ref]").forEach((el) => {
      const i = +el.dataset.ref;
      $(".rp", el).oninput = (e) => (refs[i].pmid = e.target.value.trim() || null);
      $(".rt", el).oninput = (e) => (refs[i].text = e.target.value);
      $(".rr", el).onclick = () => { refs.splice(i, 1); drawRefs(); };
    });
  };
  drawSecs(); drawRefs();
  $("#back").onclick = (e) => { e.preventDefault(); listModules(); };
  $("#addsec").onclick = () => { sections.push({ h: "", html: "" }); drawSecs(); };
  $("#addref").onclick = () => { refs.push({ pmid: null, text: "" }); drawRefs(); };
  $("#save").onclick = () => {
    const id = $("#mid").value.trim().toLowerCase();
    const status = $("#mstatus").value, reviewer = $("#mrev").value.trim(), reviewed = $("#mrevd").value;
    const msg = $("#msg");
    if (!slug(id)) return (msg.innerHTML = `<span class="err">ID must be 2–40 lowercase letters, numbers or hyphens.</span>`);
    if (isNew && data.modules.some((x) => x.id === id)) return (msg.innerHTML = `<span class="err">A module with ID "${esc(id)}" already exists.</span>`);
    if (!$("#mtitle").value.trim()) return (msg.innerHTML = `<span class="err">Title is required.</span>`);
    if (status === "reviewed" && (!reviewer || !reviewed)) return (msg.innerHTML = `<span class="err">"Faculty reviewed" needs a reviewer name and review date.</span>`);
    save("modules", id, {
      kind: $("#mkind").value, title: $("#mtitle").value.trim(), short: $("#mshort").value.trim(), group: $("#mgroup").value.trim() || "Topics",
      audience: list($("#maud").value), order: Number($("#morder").value) || 0, hidden: $("#mhidden").checked,
      status, reviewer: reviewer || null, reviewed: reviewed || null,
      related: { tools: [...adm.querySelectorAll(".rtool:checked")].map((x) => x.value), algo: [...adm.querySelectorAll(".ralgo:checked")].map((x) => x.value), quiz: rel.quiz || id },
      sections: sections.filter((s) => s.h || s.html), refs: refs.filter((r) => r.text)
    }, msg);
  };
  if (!isNew) twoTap($("#del"), "Tap again to delete permanently", async () => { await deleteDoc(doc(db, "modules", m.id)); await loadAll(); listModules(); });
}

/* ================= QUESTIONS ================= */
function listQuestions() {
  const topics = [...new Set(data.questions.map((q) => q.topic))];
  adm.innerHTML = `<h1>Questions</h1><div class="btn-row"><button class="btn" id="new">New question</button></div>
    ${topics.map((t) => `<h2>${esc((data.modules.find((m) => m.id === t) || {}).title || t)}</h2><ul class="alist">${data.questions.filter((q) => q.topic === t).map((q) =>
      `<li><span class="t">${esc(q.stem)}<small class="muted">${esc(q.id)}${q.hidden ? " · hidden" : ""}</small></span><button class="btn small secondary" data-edit="${esc(q.id)}">Edit</button></li>`).join("")}</ul>`).join("") || `<p class="muted">No questions yet.</p>`}`;
  $("#new").onclick = () => editQuestion(null);
  adm.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => editQuestion(data.questions.find((q) => q.id === b.dataset.edit))));
}
function editQuestion(q) {
  const isNew = !q;
  q = q || { id: "", topic: (data.modules[0] || {}).id || "", stem: "", options: ["", "", "", ""], answer: 0, explain: "", pmid: null, order: data.questions.length, hidden: false };
  let opts = [...q.options], ans = q.answer;
  adm.innerHTML = `<p><a href="#" id="back">‹ All questions</a></p><h1>${isNew ? "New question" : "Edit question"}</h1>
    <div class="two">
      <div class="f"><label>ID (cannot change later)</label><input type="text" id="qid" value="${esc(q.id)}" ${isNew ? "" : "readonly"} placeholder="e.g. tbi-4"></div>
      <div class="f"><label>Topic (module)</label><select id="qtopic">${data.modules.map((m) => `<option value="${esc(m.id)}" ${m.id === q.topic ? "selected" : ""}>${esc(m.title)}</option>`).join("")}</select></div>
      <div class="f"><label>PMID of source</label><input type="text" id="qpmid" value="${esc(q.pmid || "")}"></div>
      <div class="f"><label>Visibility</label><div class="checks"><label><input type="checkbox" id="qhidden" ${q.hidden ? "checked" : ""}> Hidden</label></div></div>
    </div>
    <div class="f"><label>Question</label><textarea class="prose" id="qstem">${esc(q.stem)}</textarea></div>
    <label>Options (select the correct one)</label><div id="opts"></div><button type="button" class="btn small secondary" id="addopt">Add option</button>
    <div class="f" style="margin-top:1rem"><label>Explanation shown after answering</label><textarea class="prose" id="qexp">${esc(q.explain)}</textarea></div>
    <div class="sticky-save"><div class="btn-row"><button class="btn" id="save">Save question</button>${isNew ? "" : `<button class="btn secondary" id="del">Delete question</button>`}</div><div id="msg"></div></div>`;
  const draw = () => {
    $("#opts").innerHTML = opts.map((o, i) => `<div class="optrow"><input type="radio" name="ans" value="${i}" ${i === ans ? "checked" : ""} aria-label="Correct answer"><input type="text" data-o="${i}" value="${esc(o)}"><button type="button" class="btn small secondary" data-x="${i}">Remove</button></div>`).join("");
    $("#opts").querySelectorAll("[data-o]").forEach((el) => (el.oninput = (e) => (opts[+el.dataset.o] = e.target.value)));
    $("#opts").querySelectorAll("input[name=ans]").forEach((el) => (el.onchange = () => (ans = +el.value)));
    $("#opts").querySelectorAll("[data-x]").forEach((el) => (el.onclick = () => { const i = +el.dataset.x; opts.splice(i, 1); if (ans >= opts.length) ans = 0; else if (i < ans) ans--; draw(); }));
  };
  draw();
  $("#back").onclick = (e) => { e.preventDefault(); listQuestions(); };
  $("#addopt").onclick = () => { opts.push(""); draw(); };
  $("#save").onclick = () => {
    const id = $("#qid").value.trim().toLowerCase(), msg = $("#msg");
    const o = opts.map((x) => x.trim());
    if (!slug(id)) return (msg.innerHTML = `<span class="err">ID must be 2–40 lowercase letters, numbers or hyphens.</span>`);
    if (isNew && data.questions.some((x) => x.id === id)) return (msg.innerHTML = `<span class="err">That ID already exists.</span>`);
    if (!$("#qstem").value.trim() || o.filter(Boolean).length < 2 || o.some((x) => !x)) return (msg.innerHTML = `<span class="err">Need a question and at least two filled-in options (remove empty ones).</span>`);
    save("questions", id, { topic: $("#qtopic").value, stem: $("#qstem").value.trim(), options: o, answer: ans, explain: $("#qexp").value.trim(), pmid: $("#qpmid").value.trim() || null, order: q.order ?? data.questions.length, hidden: $("#qhidden").checked }, msg);
  };
  if (!isNew) twoTap($("#del"), "Tap again to delete permanently", async () => { await deleteDoc(doc(db, "questions", q.id)); await loadAll(); listQuestions(); });
}

/* ================= PATHWAYS ================= */
function listPathways() {
  adm.innerHTML = `<h1>Pathways</h1><div class="btn-row"><button class="btn" id="new">New pathway</button></div>
    <ul class="alist">${data.pathways.map((a) => `<li><span class="t"><b>${esc(a.title)}</b><small class="muted">${esc(a.id)} · ${Object.keys(a.nodes || {}).length} steps</small></span>${chip(a)}<button class="btn small secondary" data-edit="${esc(a.id)}">Edit</button></li>`).join("") || `<li class="muted">No pathways yet.</li>`}</ul>`;
  $("#new").onclick = () => editPathway(null);
  adm.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => editPathway(data.pathways.find((a) => a.id === b.dataset.edit))));
}
function editPathway(a) {
  const isNew = !a;
  a = a || { id: "", title: "", short: "", module: (data.modules[0] || {}).id || "", status: "draft", pmid: null, start: "start", order: data.pathways.length, hidden: true,
    nodes: { start: { title: "First question?", html: "<p>...</p>", options: [{ label: "Yes", next: "yes" }, { label: "No", next: "no" }] }, yes: { title: "Yes branch", html: "<p>...</p>" }, no: { title: "No branch", html: "<p>...</p>" } } };
  adm.innerHTML = `<p><a href="#" id="back">‹ All pathways</a></p><h1>${isNew ? "New pathway" : esc(a.title)}</h1>
    <div class="two">
      <div class="f"><label>ID (cannot change later)</label><input type="text" id="pid" value="${esc(a.id)}" ${isNew ? "" : "readonly"}></div>
      <div class="f"><label>Title</label><input type="text" id="ptitle" value="${esc(a.title)}"></div>
      <div class="f"><label>Module</label><select id="pmod">${data.modules.map((m) => `<option value="${esc(m.id)}" ${m.id === a.module ? "selected" : ""}>${esc(m.title)}</option>`).join("")}</select></div>
      <div class="f"><label>Status</label><select id="pstatus"><option value="draft">Draft</option><option value="reviewed" ${a.status === "reviewed" ? "selected" : ""}>Faculty reviewed</option></select></div>
      <div class="f"><label>Source PMID</label><input type="text" id="ppmid" value="${esc(a.pmid || "")}"></div>
      <div class="f"><label>First step ID</label><input type="text" id="pstart" value="${esc(a.start)}"></div>
      <div class="f"><label>Type</label><select id="pkind"><option value="">Pathway (step-through algorithm)</option><option value="scenario" ${a.kind === "scenario" ? "selected" : ""}>Branching scenario (scored)</option></select></div>
      <div class="f"><label>Order</label><input type="number" id="porder" value="${esc(a.order ?? 0)}"></div>
      <div class="f"><label>Visibility</label><div class="checks"><label><input type="checkbox" id="phidden" ${a.hidden ? "checked" : ""}> Hidden</label></div></div>
    </div>
    <div class="f"><label>One-line summary</label><input type="text" id="pshort" value="${esc(a.short)}"></div>
    <div class="f"><label>Steps (JSON). Each step: "title", "html", and optional "options": [{"label": "...", "next": "stepId"}]. A step with no options is an end point. For a scenario, a step may also have "vitals": {"icp", "cpp", "map", "hr", "spo2", "etco2", "temp", "na", "pupils"}, and each option "feedback" (shown after the choice) and "score" (0 = harmful, 1 = partly right, 2 = best).</label>
      <textarea id="pnodes" rows="24">${esc(JSON.stringify(a.nodes, null, 2))}</textarea></div>
    <div class="sticky-save"><div class="btn-row"><button class="btn" id="check">Check steps</button><button class="btn" id="save">Save pathway</button>${isNew ? "" : `<button class="btn secondary" id="del">Delete pathway</button>`}</div><div id="msg"></div></div>`;
  const validate = () => {
    let nodes;
    try { nodes = JSON.parse($("#pnodes").value); } catch (e) { return { err: "Steps are not valid JSON: " + e.message }; }
    const start = $("#pstart").value.trim();
    if (!nodes[start]) return { err: `First step "${start}" is not one of the steps.` };
    const bad = [];
    Object.entries(nodes).forEach(([k, n]) => (n.options || []).forEach((o) => { if (!nodes[o.next]) bad.push(`${k} → ${o.next}`); }));
    if (bad.length) return { err: "These options point to steps that don't exist: " + bad.join(", ") };
    const reach = new Set([start]); const stack = [start];
    while (stack.length) (nodes[stack.pop()].options || []).forEach((o) => { if (!reach.has(o.next)) { reach.add(o.next); stack.push(o.next); } });
    const orphan = Object.keys(nodes).filter((k) => !reach.has(k));
    return { nodes, start, warn: orphan.length ? "Unreachable steps: " + orphan.join(", ") : "" };
  };
  $("#back").onclick = (e) => { e.preventDefault(); listPathways(); };
  $("#check").onclick = () => { const v = validate(); $("#msg").innerHTML = v.err ? `<span class="err">${esc(v.err)}</span>` : `<span class="okmsg">Steps OK (${Object.keys(v.nodes).length}).</span> ${esc(v.warn)}`; };
  $("#save").onclick = () => {
    const id = $("#pid").value.trim().toLowerCase(), msg = $("#msg"), v = validate();
    if (!slug(id)) return (msg.innerHTML = `<span class="err">ID must be 2–40 lowercase letters, numbers or hyphens.</span>`);
    if (isNew && data.pathways.some((x) => x.id === id)) return (msg.innerHTML = `<span class="err">That ID already exists.</span>`);
    if (v.err) return (msg.innerHTML = `<span class="err">${esc(v.err)}</span>`);
    save("pathways", id, { kind: $("#pkind").value, title: $("#ptitle").value.trim(), short: $("#pshort").value.trim(), module: $("#pmod").value, status: $("#pstatus").value, pmid: $("#ppmid").value.trim() || null, start: v.start, order: Number($("#porder").value) || 0, hidden: $("#phidden").checked, nodes: v.nodes }, msg);
  };
  if (!isNew) twoTap($("#del"), "Tap again to delete permanently", async () => { await deleteDoc(doc(db, "pathways", a.id)); await loadAll(); listPathways(); });
}

/* ================= REFERENCES ================= */
const NCCX = window.NCC;
async function pubmed(ids) {
  const r = await fetch(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&retmode=json&tool=ncc-toolkit&id=${ids.join(",")}`);
  if (!r.ok) throw new Error("PubMed returned HTTP " + r.status);
  const res = (await r.json()).result || {};
  const out = {}; ids.forEach((id) => { const c = NCCX.citeFromSummary(res[id]); if (c) out[id] = c; });
  return out;
}
const refLine = (r) => (r.cite && r.cite.title ? NCCX.ama(r.cite) : esc(r.text || "(no citation yet)"));
function usedPmids() {
  const ids = new Set();
  data.modules.forEach((m) => (m.refs || []).forEach((r) => r.pmid && ids.add(String(r.pmid))));
  data.questions.forEach((q) => q.pmid && ids.add(String(q.pmid)));
  data.pathways.forEach((a) => a.pmid && ids.add(String(a.pmid)));
  CALCS.forEach((c) => c.pmid && ids.add(String(c.pmid)));
  return ids;
}
function listRefs() {
  const cats = [...new Set(data.references.map((r) => r.category || "Other"))].sort();
  const have = new Set(data.references.map((r) => String(r.pmid || "")));
  const missing = [...usedPmids()].filter((p) => !have.has(p));
  adm.innerHTML = `<h1>References</h1>
    <p class="muted">The reference library shown on the References page, grouped by category. Citations are formatted in AMA style from PubMed; enter a PMID and press Look up.</p>
    <div class="btn-row"><button class="btn" id="new">New reference</button></div>
    ${missing.length ? `<div class="card"><p><strong>${missing.length} PMID(s)</strong> cited in modules, questions, pathways or tools are not in the library yet: ${missing.map(esc).join(", ")}</p>
      <div class="btn-row"><button class="btn small" id="addMissing">Look up and add them (category "Uncategorised")</button></div><div id="mmsg"></div></div>` : ""}
    ${data.references.length ? "" : `<p class="muted">No references in Firestore yet. Use <strong>Publish → Import starter references, pearls and About page</strong>.</p>`}
    ${cats.map((c) => `<h2><span class="catdot" style="background:${NCCX.categoryColor(c)}"></span>${esc(c)}</h2><ul class="alist">${data.references.filter((r) => (r.category || "Other") === c).map((r) =>
      `<li><span class="t">${refLine(r)}<small class="muted">${r.pmid ? "PMID " + esc(r.pmid) : "no PMID"} · order ${esc(r.order ?? "")}${r.hidden ? " · hidden" : ""}</small></span><button class="btn small secondary" data-edit="${esc(r.id)}">Edit</button></li>`).join("")}</ul>`).join("")}`;
  $("#new").onclick = () => editRef(null);
  adm.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => editRef(data.references.find((r) => r.id === b.dataset.edit))));
  const am = $("#addMissing");
  if (am) am.onclick = async () => {
    am.disabled = true; $("#mmsg").textContent = "Looking up on PubMed…";
    try {
      const found = await pubmed(missing);
      const b = writeBatch(db);
      missing.forEach((p, i) => b.set(doc(db, "references", p), plain({ pmid: p, category: "Uncategorised", order: i, hidden: false, cite: found[p] || null, text: "", url: "", note: "", updated: today(), updatedBy: me })));
      await b.commit(); await loadAll(); listRefs();
    } catch (e) { $("#mmsg").innerHTML = `<span class="err">${esc(e.message)}</span>`; am.disabled = false; }
  };
}
function editRef(r) {
  const isNew = !r;
  r = r || { id: "", pmid: "", category: "", order: 0, hidden: false, cite: null, text: "", url: "", note: "" };
  let cite = r.cite || null;
  const cats = [...new Set(data.references.map((x) => x.category).filter(Boolean))].sort();
  adm.innerHTML = `<p><a href="#" id="back">‹ All references</a></p><h1>${isNew ? "New reference" : "Edit reference"}</h1>
    <div class="two">
      <div class="f"><label>PMID (leave empty for a source that is not on PubMed)</label><div class="optrow" style="margin:0"><input type="text" id="rpmid" inputmode="numeric" value="${esc(r.pmid || "")}" ${isNew ? "" : "readonly"}><button type="button" class="btn small" id="look">Look up on PubMed</button></div></div>
      <div class="f"><label>Category</label><input type="text" id="rcat" list="clist" value="${esc(r.category || "")}"><datalist id="clist">${cats.map((c) => `<option value="${esc(c)}">`).join("")}</datalist></div>
      <div class="f"><label>Order within category (lower = earlier)</label><input type="number" id="rorder" value="${esc(r.order ?? 0)}"></div>
      <div class="f"><label>Visibility</label><div class="checks"><label><input type="checkbox" id="rhidden" ${r.hidden ? "checked" : ""}> Hidden from the References page</label></div></div>
    </div>
    <div class="f"><label>Citation (AMA, from PubMed)</label><div class="prev" id="rprev">${cite ? NCCX.ama(cite) : `<span class="muted">Press Look up to fetch the citation.</span>`}</div></div>
    <div class="f"><label>Citation text, only for sources without a PMID (laws, books, websites)</label><textarea class="prose" id="rtext">${esc(r.text || "")}</textarea></div>
    <div class="two">
      <div class="f"><label>Web link (https://…), optional</label><input type="text" id="rurl" value="${esc(r.url || "")}"></div>
      <div class="f"><label>Short note shown under the citation, optional</label><input type="text" id="rnote" value="${esc(r.note || "")}"></div>
    </div>
    ${isNew ? `<div class="f"><label>ID for a source without a PMID (lowercase letters, numbers, hyphens)</label><input type="text" id="rid" placeholder="e.g. who-guideline-2024"></div>` : ""}
    <div class="sticky-save"><div class="btn-row"><button class="btn" id="save">Save reference</button>${isNew ? "" : `<button class="btn secondary" id="del">Delete reference</button>`}</div><div id="msg"></div></div>`;
  const look = async () => {
    const p = $("#rpmid").value.trim();
    if (!/^\d{1,9}$/.test(p)) { $("#rprev").innerHTML = `<span class="err">Enter a numeric PMID.</span>`; return null; }
    $("#rprev").textContent = "Looking up…";
    try { const f = await pubmed([p]); cite = f[p] || null; $("#rprev").innerHTML = cite ? NCCX.ama(cite) : `<span class="err">PMID ${esc(p)} was not found on PubMed.</span>`; }
    catch (e) { $("#rprev").innerHTML = `<span class="err">${esc(e.message)}</span>`; }
    return cite;
  };
  $("#look").onclick = look;
  $("#back").onclick = (e) => { e.preventDefault(); listRefs(); };
  $("#save").onclick = async () => {
    const msg = $("#msg"), pmid = $("#rpmid").value.trim(), text = $("#rtext").value.trim(), url = $("#rurl").value.trim();
    if (!$("#rcat").value.trim()) return (msg.innerHTML = `<span class="err">Category is required.</span>`);
    if (url && !/^https:\/\//.test(url)) return (msg.innerHTML = `<span class="err">The web link must start with https://</span>`);
    let id = r.id;
    if (pmid) {
      if (!/^\d{1,9}$/.test(pmid)) return (msg.innerHTML = `<span class="err">PMID must be numeric.</span>`);
      if (!cite && !(await look())) return (msg.innerHTML = `<span class="err">Could not fetch the citation; check the PMID or try again.</span>`);
      if (isNew) { id = pmid; if (data.references.some((x) => x.id === id)) return (msg.innerHTML = `<span class="err">PMID ${esc(pmid)} is already in the library.</span>`); }
    } else {
      if (!text) return (msg.innerHTML = `<span class="err">Enter a PMID, or citation text for a source without one.</span>`);
      if (isNew) { id = ($("#rid").value || "").trim().toLowerCase(); if (!slug(id)) return (msg.innerHTML = `<span class="err">Give an ID of 2–40 lowercase letters, numbers or hyphens.</span>`); }
      cite = null;
    }
    save("references", id, { pmid: pmid || null, category: $("#rcat").value.trim(), order: Number($("#rorder").value) || 0, hidden: $("#rhidden").checked, cite, text, url, note: $("#rnote").value.trim() }, msg);
  };
  if (!isNew) twoTap($("#del"), "Tap again to delete permanently", async () => { await deleteDoc(doc(db, "references", r.id)); await loadAll(); listRefs(); });
}

/* ================= PEARLS ================= */
function pearlTarget(p) {
  const t = p.tool && CALCS.find((c) => c.id === p.tool), m = p.topic && data.modules.find((x) => x.id === p.topic);
  return t ? "Tool: " + t.title : m ? "Module: " + m.title : p.topic || p.tool || "";
}
function listPearls() {
  adm.innerHTML = `<h1>Pearls</h1>
    <p class="muted">One pearl is shown on the home page each day, in order, then the list repeats. Keep each to 1–3 plain sentences.</p>
    ${data.pearlsBlocked ? `<p class="err">Firestore refused to read pearls. Publish the updated security rules (firebase/firestore.rules) in the Firebase console.</p>` : ""}
    <div class="btn-row"><button class="btn" id="new">New pearl</button></div>
    ${data.pearls.length ? "" : `<p class="muted">No pearls in Firestore yet. Use <strong>Publish → Import starter references, pearls and About page</strong>.</p>`}
    <ul class="alist">${data.pearls.map((p) => `<li><span class="t"><b>${esc(p.text.length > 110 ? p.text.slice(0, 110) + "…" : p.text)}</b><small class="muted">${esc(p.id)} · order ${esc(p.order ?? "")} · ${esc(pearlTarget(p))}${p.pmid ? " · PMID " + esc(p.pmid) : ""}</small></span>${chip(p)}<button class="btn small secondary" data-edit="${esc(p.id)}">Edit</button></li>`).join("")}</ul>`;
  $("#new").onclick = () => editPearl(null);
  adm.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => editPearl(data.pearls.find((p) => p.id === b.dataset.edit))));
}
function editPearl(p) {
  const isNew = !p;
  const next = () => { let n = data.pearls.length + 1, id; do { id = "p" + String(n++).padStart(2, "0"); } while (data.pearls.some((x) => x.id === id)); return id; };
  p = p || { id: next(), text: "", topic: "", tool: "", pmid: "", order: data.pearls.length, status: "draft", hidden: false };
  const mods = data.modules.length ? data.modules : SEED.modules;
  adm.innerHTML = `<p><a href="#" id="back">‹ Pearls</a></p><h1>${isNew ? "New pearl" : "Edit pearl"}</h1>
    <div class="f"><label>Pearl (plain text, 1–3 sentences)</label><textarea id="ptext" rows="4">${esc(p.text)}</textarea></div>
    <div class="two">
      <div class="f"><label>ID (cannot change later)</label><input type="text" id="pid" value="${esc(p.id)}" ${isNew ? "" : "readonly"}></div>
      <div class="f"><label>Order (lower = earlier)</label><input type="number" id="porder" value="${esc(p.order ?? 0)}"></div>
      <div class="f"><label>Links to module</label><select id="ptopic"><option value="">(none)</option>${mods.map((m) => `<option value="${esc(m.id)}" ${m.id === p.topic ? "selected" : ""}>${esc(m.title)}</option>`).join("")}</select></div>
      <div class="f"><label>Or links to tool (wins over module)</label><select id="ptool"><option value="">(none)</option>${CALCS.map((c) => `<option value="${esc(c.id)}" ${c.id === p.tool ? "selected" : ""}>${esc(c.title)}</option>`).join("")}</select></div>
      <div class="f"><label>PMID (optional; check it on PubMed)</label><input type="text" id="ppmid" value="${esc(p.pmid || "")}" inputmode="numeric"></div>
      <div class="f"><label>Status and visibility</label><div class="checks"><label><input type="checkbox" id="prev" ${p.status === "reviewed" ? "checked" : ""}> Faculty reviewed</label><label><input type="checkbox" id="phidden" ${p.hidden ? "checked" : ""}> Hidden</label></div></div>
    </div>
    <div class="sticky-save"><div class="btn-row"><button class="btn" id="save">Save pearl</button>${isNew ? "" : `<button class="btn secondary" id="del">Delete pearl</button>`}</div><div id="msg"></div></div>`;
  $("#back").onclick = (e) => { e.preventDefault(); listPearls(); };
  $("#save").onclick = () => {
    const id = $("#pid").value.trim().toLowerCase(), msg = $("#msg"), text = $("#ptext").value.trim(), pmid = $("#ppmid").value.replace(/\D/g, "");
    if (!slug(id)) return (msg.innerHTML = `<span class="err">ID must be 2–40 lowercase letters, numbers or hyphens.</span>`);
    if (isNew && data.pearls.some((x) => x.id === id)) return (msg.innerHTML = `<span class="err">That ID already exists.</span>`);
    if (!text) return (msg.innerHTML = `<span class="err">Write the pearl first.</span>`);
    save("pearls", id, { text, topic: $("#ptopic").value, tool: $("#ptool").value, pmid: pmid || null, order: Number($("#porder").value) || 0, status: $("#prev").checked ? "reviewed" : "draft", hidden: $("#phidden").checked }, msg)
      .then(() => { const saved = data.pearls.find((x) => x.id === id); if (isNew && saved) { editPearl(saved); $("#msg").innerHTML = `<span class="okmsg">Saved. Phones get it after you Publish.</span>`; } });
  };
  if (!isNew) twoTap($("#del"), "Tap again to delete permanently", async () => { await deleteDoc(doc(db, "pearls", p.id)); await loadAll(); listPearls(); });
}

/* ================= ABOUT PAGE ================= */
function listAbout() {
  adm.innerHTML = `<h1>About page</h1>
    <p class="muted">Sections of the About page, in order. The app adds the faculty-review count after the first section, and a link to References at the end.</p>
    <div class="btn-row"><button class="btn" id="new">New section</button></div>
    ${data.about.length ? "" : `<p class="muted">No About sections in Firestore yet. Use <strong>Publish → Import starter references and About page</strong>.</p>`}
    <ul class="alist">${data.about.map((s) => `<li><span class="t"><b>${esc(s.h || "(no heading)")}</b><small class="muted">${esc(s.id)} · order ${esc(s.order ?? "")}${s.hidden ? " · hidden" : ""}</small></span><button class="btn small secondary" data-edit="${esc(s.id)}">Edit</button></li>`).join("")}</ul>`;
  $("#new").onclick = () => editAbout(null);
  adm.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => editAbout(data.about.find((s) => s.id === b.dataset.edit))));
}
function editAbout(s) {
  const isNew = !s;
  s = s || { id: "", h: "", html: "<p>...</p>", order: data.about.length, hidden: false };
  adm.innerHTML = `<p><a href="#" id="back">‹ About page</a></p><h1>${isNew ? "New section" : esc(s.h)}</h1>
    <div class="two">
      <div class="f"><label>ID (cannot change later)</label><input type="text" id="aid" value="${esc(s.id)}" ${isNew ? "" : "readonly"} placeholder="e.g. team"></div>
      <div class="f"><label>Heading</label><input type="text" id="ah" value="${esc(s.h)}"></div>
      <div class="f"><label>Order (lower = earlier)</label><input type="number" id="aorder" value="${esc(s.order ?? 0)}"></div>
      <div class="f"><label>Visibility</label><div class="checks"><label><input type="checkbox" id="ahidden" ${s.hidden ? "checked" : ""}> Hidden</label></div></div>
    </div>
    <div class="split">
      <div class="f"><label>Content (HTML)</label><textarea id="ahtml" rows="16">${esc(s.html)}</textarea></div>
      <div><label>Preview</label><div class="prev" id="aprev">${clean(s.html)}</div></div>
    </div>
    <div class="sticky-save"><div class="btn-row"><button class="btn" id="save">Save section</button>${isNew ? "" : `<button class="btn secondary" id="del">Delete section</button>`}</div><div id="msg"></div></div>`;
  $("#ahtml").oninput = (e) => ($("#aprev").innerHTML = clean(e.target.value));
  $("#back").onclick = (e) => { e.preventDefault(); listAbout(); };
  $("#save").onclick = () => {
    const id = $("#aid").value.trim().toLowerCase(), msg = $("#msg");
    if (!slug(id)) return (msg.innerHTML = `<span class="err">ID must be 2–40 lowercase letters, numbers or hyphens.</span>`);
    if (isNew && data.about.some((x) => x.id === id)) return (msg.innerHTML = `<span class="err">That ID already exists.</span>`);
    save("about", id, { h: $("#ah").value.trim(), html: $("#ahtml").value, order: Number($("#aorder").value) || 0, hidden: $("#ahidden").checked }, msg);
  };
  if (!isNew) twoTap($("#del"), "Tap again to delete permanently", async () => { await deleteDoc(doc(db, "about", s.id)); await loadAll(); listAbout(); });
}

/* ================= CONTENT TEAM ================= */
function miniMap(people) {
  const dots = people.filter((p) => p.lat != null && p.lng != null && !p.hidden).map((p) => `<circle cx="${(((+p.lng + 180) / 360) * 1000).toFixed(1)}" cy="${(((90 - +p.lat) / 180) * 500).toFixed(1)}" r="7" fill="#d9480f" stroke="#fff" stroke-width="2"><title>${esc(p.name)}</title></circle>`).join("");
  return `<svg viewBox="0 20 1000 400" style="width:100%;background:#eef1fb;border-radius:12px"><path d="${NCCX.WORLD_PATH || ""}" fill="#c9cde6"/>${dots}</svg>`;
}
function listTeam() {
  adm.innerHTML = `<h1>Content team</h1>
    <p class="muted">Contributors shown on the About page, with a world map of where they are based. Names and affiliations are public.</p>
    <div class="btn-row"><button class="btn" id="new">Add person</button></div>
    ${data.contributors.length ? miniMap(data.contributors) : `<p class="muted">No one added yet.</p>`}
    <ul class="alist">${data.contributors.map((p) => `<li><span class="t"><b>${esc(p.name)}${p.credentials ? ", " + esc(p.credentials) : ""}</b><small class="muted">${esc([p.role, p.affiliation, p.city, p.country].filter(Boolean).join(" · "))}${p.hidden ? " · hidden" : ""}${p.lat == null ? " · not on map" : ""}</small></span><button class="btn small secondary" data-edit="${esc(p.id)}">Edit</button></li>`).join("")}</ul>`;
  $("#new").onclick = () => editPerson(null);
  adm.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => editPerson(data.contributors.find((p) => p.id === b.dataset.edit))));
}
function editPerson(p) {
  const isNew = !p;
  p = p || { name: "", credentials: "", role: "", affiliation: "", city: "", country: "", lat: null, lng: null, order: data.contributors.length, hidden: false };
  const roles = [...new Set(["Content lead", "Author", "Faculty reviewer", "Editor", ...data.contributors.map((x) => x.role).filter(Boolean)])];
  adm.innerHTML = `<p><a href="#" id="back">‹ Content team</a></p><h1>${isNew ? "Add person" : esc(p.name)}</h1>
    <div class="two">
      <div class="f"><label>Full name</label><input type="text" id="tname" value="${esc(p.name)}"></div>
      <div class="f"><label>Credentials (e.g. MD, DM)</label><input type="text" id="tcred" value="${esc(p.credentials)}"></div>
      <div class="f"><label>Role</label><input type="text" id="trole" list="rlist" value="${esc(p.role)}"><datalist id="rlist">${roles.map((r) => `<option value="${esc(r)}">`).join("")}</datalist></div>
      <div class="f"><label>Order (lower = earlier)</label><input type="number" id="torder" value="${esc(p.order ?? 0)}"></div>
    </div>
    <div class="f"><label>Affiliation (department, institution)</label><input type="text" id="taff" value="${esc(p.affiliation)}"></div>
    <div class="two">
      <div class="f"><label>City</label><input type="text" id="tcity" value="${esc(p.city)}"></div>
      <div class="f"><label>Country</label><input type="text" id="tcountry" value="${esc(p.country)}"></div>
      <div class="f"><label>Latitude</label><input type="number" step="any" id="tlat" value="${esc(p.lat ?? "")}"></div>
      <div class="f"><label>Longitude</label><input type="number" step="any" id="tlng" value="${esc(p.lng ?? "")}"></div>
    </div>
    <div class="btn-row"><button type="button" class="btn small" id="geo">Find on map from city and country</button><span id="gmsg" class="muted"></span></div>
    <div class="f"><label>Visibility</label><div class="checks"><label><input type="checkbox" id="thidden" ${p.hidden ? "checked" : ""}> Hidden from the About page</label></div></div>
    <div id="tmap"></div>
    <div class="sticky-save"><div class="btn-row"><button class="btn" id="save">Save person</button>${isNew ? "" : `<button class="btn secondary" id="del">Remove person</button>`}</div><div id="msg"></div></div>`;
  const preview = () => { const lat = parseFloat($("#tlat").value), lng = parseFloat($("#tlng").value); $("#tmap").innerHTML = miniMap(isFinite(lat) && isFinite(lng) ? [{ name: $("#tname").value, lat, lng }] : []); };
  preview(); $("#tlat").oninput = preview; $("#tlng").oninput = preview;
  $("#geo").onclick = async () => {
    const q = [$("#tcity").value, $("#tcountry").value].map((x) => x.trim()).filter(Boolean).join(", ");
    if (!q) return ($("#gmsg").textContent = "Enter a city and country first.");
    $("#gmsg").textContent = "Searching…";
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`);
      const j = await r.json();
      if (!j.length) return ($("#gmsg").textContent = "Not found; enter latitude and longitude by hand.");
      $("#tlat").value = (+j[0].lat).toFixed(3); $("#tlng").value = (+j[0].lon).toFixed(3);
      $("#gmsg").textContent = "Found: " + j[0].display_name; preview();
    } catch (e) { $("#gmsg").textContent = "Look-up failed: " + e.message; }
  };
  $("#back").onclick = (e) => { e.preventDefault(); listTeam(); };
  $("#save").onclick = () => {
    const msg = $("#msg"), name = $("#tname").value.trim();
    if (!name) return (msg.innerHTML = `<span class="err">Name is required.</span>`);
    const lat = $("#tlat").value === "" ? null : Number($("#tlat").value), lng = $("#tlng").value === "" ? null : Number($("#tlng").value);
    if ((lat == null) !== (lng == null) || (lat != null && (Math.abs(lat) > 90 || Math.abs(lng) > 180))) return (msg.innerHTML = `<span class="err">Give both latitude (−90 to 90) and longitude (−180 to 180), or neither.</span>`);
    let id = p.id;
    if (isNew) { id = name.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "person"; let n = 2, base = id; while (data.contributors.some((x) => x.id === id)) id = `${base}-${n++}`.slice(0, 40); }
    save("contributors", id, { name, credentials: $("#tcred").value.trim(), role: $("#trole").value.trim(), affiliation: $("#taff").value.trim(), city: $("#tcity").value.trim(), country: $("#tcountry").value.trim(), lat, lng, order: Number($("#torder").value) || 0, hidden: $("#thidden").checked }, msg)
      .then(() => { const saved = data.contributors.find((x) => x.id === id); if (isNew && saved) { editPerson(saved); $("#msg").innerHTML = `<span class="okmsg">Saved. Phones get it after you Publish.</span>`; } });
  };
  if (!isNew) twoTap($("#del"), "Tap again to remove permanently", async () => { await deleteDoc(doc(db, "contributors", p.id)); await loadAll(); listTeam(); });
}

/* ================= PUBLISH ================= */async function publishView() {
  let meta = null;
  try { const s = await getDoc(doc(db, "meta", "content")); meta = s.exists() ? s.data() : null; } catch (e) { /* ignore */ }
  const when = meta && meta.updated && meta.updated.toDate ? meta.updated.toDate().toLocaleString() : "never";
  adm.innerHTML = `<h1>Publish</h1>
    <div class="card"><p><strong>Published version:</strong> ${esc(meta ? meta.version : "none")} · <strong>Last published:</strong> ${esc(when)}${meta && meta.by ? ` by ${esc(meta.by)}` : ""}</p>
      <p>Saving an item updates Firestore straight away, but phones only download content when the published version number goes up. Press this when a batch of edits is ready.</p>
      <div class="btn-row"><button class="btn" id="pub">Publish update to all phones</button></div><div id="pmsg"></div></div>
    <div class="card"><h2 style="margin-top:0">Firestore contents</h2>
      <p>${data.modules.length} modules (${data.modules.filter((m) => m.hidden).length} hidden) · ${data.questions.length} questions · ${data.pathways.length} pathways · ${data.references.length} references · ${data.pearls.length} pearls · ${data.about.length} About sections · ${data.contributors.length} team members</p></div>
    <div class="card"><h2 style="margin-top:0">Import starter references, pearls and About page</h2>
      <p>Copies the ${SEED.references.length} bundled references (with AMA citations and categories), ${SEED.pearls.length} pearls and ${SEED.about.length} About-page sections into Firestore. Modules, questions and pathways are not touched. Items with the same ID are overwritten.</p>
      <div class="btn-row"><button class="btn secondary" id="impRefs">Import starter references, pearls and About page</button></div><div id="rmsg"></div></div>
    <div class="card"><h2 style="margin-top:0">Import starter content</h2>
      <p>Copies the ${SEED.modules.length} modules, ${SEED.quiz.length} questions and ${SEED.algorithms.length} pathways bundled with the website into Firestore. Use this once, when Firestore is empty. Items with the same ID are overwritten.</p>
      <p class="muted"><strong>Starter modules:</strong> ${SEED.modules.map((m) => esc(m.title)).join(" · ")}</p>
      <div class="btn-row"><button class="btn secondary" id="imp">Import starter content</button></div><div id="imsg"></div></div>`;
  $("#pub").onclick = async () => {
    try { await setDoc(doc(db, "meta", "content"), { version: increment(1), updated: serverTimestamp(), by: me }, { merge: true }); publishView(); }
    catch (e) { $("#pmsg").innerHTML = `<span class="err">${esc(e.message)}</span>`; }
  };
  twoTap($("#impRefs"), data.references.length || data.about.length ? "Already has some. Tap again to overwrite matching IDs" : "Tap again to import", async () => {
    try {
      const b = writeBatch(db), stamp = { updated: today(), updatedBy: me };
      SEED.references.forEach((r) => { const { id, ...rest } = r; b.set(doc(db, "references", id), plain({ text: "", url: "", note: "", cite: null, ...rest, hidden: false, ...stamp })); });
      SEED.about.forEach((s) => { const { id, ...rest } = s; b.set(doc(db, "about", id), plain({ ...rest, hidden: false, ...stamp })); });
      if (!data.pearlsBlocked) SEED.pearls.forEach((p) => { const { id, ...rest } = p; b.set(doc(db, "pearls", id), plain({ topic: "", tool: "", pmid: null, ...rest, hidden: false, ...stamp })); });
      await b.commit(); await loadAll();
      $("#rmsg").innerHTML = data.pearlsBlocked ? `<span class="err">References and About imported, but pearls were skipped: publish the updated Firestore rules first, reload, and import again.</span>` : `<span class="okmsg">Imported. Now press "Publish update to all phones".</span>`;
    } catch (e) { $("#rmsg").innerHTML = `<span class="err">${esc(e.message)}</span>`; }
  });
  twoTap($("#imp"), data.modules.length ? "Firestore already has content. Tap again to overwrite matching IDs" : "Tap again to import", async () => {
    try {
      const b = writeBatch(db), stamp = { updated: today(), updatedBy: me };
      SEED.modules.forEach((m, i) => { const { id, ...rest } = m; b.set(doc(db, "modules", id), plain({ ...rest, order: i, hidden: false, ...stamp })); });
      SEED.quiz.forEach((q, i) => { const { id, ...rest } = q; b.set(doc(db, "questions", id), plain({ ...rest, order: i, hidden: false, ...stamp })); });
      SEED.algorithms.forEach((a, i) => { const { id, ...rest } = a; b.set(doc(db, "pathways", id), plain({ ...rest, order: i, hidden: false, ...stamp })); });
      await b.commit(); await loadAll();
      $("#imsg").innerHTML = `<span class="okmsg">Imported. Now press "Publish update to all phones".</span>`;
    } catch (e) { $("#imsg").innerHTML = `<span class="err">${esc(e.message)}</span>`; }
  });
}
