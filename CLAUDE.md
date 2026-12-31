# Neurocritical Care Educational Toolkit: notes for Claude

Offline-capable educational web app (PWA) for neurocritical care learners (residents/fellows, nurses/APPs, attendings) in low-resource settings worldwide. Live at https://neuropeds1.github.io/ncc-educational-toolkit/ (GitHub Pages from `main`, repo root). Content editor: `admin.html`.

## Architecture
- Plain HTML/CSS/JS, **no framework and no build step**. Hash router in `js/app.js` (`#/module/id`, `#/tool/id`, `#/algo/id/node,node`, `#/quiz/key`, `#/search?q=`, `#/refs`, `#/saved`, `#/about`, `#/pearls`, `#/tools?g=group`).
- **Firestore is the source of truth for content**: collections `modules`, `questions`, `pathways`, `references`, `about`, `contributors`, `pearls`, plus `meta/content` (published version). Phones read it with the Firestore REST API (no SDK) in `js/content-sync.js`, only when `meta/content.version` goes up, and keep a copy on the device.
- `content/*.js` hold the **starter content**: the offline fallback and the seed that the editor's Publish tab imports. Changing these files does not change the live site until an editor re-imports and presses Publish.
- Calculators carry a `group` (set at the end of `js/calculators.js`) for the hub page and menu.
- Content types: a module with `kind: "case"` shows its sections in Initial H&P / Progress note / Rounds tabs (each section has `tab`: hp, progress, rounds, or empty for the intro). A pathway with `kind: "scenario"` is a scored branching case: steps carry `vitals`, options carry `feedback` and `score` (0–2). Pearls (`content/pearls.js`): one a day, in order, each linked to a module (`topic`) or calculator (`tool`).
- Information architecture (agreed with the India collaborator, Dec 2026): **Start here** (overview module, pearl of the day) → **the essentials** (3 case presentations: TBI, SAH, ischaemic stroke; the ICP crisis scenario; calculators and scales) → **more to learn** (topic modules, pathways, quiz). Keep the case list to these three unless the owner says otherwise.
- **Calculators are code** (`js/calculators.js`) and deliberately not editable from Firestore.
- `js/citations.js`: AMA formatting from PubMed esummary; reference library entries store `cite` fields filled by the editor's "Look up on PubMed".
- `js/analytics.js`: anonymous counter in `Stats/usage` (visits, time zones, section views, countries via geojs) and GA4 (signals and ad personalisation off). Notice-only tracking, disclosed in the first-launch notice and About page.
- `admin.html` + `js/admin.js`: Firebase JS SDK (gstatic) with Google sign-in; editors are listed in the Firestore `editors` collection (added in the Firebase console only). admin.html drops any service worker and cache-busts its scripts so imports never use stale starter content.
- `firebase/firestore.rules`: public read of content, editor-only writes, increment-only counter. After changing it, the owner must paste it into the Firebase console and press Publish.
- `sw.js`: cache-first offline cache. **Bump `VERSION` on every release.**

## Releasing
1. Edit, then `node --check` every changed JS file.
2. Bump `VERSION` in `sw.js`.
3. Commit and push to `main`; GitHub Pages deploys in about a minute. Do not push while a Pages build is queued.
4. If starter content changed, the owner re-imports it in the editor (Publish tab) and presses "Publish update to all phones".

## Content decisions (from the owner)
- Global audience: **no India-specific framing or content** in the app shell or the modules.
- References: full **AMA-style citations** with the PMID linked to PubMed (not bare PMIDs). Verify every PMID against PubMed before adding it.
- Everything new is labelled **Draft** until a faculty reviewer signs off (status "reviewed" needs reviewer name and date).
- Drug doses, units and calculators stay explicit; the disclaimer says to verify doses against the local formulary.
- Design: indigo `#1d2459`, marigold `#f4a300`, saffron `#d9480f`, cream `#fbf6ec`; Mukta font bundled in `fonts/`.
- No patient data entry anywhere in the app.

## Privacy and secrets
- The repo is public. Never commit personal emails, editor lists or patient data. The Firebase web config in `js/firebase-config.js` is public by design; access is controlled by the security rules.

## Work in progress
- Hindi language switcher: branch `i18n-hindi-wip` (paused by the owner). Remaining: `index.html` data-i18n attributes, language button and script tag; CSS; pass `tr` through `content-sync.js`; Hindi fields in the editor; a Hindi draft of one module.
