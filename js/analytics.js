/*
  ANONYMOUS USAGE COUNTER (Firebase Firestore), modelled on the EVD toolkit's visitor counter.
  ------------------------------------------------------------------------------------------
  Off until FIREBASE_CONFIG is filled in. Counts are written to one document, Stats/usage:
    count      app opens (once per browser session)
    tz.<zone>  app opens by device time zone (e.g. Asia/Kolkata), with no IP lookup service
    views.<x>  page views by section (module_tbi, tool_gcs, algo_icp, quiz_se ...), once per session
  Nothing identifies a person. It fails silently when offline or blocked.
*/
(function () {
  "use strict";
  // Paste the web app config from Firebase console > Project settings > Your apps.
  const FIREBASE_CONFIG = null;
  /* Example:
  const FIREBASE_CONFIG = {
    apiKey: "...", authDomain: "ncc-educational-toolkit.firebaseapp.com", projectId: "ncc-educational-toolkit",
    storageBucket: "ncc-educational-toolkit.firebasestorage.app", messagingSenderId: "...", appId: "..."
  };
  */
  window.NCC = window.NCC || {};
  NCC.track = function () {};
  if (!FIREBASE_CONFIG || !location.protocol.startsWith("http") || location.hostname === "127.0.0.1" || location.hostname === "localhost") return;

  const SDK = "https://www.gstatic.com/firebasejs/10.14.1/";
  let ready = null;
  function load() {
    if (!ready) {
      ready = Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-firestore.js")]).then(([appMod, fs]) => {
        const app = appMod.initializeApp(FIREBASE_CONFIG);
        return { fs, ref: fs.doc(fs.getFirestore(app), "Stats", "usage") };
      });
    }
    return ready;
  }
  function seen(key) {
    try { if (sessionStorage.getItem("ncc.t." + key)) return true; sessionStorage.setItem("ncc.t." + key, "1"); } catch (e) { /* ignore */ }
    return false;
  }
  function write(data) {
    if (!navigator.onLine) return;
    load().then(({ fs, ref }) => fs.setDoc(ref, data(fs.increment), { merge: true })).catch(() => {});
  }

  // App open
  if (!seen("open")) {
    let tz = "unknown";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "unknown"; } catch (e) { /* ignore */ }
    write((inc) => ({ count: inc(1), tz: { [tz]: inc(1) } }));
  }

  // Section views: called by app.js on each route
  NCC.track = function (type, id) {
    if (!["module", "tool", "algo", "quiz"].includes(type) || !id) return;
    const key = (type + "_" + id).replace(/[^a-z0-9_]/gi, "");
    if (seen(key)) return;
    write((inc) => ({ views: { [key]: inc(1) } }));
  };
})();
