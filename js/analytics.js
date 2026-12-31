/*
  ANONYMOUS USAGE COUNTER (Firestore), modelled on the EVD toolkit's visitor counter.
  --------------------------------------------------------------------------------
  Off until window.NCC_FIREBASE is set in js/firebase-config.js. Counts go to one document, Stats/usage:
    count      app opens (once per browser session)
    tz.<zone>  app opens by device time zone (e.g. Asia/Kolkata), with no IP lookup service
    views.<x>  page views by section (module_tbi, tool_gcs, algo_icp, quiz_se ...), once per session
  Uses the Firestore REST API with atomic increments (no SDK download). Nothing identifies a person.
  Fails silently when offline or blocked.
*/
(function () {
  "use strict";
  window.NCC = window.NCC || {};
  NCC.track = function () {};
  const cfg = window.NCC_FIREBASE;
  if (!cfg || !location.protocol.startsWith("http") || location.hostname === "127.0.0.1" || location.hostname === "localhost") return;

  const docName = `projects/${cfg.projectId}/databases/(default)/documents/Stats/usage`;
  const url = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/(default)/documents:commit?key=${cfg.apiKey}`;
  const quote = (k) => "`" + String(k).replace(/[`\\]/g, "") + "`"; // map keys may contain "/" (time zones)

  function bump(paths) {
    if (!navigator.onLine) return;
    const body = { writes: [{ transform: { document: docName, fieldTransforms: paths.map((p) => ({ fieldPath: p, increment: { integerValue: "1" } })) } }] };
    fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), keepalive: true }).catch(() => {});
  }
  function seen(key) {
    try { if (sessionStorage.getItem("ncc.t." + key)) return true; sessionStorage.setItem("ncc.t." + key, "1"); } catch (e) { /* ignore */ }
    return false;
  }

  if (!seen("open")) {
    let tz = "unknown";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "unknown"; } catch (e) { /* ignore */ }
    bump(["count", "tz." + quote(tz)]);
  }

  NCC.track = function (type, id) {
    if (!["module", "tool", "algo", "quiz"].includes(type) || !id) return;
    const key = (type + "_" + id).replace(/[^a-z0-9_]/gi, "");
    if (seen(key)) return;
    bump(["views." + key]);
  };
})();
