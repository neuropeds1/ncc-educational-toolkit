# Neurocritical Care Educational Toolkit (India)

An offline-capable web app (PWA) for residents and fellows, nurses and APPs, and consultants, built for Indian hospitals: low-end Android phones, patchy data, Indian lab units and Indian drug availability.

**Version 0.3.0. All clinical content is DRAFT pending faculty review.**

Live site: https://neuropeds1.github.io/ncc-educational-toolkit/ · Content editor: https://neuropeds1.github.io/ncc-educational-toolkit/admin.html

## What's in it

| Section | Contents |
|---|---|
| Learn | 5 modules: severe TBI, aSAH, spontaneous ICH, status epilepticus, brainstem death certification in India (THOA) |
| Quiz | 15 MCQs with explanations and PMIDs; progress on the device; "review missed"; question of the day |
| Tools | GCS (with VT), FOUR, ICH score, ABC/2, MAP/CPP, serum osmolality and gap (accepts **blood urea**), Adrogué–Madias sodium change, SAH grades, status epilepticus doses |
| Pathways | ICP crisis (SIBICC tiers), status epilepticus (with an eclampsia branch), antithrombotic reversal in ICH |
| Layout | Like the EVD toolkit: a docked menu column on computers and tablets (≥900 px), a drawer plus bottom tabs on phones; home hub with tiles |

Design constraints: no framework and no build step. The Mukta font (SIL OFL) is bundled, so the app works offline. No logins and no personal or patient data for learners; the anonymous usage counts are described on the About page.

## How content is managed (Firestore)

The **framework is code** (this repository). The **content lives in Firestore**:

| Firestore collection | Holds | Who can write |
|---|---|---|
| `modules` | topic modules (title, group, sections, sources, review status) | editors |
| `questions` | quiz questions | editors |
| `pathways` | step-through algorithms | editors |
| `meta/content` | the **published version number** | editors |
| `editors` | one document per editor; document ID = their Google email | Firebase console only |
| `Stats/usage` | anonymous counters (visits, time zones, section views, countries); publicly readable totals for the home-page footer | the app (increment / append only) |

- **Editing:** open `admin.html`, sign in with Google (editors only), edit, then **Save**.
- **Publishing:** saved edits reach phones only after an editor presses **Publish → Publish update to all phones**. This raises the version number. Each phone checks that number (one small request) when it opens, and downloads content only when it has gone up. Phones keep the last copy for offline use.
- **Hidden items:** tick *Hidden* to work on a module, question or pathway before anyone sees it.
- **Safety:** HTML from Firestore is cleaned before display (no scripts, event handlers, styles or outside embeds).
- **Calculators are code** (`js/calculators.js`) and are deliberately not editable from Firestore: a typo in a formula or dose limit must go through code review.
- **Starter content:** `content/*.js` holds the original drafts. They are used for the one-time **Import starter content** (Publish tab) and as the fallback on a phone that has never been online. After the import, Firestore is the source of truth, so don't edit these files expecting the live site to change.

### Faculty review workflow
1. New and imported items are "Draft", shown with a yellow label in the toolkit.
2. The reviewer checks every statement marked **VERIFY**. These are India-specific points (drug availability, THOA rules, local regimens) that were not drawn from the cited guideline.
3. In the editor, set *Review status* to "Faculty reviewed" and enter the reviewer's name and the review date (both required). Save, then Publish.

## Formulas (for reviewer checking)

| Tool | Formula |
|---|---|
| MAP | (SBP + 2 × DBP) / 3 |
| CPP | MAP − ICP |
| ABC/2 | A × B × C / 2 (cm → mL); C = weighted slice count × slice thickness (Kothari 1996) |
| Osmolality | 2 × Na + glucose (mg/dL) / 18 + BUN (mg/dL) / 2.8; blood urea is converted as BUN = urea / 2.14 |
| Osmolar gap | measured − calculated; flagged when >10, alert when >20 |
| Na change per 1 L | (infusate Na + K − serum Na) / (TBW + 1); TBW = weight × 0.6 / 0.5 / 0.45 |
| ICH score | GCS 3–4 = 2, 5–12 = 1; volume ≥30 mL, IVH, infratentorial, age ≥80 = 1 each; mortality 0/13/26/72/97/100% (Hemphill 2001) |
| SE doses | Lorazepam 0.1 mg/kg (max 4); diazepam 0.15–0.2 mg/kg (max 10); midazolam IM 10 mg >40 kg, 5 mg 13–40 kg; levetiracetam 60 mg/kg (max 4500); fosphenytoin 20 mg PE/kg (max 1500); valproate 40 mg/kg (max 3000); phenytoin 20 mg/kg, uncapped, flagged VERIFY (AES 2016) |

The calculators were checked against 22 hand-worked cases.

## Folder layout

```text
index.html, css/app.css, js/app.js   the toolkit (framework)
js/calculators.js                    calculators (code, not Firestore)
js/firebase-config.js                the ONE place for the Firebase web config
js/content-sync.js                   reads content from Firestore (REST, no SDK), caches it on the phone
js/analytics.js                      anonymous counter (REST, increment only)
admin.html, js/admin.js              content editor (Google sign-in, editors only)
firebase/firestore.rules             security rules to paste into the Firebase console
content/*.js                         starter content and offline fallback
sw.js                                offline cache (bump VERSION on every code release)
fonts/                               Mukta (SIL Open Font License)
```

## Deployment (same model as the EVD toolkit web version)

- Source: public GitHub repo `neuropeds1/ncc-educational-toolkit`; GitHub Pages serves the `main` branch root. No build step.
- **Code release:** edit, bump `VERSION` in `sw.js`, then `git add -A; git commit -m "..."; git push`. Don't push again while a Pages build is still queued, because the push cancels it.
- **Content release:** no code change needed; use the editor and press Publish.

**Renaming:** the visible name is in `index.html`, `manifest.webmanifest` and `js/app.js` (APP). Renaming the repo changes the web address, and old github.io links are not redirected.

## Sources
Every module lists its sources with PubMed links. All PMIDs were checked against PubMed on 2026-12-30.
