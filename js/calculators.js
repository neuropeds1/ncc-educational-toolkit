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
  const sev4 = [ { v: 0, l: "Nil" }, { v: 1, l: "Mild" }, { v: 2, l: "Moderate" }, { v: 3, l: "Severe" } ];
  const motor = [ { v: 0, l: "0 No drift" }, { v: 1, l: "1 Drift" }, { v: 2, l: "2 Some effort against gravity" }, { v: 3, l: "3 No effort against gravity" }, { v: 4, l: "4 No movement" }, { v: "UN", l: "UN Amputation or joint fusion" } ];
  const delir = `<p>Look for and treat causes: infection, hypoxia, drugs (benzodiazepines, anticholinergics), withdrawal, metabolic disturbance, pain, sleep disruption, and a new neurological event.</p>`;
  const dciHtml = `<p class="muted">Applies to aneurysmal SAH. All patients still need nimodipine and close neurological monitoring for DCI on days 3–14.</p>`;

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
        html: t === 0 ? `<p>A FOUR score of 0 should prompt evaluation for brain death (see the <a href="#/module/bsd">brain death module</a>).</p>` : "" };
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
  { id: "osm", title: "Serum osmolality and osmolar gap", short: "Accepts blood urea or BUN", module: "tbi", pmid: null,
    fields: [
      { id: "na", type: "num", label: "Sodium", unit: "mmol/L" },
      { id: "gu", type: "seg", label: "Glucose unit", options: [ { v: "mg", l: "mg/dL" }, { v: "mmol", l: "mmol/L" } ], def: "mg" },
      { id: "glu", type: "num", label: "Glucose" },
      { id: "uu", type: "seg", label: "Urea reported as", options: [ { v: "urea", l: "Blood urea mg/dL" }, { v: "bun", l: "BUN mg/dL" }, { v: "mmol", l: "Urea mmol/L" } ], def: "urea",
        hint: "Many labs report blood urea rather than BUN. BUN = urea ÷ 2.14." },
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
    } },

  /* ================= STROKE ================= */
  /* ---------------- NIHSS ---------------- */
  { id: "nihss", title: "NIH Stroke Scale (NIHSS)", short: "Stroke severity, 0–42; use the certified item-by-item technique", module: "stroke", pmid: "2749846",
    fields: [
      { id: "i1a", type: "seg", stack: true, label: "1a Level of consciousness", options: [
        { v: 0, l: "0 Alert" }, { v: 1, l: "1 Not alert, arousable by minor stimulation" }, { v: 2, l: "2 Not alert, needs repeated or painful stimulation" }, { v: 3, l: "3 Unresponsive, or reflex responses only" } ] },
      { id: "i1b", type: "seg", stack: true, label: "1b LOC questions (month, age)", options: [ { v: 0, l: "0 Both correct" }, { v: 1, l: "1 One correct" }, { v: 2, l: "2 Neither correct" } ] },
      { id: "i1c", type: "seg", stack: true, label: "1c LOC commands (open and close eyes, grip and release)", options: [ { v: 0, l: "0 Both correct" }, { v: 1, l: "1 One correct" }, { v: 2, l: "2 Neither correct" } ] },
      { id: "i2", type: "seg", stack: true, label: "2 Best gaze", options: [ { v: 0, l: "0 Normal" }, { v: 1, l: "1 Partial gaze palsy" }, { v: 2, l: "2 Forced deviation or total gaze paresis" } ] },
      { id: "i3", type: "seg", stack: true, label: "3 Visual fields", options: [ { v: 0, l: "0 No visual loss" }, { v: 1, l: "1 Partial hemianopia" }, { v: 2, l: "2 Complete hemianopia" }, { v: 3, l: "3 Bilateral hemianopia (including cortical blindness)" } ] },
      { id: "i4", type: "seg", stack: true, label: "4 Facial palsy", options: [ { v: 0, l: "0 Normal" }, { v: 1, l: "1 Minor (flattened nasolabial fold, asymmetric smile)" }, { v: 2, l: "2 Partial (lower face)" }, { v: 3, l: "3 Complete (upper and lower face)" } ] },
      { id: "i5a", type: "seg", stack: true, label: "5a Motor, left arm (10 s)", options: motor },
      { id: "i5b", type: "seg", stack: true, label: "5b Motor, right arm (10 s)", options: motor },
      { id: "i6a", type: "seg", stack: true, label: "6a Motor, left leg (5 s)", options: motor },
      { id: "i6b", type: "seg", stack: true, label: "6b Motor, right leg (5 s)", options: motor },
      { id: "i7", type: "seg", stack: true, label: "7 Limb ataxia", options: [ { v: 0, l: "0 Absent (or paralysed, or cannot understand)" }, { v: 1, l: "1 Present in one limb" }, { v: 2, l: "2 Present in two limbs" } ] },
      { id: "i8", type: "seg", stack: true, label: "8 Sensory", options: [ { v: 0, l: "0 Normal" }, { v: 1, l: "1 Mild to moderate loss" }, { v: 2, l: "2 Severe or total loss" } ] },
      { id: "i9", type: "seg", stack: true, label: "9 Best language", options: [ { v: 0, l: "0 No aphasia" }, { v: 1, l: "1 Mild to moderate aphasia" }, { v: 2, l: "2 Severe aphasia" }, { v: 3, l: "3 Mute or global aphasia" } ] },
      { id: "i10", type: "seg", stack: true, label: "10 Dysarthria", options: [ { v: 0, l: "0 Normal" }, { v: 1, l: "1 Mild to moderate" }, { v: 2, l: "2 Severe" }, { v: "UN", l: "UN Intubated or other physical barrier" } ] },
      { id: "i11", type: "seg", stack: true, label: "11 Extinction and inattention (neglect)", options: [ { v: 0, l: "0 None" }, { v: 1, l: "1 In one sensory modality" }, { v: 2, l: "2 Profound, or in more than one modality" } ] }
    ],
    compute(v) {
      const ids = ["i1a", "i1b", "i1c", "i2", "i3", "i4", "i5a", "i5b", "i6a", "i6b", "i7", "i8", "i9", "i10", "i11"];
      const done = ids.filter((k) => v[k] != null);
      if (!done.length) return null;
      const un = ids.filter((k) => v[k] === "UN").length;
      const t = done.reduce((s, k) => s + (v[k] === "UN" ? 0 : v[k]), 0);
      if (done.length < ids.length) return { big: `${t} so far`, label: `${done.length} of 15 items scored` };
      const band = t === 0 ? "No stroke symptoms" : t <= 4 ? "Minor stroke" : t <= 15 ? "Moderate stroke" : t <= 20 ? "Moderate to severe stroke" : "Severe stroke";
      return { big: `${t} / 42`, label: band, alert: t >= 6,
        html: (un ? `<p>${un} item(s) scored UN (untestable): document the reason; they add 0 to the total.</p>` : "") +
          `<p class="muted">Score what the patient does, not what you think they can do. Repeat the NIHSS after thrombolysis or thrombectomy and with any change.</p>` };
    } },

  /* ================= SEDATION, PAIN, DELIRIUM ================= */
  /* ---------------- RASS ---------------- */
  { id: "rass", title: "Richmond Agitation–Sedation Scale (RASS)", short: "Sedation and agitation, +4 to −5", module: "rounds", pmid: "12421743",
    fields: [ { id: "r", type: "seg", stack: true, label: "Observe, then speak, then touch", options: [
      { v: 4, l: "+4 Combative: violent, immediate danger to staff" }, { v: 3, l: "+3 Very agitated: pulls or removes tubes or catheters; aggressive" },
      { v: 2, l: "+2 Agitated: frequent non-purposeful movement, fights the ventilator" }, { v: 1, l: "+1 Restless: anxious, movements not aggressive" },
      { v: 0, l: "0 Alert and calm" }, { v: -1, l: "−1 Drowsy: sustained awakening (eye contact) to voice, >10 s" },
      { v: -2, l: "−2 Light sedation: briefly awakens with eye contact to voice, <10 s" }, { v: -3, l: "−3 Moderate sedation: movement or eye opening to voice, no eye contact" },
      { v: -4, l: "−4 Deep sedation: no response to voice; movement or eye opening to physical stimulation" }, { v: -5, l: "−5 Unarousable: no response to voice or physical stimulation" } ] } ],
    compute(v) {
      if (v.r == null) return null;
      const name = { 4: "Combative", 3: "Very agitated", 2: "Agitated", 1: "Restless", 0: "Alert and calm", "-1": "Drowsy", "-2": "Light sedation", "-3": "Moderate sedation", "-4": "Deep sedation", "-5": "Unarousable" }[v.r];
      let html = v.r >= 2 ? `<p>Look for a cause: pain, hypoxia, a full bladder, withdrawal, delirium or a new neurological event.</p>` : "";
      if (v.r <= -4) html += `<p>RASS −4 or −5: CAM-ICU cannot be assessed. In a neuro patient, ask whether this depth of sedation is intended (for example for refractory ICP) and plan the next neurological exam window.</p>`;
      else html += `<p>RASS −3 or above: assess delirium with the <a href="#/tool/camicu">CAM-ICU</a>.</p>`;
      return { big: (v.r > 0 ? "+" : "") + v.r, label: name, alert: v.r >= 3 || v.r <= -4, html };
    } },

  /* ---------------- CPOT ---------------- */
  { id: "cpot", title: "Critical-Care Pain Observation Tool (CPOT)", short: "Pain in patients who cannot self-report, 0–8", module: "rounds", pmid: "16823021",
    fields: [
      { id: "face", type: "seg", stack: true, label: "Facial expression", options: [ { v: 0, l: "0 Relaxed, neutral" }, { v: 1, l: "1 Tense: frowning, brow lowering, orbit tightening" }, { v: 2, l: "2 Grimacing: all of the above plus eyelids tightly closed" } ] },
      { id: "body", type: "seg", stack: true, label: "Body movements", options: [ { v: 0, l: "0 Absence of movements, or normal position" }, { v: 1, l: "1 Protection: slow cautious movements, touching the pain site" }, { v: 2, l: "2 Restlessness: pulling tubes, trying to sit up, not following commands" } ] },
      { id: "tone", type: "seg", stack: true, label: "Muscle tension (passive flexion and extension of the arms)", options: [ { v: 0, l: "0 Relaxed: no resistance" }, { v: 1, l: "1 Tense, rigid: resistance to passive movement" }, { v: 2, l: "2 Very tense or rigid: strong resistance, cannot complete movement" } ] },
      { id: "vent", type: "seg", stack: true, label: "Ventilator compliance (intubated) OR vocalisation (extubated)", options: [ { v: 0, l: "0 Tolerating ventilator or movement / talking in a normal tone or no sound" }, { v: 1, l: "1 Coughing but tolerating / sighing, moaning" }, { v: 2, l: "2 Fighting the ventilator / crying out, sobbing" } ] }
    ],
    compute(v) {
      if ([v.face, v.body, v.tone, v.vent].some((x) => x == null)) return null;
      const t = v.face + v.body + v.tone + v.vent;
      return { big: `${t} / 8`, label: t > 2 ? "Score >2: pain likely" : "Score 0–2: significant pain unlikely", alert: t > 2,
        html: t > 2 ? `<p>Treat pain first (analgesia before sedation), then reassess within 30–60 min.</p>` : "" };
    } },

  /* ---------------- CAM-ICU ---------------- */
  { id: "camicu", title: "CAM-ICU (delirium)", short: "Confusion Assessment Method for the ICU", module: "rounds", pmid: "11730446",
    fields: [
      { id: "rass", type: "seg", label: "Current RASS", options: [ { v: 1, l: "−3 or above (assessable)" }, { v: 0, l: "−4 or −5 (stop: reassess later)" } ] },
      { id: "f1", type: "seg", label: "Feature 1: acute change or fluctuating course of mental status", options: [ { v: 1, l: "Yes" }, { v: 0, l: "No" } ] },
      { id: "f2", type: "seg", label: "Feature 2: inattention. Errors on the letters test (squeeze on every \"A\" in SAVEAHAART)", options: [ { v: 0, l: "0–2 errors" }, { v: 1, l: "3 or more errors" } ] },
      { id: "f3", type: "seg", label: "Feature 3: altered level of consciousness (current RASS is not 0)", options: [ { v: 1, l: "Yes" }, { v: 0, l: "No" } ] },
      { id: "f4", type: "seg", label: "Feature 4: disorganised thinking. Errors on 4 yes/no questions plus the 2-step command", options: [ { v: 0, l: "0–1 errors" }, { v: 1, l: "2 or more errors" } ] }
    ],
    compute(v) {
      if (v.rass === 0) return { big: "Unable to assess", label: "Coma or deep sedation (RASS −4/−5)", html: `<p>Reassess when RASS is −3 or above.</p>` };
      if (v.rass == null || v.f1 == null) return null;
      if (v.f1 === 0) return { big: "Negative", label: "No acute change or fluctuation: CAM-ICU negative" };
      if (v.f2 == null) return null;
      if (v.f2 === 0) return { big: "Negative", label: "No inattention: CAM-ICU negative" };
      if (v.f3 == null) return null;
      if (v.f3 === 1) return { big: "Positive", label: "Delirium present (features 1 + 2 + 3)", alert: true, html: delir };
      if (v.f4 == null) return null;
      return v.f4 ? { big: "Positive", label: "Delirium present (features 1 + 2 + 4)", alert: true, html: delir } : { big: "Negative", label: "CAM-ICU negative" };
    } },

  /* ================= TRAUMA IMAGING ================= */
  /* ---------------- Marshall CT ---------------- */
  { id: "marshall", title: "Marshall CT classification", short: "Diffuse injury I–IV and mass lesions in TBI", module: "tbi", pmid: null,
    source: "Marshall LF, Marshall SB, Klauber MR, et al. A new classification of head injury based on computerized tomography. <i>J Neurosurg</i>. 1991;75(suppl):S14-S20.",
    fields: [
      { id: "evac", type: "seg", label: "Any lesion surgically evacuated", options: yn },
      { id: "mass", type: "seg", label: "High- or mixed-density lesion >25 mL, not evacuated", options: yn },
      { id: "shift", type: "seg", label: "Midline shift >5 mm", options: yn },
      { id: "cist", type: "seg", label: "Basal cisterns", options: [ { v: 0, l: "Present" }, { v: 1, l: "Compressed or absent" } ] },
      { id: "path", type: "seg", label: "Any visible intracranial pathology", options: yn }
    ],
    compute(v) {
      if (v.evac === 1) return { big: "V", label: "Evacuated mass lesion", alert: true };
      if (v.evac == null || v.mass == null) return null;
      if (v.mass === 1) return { big: "VI", label: "Non-evacuated mass lesion (>25 mL)", alert: true };
      if (v.shift == null) return null;
      if (v.shift === 1) return { big: "IV", label: "Diffuse injury IV (shift >5 mm, no lesion >25 mL)", alert: true };
      if (v.cist == null) return null;
      if (v.cist === 1) return { big: "III", label: "Diffuse injury III (swelling: cisterns compressed or absent)", alert: true };
      if (v.path == null) return null;
      return v.path ? { big: "II", label: "Diffuse injury II (cisterns present, shift 0–5 mm, no lesion >25 mL)" } : { big: "I", label: "Diffuse injury I (no visible pathology)" };
    } },

  /* ---------------- Rotterdam CT ---------------- */
  { id: "rotterdam", title: "Rotterdam CT score", short: "CT-based 6-month mortality estimate in TBI, 1–6", module: "tbi", pmid: "16331165",
    fields: [
      { id: "cist", type: "seg", label: "Basal cisterns", options: [ { v: 0, l: "Normal" }, { v: 1, l: "Compressed" }, { v: 2, l: "Absent" } ] },
      { id: "shift", type: "seg", label: "Midline shift", options: [ { v: 0, l: "≤5 mm" }, { v: 1, l: ">5 mm" } ] },
      { id: "edh", type: "seg", label: "Epidural mass lesion", options: [ { v: 0, l: "Present" }, { v: 1, l: "Absent" } ] },
      { id: "ivh", type: "seg", label: "Intraventricular blood or traumatic SAH", options: [ { v: 0, l: "Absent" }, { v: 1, l: "Present" } ] }
    ],
    compute(v) {
      if ([v.cist, v.shift, v.edh, v.ivh].some((x) => x == null)) return null;
      const s = v.cist + v.shift + v.edh + v.ivh + 1;
      const mort = ["", "0%", "7%", "16%", "26%", "53%", "61%"][s];
      return { big: `${s} / 6`, label: `6-month mortality in the derivation cohort: ${mort}`, alert: s >= 4,
        html: `<p>For an individual estimate that adds age, motor score, pupils and laboratory values, use the <a href="http://www.tbi-impact.org/?p=impact/calc" target="_blank" rel="noopener">IMPACT calculator</a> (Steyerberg et al., PMID: 18684008). Population estimates do not set limits of care for one patient.</p>` };
    } },

  /* ================= SEIZURES ================= */
  /* ---------------- STESS ---------------- */
  { id: "stess", title: "Status Epilepticus Severity Score (STESS)", short: "Early outcome stratification in status epilepticus, 0–6", module: "se", pmid: "18769858",
    fields: [
      { id: "loc", type: "seg", label: "Consciousness", options: [ { v: 0, l: "Alert, somnolent or confused" }, { v: 1, l: "Stuporous or comatose" } ] },
      { id: "sz", type: "seg", stack: true, label: "Worst seizure type", options: [ { v: 0, l: "Simple or complex partial, absence, myoclonic" }, { v: 1, l: "Generalised convulsive" }, { v: 2, l: "Non-convulsive SE in coma" } ] },
      { id: "age", type: "seg", label: "Age", options: [ { v: 0, l: "<65 years" }, { v: 2, l: "≥65 years" } ] },
      { id: "hx", type: "seg", label: "History of previous seizures", options: [ { v: 0, l: "Yes" }, { v: 1, l: "No or unknown" } ] }
    ],
    compute(v) {
      if ([v.loc, v.sz, v.age, v.hx].some((x) => x == null)) return null;
      const t = v.loc + v.sz + v.age + v.hx;
      return { big: `${t} / 6`, label: t <= 2 ? "0–2: favourable (survival likely)" : "≥3: higher risk of death", alert: t >= 3,
        html: `<p class="muted">STESS has a high negative predictive value for death; a high score alone does not justify limiting treatment.</p>` };
    } },

  /* ================= HAEMORRHAGE ================= */
  /* ---------------- FUNC ---------------- */
  { id: "func", title: "FUNC score (ICH)", short: "Chance of functional independence 90 days after ICH, 0–11", module: "ich", pmid: "18556582",
    fields: [
      { id: "vol", type: "seg", label: "ICH volume", options: [ { v: 4, l: "<30 mL" }, { v: 2, l: "30–60 mL" }, { v: 0, l: ">60 mL" } ], hint: `Use <a href="#/tool/abc2">ABC/2</a>` },
      { id: "age", type: "seg", label: "Age", options: [ { v: 2, l: "<70" }, { v: 1, l: "70–79" }, { v: 0, l: "≥80" } ] },
      { id: "loc", type: "seg", label: "Location", options: [ { v: 2, l: "Lobar" }, { v: 1, l: "Deep" }, { v: 0, l: "Infratentorial" } ] },
      { id: "gcs", type: "seg", label: "GCS", options: [ { v: 2, l: "≥9" }, { v: 0, l: "≤8" } ] },
      { id: "cog", type: "seg", label: "Cognitive impairment before the ICH", options: [ { v: 1, l: "No" }, { v: 0, l: "Yes" } ] }
    ],
    compute(v) {
      if ([v.vol, v.age, v.loc, v.gcs, v.cog].some((x) => x == null)) return null;
      const t = v.vol + v.age + v.loc + v.gcs + v.cog;
      const p = t <= 4 ? "0%" : t <= 7 ? "13%" : t === 8 ? "42%" : t <= 10 ? "66%" : "82%";
      return { big: `${t} / 11`, label: `Functional independence at 90 days in the derivation cohort: ${p}`, alert: t <= 4,
        html: `<div class="callout warn"><span class="tag">Use with care</span><p>A population estimate. Do not use it alone to limit treatment in the first days after ICH.</p></div>` };
    } },

  /* ---------------- VASOGRADE ---------------- */
  { id: "vasograde", title: "VASOGRADE (SAH)", short: "Risk of delayed cerebral ischaemia from WFNS and modified Fisher", module: "sah", pmid: "25977276",
    fields: [
      { id: "w", type: "seg", label: "WFNS grade", options: [ { v: 1, l: "I" }, { v: 2, l: "II" }, { v: 3, l: "III" }, { v: 4, l: "IV" }, { v: 5, l: "V" } ], hint: `Use <a href="#/tool/sahgrade">SAH grading</a>` },
      { id: "f", type: "seg", label: "Modified Fisher grade", options: [ { v: 0, l: "0" }, { v: 1, l: "1" }, { v: 2, l: "2" }, { v: 3, l: "3" }, { v: 4, l: "4" } ] }
    ],
    compute(v) {
      if (v.w == null) return null;
      if (v.w >= 4) return { big: "Red", label: "WFNS IV–V: highest risk of DCI", alert: true, html: dciHtml };
      if (v.f == null) return null;
      if (v.f >= 3) return { big: "Yellow", label: "WFNS I–III with modified Fisher 3–4: intermediate risk of DCI", alert: true, html: dciHtml };
      if (v.w <= 2 && v.f >= 1) return { big: "Green", label: "WFNS I–II with modified Fisher 1–2: lowest risk of DCI", html: dciHtml };
      return { big: "Not classified", label: "This combination is outside the published VASOGRADE categories", html: dciHtml };
    } },

  /* ================= OTHER ICU COMPLICATIONS ================= */
  /* ---------------- PSH-AM ---------------- */
  { id: "psh", title: "PSH Assessment Measure (PSH-AM)", short: "Paroxysmal sympathetic hyperactivity after brain injury", module: "tbi", pmid: "24731076",
    fields: [
      { id: "hr", type: "num", label: "Heart rate during episodes", unit: "beats/min" },
      { id: "rr", type: "num", label: "Respiratory rate during episodes", unit: "breaths/min" },
      { id: "sbp", type: "num", label: "Systolic BP during episodes", unit: "mmHg" },
      { id: "temp", type: "num", label: "Temperature during episodes", unit: "°C", step: 0.1 },
      { id: "sweat", type: "seg", label: "Sweating", options: sev4 },
      { id: "post", type: "seg", label: "Posturing during episodes", options: sev4 },
      { id: "d1", type: "seg", label: "Antecedent acquired brain injury", options: yn },
      { id: "d2", type: "seg", label: "Clinical features occur simultaneously", options: yn },
      { id: "d3", type: "seg", label: "Episodes are paroxysmal", options: yn },
      { id: "d4", type: "seg", label: "Sympathetic over-reactivity to normally non-painful stimuli", options: yn },
      { id: "d5", type: "seg", label: "Features persist ≥3 consecutive days", options: yn },
      { id: "d6", type: "seg", label: "Features persist ≥2 weeks after injury", options: yn },
      { id: "d7", type: "seg", label: "Two or more episodes daily", options: yn },
      { id: "d8", type: "seg", label: "Absence of parasympathetic features during episodes", options: yn },
      { id: "d9", type: "seg", label: "Absence of other presumed cause of features", options: yn },
      { id: "d10", type: "seg", label: "Antecedent medication to decrease sympathetic features", options: yn },
      { id: "d11", type: "seg", label: "Features persist despite treatment of alternative diagnoses", options: yn }
    ],
    compute(v) {
      const band = (x, cuts) => (x == null || !(x > 0) ? null : x >= cuts[2] ? 3 : x >= cuts[1] ? 2 : x >= cuts[0] ? 1 : 0);
      const cf = [band(v.hr, [100, 120, 140]), band(v.rr, [18, 24, 30]), band(v.sbp, [140, 160, 180]), band(v.temp, [37, 38, 39]), v.sweat, v.post];
      const dl = ["d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8", "d9", "d10", "d11"].map((k) => v[k]);
      if (cf.every((x) => x == null) && dl.every((x) => x == null)) return null;
      if (cf.some((x) => x == null) || dl.some((x) => x == null)) return { big: "…", label: "Complete all six clinical features and the 11 diagnosis items" };
      const cfs = cf.reduce((a, b) => a + b, 0), dlt = dl.reduce((a, b) => a + b, 0), tot = cfs + dlt;
      const sev = cfs === 0 ? "nil" : cfs <= 6 ? "mild" : cfs <= 12 ? "moderate" : "severe";
      const lik = tot < 8 ? "PSH unlikely" : tot <= 16 ? "PSH possible" : "PSH probable";
      return { big: `${tot}`, label: `${lik} (PSH-AM = CFS ${cfs} + DLT ${dlt})`, alert: tot >= 17,
        html: `<p>Clinical feature severity: <strong>${sev}</strong> (CFS ${cfs}/18). Diagnosis likelihood tool ${dlt}/11.</p><p class="muted">PSH-AM: &lt;8 unlikely, 8–16 possible, ≥17 probable. Exclude infection, withdrawal, pain, seizures and raised ICP first.</p>` };
    } },

  /* ---------------- 4Ts ---------------- */
  { id: "fourts", title: "4Ts score (heparin-induced thrombocytopenia)", short: "Pretest probability of HIT, 0–8", module: "ich", pmid: "16634744",
    fields: [
      { id: "t1", type: "seg", stack: true, label: "Thrombocytopenia", options: [ { v: 2, l: "2 Fall >50% and nadir ≥20 ×10⁹/L" }, { v: 1, l: "1 Fall 30–50%, or nadir 10–19 ×10⁹/L" }, { v: 0, l: "0 Fall <30%, or nadir <10 ×10⁹/L" } ] },
      { id: "t2", type: "seg", stack: true, label: "Timing of the platelet fall", options: [ { v: 2, l: "2 Clear onset on days 5–10, or ≤1 day with heparin exposure in the past 30 days" }, { v: 1, l: "1 Consistent with days 5–10 but unclear; onset after day 10; or ≤1 day with heparin exposure 30–100 days ago" }, { v: 0, l: "0 Fall within 4 days without recent heparin exposure" } ] },
      { id: "t3", type: "seg", stack: true, label: "Thrombosis or other sequelae", options: [ { v: 2, l: "2 New confirmed thrombosis, skin necrosis at injection sites, or acute systemic reaction after IV heparin bolus" }, { v: 1, l: "1 Progressive or recurrent thrombosis, non-necrotising skin lesions, or suspected thrombosis not yet proven" }, { v: 0, l: "0 None" } ] },
      { id: "t4", type: "seg", stack: true, label: "Other causes of thrombocytopenia", options: [ { v: 2, l: "2 None apparent" }, { v: 1, l: "1 Possible" }, { v: 0, l: "0 Definite" } ] }
    ],
    compute(v) {
      if ([v.t1, v.t2, v.t3, v.t4].some((x) => x == null)) return null;
      const t = v.t1 + v.t2 + v.t3 + v.t4;
      const p = t <= 3 ? "Low probability" : t <= 5 ? "Intermediate probability" : "High probability";
      return { big: `${t} / 8`, label: p, alert: t >= 4,
        html: t <= 3 ? `<p>HIT is unlikely; usually no testing needed. Look for other causes.</p>`
          : `<p>Stop all heparin (including flushes and LMWH), send an HIT antibody test, and discuss a non-heparin anticoagulant with haematology. After recent intracranial haemorrhage or surgery, weigh thrombosis against bleeding risk with neurosurgery.</p>` };
    } },

  /* ================= FUNCTIONAL OUTCOME ================= */
  /* ---------------- mRS ---------------- */
  { id: "mrs", title: "Modified Rankin Scale (mRS)", short: "Global disability after stroke and other brain injury, 0–6", module: "stroke", pmid: "3363593",
    fields: [ { id: "r", type: "seg", stack: true, label: "Choose the description that fits best", options: [
      { v: 0, l: "0 No symptoms" }, { v: 1, l: "1 No significant disability: symptoms, but able to carry out all usual activities" },
      { v: 2, l: "2 Slight disability: unable to do all previous activities, but looks after own affairs without help" },
      { v: 3, l: "3 Moderate disability: needs some help, but walks without assistance" },
      { v: 4, l: "4 Moderately severe disability: unable to walk or attend to bodily needs without assistance" },
      { v: 5, l: "5 Severe disability: bedridden, incontinent, needs constant nursing care" }, { v: 6, l: "6 Dead" } ] } ],
    compute(v) {
      if (v.r == null) return null;
      return { big: `mRS ${v.r}`, label: v.r <= 2 ? "Functional independence (mRS 0–2)" : v.r <= 5 ? "Dependent (mRS 3–5)" : "Dead", alert: v.r >= 4,
        html: `<p class="muted">Record the pre-stroke (premorbid) mRS on admission as well as the current one.</p>` };
    } },

  /* ---------------- GOS ---------------- */
  { id: "gos", title: "Glasgow Outcome Scale (GOS)", short: "Five-category outcome after brain injury", module: "tbi", pmid: "46957",
    fields: [ { id: "g", type: "seg", stack: true, label: "Choose the category that fits best", options: [
      { v: 5, l: "5 Good recovery: resumes normal life; minor deficits possible" }, { v: 4, l: "4 Moderate disability: disabled but independent" },
      { v: 3, l: "3 Severe disability: conscious but dependent for daily support" }, { v: 2, l: "2 Vegetative state (unresponsive wakefulness)" }, { v: 1, l: "1 Death" } ] } ],
    compute(v) {
      if (v.g == null) return null;
      return { big: `GOS ${v.g}`, label: v.g >= 4 ? "Favourable outcome (GOS 4–5)" : "Unfavourable outcome (GOS 1–3)", alert: v.g <= 3,
        html: `<p class="muted">The extended GOS (<a href="#/tool/gose">GOS-E</a>) divides categories 3–5 into upper and lower bands and is preferred in research.</p>` };
    } },

  /* ---------------- GOS-E ---------------- */
  { id: "gose", title: "Extended Glasgow Outcome Scale (GOS-E)", short: "Eight-category outcome after brain injury", module: "tbi", pmid: "9726257",
    fields: [ { id: "g", type: "seg", stack: true, label: "Choose the category that fits best (use the structured interview)", options: [
      { v: 8, l: "8 Upper good recovery: no current problems related to the injury" }, { v: 7, l: "7 Lower good recovery: minor problems that affect daily life" },
      { v: 6, l: "6 Upper moderate disability: reduced work capacity or social participation" }, { v: 5, l: "5 Lower moderate disability: unable to work, or only in a sheltered setting" },
      { v: 4, l: "4 Upper severe disability: independent at home for about 8 h but needs help outside" }, { v: 3, l: "3 Lower severe disability: needs help with daily activities at home" },
      { v: 2, l: "2 Vegetative state (unresponsive wakefulness)" }, { v: 1, l: "1 Dead" } ] } ],
    compute(v) {
      if (v.g == null) return null;
      return { big: `GOS-E ${v.g}`, label: v.g >= 5 ? "Favourable outcome (GOS-E 5–8)" : "Unfavourable outcome (GOS-E 1–4)", alert: v.g <= 4,
        html: `<p class="muted">Assess with the structured interview (Wilson et al., 1998), usually at 3, 6 and 12 months.</p>` };
    } }

  ];

  /* Groups for the Calculators and scales hub */
  const GROUP = {
    gcs: "Coma and consciousness", four: "Coma and consciousness",
    nihss: "Stroke",
    ichscore: "Haemorrhage (ICH and SAH)", func: "Haemorrhage (ICH and SAH)", abc2: "Haemorrhage (ICH and SAH)", sahgrade: "Haemorrhage (ICH and SAH)", vasograde: "Haemorrhage (ICH and SAH)",
    marshall: "TBI imaging", rotterdam: "TBI imaging",
    rass: "Sedation, pain and delirium", cpot: "Sedation, pain and delirium", camicu: "Sedation, pain and delirium",
    cpp: "ICP, fluids and sodium", osm: "ICP, fluids and sodium", sodium: "ICP, fluids and sodium",
    sedose: "Seizures", stess: "Seizures",
    psh: "Other ICU complications", fourts: "Other ICU complications",
    mrs: "Functional outcome", gos: "Functional outcome", gose: "Functional outcome"
  };
  NCC.CALC_GROUPS = ["Coma and consciousness", "Stroke", "Haemorrhage (ICH and SAH)", "TBI imaging", "Sedation, pain and delirium", "ICP, fluids and sodium", "Seizures", "Other ICU complications", "Functional outcome"];
  NCC.calculators.forEach((c) => { c.group = GROUP[c.id] || "Other"; });
})();
