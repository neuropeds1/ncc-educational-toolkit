# Neurocritical Care Educational Toolkit (India)

An offline-capable web app (PWA) for residents and fellows, nurses and APPs, and consultants, built for Indian hospitals: low-end Android phones, patchy data, Indian lab units and Indian drug availability.

**Version 0.1.0 (2026-12-30). All clinical content is DRAFT pending faculty review.**

## What's in v0.1

| Section | Contents |
|---|---|
| Learn | 5 modules: severe TBI, aSAH, spontaneous ICH, status epilepticus, brainstem death certification in India (THOA) |
| Quiz | 15 MCQs (3 per module) with explanations and a PMID for each; progress is stored on the device; "review missed" mode |
| Tools | GCS (with VT), FOUR, ICH score, ABC/2, MAP/CPP, serum osmolality and osmolar gap (accepts **blood urea** as reported by Indian labs), AdroguÃ©â€“Madias sodium change, SAH grades (WFNS/Huntâ€“Hess/mFisher), status epilepticus weight-based doses |
| Pathways | ICP crisis (SIBICC tiers), status epilepticus (time-based, with an eclampsia branch), antithrombotic reversal in ICH |
| Other | Search across everything, bookmarks, 3 text sizes, dark mode, offline banner, first-launch disclaimer |

Design constraints: no framework, no build step, no external fonts or CDNs. The whole app is about 100 KB. No logins and no personal or patient data: everything is stored in the phone's browser storage only. This keeps the app outside most of the obligations of India's Digital Personal Data Protection Act 2023.

## Preview on this computer

Open `index.html` directly in a browser: everything works except offline caching.
To test offline and install behaviour, serve the folder over http, e.g. `npx serve .` (Node is installed) and open the printed address.

## Folder layout

```
index.html              app shell
css/app.css             all styles
js/app.js               router, quiz engine, pathway engine, search, bookmarks
js/calculators.js       calculator definitions and formulas
content/modules.js      topic modules          <- faculty edit here
content/quiz.js         question bank          <- faculty edit here
content/algorithms.js   pathways               <- faculty edit here
sw.js                   offline cache (bump VERSION on every release)
manifest.webmanifest    install metadata
icons/                  app icons
```

## Faculty review workflow

1. Each module has `status: "draft"`. Draft pages show a yellow "Draft: pending review" label.
2. The reviewer reads the module in the app and checks every statement marked **VERIFY**. These are India-specific statements (drug availability, THOA rules, local regimens) that were not drawn from the cited guideline.
3. After sign-off, set `status: "reviewed"`, `reviewer: "Dr X, DM"` and `reviewed: "YYYY-MM-DD"` in `content/modules.js`. The label turns green, and the About page counts reviewed modules.
4. Bump `VERSION` in `sw.js` so installed copies update.

### Adding content
- **Module:** copy an existing object in `content/modules.js`; give it a unique `id`.
- **Question:** add to `content/quiz.js`; `topic` must equal a module `id`; `answer` is the 0-based index of the correct option.
- **Pathway:** add nodes in `content/algorithms.js`; every `next` must name a node in the same pathway.

## Formulas (for reviewer checking)

| Tool | Formula |
|---|---|
| MAP | (SBP + 2 Ã— DBP) / 3 |
| CPP | MAP âˆ’ ICP |
| ABC/2 | A Ã— B Ã— C / 2 (cm â†’ mL); C = weighted slice count Ã— slice thickness (Kothari 1996) |
| Osmolality | 2 Ã— Na + glucose (mg/dL) / 18 + BUN (mg/dL) / 2.8; blood urea is converted as BUN = urea / 2.14 |
| Osmolar gap | measured âˆ’ calculated; flagged when >10, alert when >20 |
| Na change per 1 L | (infusate Na + K âˆ’ serum Na) / (TBW + 1); TBW = weight Ã— 0.6 / 0.5 / 0.45 |
| ICH score | GCS 3â€“4 = 2, 5â€“12 = 1; volume â‰¥30 mL, IVH, infratentorial, age â‰¥80 = 1 each; mortality 0/13/26/72/97/100% (Hemphill 2001) |
| SE doses | Lorazepam 0.1 mg/kg (max 4); diazepam 0.15â€“0.2 mg/kg (max 10); midazolam IM 10 mg >40 kg, 5 mg 13â€“40 kg; levetiracetam 60 mg/kg (max 4500); fosphenytoin 20 mg PE/kg (max 1500); valproate 40 mg/kg (max 3000); phenytoin 20 mg/kg, uncapped, flagged VERIFY (AES 2016) |

The calculators were checked against 22 hand-worked cases before release.

## Deployment (same model as the EVD toolkit web version)

- Source: public GitHub repo `neuropeds1/ncc-educational-toolkit`
- Live site: GitHub Pages, served from the `main` branch root: https://neuropeds1.github.io/ncc-educational-toolkit/
- There is no build step: the files in this folder are the site.

**To release an update:** edit the files, bump `VERSION` in `sw.js`, then
`git add -A; git commit -m "..."; git push`. Pages republishes in about a minute.

**Usage counter (Firebase):** off until configured.
1. In the Firebase console, create a project (e.g. `ncc-educational-toolkit`), add a Web app, and create a Firestore database (production mode).
2. Paste the web config into `FIREBASE_CONFIG` in `js/analytics.js`.
3. Paste `firebase/firestore.rules` into Firestore > Rules and publish.
4. Counts appear in the Firestore document `Stats/usage`: `count` (app opens), `tz` (by time zone) and `views` (by section).

**Renaming later:** the visible name is in `index.html`, `manifest.webmanifest` and the About page. Renaming the repo changes the web address, and old github.io links are not redirected. Rename before sharing widely, or move to a custom domain.

## Sources
Every module lists its sources with PubMed links. All PMIDs were checked against PubMed on 2026-12-30.
