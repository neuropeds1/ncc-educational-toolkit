/*
  CONTENT SYNC: Firestore is the source of truth for modules, questions, pathways, references and the About page.
  --------------------------------------------------------------------------------
  - On load, use the copy saved on this device (if any) in place of the bundled content/*.js.
  - When online, read ONE document (meta/content). Only if its version number is newer,
    download the three collections, clean the HTML, save on the device, and refresh the screen.
  - Uses the Firestore REST API (no SDK download), which suits low-end phones and slow data.
  - Calculators are code (js/calculators.js) and are deliberately not editable from Firestore.
*/
(function () {
  "use strict";
  window.NCC = window.NCC || {};
  const KEY = "ncc.content";
  const cfg = window.NCC_FIREBASE;

  /* ---------- HTML cleaning: allow only formatting tags, no scripts/handlers ---------- */
  const OK_TAGS = new Set(["P", "BR", "UL", "OL", "LI", "STRONG", "B", "EM", "I", "SUB", "SUP", "SMALL", "H3", "H4",
    "TABLE", "THEAD", "TBODY", "TR", "TH", "TD", "DIV", "SPAN", "A", "DETAILS", "SUMMARY", "MARK"]);
  const OK_CLASS = /^(callout|pearl|warn|india|draft|tag|table-wrap|muted)$/;
  function clean(html) {
    if (typeof html !== "string" || !html) return "";
    if (typeof DOMParser === "undefined") return html.replace(/<[^>]*>/g, "");
    const doc = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html");
    (function walk(el) {
      [...el.children].forEach((c) => {
        if (!OK_TAGS.has(c.tagName)) { c.replaceWith(...(["SCRIPT", "STYLE", "IFRAME", "OBJECT", "EMBED"].includes(c.tagName) ? [] : c.childNodes)); return; }
        [...c.attributes].forEach((a) => {
          const n = a.name.toLowerCase();
          if (n === "class") { c.setAttribute("class", a.value.split(/\s+/).filter((x) => OK_CLASS.test(x)).join(" ")); }
          else if (n === "href" && c.tagName === "A" && /^(#\/|https:\/\/)/.test(a.value.trim())) { /* keep */ }
          else if ((n === "colspan" || n === "rowspan") && /^\d+$/.test(a.value)) { /* keep */ }
          else c.removeAttribute(a.name);
        });
        if (c.tagName === "A" && /^https:/.test(c.getAttribute("href") || "")) { c.setAttribute("target", "_blank"); c.setAttribute("rel", "noopener"); }
        walk(c);
      });
    })(doc.body.firstChild);
    return doc.body.firstChild.innerHTML;
  }

  /* ---------- Firestore REST decoding ---------- */
  function dec(v) {
    if (v == null) return null;
    if ("stringValue" in v) return v.stringValue;
    if ("integerValue" in v) return Number(v.integerValue);
    if ("doubleValue" in v) return v.doubleValue;
    if ("booleanValue" in v) return v.booleanValue;
    if ("nullValue" in v) return null;
    if ("timestampValue" in v) return v.timestampValue;
    if ("arrayValue" in v) return (v.arrayValue.values || []).map(dec);
    if ("mapValue" in v) return decFields(v.mapValue.fields || {});
    return null;
  }
  function decFields(f) { const o = {}; Object.keys(f).forEach((k) => (o[k] = dec(f[k]))); return o; }
  const base = cfg ? `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/(default)/documents` : "";
  async function getDoc(path) {
    const r = await fetch(`${base}/${path}?key=${cfg.apiKey}`, { cache: "no-store" });
    if (r.status === 404) return null;
    if (!r.ok) throw new Error("HTTP " + r.status);
    return decFields((await r.json()).fields || {});
  }
  async function listDocs(coll) {
    const out = []; let token = "";
    do {
      const r = await fetch(`${base}/${coll}?pageSize=300&key=${cfg.apiKey}${token ? "&pageToken=" + token : ""}`, { cache: "no-store" });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const j = await r.json();
      (j.documents || []).forEach((d) => out.push(Object.assign(decFields(d.fields || {}), { id: d.name.split("/").pop() })));
      token = j.nextPageToken || "";
    } while (token);
    return out;
  }

  /* ---------- shape + clean what came from Firestore ---------- */
  const byOrder = (a, b) => (a.order ?? 999) - (b.order ?? 999) || String(a.id).localeCompare(String(b.id));
  function shape(mods, qs, paths) {
    const modules = mods.filter((m) => !m.hidden).sort(byOrder).map((m) => ({
      id: m.id, kind: m.kind === "case" ? "case" : "", group: m.group || "Topics", title: m.title || m.id, short: m.short || "", audience: m.audience || [],
      status: m.status === "reviewed" ? "reviewed" : "draft", reviewer: m.reviewer || null, reviewed: m.reviewed || null, updated: m.updated || "",
      related: { algo: (m.related && m.related.algo) || [], tools: (m.related && m.related.tools) || [], quiz: (m.related && m.related.quiz) || m.id },
      sections: (m.sections || []).map((s) => ({ h: s.h || "", html: clean(s.html), tab: ["hp", "progress", "rounds"].includes(s.tab) ? s.tab : "" })),
      refs: (m.refs || []).map((r) => ({ pmid: r.pmid ? String(r.pmid) : null, text: r.text || "" }))
    }));
    const quiz = qs.filter((q) => !q.hidden && Array.isArray(q.options) && q.options.length >= 2 && q.answer >= 0 && q.answer < q.options.length)
      .sort(byOrder).map((q) => ({ id: q.id, topic: q.topic, stem: q.stem || "", options: q.options.map(String), answer: q.answer, explain: q.explain || "", pmid: q.pmid ? String(q.pmid) : null }));
    const algorithms = paths.filter((a) => !a.hidden && a.nodes && a.nodes[a.start]).sort(byOrder).map((a) => {
      const nodes = {};
      Object.keys(a.nodes).forEach((k) => {
        const n = a.nodes[k] || {};
        nodes[k] = { title: n.title || k, html: clean(n.html), options: (n.options || []).filter((o) => o && a.nodes[o.next]).map((o) => ({ label: o.label || "", next: o.next, feedback: o.feedback ? String(o.feedback) : "", score: Number(o.score) || 0 })) };
        if (n.vitals && typeof n.vitals === "object") { const v = {}; ["icp", "cpp", "map", "hr", "spo2", "etco2", "temp", "na", "pupils"].forEach((x) => { if (n.vitals[x] != null && n.vitals[x] !== "") v[x] = String(n.vitals[x]).slice(0, 40); }); nodes[k].vitals = v; }
        if (!nodes[k].options.length) delete nodes[k].options;
      });
      return { id: a.id, kind: a.kind === "scenario" ? "scenario" : "", title: a.title || a.id, module: a.module || "", short: a.short || "", status: a.status === "reviewed" ? "reviewed" : "draft", pmid: a.pmid ? String(a.pmid) : null, start: a.start, nodes };
    });
    return { modules, quiz, algorithms };
  }
  const str = (v) => (v == null ? "" : String(v));
  function shapeRefs(list) {
    return list.filter((r) => !r.hidden && (r.pmid || r.text)).sort(byOrder).map((r) => {
      const c = r.cite || null;
      return {
        id: r.id, pmid: r.pmid ? str(r.pmid).replace(/\D/g, "") || null : null, category: str(r.category) || "Other", order: r.order ?? 999,
        text: str(r.text), note: str(r.note), url: /^https:\/\//.test(str(r.url)) ? str(r.url) : "",
        cite: c && c.title ? { authors: (c.authors || []).map(str), title: str(c.title), journal: str(c.journal), year: str(c.year), volume: str(c.volume), issue: str(c.issue), pages: str(c.pages), doi: str(c.doi) } : null
      };
    });
  }
  function shapeAbout(list) {
    return list.filter((s) => !s.hidden).sort(byOrder).map((s) => ({ id: s.id, h: str(s.h), html: clean(s.html) }));
  }
  function shapeTeam(list) {
    const num = (v) => (v === "" || v == null || !isFinite(Number(v)) ? null : Number(v));
    return list.filter((p) => !p.hidden && p.name).sort(byOrder).map((p) => ({
      id: p.id, name: str(p.name), credentials: str(p.credentials), role: str(p.role), affiliation: str(p.affiliation),
      city: str(p.city), country: str(p.country), lat: num(p.lat), lng: num(p.lng)
    }));
  }
  function shapePearls(list) {
    return list.filter((p) => !p.hidden && p.text).sort(byOrder).map((p) => ({
      id: p.id, text: str(p.text), topic: str(p.topic), tool: str(p.tool), pmid: p.pmid ? str(p.pmid).replace(/\D/g, "") || null : null, status: str(p.status) || "draft"
    }));
  }
  // References, About and the team are optional: if they are missing or not readable yet, keep the bundled copies.
  const optional = (coll) => listDocs(coll).catch(() => null);

  function apply(c) {
    if (!c || !c.modules || !c.modules.length) return false;
    NCC.modules = c.modules; NCC.quiz = c.quiz || []; NCC.algorithms = c.algorithms || [];
    if (c.references && c.references.length) NCC.references = c.references;
    if (c.about && c.about.length) NCC.about = c.about;
    if (c.team) NCC.team = c.team;
    if (c.pearls && c.pearls.length) NCC.pearls = c.pearls;
    NCC.contentVersion = c.version || 0;
    return true;
  }

  // 1) Saved copy from an earlier sync replaces the bundled content straight away.
  try { const saved = JSON.parse(localStorage.getItem(KEY) || "null"); apply(saved); } catch (e) { /* ignore */ }
  NCC.contentVersion = NCC.contentVersion || 0;
  NCC.contentSource = NCC.contentVersion ? "firestore" : "bundled";

  // 2) Check for a newer published version; cb() is called if content changed.
  NCC.syncContent = async function (cb) {
    if (!cfg || !navigator.onLine || !location.protocol.startsWith("http")) return;
    try {
      const meta = await getDoc("meta/content");
      const v = meta && Number(meta.version);
      if (!v || v <= NCC.contentVersion) return;
      const [mods, qs, paths, refs, ab, team, pearls] = await Promise.all([listDocs("modules"), listDocs("questions"), listDocs("pathways"), optional("references"), optional("about"), optional("contributors"), optional("pearls")]);
      const c = shape(mods, qs, paths);
      if (refs && refs.length) c.references = shapeRefs(refs);
      if (ab && ab.length) c.about = shapeAbout(ab);
      if (team) c.team = shapeTeam(team);
      if (pearls && pearls.length) c.pearls = shapePearls(pearls);
      c.version = v;
      if (!apply(c)) return;
      NCC.contentSource = "firestore";
      try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) { /* storage full: still use it this session */ }
      if (cb) cb(v);
    } catch (e) { /* offline, blocked or not set up yet: keep what we have */ }
  };
  NCC.cleanHtml = clean;
})();
