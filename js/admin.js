/*
  CONTENT EDITOR for the Neurocritical Care Educational Toolkit.
  - Google sign-in; only people listed in the Firestore "editors" collection can save (enforced by security rules).
  - Edits modules, questions and pathways stored in Firestore.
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
const data = { modules: [], questions: [], pathways: [] };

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
  for (const c of ["modules", "questions", "pathways"]) {
    const s = await getDocs(collection(db, c));
    data[c] = s.docs.map((d) => Object.assign({ id: d.id }, d.data())).sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.id.localeCompare(b.id));
  }
}
$("#tabs").addEventListener("click", (e) => {
  const b = e.target.closest("button[data-tab]"); if (!b) return;
  tab = b.dataset.tab;
  document.querySelectorAll("#tabs button").forEach((x) => x.classList.toggle("on", x === b));
  show();
});
function show() { ({ modules: listModules, questions: listQuestions, pathways: listPathways, publish: publishView })[tab](); window.scrollTo(0, 0); }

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
    <ul class="alist">${data.modules.map((m) => `<li><span class="t"><b>${esc(m.title)}</b><small class="muted">${esc(m.group || "Topics")} · ${esc(m.id)} · updated ${esc(m.updated || "")}</small></span>${chip(m)}<button class="btn small secondary" data-edit="${esc(m.id)}">Edit</button></li>`).join("")}</ul>`;
  $("#new").onclick = () => editModule(null);
  adm.querySelectorAll("[data-edit]").forEach((b) => (b.onclick = () => editModule(data.modules.find((m) => m.id === b.dataset.edit))));
}

const SNIPS = {
  "Key points": `<div class="callout pearl"><span class="tag">Key points</span><ul>\n  <li>...</li>\n</ul></div>`,
  "India context": `<div class="callout india"><span class="tag">India context · VERIFY</span>\n  <p>...</p>\n</div>`,
  "Warning": `<div class="callout warn"><span class="tag">Safety</span>\n  <p>...</p>\n</div>`,
  "Bullet list": `<ul>\n  <li>...</li>\n  <li>...</li>\n</ul>`,
  "Table": `<div class="table-wrap"><table>\n  <tr><th>Heading</th><th>Heading</th></tr>\n  <tr><td>...</td><td>...</td></tr>\n</table></div>`,
  "Link to tool": `<a href="#/tool/gcs">GCS calculator</a>`
};
function sectionHtml(s, i) {
  return `<div class="sect" data-sec="${i}">
    <div class="two"><div class="f"><label>Section heading</label><input type="text" class="sh" value="${esc(s.h)}"></div></div>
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
      title: $("#mtitle").value.trim(), short: $("#mshort").value.trim(), group: $("#mgroup").value.trim() || "Topics",
      audience: list($("#maud").value), order: Number($("#morder").value) || 0, hidden: $("#mhidden").checked,
      status, reviewer: reviewer || null, reviewed: reviewed || null,
      related: { tools: [...adm.querySelectorAll(".rtool:checked")].map((x) => x.value), algo: [...adm.querySelectorAll(".ralgo:checked")].map((x) => x.value), quiz: id },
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
      <div class="f"><label>Order</label><input type="number" id="porder" value="${esc(a.order ?? 0)}"></div>
      <div class="f"><label>Visibility</label><div class="checks"><label><input type="checkbox" id="phidden" ${a.hidden ? "checked" : ""}> Hidden</label></div></div>
    </div>
    <div class="f"><label>One-line summary</label><input type="text" id="pshort" value="${esc(a.short)}"></div>
    <div class="f"><label>Steps (JSON). Each step: "title", "html", and optional "options": [{"label": "...", "next": "stepId"}]. A step with no options is an end point.</label>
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
    save("pathways", id, { title: $("#ptitle").value.trim(), short: $("#pshort").value.trim(), module: $("#pmod").value, status: $("#pstatus").value, pmid: $("#ppmid").value.trim() || null, start: v.start, order: Number($("#porder").value) || 0, hidden: $("#phidden").checked, nodes: v.nodes }, msg);
  };
  if (!isNew) twoTap($("#del"), "Tap again to delete permanently", async () => { await deleteDoc(doc(db, "pathways", a.id)); await loadAll(); listPathways(); });
}

/* ================= PUBLISH ================= */
async function publishView() {
  let meta = null;
  try { const s = await getDoc(doc(db, "meta", "content")); meta = s.exists() ? s.data() : null; } catch (e) { /* ignore */ }
  const when = meta && meta.updated && meta.updated.toDate ? meta.updated.toDate().toLocaleString() : "never";
  adm.innerHTML = `<h1>Publish</h1>
    <div class="card"><p><strong>Published version:</strong> ${esc(meta ? meta.version : "none")} · <strong>Last published:</strong> ${esc(when)}${meta && meta.by ? ` by ${esc(meta.by)}` : ""}</p>
      <p>Saving an item updates Firestore straight away, but phones only download content when the published version number goes up. Press this when a batch of edits is ready.</p>
      <div class="btn-row"><button class="btn" id="pub">Publish update to all phones</button></div><div id="pmsg"></div></div>
    <div class="card"><h2 style="margin-top:0">Firestore contents</h2>
      <p>${data.modules.length} modules (${data.modules.filter((m) => m.hidden).length} hidden) · ${data.questions.length} questions · ${data.pathways.length} pathways</p></div>
    <div class="card"><h2 style="margin-top:0">Import starter content</h2>
      <p>Copies the ${SEED.modules.length} modules, ${SEED.quiz.length} questions and ${SEED.algorithms.length} pathways bundled with the website into Firestore. Use this once, when Firestore is empty. Items with the same ID are overwritten.</p>
      <div class="btn-row"><button class="btn secondary" id="imp">Import starter content</button></div><div id="imsg"></div></div>`;
  $("#pub").onclick = async () => {
    try { await setDoc(doc(db, "meta", "content"), { version: increment(1), updated: serverTimestamp(), by: me }, { merge: true }); publishView(); }
    catch (e) { $("#pmsg").innerHTML = `<span class="err">${esc(e.message)}</span>`; }
  };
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
