/*
  USAGE MEASUREMENT
  -----------------
  1) Visit counter (always on, anonymous): Firestore document Stats/usage via REST increments.
       count      app opens (once per browser session)
       tz.<zone>  opens by device time zone (no IP lookup)
       views.<x>  section views (module_tbi, tool_gcs, ...), once per session
  2) Engagement analytics (notice-only, disclosed in the first-launch notice and About page):
       - country: a one-time lookup of the visitor's country (get.geojs.io, like the EVD toolkit),
         added to the de-duplicated list Stats/usage.countries
       - Google Analytics 4 (needs measurementId in js/firebase-config.js), page views per screen,
         with Google signals and ad personalisation turned off
  NCC.getStats() returns { visits, countries, updated } for the home-page footer.
*/
(function () {
  "use strict";
  window.NCC = window.NCC || {};
  NCC.track = function () {};
  NCC.pageview = function () {};
  NCC.getStats = function () { return Promise.resolve(null); };
  const cfg = window.NCC_FIREBASE;
  const live = cfg && location.protocol.startsWith("http") && location.hostname !== "127.0.0.1" && location.hostname !== "localhost";
  if (!cfg) return;

  const root = `projects/${cfg.projectId}/databases/(default)/documents`;
  const api = `https://firestore.googleapis.com/v1/${root}`;
  const usage = `${root}/Stats/usage`;
  const quote = (k) => "`" + String(k).replace(/[`\\]/g, "") + "`"; // map keys may contain "/" (time zones)
  const ss = {
    seen(key) { try { if (sessionStorage.getItem("ncc.t." + key)) return true; sessionStorage.setItem("ncc.t." + key, "1"); } catch (e) { /* ignore */ } return false; }
  };

  function commit(transforms) {
    if (!live || !navigator.onLine) return Promise.resolve();
    const body = { writes: [{ transform: { document: usage, fieldTransforms: transforms } }] };
    return fetch(`https://firestore.googleapis.com/v1/${root}:commit?key=${cfg.apiKey}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive: true
    }).catch(() => {});
  }
  const inc = (p) => ({ fieldPath: p, increment: { integerValue: "1" } });

  /* ---------- 1) anonymous visit counter ---------- */
  if (!ss.seen("open")) {
    let tz = "unknown";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "unknown"; } catch (e) { /* ignore */ }
    commit([inc("count"), inc("tz." + quote(tz))]);
  }
  NCC.track = function (type, id) {
    if (!["module", "tool", "algo", "quiz"].includes(type) || !id) return;
    const key = (type + "_" + id).replace(/[^a-z0-9_]/gi, "");
    if (!ss.seen(key)) commit([inc("views." + key)]);
  };

  /* ---------- 2a) country (once per device) ---------- */
  function recordCountry() {
    if (!live) return;
    try { if (localStorage.getItem("ncc.countryDone")) return; } catch (e) { return; }
    fetch("https://get.geojs.io/v1/ip/country.json").then((r) => r.json()).then((d) => {
      const c = d && /^[A-Z]{2}$/.test(d.country) ? d.country : null;
      if (!c) return;
      return commit([{ fieldPath: "countries", appendMissingElements: { values: [{ stringValue: c }] } }])
        .then(() => { try { localStorage.setItem("ncc.countryDone", "1"); } catch (e) { /* ignore */ } });
    }).catch(() => {});
  }

  /* ---------- 2b) Google Analytics 4 ---------- */
  let gaOn = false;
  function startGA() {
    if (gaOn || !live || !cfg.measurementId || !navigator.onLine) return;
    gaOn = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag("js", new Date());
    gtag("config", cfg.measurementId, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(cfg.measurementId);
    document.head.appendChild(s);
  }
  NCC.pageview = function (title) {
    if (!gaOn) return;
    gtag("event", "page_view", { page_title: title, page_location: location.href, page_path: location.pathname + location.hash });
  };
  startGA(); recordCountry();

  /* ---------- footer stats (public aggregate numbers) ---------- */
  NCC.getStats = async function () {
    const KEY = "ncc.stats";
    let cached = null;
    try { cached = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { /* ignore */ }
    // Re-read at most every 10 minutes; a failed read is never cached.
    if (cached && cached.at && Date.now() - cached.at < 6e5 && cached.visits) return cached;
    if (!navigator.onLine || !location.protocol.startsWith("http")) return cached;
    try {
      const [u, m] = await Promise.all([
        fetch(`${api}/Stats/usage?key=${cfg.apiKey}`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)),
        fetch(`${api}/meta/content?key=${cfg.apiKey}`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null))
      ]);
      if (!u || !u.fields) return cached && cached.visits ? cached : null;
      const f = u.fields;
      const stats = {
        visits: f.count ? Number(f.count.integerValue || 0) : 0,
        countries: ((f.countries && f.countries.arrayValue && f.countries.arrayValue.values) || []).map((v) => v.stringValue).filter(Boolean),
        updated: m && m.fields && m.fields.updated ? m.fields.updated.timestampValue : null,
        at: Date.now()
      };
      const s = JSON.stringify(stats);
      try { localStorage.setItem(KEY, s); } catch (e) { /* ignore */ }
      return stats;
    } catch (e) { return cached; }
  };
})();
