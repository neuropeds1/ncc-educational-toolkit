/*
  CALCULATORS
  -----------
  Each calculator declares its fields and a compute(v) function that returns
  { big, label, html, alert } or null while inputs are incomplete.
  Field types: "seg" (tap to choose one option), "num" (number box).
  All formulas are listed in README.md for reviewer checking.
*/
window.NCC = window.NCC || {};
(function () {
  const r1 = (x) => Math.round(x * 10) / 10;
  const r0 = (x) => Math.round(x);
  const yn = [ { v: 0, l: "No" }, { v: 1, l: "Yes" } ];

  NCC.calculators = [

  /* ---------------- GCS ---------------- */
  { id: "gcs", title: "Glasgow Coma Scale", short: "Eye, verbal, motor; intubated (VT) supported", module: "tbi", pmid: "4136544",
    fields: [
      { id: "e", type: "seg", stack: true, label: "Eye opening", options: [
        { v: 4, l: "4 Spontaneous" }, { v: 3, l: "3 To sound" }, { v: 2, l: "2 To pressure" }, { v: 1, l: "1 None" } ] },
      { id: "v", type: "seg", stack: true, label: "Verbal", options: [
        { v: 5, l: "5 Oriented" }, { v: 4, l: "4 Confused" }, { v: 3, l: "3 Words" }, { v: 2, l: "2 Sounds" }, { v: 1, l: "1 None" }, { v: "T", l: "T Intubated / tracheostomy" } ] },
      { id: "m", type: "seg", stack: true, label: "Motor (best response)", options: [
        { v: 6, l: "6 Obeys commands" }, { v: 5, l: "5 Localising" }, { v: 4, l: "4 Normal flexion (withdraws)" }, { v: 3, l: "3 Abnormal flexion" }, { v: 2, l: "2 Extension" }, { v: 1, l: "1 None" } ] }
    ],
    compute(v) {
      if (v.e == null || v.v == null || v.m == null) return null;
      if (v.v === "T") {
        const em = v.e + v.m;
        return { big: `${em}T`, label: `E${v.e} VT M${v.m}`,
          html: `<p>Verbal score cannot be assessed. Report the components and the motor score (best predictor). Severity bands below do not apply directly.</p>` };
      }
      const t = v.e + v.v + v.m;
      const sev = t <= 8 ? "Severe (3–8)" : t <= 12 ? "Moderate (9–12)" : "Mild (13–15)";
      return { big: t, label: `E${v.e} V${v.v} M${v.m} · ${sev}`, alert: t <= 8,
        html: t <= 8 ? `<p>GCS ≤8: assess airway protection. Record pupils.</p>` : "" };
    } },

  /* ---------------- FOUR ---------------- */
  { id: "four", title: "FOUR score", short: "Full Outline of UnResponsiveness, useful in intubated patients", module: "tbi", pmid: "16178024",
    fields: [
      { id: "e", type: "seg", stack: true, label: "Eye response", options: [
        { v: 4, l: "4 Eyelids open, tracking or blinking to command" }, { v: 3, l: "3 Eyelids open, not tracking" }, { v: 2, l: "2 Closed, open to loud voice" }, { v: 1, l: "1 Closed, open to pain" }, { v: 0, l: "0 Remain closed with pain" } ] },
      { id: "m", type: "seg", stack: true, label: "Motor response", options: [
        { v: 4, l: "4 Thumbs-up, fist, or peace sign" }, { v: 3, l: "3 Localising to pain" }, { v: 2, l: "2 Flexion to pain" }, { v: 1, l: "1 Extension to pain" }, { v: 0, l: "0 None, or generalised myoclonus status" } ] },
      { id: "b", type: "seg", stack: true, label: "Brainstem reflexes", options: [
        { v: 4, l: "4 Pupil and corneal reflexes present" }, { v: 3, l: "3 One pupil wide and fixed" }, { v: 2, l: "2 Pupil OR corneal reflexes absent" }, { v: 1, l: "1 Pupil AND corneal reflexes absent" }, { v: 0, l: "0 Pupil, corneal and cough reflexes absent" } ] },
      { id: "r", type: "seg", stack: true, label: "Respiration", options: [
        { v: 4, l: "4 Not intubated, regular breathing" }, { v: 3, l: "3 Not intubated, Cheyne–Stokes" }, { v: 2, l: "2 Not intubated, irregular" }, { v: 1, l: "1 Breathes above ventilator rate" }, { v: 0, l: "0 Breathes at ventilator rate, or apnoea" } ] }
    ],
    compute(v) {
      if ([v.e, v.m, v.b, v.r].some((x) => x == null)) return null;
      const t = v.e + v.m + v.b + v.r;
      return { big: `${t} / 16`, label: `E${v.e} M${v.m} B${v.b} R${v.r}`, alert: t <= 8,
        html: t === 0 ? `<p>A FOUR score of 0 should prompt evaluation for brainstem death (see the <a href="#/module/bsd">brainstem death module</a>).</p>` : "" };
    } },

  /* ---------------- ICH score ---------------- */
  { id: "ichscore", title: "ICH score", short: "30-day mortality estimate in spontaneous ICH", module: "ich", pmid: "11283388",
    fields: [
      { id: "gcs", type: "seg", label: "GCS", options: [ { v: 2, l: "3–4" }, { v: 1, l: "5–12" }, { v: 0, l: "13–15" } ] },
      { id: "vol", type: "seg", label: "Haematoma volume ≥30 mL", options: yn, hint: `Use <a href="#/tool/abc2">ABC/2</a>` },
      { id: "ivh", type: "seg", label: "Intraventricular extension", options: yn },
      { id: "infra", type: "seg", label: "Infratentorial origin", options: yn },
      { id: "age", type: "seg", label: "Age ≥80 years", options: yn }
    ],
    compute(v) {
      if ([v.gcs, v.vol, v.ivh, v.infra, v.age].some((x) => x == null)) return null;
      const s = v.gcs + v.vol + v.ivh + v.infra + v.age;
      const mort = ["0%", "13%", "26%", "72%", "97%", "100%", "100% (no score-6 patients in the derivation cohort)"][s];
      return { big: s, label: `30-day mortality in the derivation cohort: ${mort}`, alert: s >= 3,
        html: `<div class="callout warn"><span class="tag">Use with care</span><p>Derived from 152 patients in 2001, before modern care. Do not use it alone to limit treatment; early DNR orders can make the prediction self-fulfilling.</p></div>` };
    } },

  /* ---------------- ABC/2 ---------------- */
  { id: "abc2", title: "ABC/2 haematoma volume", short: "Bedside ICH volume from CT", module: "ich", pmid: "8711791",
    fields: [
      { id: "a", type: "num", label: "A: largest diameter on the largest slice", unit: "cm", step: 0.1 },
      { id: "b", type: "num", label: "B: diameter perpendicular to A, same slice", unit: "cm", step: 0.1 },
      { id: "c", type: "num", label: "C: vertical extent", unit: "cm", step: 0.1,
        hint: "Weighted slice count × slice thickness (cm). Count a slice as 1 if its haematoma area is ≥75% of the largest slice, 0.5 if 25–75%, and 0 if <25%." },
      { id: "site", type: "seg", label: "Location", options: [ { v: "s", l: "Supratentorial" }, { v: "c", l: "Cerebellar" } ] }
    ],
    compute(v) {
      if (!(v.a > 0 && v.b > 0 && v.c > 0)) return null;
      const vol = (v.a * v.b * v.c) / 2;
      const cereb = v.site === "c";
      const alert = vol >= 30 || (cereb && vol >= 15);
      let html = vol >= 30 ? `<p>≥30 mL scores 1 point on the ICH score.</p>` : "";
      if (cereb && vol >= 15) html += `<p>Cerebellar ICH ≥15 mL: consider surgical evacuation (2022 AHA/ASA guideline).</p>`;
      return { big: `${r1(vol)} mL`, label: "Estimated haematoma volume", alert, html };
    } },

  /* ---------------- MAP / CPP ---------------- */
  { id: "cpp", title: "MAP and CPP", short: "Cerebral perfusion pressure = MAP − ICP", module: "tbi", pmid: "27654000",
    fields: [
      { id: "sbp", type: "num", label: "Systolic BP", unit: "mmHg" },
      { id: "dbp", type: "num", label: "Diastolic BP", unit: "mmHg" },
      { id: "map", type: "num", label: "or measured MAP (overrides SBP/DBP)", unit: "mmHg" },
      { id: "icp", type: "num", label: "ICP", unit: "mmHg" }
    ],
    compute(v) {
      let map = v.map > 0 ? v.map : (v.sbp > 0 && v.dbp > 0 ? (v.sbp + 2 * v.dbp) / 3 : null);
      if (map == null) return null;
      if (v.icp == null || !(v.icp >= 0)) return { big: `${r0(map)}`, label: "MAP (mmHg). Enter ICP to calculate CPP." };
      const cpp = map - v.icp;
      const alert = cpp < 60 || v.icp > 22;
      let html = `<p>MAP ${r0(map)} mmHg − ICP ${v.icp} mmHg.</p>`;
      if (v.icp > 22) html += `<p><strong>ICP &gt;22 mmHg.</strong> See the <a href="#/algo/icp">ICP crisis pathway</a>.</p>`;
      if (cpp < 60) html += `<p><strong>CPP below the 60 mmHg target.</strong></p>`;
      else if (cpp > 70) html += `<p>CPP above 70 mmHg: avoid pushing higher with fluids and vasopressors (ARDS risk).</p>`;
      html += `<p class="muted">Zero the arterial transducer at the tragus for CPP.</p>`;
      return { big: `${r0(cpp)} mmHg`, label: "CPP (target 60–70 in TBI)", alert, html };
    } },

  /* ---------------- Osmolality ---------------- */
  { id: "osm", title: "Serum osmolality and osmolar gap", short: "Accepts blood urea (Indian lab reports) or BUN", module: "tbi", pmid: null,
    fields: [
      { id: "na", type: "num", label: "Sodium", unit: "mmol/L" },
      { id: "gu", type: "seg", label: "Glucose unit", options: [ { v: "mg", l: "mg/dL" }, { v: "mmol", l: "mmol/L" } ], def: "mg" },
      { id: "glu", type: "num", label: "Glucose" },
      { id: "uu", type: "seg", label: "Urea reported as", options: [ { v: "urea", l: "Blood urea mg/dL" }, { v: "bun", l: "BUN mg/dL" }, { v: "mmol", l: "Urea mmol/L" } ], def: "urea",
        hint: "Most Indian labs report blood urea, not BUN. BUN = urea ÷ 2.14." },
      { id: "urea", type: "num", label: "Urea / BUN value" },
      { id: "meas", type: "num", label: "Measured osmolality (optional)", unit: "mOsm/kg" }
    ],
    compute(v) {
      if (!(v.na > 0 && v.glu >= 0 && v.urea >= 0) || v.glu == null || v.urea == null) return null;
      const gluMmol = v.gu === "mmol" ? v.glu : v.glu / 18;
      let ureaMmol;
      if (v.uu === "mmol") ureaMmol = v.urea;
      else if (v.uu === "bun") ureaMmol = v.urea / 2.8;
      else ureaMmol = (v.urea / 2.14) / 2.8;
      const calc = 2 * v.na + gluMmol + ureaMmol;
      let html = `<p>2 × Na + glucose + urea (all in mmol/L) = ${r1(2 * v.na)} + ${r1(gluMmol)} + ${r1(ureaMmol)}</p>`;
      let big = `${r0(calc)}`, label = "Calculated osmolality (mOsm/kg)", alert = false;
      if (v.meas > 0) {
        const gap = v.meas - calc;
        big = `Gap ${r0(gap)}`;
        label = `Measured ${r0(v.meas)} − calculated ${r0(calc)} mOsm/kg`;
        if (gap > 20) { alert = true; html += `<p><strong>Osmolar gap &gt;20</strong>: suggests mannitol accumulation (or another unmeasured osmole such as toxic alcohols). Mannitol is classically held.</p>`; }
        else if (gap > 10) html += `<p>Gap &gt;10: an unmeasured osmole may be present.</p>`;
        if (v.meas > 320) { alert = true; html += `<p>Measured osmolality &gt;320 mOsm/kg.</p>`; }
      }
      return { big, label, alert, html };
    } },

  /* ---------------- Sodium change ---------------- */
  { id: "sodium", title: "Sodium change per litre (Adrogué–Madias)", short: "Expected serum Na change from 1 L of infusate", module: "sah", pmid: "10824078",
    fields: [
      { id: "na", type: "num", label: "Current serum sodium", unit: "mmol/L" },
      { id: "wt", type: "num", label: "Weight", unit: "kg" },
      { id: "tbw", type: "seg", stack: true, label: "Patient group (total body water fraction)", options: [
        { v: 0.6, l: "Adult man / child (0.6)" }, { v: 0.5, l: "Adult woman or elderly man (0.5)" }, { v: 0.45, l: "Elderly woman (0.45)" } ] },
      { id: "inf", type: "seg", stack: true, label: "Infusate", options: [
        { v: 513, l: "3% NaCl (513 mmol/L)" }, { v: 154, l: "0.9% NaCl (154)" }, { v: 134, l: "Ringer's lactate (130 Na + 4 K)" }, { v: 77, l: "0.45% NaCl (77)" }, { v: 0, l: "5% dextrose (0)" } ] },
      { id: "goal", type: "num", label: "Desired change in 24 h (optional)", unit: "mmol/L" }
    ],
    compute(v) {
      if (!(v.na > 0 && v.wt > 0) || v.tbw == null || v.inf == null) return null;
      const tbw = v.wt * v.tbw;
      const d = (v.inf - v.na) / (tbw + 1);
      let html = `<p>(Infusate Na+K − serum Na) ÷ (TBW + 1) = (${v.inf} − ${v.na}) ÷ (${r1(tbw)} + 1)</p>`;
      if (v.goal && d !== 0 && Math.sign(v.goal) === Math.sign(d)) {
        const L = v.goal / d;
        html += `<p>To change Na by ${v.goal} mmol/L: about <strong>${r0(L * 1000)} mL</strong> of this fluid, assuming no other intake or losses.</p>`;
      }
      html += `<div class="callout warn"><span class="tag">Safety</span><ul><li>Chronic hyponatraemia: limit correction to 8–10 mmol/L in 24 h (lower if at high risk of osmotic demyelination: alcohol use, malnutrition, hypokalaemia, liver disease).</li><li>The formula ignores ongoing urine and other losses. Recheck Na every 2–4 h during active correction.</li><li>In SAH and raised ICP the goals differ: avoid any fall in sodium.</li></ul></div>`;
      return { big: `${d > 0 ? "+" : ""}${r1(d)} mmol/L`, label: "Expected change in serum Na per 1 L", html, alert: Math.abs(d) > 8 };
    } },

  /* ---------------- SAH grades ---------------- */
  { id: "sahgrade", title: "SAH grading (WFNS, Hunt–Hess, modified Fisher)", short: "Clinical and radiological grades", module: "sah", pmid: "37212182",
    fields: [
      { id: "gcs", type: "num", label: "GCS (3–15)", min: 3, max: 15 },
      { id: "motor", type: "seg", label: "Focal motor deficit", options: yn },
      { id: "hh", type: "seg", stack: true, label: "Hunt–Hess (choose the best fit)", options: [
        { v: 1, l: "I Asymptomatic or mild headache" }, { v: 2, l: "II Moderate–severe headache, neck stiffness, CN palsy only" }, { v: 3, l: "III Drowsy or confused, mild focal deficit" }, { v: 4, l: "IV Stupor, moderate–severe hemiparesis" }, { v: 5, l: "V Deep coma, extensor posturing" } ] },
      { id: "mf", type: "seg", stack: true, label: "Modified Fisher (CT)", options: [
        { v: 0, l: "0 No SAH or IVH" }, { v: 1, l: "1 Thin SAH, no IVH" }, { v: 2, l: "2 Thin SAH with IVH" }, { v: 3, l: "3 Thick SAH, no IVH" }, { v: 4, l: "4 Thick SAH with IVH" } ] }
    ],
    compute(v) {
      const roman = ["", "I", "II", "III", "IV", "V"];
      let w = null;
      if (v.gcs >= 3 && v.gcs <= 15) {
        if (v.gcs === 15) w = 1;
        else if (v.gcs >= 13) w = v.motor == null ? null : (v.motor ? 3 : 2);
        else if (v.gcs >= 7) w = 4;
        else w = 5;
      }
      if (w == null && v.hh == null && v.mf == null) return null;
      const parts = [];
      if (w) parts.push(`WFNS ${roman[w]}`);
      if (v.hh) parts.push(`Hunt–Hess ${roman[v.hh]}`);
      if (v.mf != null) parts.push(`mFisher ${v.mf}`);
      const poor = (w && w >= 4) || (v.hh && v.hh >= 4);
      let html = poor ? `<p>Poor clinical grade (IV–V). Hydrocephalus is common; consider an EVD and reassess the grade after resuscitation.</p>` : "";
      if (v.mf >= 3) html += `<p>Thick SAH (mFisher 3–4): higher risk of vasospasm and DCI.</p>`;
      if (v.gcs >= 13 && v.gcs <= 14 && v.motor == null) html += `<p class="muted">For GCS 13–14, answer the motor deficit question to get the WFNS grade.</p>`;
      return { big: parts.join(" · "), label: "SAH grades", alert: poor, html };
    } },

  /* ---------------- SE drug doses ---------------- */
  { id: "sedose", title: "Status epilepticus doses", short: "Weight-based doses with maximums", module: "se", pmid: "26900382",
    fields: [ { id: "wt", type: "num", label: "Weight", unit: "kg" } ],
    compute(v) {
      if (!(v.wt > 0)) return null;
      const w = v.wt, cap = (x, m) => Math.min(x, m);
      const row = (d, dose, note) => `<tr><td>${d}</td><td><strong>${dose}</strong></td><td>${note}</td></tr>`;
      const midaIM = w > 40 ? "10 mg" : w >= 13 ? "5 mg" : "0.2 mg/kg (per paediatric protocol)";
      const phtMin = Math.ceil((20 * w) / 50);
      const html = `<div class="table-wrap"><table>
        <tr><th>Drug</th><th>Dose</th><th>Notes</th></tr>
        ${row("Lorazepam IV", `${r1(cap(0.1 * w, 4))} mg`, "0.1 mg/kg, max 4 mg/dose; may repeat once")}
        ${row("Midazolam IM", midaIM, "Single dose; no IV needed")}
        ${row("Diazepam IV", `${r1(cap(0.15 * w, 10))}–${r1(cap(0.2 * w, 10))} mg`, "0.15–0.2 mg/kg, max 10 mg/dose")}
        ${row("Levetiracetam IV", `${r0(cap(60 * w, 4500))} mg`, "60 mg/kg, max 4500 mg, over 10 min")}
        ${row("Fosphenytoin IV", `${r0(cap(20 * w, 1500))} mg PE`, "20 mg PE/kg, max 1500 mg PE")}
        ${row("Phenytoin IV", `${r0(20 * w)} mg`, `20 mg/kg at ≤50 mg/min (≥${phtMin} min), saline only, ECG monitoring. Some protocols cap the dose: VERIFY local maximum`)}
        ${row("Valproate IV", `${r0(cap(40 * w, 3000))} mg`, "40 mg/kg, max 3000 mg, over 10 min")}
      </table></div>
      <p class="muted">Doses follow the AES 2016 guideline. Children: check your local paediatric protocol; phenytoin infusion rate ≤1 mg/kg/min.</p>`;
      return { big: `${w} kg`, label: "Doses for this weight", html };
    } }

  ];
})();
