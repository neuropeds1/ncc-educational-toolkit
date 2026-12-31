/*
  CITATIONS (AMA style)
  ---------------------
  - The reference library lives in Firestore ("references" collection). Each entry has a PMID, a category,
    and the citation details, which the content editor fills in from PubMed with one click.
  - Phones receive the library with the normal content sync, so citations show offline.
  - Any PMID used in content but not yet in the library is looked up from PubMed once and saved on the device.
  - NCC.citeHtml(pmid, fallbackText) returns the formatted reference for display.
*/
(function () {
  "use strict";
  const root = typeof window !== "undefined" ? window : globalThis;
  const NCC = (root.NCC = root.NCC || {});
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- PubMed esummary record -> citation fields ---------- */
  const SUFFIX = { "2nd": "II", "3rd": "III", "4th": "IV", "5th": "V" };
  function fixAuthor(n) { return String(n).replace(/\s(2nd|3rd|4th|5th)$/, (m, s) => " " + SUFFIX[s]); }
  function fullPages(p) {
    // AMA gives full page ranges: 1581-9 -> 1581-1589; e282-e361 unchanged
    return String(p || "").replace(/;\s*discussion.*$/i, "").trim().replace(/^(\D*)(\d+)-(\d+)$/, (m, pre, a, b) => (b.length < a.length ? `${pre}${a}-${a.slice(0, a.length - b.length)}${b}` : m));
  }
  NCC.citeFromSummary = function (s) {
    if (!s || !s.title) return null;
    const doiId = (s.articleids || []).find((x) => x.idtype === "doi");
    const doi = doiId ? doiId.value : (String(s.elocationid || "").match(/doi:\s*(\S+)/) || [])[1] || "";
    return {
      authors: (s.authors || []).filter((a) => a.authtype !== "CollectiveName" || a.name).map((a) => fixAuthor(a.name)),
      title: String(s.title).trim(),
      journal: s.source || s.fulljournalname || "",
      year: (String(s.pubdate || s.epubdate || "").match(/\d{4}/) || [""])[0],
      volume: s.volume || "", issue: s.issue || "", pages: fullPages(s.pages), doi
    };
  };

  /* ---------- citation fields -> AMA HTML ---------- */
  NCC.ama = function (c) {
    if (!c || !c.title) return "";
    const a = c.authors || [];
    const who = a.length > 6 ? a.slice(0, 3).join(", ") + ", et al" : a.join(", ");
    const title = /[.?!]$/.test(c.title) ? c.title : c.title + ".";
    let where = c.year || "";
    if (c.volume) where += `;${c.volume}${c.issue ? `(${c.issue})` : ""}`;
    if (c.pages) where += `:${c.pages}`;
    if (!c.volume && !c.pages && c.year) where = `Published online ${c.year}`;
    return `${who ? esc(who) + ". " : ""}${esc(title)} <i>${esc(c.journal)}</i>. ${esc(where)}.${c.doi ? ` doi:${esc(c.doi)}` : ""}`;
  };

  /* ---------- library: Firestore/bundled references + PubMed look-ups saved on this device ---------- */
  const KEY = "ncc.cites";
  let fetched = {};
  try { fetched = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { fetched = {}; }
  function lib(pmid) {
    const r = (NCC.references || []).find((x) => x.pmid === String(pmid));
    if (r && r.cite && r.cite.title) return r.cite;
    return fetched[pmid] || null;
  }
  NCC.citeFor = lib;
  const pmLink = (p) => `<a class="pmid" href="https://pubmed.ncbi.nlm.nih.gov/${esc(p)}/" target="_blank" rel="noopener">PMID: ${esc(p)}</a>`;
  NCC.pmidLink = pmLink;

  // Formatted reference: AMA text + PMID link. Unknown PMIDs are marked for a background PubMed look-up.
  NCC.citeHtml = function (pmid, fallback) {
    if (!pmid) return esc(fallback || "");
    const c = lib(pmid);
    const body = c ? NCC.ama(c) : esc(fallback || "");
    return `<span class="cite" data-pmid="${esc(pmid)}"${c ? "" : " data-pending"}>${body}</span> ${pmLink(pmid)}`;
  };

  // Look up any pending PMIDs on screen (one batched request), then fill them in place.
  NCC.fillCites = function (el) {
    if (!el || !navigator.onLine || !location.protocol.startsWith("http")) return;
    const spans = [...el.querySelectorAll(".cite[data-pending]")];
    const ids = [...new Set(spans.map((s) => s.dataset.pmid).filter((p) => /^\d{1,9}$/.test(p)))].slice(0, 100);
    if (!ids.length) return;
    fetch(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&retmode=json&tool=ncc-toolkit&id=${ids.join(",")}`)
      .then((r) => r.json()).then((d) => {
        const res = (d && d.result) || {};
        ids.forEach((id) => { const c = NCC.citeFromSummary(res[id]); if (c) fetched[id] = c; });
        try { localStorage.setItem(KEY, JSON.stringify(fetched)); } catch (e) { /* ignore */ }
        spans.forEach((s) => { const c = fetched[s.dataset.pmid]; if (c && s.isConnected) { s.innerHTML = NCC.ama(c); s.removeAttribute("data-pending"); } });
      }).catch(() => {});
  };

  // Deterministic colour per category name (as in the EVD toolkit), from the toolkit palette.
  const PAL = ["#1d2459", "#d9480f", "#2b7a5b", "#7a3e9d", "#8a5a00", "#1f6f8b", "#c2255c", "#4c566a"];
  NCC.categoryColor = function (name) {
    let h = 0; const s = String(name || "");
    for (let i = 0; i < s.length; i++) h = s.charCodeAt(i) + ((h << 5) - h);
    return PAL[Math.abs(h) % PAL.length];
  };
})();
