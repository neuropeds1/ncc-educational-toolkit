/*
  TOPIC MODULES
  -------------
  Each module is one object. To add a module, copy an existing one and edit it.
  NOTE: once Firebase is set up, Firestore is the source of truth and these files are only
  the starter content (and the fallback for a phone that has never been online).
  group: the menu section the module is listed under (e.g. "Trauma", "Cerebrovascular").
  status: "draft" until a faculty reviewer signs off; then set status:"reviewed",
  reviewer:"Name, credentials", reviewed:"YYYY-MM-DD".
  Callout boxes inside html: <div class="callout pearl|warn"><span class="tag">Label</span>...</div>
*/
window.NCC = window.NCC || {};
NCC.modules = [

{
  id: "overview",
  group: "Start here",
  title: "What is neurocritical care?",
  short: "The patients, the core idea of secondary brain injury, and how to use this toolkit",
  audience: ["Medical students", "Residents/fellows", "Nurses/APPs"],
  status: "draft", reviewer: null, reviewed: null, updated: "2026-12-31",
  related: { algo: [], tools: ["gcs", "four", "nihss", "cpp"], quiz: null },
  sections: [
    { h: "Key points", html: `
      <div class="callout pearl"><span class="tag">Key points</span><ul>
        <li>Neurocritical care is intensive care for people whose brain, spinal cord, nerves or muscles are acutely and seriously ill.</li>
        <li>The first injury (the bleed, the blow, the clot) has already happened. Your job is to stop <strong>secondary brain injury</strong>: hypoxia, low blood pressure, raised intracranial pressure, fever, seizures, and swings in glucose, sodium and carbon dioxide.</li>
        <li>The neurological exam is the most important monitor. Repeat it, record it in components, and act on change.</li>
        <li>Dedicated neurocritical care teams have been associated with lower hospital mortality and shorter stays.</li>
      </ul></div>` },
    { h: "Who are the patients?", html: `
      <p>A neuro ICU looks after patients with:</p>
      <ul>
        <li><strong>Traumatic brain injury</strong> and spinal cord injury</li>
        <li><strong>Stroke</strong>: subarachnoid haemorrhage, intracerebral haemorrhage, and large ischaemic strokes, often after thrombolysis or thrombectomy</li>
        <li><strong>Status epilepticus</strong></li>
        <li>Neuromuscular respiratory failure: Guillain–Barré syndrome, myasthenic crisis</li>
        <li>Brain and spinal infections, brain tumours, and care after neurosurgery</li>
        <li>Brain injury after cardiac arrest, and evaluation for brain death</li>
      </ul>
      <p>Many of these patients cannot tell you that they are getting worse. The team, especially the bedside nurse, has to notice.</p>` },
    { h: "The core idea: prevent secondary brain injury", html: `
      <p>Injured brain tissue is very sensitive to low oxygen and low blood flow. Each episode of hypoxia or hypotension after brain injury is linked with worse outcome. Most daily neuro ICU decisions protect the brain from these second hits.</p>
      <div class="table-wrap"><table>
        <tr><th>Threat</th><th>Typical goal (check your local protocol)</th></tr>
        <tr><td>Hypoxia</td><td>Avoid SpO<sub>2</sub> &lt;90%; secure the airway early if consciousness is falling</td></tr>
        <tr><td>Hypotension</td><td>Avoid it. In severe TBI, keep systolic BP ≥100–110 mmHg depending on age</td></tr>
        <tr><td>Carbon dioxide</td><td>Normocapnia (PaCO<sub>2</sub> about 35–45 mmHg). Hyperventilation only briefly, as a bridge for herniation</td></tr>
        <tr><td>Raised ICP</td><td>In severe TBI, treat ICP &gt;22 mmHg and aim for CPP 60–70 mmHg (<a href="#/tool/cpp">CPP calculator</a>)</td></tr>
        <tr><td>Fever</td><td>Look for the source and treat fever</td></tr>
        <tr><td>Seizures</td><td>Think of non-convulsive seizures when a patient does not wake as expected; get an EEG</td></tr>
        <tr><td>Glucose</td><td>Avoid hypoglycaemia and marked hyperglycaemia</td></tr>
        <tr><td>Sodium</td><td>Avoid hyponatraemia and fast sodium shifts (<a href="#/tool/sodium">sodium calculator</a>)</td></tr>
      </table></div>` },
    { h: "The neurological exam is your monitor", html: `
      <ul>
        <li>Record the GCS by component (for example E2 V1 M4), not just the total. Use the <a href="#/tool/gcs">GCS</a> or, in intubated patients, the <a href="#/tool/four">FOUR score</a>. Use the <a href="#/tool/nihss">NIHSS</a> for stroke.</li>
        <li>Check pupil size and reaction every time.</li>
        <li>Compare with the last exam, and say what changed.</li>
      </ul>
      <div class="callout warn"><span class="tag">Call for help now</span><ul>
        <li>A new dilated or unreactive pupil</li>
        <li>A fall in GCS of 2 or more points, or a fall in the motor score</li>
        <li>A new weakness, speech problem or seizure</li>
        <li>High blood pressure with a slow heart rate and irregular breathing (Cushing response)</li>
      </ul></div>` },
    { h: "A day on the neuro ICU", html: `
      <p>Three kinds of clinical communication make up most of a trainee's day:</p>
      <ul>
        <li><strong>The admission history and physical (H&amp;P):</strong> the full story once, including the time of onset, the first neurological exam and the first scan.</li>
        <li><strong>The daily progress note:</strong> what changed in the last 24 hours, organised by organ system with the neurological system first.</li>
        <li><strong>The rounds presentation:</strong> a short spoken summary that ends with a plan for today. See <a href="#/module/rounds">Presenting a patient on neuro ICU rounds</a>.</li>
      </ul>
      <p>The case presentations for <a href="#/module/case-tbi">TBI</a>, <a href="#/module/case-sah">SAH</a> and <a href="#/module/case-stroke">ischaemic stroke</a> show all three for the same patient.</p>` },
    { h: "How to use this toolkit", html: `
      <ul>
        <li><strong>Case presentations</strong>: <a href="#/module/case-tbi">severe TBI</a>, <a href="#/module/case-sah">subarachnoid haemorrhage</a> and <a href="#/module/case-stroke">ischaemic stroke</a>, each with a worked admission H&amp;P, a daily progress note and a rounds presentation.</li>
        <li><strong>Pearl of the day</strong> on the home page: one practical point a day. See <a href="#/pearls">all pearls</a>.</li>
        <li><strong><a href="#/tools">Calculators and scales</a>:</strong> the scores used on rounds every day, with their original references. They work offline.</li>
        <li><strong>Topic modules</strong> (<a href="#/learn">Learn</a>): short guideline-based summaries of the main conditions.</li>
        <li><strong><a href="#/algo">Pathways</a>:</strong> step-by-step decisions.</li>
        <li><strong><a href="#/quiz">Quiz</a></strong> and the question of the day, to test yourself.</li>
        <li><strong><a href="#/refs">References</a>:</strong> every source, in AMA style, linked to PubMed.</li>
      </ul>
      <p class="muted">Content marked Draft has not yet been reviewed by faculty. This toolkit supports learning; follow your institution's protocols and your senior's advice.</p>` },
    { h: "Your first week", html: `
      <ul>
        <li>Learn to examine a comatose patient well. It is the skill used most.</li>
        <li>Know your escalation route: who to call, and how, for each patient.</li>
        <li>Never send an unstable or deteriorating patient for a scan without monitoring and a person who can manage the airway.</li>
        <li>On every patient, ask: what is the ICP and CPP doing, what is the sodium, and is there any sign of seizures?</li>
        <li>Read the nursing neurological observation chart. Trends show deterioration before single values do.</li>
        <li>Families are frightened. Give a consistent message agreed with the team.</li>
      </ul>` }
  ],
  refs: [
    { pmid: "15640647", text: "Suarez JI, et al. Length of stay and mortality in neurocritically ill patients: impact of a specialized neurocritical care team. Crit Care Med. 2004." },
    { pmid: "27654000", text: "Carney N, et al. Guidelines for the management of severe traumatic brain injury, fourth edition. Neurosurgery. 2017." },
    { pmid: "4136544", text: "Teasdale G, Jennett B. Assessment of coma and impaired consciousness. A practical scale. Lancet. 1974." }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "case-tbi",
  kind: "case",
  group: "Case presentations",
  title: "Case: severe traumatic brain injury",
  short: "Admission H&P, daily progress note and rounds presentation for a patient with severe TBI and an ICP monitor",
  audience: ["Medical students", "Residents/fellows", "Nurses/APPs"],
  status: "draft", reviewer: null, reviewed: null, updated: "2026-12-31",
  related: { algo: ["icp"], tools: ["gcs", "marshall", "rotterdam", "cpp", "osm", "sodium", "psh", "gose"], quiz: "tbi" },
  sections: [
    { h: "The case", html: `
      <p><strong>Mr A, 34 years old</strong>, was thrown from a motorcycle at about 60 km/h at 22:40. He was wearing a helmet. Paramedics found him with GCS E1 V2 M4 (7), a right pupil of 5 mm that reacted sluggishly, SpO<sub>2</sub> 86% on air and BP 92/60 mmHg. He was intubated in the emergency department.</p>
      <p>CT showed right frontotemporal contusions, a thin right acute subdural haematoma (6 mm thick, not evacuated), traumatic subarachnoid blood, 4 mm midline shift and compressed basal cisterns. An ICP monitor was placed. He is now on the neuro ICU.</p>
      <p class="muted">A fictional patient, for teaching. Use the tabs below to see what to write on admission, what to write every day, and what to say on rounds.</p>` },

    { tab: "hp", h: "What the admission H&P must capture", html: `
      <ul>
        <li><strong>Mechanism and time of injury</strong>: speed, helmet or seatbelt, ejection, fall height.</li>
        <li><strong>The pre-hospital course</strong>: any hypoxia (SpO<sub>2</sub> &lt;90%) or hypotension (systolic BP &lt;90 mmHg), the best GCS <em>before</em> sedation or intubation by component, pupils, seizures, and the drugs given (sedatives and paralytics change the exam).</li>
        <li><strong>Antithrombotic drugs</strong>, alcohol or drug use, and other medical history.</li>
        <li><strong>Baseline function</strong>: work, independence, and what the patient would value. This matters for later conversations.</li>
        <li><strong>The trauma survey</strong>: cervical spine, chest, abdomen, pelvis, long bones. A brain-injured patient may hide other injuries.</li>
        <li><strong>Neurological exam</strong>: GCS components (state which sedation is running), pupil size and reaction, brainstem reflexes, motor asymmetry, spinal exam.</li>
        <li><strong>CT, described in a set order</strong>: each lesion and its size, midline shift, basal cisterns, intraventricular or subarachnoid blood. Give the <a href="#/tool/marshall">Marshall</a> and <a href="#/tool/rotterdam">Rotterdam</a> scores. Note the cervical spine imaging and whether vascular imaging is needed.</li>
        <li><strong>Labs</strong>: haemoglobin, platelets, coagulation, sodium, glucose, blood gas, alcohol and toxicology.</li>
        <li><strong>Assessment</strong>: severity (GCS 3–8 is severe), an injury list, and the main risks over the next 72 hours.</li>
        <li><strong>Plan</strong>: ICP and CPP targets, the tiered plan for raised ICP, the neurosurgical plan, seizure prophylaxis, reversal of anticoagulants, when to start VTE prophylaxis, and who has spoken to the family.</li>
      </ul>` },
    { tab: "hp", h: "Worked example: admission note", html: `
      <div class="note-example">
        <p class="nh">Identification</p><p>34-year-old man, severe TBI after a motorcycle collision at 22:40, intubated, ICP monitor in situ.</p>
        <p class="nh">History</p><p>Helmeted rider thrown about 60 km/h. On scene: GCS E1 V2 M4 (7) before any sedation; right pupil 5 mm, sluggish; left 3 mm, brisk. SpO<sub>2</sub> 86% on air and BP 92/60: <strong>one documented episode each of hypoxia and hypotension</strong>. Intubated in the ED with ketamine and rocuronium. No known anticoagulant or antiplatelet use. Smoker; no other history. Works as an electrician; independent.</p>
        <p class="nh">Trauma survey</p><p>CT cervical spine: no fracture. CT chest, abdomen and pelvis: two right rib fractures, no other injury.</p>
        <p class="nh">Exam (propofol 30 µg/kg/min, fentanyl 50 µg/h)</p><p>GCS E1 VT M4. Right pupil 4 mm, sluggish; left 3 mm, brisk. Corneals and cough present. Withdraws all four limbs to pain, less on the left.</p>
        <p class="nh">Imaging</p><p>Right frontotemporal contusions (largest 18 mL by <a href="#/tool/abc2">ABC/2</a>), right acute subdural haematoma 6 mm, traumatic SAH, midline shift 4 mm, basal cisterns compressed. Marshall diffuse injury III; Rotterdam 4.</p>
        <p class="nh">Labs</p><p>Hb 118 g/L, platelets 210, INR 1.1, Na 139, glucose 9.2 mmol/L, ethanol negative.</p>
        <p class="nh">Assessment</p><p>Severe TBI with diffuse swelling and right frontotemporal contusions, at risk of contusion expansion and raised ICP over the next 72 h. Secondary insults before arrival.</p>
        <p class="nh">Plan</p>
        <p>1. ICP monitor (placed 01:30); treat ICP &gt;22 mmHg; CPP 60–70 mmHg. Head of bed 30°, head midline, normothermia, normocapnia (PaCO<sub>2</sub> 35–40 mmHg).<br>
        2. Tier 1 if ICP rises: deepen sedation and analgesia, then hypertonic saline or mannitol (see the <a href="#/algo/icp">ICP crisis pathway</a>).<br>
        3. Repeat CT at 6 h, or sooner if ICP rises or the pupils change. Neurosurgery is following.<br>
        4. Levetiracetam for 7 days for early post-traumatic seizure prophylaxis.<br>
        5. Na and glucose every 6 h. Hb target &gt;70 g/L.<br>
        6. Mechanical VTE prophylaxis now; discuss drug prophylaxis once CT is stable at 24 h.<br>
        7. Family (wife) updated at 02:15 by the ICU fellow and the neurosurgeon.</p>
      </div>` },
    { tab: "hp", h: "Pitfalls in the admission note", html: `
      <ul>
        <li>Writing "GCS 3, intubated" without the <strong>pre-intubation</strong> GCS. The first reliable exam is a key prognostic fact, and later teams cannot recover it.</li>
        <li>Missing the pre-hospital hypoxia and hypotension. They change prognosis and should be recorded as events, with values.</li>
        <li>Describing the CT as "bleeds" without sizes, shift and cisterns.</li>
        <li>Forgetting the cervical spine, or the anticoagulant history.</li>
        <li>A plan with no explicit ICP and CPP targets, or no trigger for a repeat CT.</li>
      </ul>` },

    { tab: "progress", h: "What to write every day", html: `
      <ul>
        <li><strong>Day after injury</strong> and the overnight events in one or two lines.</li>
        <li><strong>Neurological exam</strong>: GCS components (state the sedation), pupils, any change. Say if a sedation hold was done or deliberately avoided.</li>
        <li><strong>ICP and CPP</strong>: the range over 24 h, how many episodes of ICP &gt;22 mmHg and how long they lasted, what treated them, and which tier of therapy the patient is on now. If there is an EVD: its level, whether it is open, and CSF output.</li>
        <li><strong>Osmotherapy</strong>: doses in 24 h, serum sodium trend and osmolality (and the <a href="#/tool/osm">osmolar gap</a> if mannitol is used).</li>
        <li><strong>Systems</strong>: ventilation and PaCO<sub>2</sub>; MAP and vasopressors; temperature; glucose; Hb, platelets and coagulation; fluid balance; feeding (aim to reach basal calories by day 5); lines and infection; VTE prophylaxis; seizure prophylaxis (day x of 7).</li>
        <li><strong>Imaging</strong>: the latest CT compared with the last one.</li>
        <li><strong>Assessment and plan by problem</strong>, starting with the brain, and who was updated in the family.</li>
      </ul>
      <div class="callout pearl"><span class="tag">Tip</span><p>Look out after the first week for episodes of fast heart rate, high blood pressure, fever, sweating and posturing. That may be paroxysmal sympathetic hyperactivity: score it with the <a href="#/tool/psh">PSH-AM</a> once other causes are excluded.</p></div>` },
    { tab: "progress", h: "Worked example: day 3 progress note", html: `
      <div class="note-example">
        <p class="nh">Day 3 after severe TBI (motorcycle collision)</p>
        <p class="nh">Overnight</p><p>Two ICP surges to 26 and 28 mmHg with suctioning, each settling within 10 minutes after a fentanyl bolus. One dose of 3% saline 250 mL at 03:00.</p>
        <p class="nh">Neuro (propofol 40 µg/kg/min, fentanyl 75 µg/h; no sedation hold, because of ICP)</p><p>GCS E1 VT M4, unchanged. Pupils 3 mm and brisk on both sides (the right was sluggish on admission). Cough present.</p>
        <p class="nh">ICP / CPP</p><p>ICP 12–19 mmHg, apart from the two surges above. CPP 62–78 mmHg. Tier 1 therapy.</p>
        <p class="nh">Osmotherapy</p><p>Na 146 → 149 mmol/L (target 145–155); serum osmolality 304 mOsm/kg.</p>
        <p class="nh">Systems</p><p>Resp: volume control, FiO<sub>2</sub> 0.35, PaCO<sub>2</sub> 37 mmHg. CVS: MAP 80–92, norepinephrine 0.05 µg/kg/min. Temp max 37.9 °C. Glucose 7–9 mmol/L. Hb 101 g/L, platelets 160. Balance +600 mL. Enteral feeds at 40 mL/h, increasing to goal. Levetiracetam day 3 of 7. Enoxaparin started yesterday (CT stable at 24 h).</p>
        <p class="nh">Imaging</p><p>CT day 2: contusions slightly larger (18 → 22 mL), midline shift 4 mm, unchanged; cisterns compressed.</p>
        <p class="nh">Assessment and plan</p>
        <p>1. Severe TBI, ICP mostly controlled on tier 1. Continue current sedation. Pre-oxygenate and give a fentanyl bolus before suctioning. If ICP &gt;22 mmHg for more than 5 minutes despite this: hypertonic saline and call neurosurgery; repeat CT for any new pupil change.<br>
        2. Low-grade fever: send cultures if &gt;38 °C; keep normothermic.<br>
        3. Feeds to goal by tomorrow.<br>
        4. Family meeting today at 16:00 with neurosurgery.</p>
      </div>` },
    { tab: "progress", h: "Pitfalls in the progress note", html: `
      <ul>
        <li>"ICP stable." Give the range, the episodes above threshold and what was done.</li>
        <li>Copying yesterday's exam forward. Examine and write today's.</li>
        <li>Not linking events to causes (ICP surges with suctioning, a fever with a rising ICP).</li>
        <li>Forgetting the day counts: seizure prophylaxis, antibiotics, line days.</li>
        <li>No plan for what to do if the ICP rises again tonight.</li>
      </ul>` },

    { tab: "rounds", h: "How to present on rounds", html: `
      <ol>
        <li><strong>One line</strong>: age, injury, day after injury, and the key devices.</li>
        <li><strong>Neuro first</strong>: the exam today compared with yesterday, then ICP and CPP numbers with the tier of therapy.</li>
        <li><strong>Overnight events</strong> that matter.</li>
        <li><strong>Systems in brief</strong>: only what is abnormal or needs a decision.</li>
        <li><strong>Assessment</strong> in one sentence: better, same or worse, and why.</li>
        <li><strong>Today's goals</strong> and the questions for the team.</li>
      </ol>
      <p>Aim for about 2 minutes. See also <a href="#/module/rounds">Presenting a patient on neuro ICU rounds</a>.</p>` },
    { tab: "rounds", h: "Worked example: what to say", html: `
      <div class="say">
        <p>"This is Mr A, a 34-year-old man on <strong>day 3 after a severe TBI</strong> from a motorcycle collision, with right frontotemporal contusions and a thin subdural, managed without surgery, with an ICP monitor."</p>
        <p>"<strong>Neuro:</strong> on propofol and fentanyl, no sedation hold because of ICP. He is E1, intubated, M4, unchanged. His pupils are now equal and brisk; the right was sluggish on admission. ICP has been 12 to 19, with two surges to 28 on suctioning that settled with a fentanyl bolus. CPP 62 to 78. One dose of 3% saline overnight. Sodium is 149."</p>
        <p>"Yesterday's CT showed the contusions slightly larger, at 22 mL, with no change in the shift."</p>
        <p>"<strong>Other systems:</strong> on low-dose norepinephrine for CPP, PaCO<sub>2</sub> 37, a low-grade temperature of 37.9, feeds increasing, enoxaparin started yesterday."</p>
        <p>"<strong>Overall</strong>, ICP is controlled on tier 1 and he is not worse. <strong>Goals today:</strong> ICP below 22, CPP 60 to 70, sodium 145 to 155, feeds to goal and a family meeting at 4. <strong>Question:</strong> should we repeat the CT today, given the contusion growth?"</p>
      </div>` },
    { tab: "rounds", h: "Pitfalls on rounds", html: `
      <ul>
        <li>Starting with the ventilator or the lines. Start with the brain.</li>
        <li>Reading the chart line by line. Summarise the trends.</li>
        <li>Saying "stable" without numbers.</li>
        <li>Ending without goals or a question. The team needs to know what you want decided.</li>
      </ul>` }
  ],
  refs: [
    { pmid: "27654000", text: "Carney N, et al. Guidelines for the management of severe traumatic brain injury, fourth edition. Neurosurgery. 2017." },
    { pmid: "31659383", text: "Hawryluk GWJ, et al. A management algorithm for patients with intracranial pressure monitoring: the SIBICC. Intensive Care Med. 2019." },
    { pmid: "16331165", text: "Maas AI, et al. Prediction of outcome in traumatic brain injury with computed tomographic characteristics. Neurosurgery. 2005." },
    { pmid: "4136544", text: "Teasdale G, Jennett B. Assessment of coma and impaired consciousness. Lancet. 1974." }
  ]
},
{
  id: "case-sah",
  kind: "case",
  group: "Case presentations",
  title: "Case: aneurysmal subarachnoid haemorrhage",
  short: "Admission H&P, daily progress note and rounds presentation for a patient with SAH in the delayed cerebral ischaemia window",
  audience: ["Medical students", "Residents/fellows", "Nurses/APPs"],
  status: "draft", reviewer: null, reviewed: null, updated: "2026-12-31",
  related: { algo: [], tools: ["sahgrade", "vasograde", "gcs", "sodium", "cpp"], quiz: "sah" },
  sections: [
    { h: "The case", html: `
      <p><strong>Mrs B, 52 years old</strong>, had a sudden, severe headache ("the worst of my life") while lifting a box at 14:20, then vomited. She did not lose consciousness. On arrival her GCS was 14 (E4 V4 M6) with no focal deficit, and BP 178/96 mmHg.</p>
      <p>CT showed thick subarachnoid blood in the basal cisterns with intraventricular blood and early hydrocephalus. CT angiography showed a 6 mm anterior communicating artery aneurysm. An EVD was placed, and the aneurysm was coiled the next morning.</p>
      <p class="muted">A fictional patient, for teaching. Use the tabs below to see what to write on admission, what to write every day, and what to say on rounds.</p>` },

    { tab: "hp", h: "What the admission H&P must capture", html: `
      <ul>
        <li><strong>The exact time of the ictus</strong> (headache onset). Days after SAH are counted from it, and they define the window for delayed cerebral ischaemia (DCI).</li>
        <li>How it started: thunderclap onset, loss of consciousness, seizure, any warning headache in the weeks before.</li>
        <li><strong>Clinical grade</strong> after resuscitation: GCS by component, focal deficit, then the <a href="#/tool/sahgrade">WFNS and Hunt–Hess grades</a>.</li>
        <li><strong>Radiological grade</strong>: the modified Fisher grade, intraventricular blood, hydrocephalus, any haematoma.</li>
        <li><strong>The aneurysm</strong>: location, size, and the plan and timing for securing it (coiling or clipping).</li>
        <li><strong>Risk factors</strong>: hypertension, smoking, family history, cocaine or amphetamine use, polycystic kidney disease.</li>
        <li><strong>Heart and lungs</strong>: ECG, troponin, and echocardiography if there is a concern for stress cardiomyopathy; neurogenic pulmonary oedema.</li>
        <li><strong>Labs</strong>: sodium, glucose, coagulation, platelets, pregnancy test where relevant.</li>
        <li><strong>Plan</strong>: blood pressure target until the aneurysm is secured, nimodipine, the EVD plan, seizure management, fluids (aim for euvolaemia), sodium monitoring, and the <a href="#/tool/vasograde">VASOGRADE</a> risk of DCI.</li>
      </ul>` },
    { tab: "hp", h: "Worked example: admission note", html: `
      <div class="note-example">
        <p class="nh">Identification</p><p>52-year-old woman with aneurysmal SAH; ictus 14:20 today (day 0).</p>
        <p class="nh">History</p><p>Thunderclap headache while lifting, with vomiting. No loss of consciousness or seizure. No warning headache. Hypertension on amlodipine; smokes 10 cigarettes a day. No family history of aneurysm. Independent; works as a teacher.</p>
        <p class="nh">Exam</p><p>GCS 14 (E4 V4 M6), oriented to person only. Neck stiffness. Pupils equal and reactive. No focal motor deficit.</p>
        <p class="nh">Grades</p><p>WFNS II, Hunt–Hess III (drowsy and confused). Modified Fisher 4 (thick cisternal blood with intraventricular blood). VASOGRADE yellow.</p>
        <p class="nh">Imaging</p><p>CT: diffuse basal cistern SAH, blood in both lateral ventricles, early hydrocephalus. CTA: 6 mm anterior communicating artery aneurysm.</p>
        <p class="nh">Other results</p><p>ECG: sinus rhythm, deep T-wave inversion in V2–V5. Troponin mildly raised. Na 138 mmol/L, glucose 8.1 mmol/L, INR 1.0, platelets 245.</p>
        <p class="nh">Assessment</p><p>WFNS II, modified Fisher 4 aneurysmal SAH from an ACom aneurysm with acute hydrocephalus. High risk of rebleeding until secured, then of DCI on days 3–14.</p>
        <p class="nh">Plan</p>
        <p>1. EVD placed 18:30, open at 10 cmH<sub>2</sub>O above the tragus; record hourly output.<br>
        2. Systolic BP &lt;160 mmHg until the aneurysm is secured (nicardipine infusion).<br>
        3. Endovascular coiling planned tomorrow morning.<br>
        4. Nimodipine 60 mg every 4 h for 21 days; if BP falls, give 30 mg every 2 h.<br>
        5. Euvolaemia: isotonic fluids, strict fluid balance. Na every 12 h; do not fluid-restrict.<br>
        6. Echocardiogram for the ECG changes and troponin.<br>
        7. Analgesia (paracetamol, then opioid); laxatives.<br>
        8. Family (husband) updated by the neurosurgeon and ICU fellow at 19:00.</p>
      </div>` },
    { tab: "hp", h: "Pitfalls in the admission note", html: `
      <ul>
        <li>No ictus time, or using the arrival time instead. Every later decision counts from the ictus.</li>
        <li>Grading before resuscitation or before the EVD drains. Record the grade and when it was taken.</li>
        <li>Mixing up the Fisher and modified Fisher scales: state which one is used.</li>
        <li>Fluid-restricting a low sodium. In SAH that risks hypovolaemia and DCI.</li>
        <li>No blood pressure target before the aneurysm is secured.</li>
      </ul>` },

    { tab: "progress", h: "What to write every day", html: `
      <ul>
        <li><strong>Day after SAH</strong> (counted from the ictus) and the day after the aneurysm was secured.</li>
        <li><strong>Neurological exam in detail</strong>: level of alertness, orientation, speech, limb strength by side. In the DCI window, a new confusion or a subtle weakness may be the only sign.</li>
        <li><strong>DCI monitoring</strong>: transcranial Doppler velocities and the Lindegaard ratio if used, and any CT angiography or perfusion results.</li>
        <li><strong>Nimodipine</strong>: given as prescribed, and any drop in BP with it.</li>
        <li><strong>Volume and sodium</strong>: fluid balance, signs of hypovolaemia, sodium trend and urine output. Hyponatraemia is common.</li>
        <li><strong>EVD</strong>: level, open or clamped, hourly and 24 h output, ICP, CSF appearance and cell count, and the weaning plan.</li>
        <li><strong>Other systems</strong>: temperature (fever is common and worsens outcome), glucose, heart (echo, troponin), lungs, VTE prophylaxis (heparin once the aneurysm is secured), bowels, analgesia.</li>
        <li><strong>Assessment and plan by problem</strong>, and who was updated.</li>
      </ul>` },
    { tab: "progress", h: "Worked example: day 6 progress note", html: `
      <div class="note-example">
        <p class="nh">Day 6 after SAH (ictus 14:20 on day 0); day 5 after coiling of an ACom aneurysm</p>
        <p class="nh">Overnight</p><p>Nurse reports she was "slower" at 04:00, with slight drift of the right arm, which was better by 06:00.</p>
        <p class="nh">Neuro</p><p>GCS 15 but slow to answer; oriented to place, not to date (yesterday fully oriented). Right pronator drift. Speech fluent. Pupils equal.</p>
        <p class="nh">DCI monitoring</p><p>TCD: left MCA mean velocity 165 cm/s (yesterday 110), Lindegaard ratio 4.2.</p>
        <p class="nh">Nimodipine</p><p>Taking 60 mg every 4 h; no hypotension.</p>
        <p class="nh">Volume and sodium</p><p>Balance −900 mL over 24 h; urine output 4.1 L. Na 131 mmol/L (yesterday 136).</p>
        <p class="nh">EVD</p><p>Open at 10 cmH<sub>2</sub>O; 160 mL in 24 h; ICP 8–14 mmHg; CSF clearing.</p>
        <p class="nh">Other</p><p>Temp max 38.4 °C. Glucose 6–9 mmol/L. Heparin 5000 units every 8 h. Echo: normal function.</p>
        <p class="nh">Assessment and plan</p>
        <p>1. <strong>Suspected DCI</strong> (new confusion and right arm drift, with rising left MCA velocities). Urgent CT and CT perfusion this morning; inform the neurointerventional team. Correct volume first: isotonic bolus, then match urine output. Discuss blood pressure augmentation with the attending and the threshold for angiography.<br>
        2. Hyponatraemia with high urine output: probably cerebral salt wasting. Do not restrict fluid. Start fludrocortisone; check Na every 6 h.<br>
        3. Fever: cultures from blood, urine and CSF; paracetamol; keep normothermic.<br>
        4. EVD: postpone the clamp trial until DCI is excluded.<br>
        5. Husband updated by phone at 08:15.</p>
      </div>` },
    { tab: "progress", h: "Pitfalls in the progress note", html: `
      <ul>
        <li>Writing "neuro intact" in the DCI window. Write exactly what was tested: orientation, speech, drift.</li>
        <li>Dismissing a nurse's report of a transient change. In days 3–14 it may be the first sign of DCI.</li>
        <li>Treating low sodium with fluid restriction.</li>
        <li>Not counting the day after SAH, or counting from admission instead of the ictus.</li>
      </ul>` },

    { tab: "rounds", h: "How to present on rounds", html: `
      <ol>
        <li><strong>One line</strong>: age, SAH grade, aneurysm and how it was secured, and the <strong>day after SAH</strong>.</li>
        <li><strong>Neuro first</strong>: the exam compared with yesterday and any new deficit; then DCI monitoring results.</li>
        <li><strong>EVD</strong>: ICP, output and the weaning plan.</li>
        <li><strong>Volume and sodium.</strong></li>
        <li><strong>Other systems</strong> briefly.</li>
        <li><strong>Assessment and today's goals</strong>, ending with the decision you need.</li>
      </ol>` },
    { tab: "rounds", h: "Worked example: what to say", html: `
      <div class="say">
        <p>"This is Mrs B, 52, with a WFNS 2, modified Fisher 4 subarachnoid haemorrhage from an ACom aneurysm, coiled on day 1. <strong>Today is day 6, so she is in the DCI window.</strong>"</p>
        <p>"<strong>Overnight</strong> the nurse noticed she was slower, with a right arm drift, at 4 am; it improved by 6. <strong>This morning</strong> she is GCS 15 but slow, not oriented to the date, which is new, and she still has a mild right pronator drift. Left MCA velocity has risen from 110 to 165 with a Lindegaard ratio of 4.2."</p>
        <p>"She is 900 mL negative with a urine output of 4 litres, and her sodium has dropped from 136 to 131. EVD is open at 10 with 160 mL out and normal ICP. She has a fever of 38.4."</p>
        <p>"<strong>My assessment</strong> is delayed cerebral ischaemia, with hypovolaemia and cerebral salt wasting making it worse. <strong>I'd like to</strong> give a fluid bolus now, get CT perfusion this morning, start fludrocortisone and send cultures. <strong>Question:</strong> do we start blood pressure augmentation now, and what is our threshold for angiography?"</p>
      </div>` },
    { tab: "rounds", h: "Pitfalls on rounds", html: `
      <ul>
        <li>Not saying the day after SAH at the start. It tells everyone how worried to be.</li>
        <li>Burying a new deficit in the middle of the presentation. Lead with it.</li>
        <li>Giving TCD numbers without the trend or the Lindegaard ratio.</li>
        <li>Ending without a clear question when a time-critical decision is needed.</li>
      </ul>` }
  ],
  refs: [
    { pmid: "37212182", text: "Hoh BL, et al. 2023 Guideline for the management of patients with aneurysmal subarachnoid hemorrhage. Stroke. 2023." },
    { pmid: "2496789", text: "Pickard JD, et al. Effect of oral nimodipine on cerebral infarction and outcome after subarachnoid haemorrhage: British aneurysm nimodipine trial. BMJ. 1989." },
    { pmid: "25977276", text: "de Oliveira Manoel AL, et al. The VASOGRADE: a simple grading scale for prediction of delayed cerebral ischemia after subarachnoid hemorrhage. Stroke. 2015." }
  ]
},
{
  id: "case-stroke",
  kind: "case",
  group: "Case presentations",
  title: "Case: acute ischaemic stroke",
  short: "Admission H&P, daily progress note and rounds presentation after thrombolysis and thrombectomy for a large-vessel stroke",
  audience: ["Medical students", "Residents/fellows", "Nurses/APPs"],
  status: "draft", reviewer: null, reviewed: null, updated: "2026-12-31",
  related: { algo: [], tools: ["nihss", "mrs", "gcs", "sodium"], quiz: null },
  sections: [
    { h: "The case", html: `
      <p><strong>Mr C, 58 years old</strong>, was last seen well at 07:50 at breakfast. At 08:05 his wife found him unable to speak, with a weak right arm and leg. He arrived at the emergency department at 08:40 with an NIHSS of 18 and BP 192/104 mmHg.</p>
      <p>CT showed early changes in the left MCA territory (ASPECTS 8); CT angiography showed a left M1 occlusion. He received intravenous thrombolysis and went straight to thrombectomy, with good but incomplete reperfusion. He is now on the neuro ICU.</p>
      <p class="muted">A fictional patient, for teaching. Use the tabs below to see what to write on admission, what to write every day, and what to say on rounds.</p>` },

    { tab: "hp", h: "What the admission H&P must capture", html: `
      <ul>
        <li><strong>Last known well time</strong>, not the time the symptoms were found. It sets the treatment window and must be exact.</li>
        <li><strong>The time line</strong>: arrival, CT, thrombolysis (drug, dose and time), groin puncture, reperfusion time and result (the eTICI grade).</li>
        <li><strong>Severity</strong>: <a href="#/tool/nihss">NIHSS</a> on arrival, with the main deficits, and after treatment.</li>
        <li><strong>Pre-stroke function</strong>: the <a href="#/tool/mrs">modified Rankin Scale</a> before the stroke.</li>
        <li><strong>Imaging</strong>: ASPECTS or infarct core, the occlusion site, collaterals or perfusion results, any haemorrhage.</li>
        <li><strong>Glucose before thrombolysis</strong>, and BP before and after.</li>
        <li><strong>Cause clues</strong>: atrial fibrillation, carotid disease, recent heart attack, endocarditis, dissection, and the drug history (anticoagulants, antiplatelets).</li>
        <li><strong>Swallow</strong>: nil by mouth until screened.</li>
        <li><strong>Plan</strong>: the BP target for the first 24 h, the neuro observation schedule, no antithrombotic drugs for 24 h after thrombolysis, a repeat scan at 24 h, and the warning signs of bleeding or swelling.</li>
      </ul>` },
    { tab: "hp", h: "Worked example: admission note", html: `
      <div class="note-example">
        <p class="nh">Identification</p><p>58-year-old man with a left MCA ischaemic stroke from an M1 occlusion, after IV thrombolysis and thrombectomy.</p>
        <p class="nh">Time line</p><p>Last known well 07:50. Found 08:05. ED arrival 08:40. CT 08:52. Tenecteplase 0.25 mg/kg at 09:05. Groin puncture 09:30. Reperfusion eTICI 2b at 10:05 (two passes).</p>
        <p class="nh">History</p><p>Hypertension and type 2 diabetes. No anticoagulants. Pre-stroke mRS 0; works as a driver.</p>
        <p class="nh">Exam</p><p>NIHSS 18 on arrival (global aphasia, left gaze preference, dense right hemiparesis, right facial palsy). NIHSS 14 after thrombectomy. GCS E4 V1 M6.</p>
        <p class="nh">Imaging</p><p>CT: ASPECTS 8, no haemorrhage. CTA: left M1 occlusion, moderate collaterals.</p>
        <p class="nh">Labs and ECG</p><p>Glucose 11.2 mmol/L before thrombolysis. Platelets 230, INR 1.0. ECG: sinus rhythm.</p>
        <p class="nh">Assessment</p><p>Left MCA stroke, partly reperfused. The main risks in the next 72 h are symptomatic haemorrhage, malignant brain swelling and aspiration.</p>
        <p class="nh">Plan</p>
        <p>1. BP &lt;180/105 mmHg for 24 h (labetalol or nicardipine).<br>
        2. Neuro checks and BP every 15 min for 2 h, every 30 min for 6 h, then hourly to 24 h after thrombolysis.<br>
        3. Any new headache, vomiting, a rise in BP or worse exam: urgent CT.<br>
        4. No antiplatelets or anticoagulants until the 24 h scan excludes haemorrhage.<br>
        5. Nil by mouth until swallow screen. Head of bed 30°.<br>
        6. Glucose 7.8–10 mmol/L; avoid hypoglycaemia. Treat fever.<br>
        7. Cardiac telemetry for atrial fibrillation. Statin once swallowing is safe, or by tube.<br>
        8. Intermittent pneumatic compression for VTE prophylaxis.<br>
        9. Wife updated after the procedure by the stroke fellow.</p>
      </div>` },
    { tab: "hp", h: "Pitfalls in the admission note", html: `
      <ul>
        <li>Recording the time the patient was found as the onset time.</li>
        <li>No pre-stroke mRS. It is needed for decisions about surgery and for interpreting the outcome.</li>
        <li>Giving the NIHSS total without the main deficits.</li>
        <li>No clear BP target, or no instructions on what to do if the patient worsens.</li>
        <li>Giving oral drugs or food before a swallow screen.</li>
      </ul>` },

    { tab: "progress", h: "What to write every day", html: `
      <ul>
        <li><strong>Day after stroke</strong> and after treatment.</li>
        <li><strong>NIHSS today</strong> compared with yesterday, and the level of alertness. Drowsiness can be the first sign of swelling.</li>
        <li><strong>Swelling</strong>: for a large MCA stroke, watch most closely on days 2–5. Note the infarct size and midline shift on imaging, and whether decompressive surgery has been discussed (benefit is greatest if done within 48 h, in selected patients).</li>
        <li><strong>The 24 h scan</strong>: infarct size, haemorrhagic transformation, and what it means for antithrombotic drugs.</li>
        <li><strong>BP</strong> against the target, <strong>glucose</strong>, <strong>temperature</strong>.</li>
        <li><strong>Swallow and chest</strong>: screen result, feeding route, signs of aspiration.</li>
        <li><strong>Cause work-up</strong>: heart rhythm monitoring, echocardiogram, vessel imaging, lipids, HbA1c.</li>
        <li><strong>Secondary prevention</strong>: antiplatelet or anticoagulant plan and its timing, statin.</li>
        <li><strong>VTE prophylaxis, mobilisation and therapy</strong>, and who was updated.</li>
      </ul>` },
    { tab: "progress", h: "Worked example: day 2 progress note", html: `
      <div class="note-example">
        <p class="nh">Day 2 after left MCA ischaemic stroke (last known well 07:50 yesterday); 26 h after thrombolysis and thrombectomy</p>
        <p class="nh">Overnight</p><p>More drowsy since 04:00. One episode of atrial fibrillation on telemetry, lasting 3 h.</p>
        <p class="nh">Neuro</p><p>NIHSS 20 (yesterday 14 after thrombectomy): now drowsy, needing repeated stimulation to wake (item 1a scores 2). Global aphasia, dense right hemiparesis. Pupils equal.</p>
        <p class="nh">Imaging</p><p>CT at 24 h: infarct of about two-thirds of the left MCA territory, midline shift 5 mm, petechial haemorrhagic transformation (HI1), no haematoma.</p>
        <p class="nh">Systems</p><p>BP 150–172/80–95. Glucose 8–11 mmol/L. Temp max 37.6 °C. Failed the bedside swallow screen; nasogastric tube placed. Chest clear. IPC on.</p>
        <p class="nh">Assessment and plan</p>
        <p>1. <strong>Large left MCA infarct with early swelling</strong> (worse drowsiness, shift 5 mm). Within 48 h of onset, and he was independent before the stroke. Urgent neurosurgery review today for decompressive hemicraniectomy. Family meeting this morning to discuss the likely outcomes with and without surgery. Neuro checks hourly; head of bed 30°; repeat CT for any further decline; hyperosmolar therapy as a bridge if needed.<br>
        2. New atrial fibrillation: rate control. Anticoagulation later; timing depends on infarct size and on surgery. Hold antiplatelets until the surgical decision.<br>
        3. Dysphagia: tube feeds; speech therapy review.<br>
        4. Glucose: adjust insulin to 7.8–10 mmol/L.<br>
        5. Statin by tube.</p>
      </div>` },
    { tab: "progress", h: "Pitfalls in the progress note", html: `
      <ul>
        <li>Missing the change in alertness because the NIHSS total changed only a little. Look at item 1a.</li>
        <li>Waiting for a large shift on CT before calling neurosurgery. The window for surgery is short.</li>
        <li>Starting an antithrombotic before reviewing the 24 h scan.</li>
        <li>No mention of swallow, which causes much of the early morbidity.</li>
      </ul>` },

    { tab: "rounds", h: "How to present on rounds", html: `
      <ol>
        <li><strong>One line</strong>: age, stroke territory and occlusion, treatment and result, and the day after stroke.</li>
        <li><strong>Neuro first</strong>: the NIHSS today compared with yesterday, and alertness.</li>
        <li><strong>Imaging</strong>: the 24 h scan, swelling and haemorrhage.</li>
        <li><strong>Overnight events</strong>, such as new atrial fibrillation.</li>
        <li><strong>Other systems</strong> briefly: BP, glucose, temperature, swallow.</li>
        <li><strong>Assessment and today's decisions</strong>: surgery, antithrombotics, family meeting.</li>
      </ol>` },
    { tab: "rounds", h: "Worked example: what to say", html: `
      <div class="say">
        <p>"This is Mr C, a 58-year-old man, on <strong>day 2 after a left MCA stroke</strong> from an M1 occlusion, treated with tenecteplase and thrombectomy with eTICI 2b reperfusion. He was fully independent before."</p>
        <p>"<strong>He is worse:</strong> NIHSS 20 this morning, up from 14 after thrombectomy, and he is now drowsy and needs repeated stimulation to wake. The 24 hour CT shows an infarct of about two-thirds of the MCA territory with 5 millimetres of shift and petechial haemorrhage only."</p>
        <p>"<strong>Overnight</strong> he had 3 hours of new atrial fibrillation. BP is within target at 150 to 172. He failed his swallow screen and has a nasogastric tube."</p>
        <p>"<strong>My assessment</strong> is early malignant swelling of a large MCA infarct, and he is still within 48 hours. <strong>Today</strong> I'd like an urgent neurosurgery review for hemicraniectomy and a family meeting this morning. We are holding antiplatelets until that decision. <strong>Question:</strong> do we start hyperosmolar therapy now as a bridge?"</p>
      </div>` },
    { tab: "rounds", h: "Pitfalls on rounds", html: `
      <ul>
        <li>Saying "NIHSS 20" without saying what changed.</li>
        <li>Leaving the time-critical decision (surgery within 48 h) until the end.</li>
        <li>Not stating the pre-stroke function, which drives the surgical discussion.</li>
      </ul>` }
  ],
  refs: [
    { pmid: "41582814", text: "Prabhakaran S, et al. 2026 Guideline for the early management of patients with acute ischemic stroke. Stroke. 2026." },
    { pmid: "2749846", text: "Brott T, et al. Measurements of acute cerebral infarction: a clinical examination scale. Stroke. 1989." },
    { pmid: "3363593", text: "van Swieten JC, et al. Interobserver agreement for the assessment of handicap in stroke patients. Stroke. 1988." }
  ]
},

{
  id: "tbi",
  group: "Trauma",
  title: "Severe traumatic brain injury",
  short: "Preventing secondary injury, ICP/CPP targets, tiered therapy",
  audience: ["Residents/fellows", "Nurses/APPs", "Attendings"],
  status: "draft", reviewer: null, reviewed: null, updated: "2026-12-30",
  related: { algo: ["icp"], tools: ["gcs", "cpp", "osm"], quiz: "tbi" },
  sections: [
    { h: "Key points", html: `
      <div class="callout pearl"><span class="tag">Key points</span><ul>
        <li>Severe TBI = GCS 3&ndash;8 <em>after</em> resuscitation. Record pupils with every GCS.</li>
        <li>A single episode of hypotension or hypoxia worsens outcome. Prevent both from the scene onward.</li>
        <li>Treat ICP above 22 mmHg; aim for CPP 60&ndash;70 mmHg.</li>
        <li>Steroids are harmful in TBI. Prophylactic hyperventilation (PaCO<sub>2</sub> &le;25 mmHg) is not recommended.</li>
      </ul></div>` },
    { h: "Classification", html: `
      <div class="table-wrap"><table>
        <tr><th>Severity</th><th>GCS</th></tr>
        <tr><td>Mild</td><td>13&ndash;15</td></tr>
        <tr><td>Moderate</td><td>9&ndash;12</td></tr>
        <tr><td>Severe</td><td>3&ndash;8</td></tr>
      </table></div>
      <p>Report the GCS by component (e.g., E2 V1 M4) and note the best motor response, which is the strongest predictor of outcome. In intubated patients record V as &ldquo;T&rdquo;.</p>` },
    { h: "Prevent secondary brain injury", html: `
      <div class="table-wrap"><table>
        <tr><th>Variable</th><th>Target</th></tr>
        <tr><td>Systolic BP</td><td>&ge;100 mmHg (age 50&ndash;69); &ge;110 mmHg (age 15&ndash;49 or &gt;70)</td></tr>
        <tr><td>Oxygenation</td><td>Avoid SpO<sub>2</sub> &lt;90% or PaO<sub>2</sub> &lt;60 mmHg; many protocols aim for SpO<sub>2</sub> &ge;94%</td></tr>
        <tr><td>PaCO<sub>2</sub></td><td>35&ndash;45 mmHg (normocapnia)</td></tr>
        <tr><td>Temperature</td><td>Avoid fever. Prophylactic hypothermia is not recommended.</td></tr>
        <tr><td>Sodium</td><td>Avoid hyponatraemia (keep Na &ge;135 mmol/L)</td></tr>
        <tr><td>Glucose</td><td>Avoid hypoglycaemia and marked hyperglycaemia (e.g., 140&ndash;180 mg/dL)</td></tr>
        <tr><td>Haemoglobin</td><td>&gt;7 g/dL</td></tr>
        <tr><td>Position</td><td>Head of bed 30&deg;, neck neutral, avoid tight tube ties or cervical collar compressing the jugular veins</td></tr>
      </table></div>` },
    { h: "ICP and CPP", html: `
      <ul>
        <li>The Brain Trauma Foundation guideline recommends ICP monitoring in salvageable severe TBI to reduce in-hospital and 2-week mortality.</li>
        <li><strong>Treat ICP &gt;22 mmHg.</strong> A sustained value, not a brief spike during suctioning, defines a crisis.</li>
        <li><strong>CPP = MAP &minus; ICP.</strong> Target 60&ndash;70 mmHg. Pushing CPP above 70 mmHg with fluids and vasopressors raises the risk of ARDS.</li>
        <li>Zero the arterial transducer at the tragus (level of the foramen of Monro) when calculating CPP.</li>
        <li>Use the tiered approach in <a href="#/algo/icp">ICP crisis pathway</a>.</li>
      </ul>
      <p>Where ICP monitoring is not available: in the BEST-TRIP trial, treatment guided by serial CT and clinical examination produced outcomes similar to treatment guided by an ICP monitor. Use a structured imaging-and-examination protocol with a low threshold for repeat CT, and do not continue empirical hyperosmolar therapy without reassessment.</p>` },
    { h: "Hyperosmolar therapy", html: `
      <ul>
        <li><strong>Mannitol 20%:</strong> 0.25&ndash;1 g/kg IV over 15&ndash;20 min (= 1.25&ndash;5 mL/kg of 20% solution). Causes diuresis; replace losses to avoid hypotension. Classically held if serum osmolality &gt;320 mOsm/kg or osmolar gap &gt;20 (see <a href="#/tool/osm">osmolality tool</a>).</li>
        <li><strong>Hypertonic saline 3%:</strong> 2.5&ndash;5 mL/kg (or 250 mL) bolus. Can be given peripherally for short periods. Avoid in severe hyponatraemia without a correction plan.</li>
        <li>Concentrated (23.4%) saline requires central venous access.</li>
        <li>Check sodium and osmolality every 6 h while dosing.</li>
      </ul>` },
    { h: "Other management", html: `
      <ul>
        <li><strong>Seizure prophylaxis:</strong> 7 days of phenytoin reduces early post-traumatic seizures. It does not prevent late epilepsy. Levetiracetam is widely used as an alternative.</li>
        <li><strong>Steroids:</strong> contraindicated (increased mortality in the CRASH trial).</li>
        <li><strong>Tranexamic acid (CRASH-3):</strong> 1 g IV over 10 min, then 1 g over 8 h, within 3 h of injury, reduced head-injury death in mild-to-moderate TBI. There was no clear benefit in severe TBI with bilateral unreactive pupils.</li>
        <li><strong>Decompressive craniectomy:</strong> DECRA (early bifrontal surgery for moderate ICP elevation) reduced ICU days but worsened functional outcome. RESCUEicp (last-tier surgery for refractory ICP &gt;25 mmHg) lowered mortality but led to more survivors with severe disability. Discuss likely outcomes with the family.</li>
        <li><strong>VTE prophylaxis:</strong> mechanical from admission; LMWH or UFH once the haematoma is stable on repeat CT (commonly 24&ndash;72 h).</li>
        <li><strong>Nutrition:</strong> start early enteral feeding and reach basal caloric needs by day 5&ndash;7.</li>
      </ul>` }
  ],
  refs: [
    { pmid: "27654000", text: "Carney N, et al. Guidelines for the Management of Severe Traumatic Brain Injury, 4th ed. Neurosurgery. 2017." },
    { pmid: "31659383", text: "Hawryluk GWJ, et al. SIBICC management algorithm for ICP monitoring. Intensive Care Med. 2019." },
    { pmid: "23234472", text: "Chesnut RM, et al. A trial of ICP monitoring in TBI (BEST-TRIP). N Engl J Med. 2012." },
    { pmid: "31623894", text: "CRASH-3 trial collaborators. Tranexamic acid in acute TBI. Lancet. 2019." },
    { pmid: "21434843", text: "Cooper DJ, et al. Decompressive craniectomy in diffuse TBI (DECRA). N Engl J Med. 2011." },
    { pmid: "27602507", text: "Hutchinson PJ, et al. Decompressive craniectomy for traumatic intracranial hypertension (RESCUEicp). N Engl J Med. 2016." }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "sah",
  group: "Cerebrovascular",
  title: "Aneurysmal subarachnoid haemorrhage",
  short: "Grading, securing the aneurysm, nimodipine, DCI, sodium",
  audience: ["Residents/fellows", "Nurses/APPs", "Attendings"],
  status: "draft", reviewer: null, reviewed: null, updated: "2026-12-30",
  related: { algo: [], tools: ["sahgrade", "gcs"], quiz: "sah" },
  sections: [
    { h: "Key points", html: `
      <div class="callout pearl"><span class="tag">Key points</span><ul>
        <li>Secure the aneurysm as early as possible, ideally within 24 h. Rebleeding risk is highest in the first hours.</li>
        <li>Give oral nimodipine 60 mg every 4 h for 21 days to all patients.</li>
        <li>Maintain euvolaemia. Prophylactic hypervolaemia (&ldquo;triple-H&rdquo;) is not recommended.</li>
        <li>Hyponatraemia is common. Do <em>not</em> fluid-restrict.</li>
      </ul></div>` },
    { h: "Grading scales", html: `
      <p>Use the <a href="#/tool/sahgrade">SAH grading tool</a>.</p>
      <div class="table-wrap"><table>
        <tr><th>Grade</th><th>WFNS</th><th>Hunt&ndash;Hess</th></tr>
        <tr><td>I</td><td>GCS 15, no motor deficit</td><td>Asymptomatic or mild headache, slight neck stiffness</td></tr>
        <tr><td>II</td><td>GCS 13&ndash;14, no motor deficit</td><td>Moderate&ndash;severe headache, neck stiffness, no deficit other than cranial nerve palsy</td></tr>
        <tr><td>III</td><td>GCS 13&ndash;14 with motor deficit</td><td>Drowsy or confused, mild focal deficit</td></tr>
        <tr><td>IV</td><td>GCS 7&ndash;12</td><td>Stupor, moderate&ndash;severe hemiparesis</td></tr>
        <tr><td>V</td><td>GCS 3&ndash;6</td><td>Deep coma, extensor posturing</td></tr>
      </table></div>
      <p><strong>Modified Fisher (CT, predicts vasospasm):</strong> 0 no SAH/IVH &middot; 1 thin SAH, no IVH &middot; 2 thin SAH with IVH &middot; 3 thick SAH, no IVH &middot; 4 thick SAH with IVH.</p>` },
    { h: "Before the aneurysm is secured", html: `
      <ul>
        <li>Control BP to reduce rebleeding while avoiding hypotension. SBP &lt;160 mmHg is commonly used; the optimal target is uncertain.</li>
        <li>Reverse anticoagulation. Treat pain and nausea; give stool softeners.</li>
        <li>Acute hydrocephalus with reduced consciousness: place an EVD, avoiding over-drainage before the aneurysm is secured.</li>
        <li>Antifibrinolytics do not improve functional outcome and are not recommended for that purpose.</li>
        <li>Avoid routine phenytoin prophylaxis, which is associated with worse outcomes. Treat clinical seizures.</li>
      </ul>` },
    { h: "After securing: DCI prevention and detection", html: `
      <ul>
        <li><strong>Nimodipine</strong> 60 mg orally or by NG tube every 4 h for 21 days. If it causes hypotension, give 30 mg every 2 h.</li>
        <li><strong>Euvolaemia</strong> with isotonic fluids. Track fluid balance daily.</li>
        <li>Delayed cerebral ischaemia peaks on days 3&ndash;14. Use frequent neurological examinations (nurses are the first detectors), with transcranial Doppler where available.</li>
        <li><strong>New deficit:</strong> exclude hydrocephalus, rebleeding, seizure, hyponatraemia, hypoxia and infection. Then raise BP stepwise (induced hypertension) and consider endovascular rescue (angioplasty or intra-arterial vasodilator).</li>
        <li>Statins and IV magnesium are not recommended to prevent DCI.</li>
      </ul>` },
    { h: "Sodium and fluid", html: `
      <ul>
        <li>Hyponatraemia (cerebral salt wasting or SIADH) is associated with DCI. Fluid restriction is harmful after SAH.</li>
        <li>Treat with sodium supplementation or hypertonic saline. Fludrocortisone may be considered to limit natriuresis.</li>
        <li>Use the <a href="#/tool/sodium">sodium change tool</a> to estimate the effect of each litre of fluid.</li>
      </ul>` }
  ],
  refs: [
    { pmid: "37212182", text: "Hoh BL, et al. 2023 AHA/ASA Guideline for aneurysmal subarachnoid hemorrhage. Stroke. 2023." },
    { pmid: "2496789", text: "Pickard JD, et al. Oral nimodipine after SAH (British Aneurysm Nimodipine Trial). BMJ. 1989." }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "ich",
  group: "Cerebrovascular",
  title: "Spontaneous intracerebral haemorrhage",
  short: "ICH score, BP targets, anticoagulant reversal, surgery",
  audience: ["Residents/fellows", "Nurses/APPs", "Attendings"],
  status: "draft", reviewer: null, reviewed: null, updated: "2026-12-30",
  related: { algo: ["reversal"], tools: ["ichscore", "abc2", "gcs"], quiz: "ich" },
  sections: [
    { h: "Key points", html: `
      <div class="callout pearl"><span class="tag">Key points</span><ul>
        <li>Haematoma expansion happens early, mostly within the first hours. Speed matters.</li>
        <li>For SBP 150&ndash;220 mmHg, lowering to a target of 140 mmHg (range 130&ndash;150) is safe. Avoid dropping below 130 mmHg.</li>
        <li>Reverse anticoagulation immediately.</li>
        <li>Do not transfuse platelets for antiplatelet-associated ICH unless the patient is going to surgery.</li>
        <li>Avoid an early do-not-resuscitate decision based on the ICH score alone.</li>
      </ul></div>` },
    { h: "Assessment", html: `
      <ul>
        <li><a href="#/tool/ichscore">ICH score</a> (GCS, volume, IVH, infratentorial origin, age &ge;80) estimates 30-day mortality. It describes severity; it does not set treatment limits.</li>
        <li><a href="#/tool/abc2">ABC/2</a> estimates haematoma volume from the CT scan.</li>
        <li>Consider vascular imaging (CTA) in young patients, lobar haemorrhage, or patients without a hypertension history, to look for AVM, aneurysm or venous thrombosis.</li>
      </ul>` },
    { h: "Blood pressure", html: `
      <ul>
        <li>Start treatment within 2 h and reach the target within 1 h. Aim for smooth, sustained control and avoid large swings.</li>
        <li>ATACH-2: intensive lowering to 110&ndash;139 mmHg did not improve outcome and caused more renal adverse events.</li>
        <li>Titratable IV agents include labetalol, nicardipine and clevidipine; choose by local availability.</li>
      </ul>` },
    { h: "Reversal of antithrombotics", html: `
      <p>Step through the <a href="#/algo/reversal">reversal pathway</a>.</p>
      <div class="table-wrap"><table>
        <tr><th>Agent</th><th>Reversal</th></tr>
        <tr><td>Warfarin / acenocoumarol (INR &ge;2)</td><td>4-factor PCC + vitamin K 10 mg IV. If PCC is unavailable, FFP 10&ndash;15 mL/kg (slower, large volume).</td></tr>
        <tr><td>Dabigatran</td><td>Idarucizumab 5 g IV. If unavailable, PCC 50 U/kg; consider haemodialysis.</td></tr>
        <tr><td>Factor Xa inhibitors (apixaban, rivaroxaban)</td><td>Andexanet alfa, or 4-factor PCC 50 U/kg</td></tr>
        <tr><td>Unfractionated heparin</td><td>Protamine 1 mg per 100 units given in the last 2&ndash;3 h (max 50 mg)</td></tr>
        <tr><td>Enoxaparin (within 8 h)</td><td>Protamine 1 mg per 1 mg enoxaparin (max 50 mg)</td></tr>
        <tr><td>Antiplatelets</td><td>No platelet transfusion unless going to surgery (PATCH: harm). Desmopressin 0.4 &micro;g/kg may be considered.</td></tr>
      </table></div>` },
    { h: "Surgery and general care", html: `
      <ul>
        <li><strong>Cerebellar ICH</strong> with neurological deterioration, brainstem compression, hydrocephalus, or volume &ge;15 mL: surgical evacuation. An EVD alone is not enough.</li>
        <li><strong>IVH with hydrocephalus:</strong> EVD.</li>
        <li><strong>Supratentorial ICH:</strong> minimally invasive evacuation can be considered in selected patients. Decompressive craniectomy may be considered when patients are deteriorating.</li>
        <li>Seizure prophylaxis is not recommended. Treat clinical seizures and EEG-confirmed seizures.</li>
        <li>Avoid hypo- and hyperglycaemia; treat fever.</li>
        <li><strong>VTE:</strong> intermittent pneumatic compression from day 1; LMWH or UFH 24&ndash;48 h after the haematoma is stable.</li>
      </ul>` }
  ],
  refs: [
    { pmid: "35579034", text: "Greenberg SM, et al. 2022 AHA/ASA Guideline for spontaneous intracerebral hemorrhage. Stroke. 2022." },
    { pmid: "11283388", text: "Hemphill JC, et al. The ICH score. Stroke. 2001." },
    { pmid: "8711791", text: "Kothari RU, et al. The ABCs of measuring ICH volumes. Stroke. 1996." },
    { pmid: "27276234", text: "Qureshi AI, et al. Intensive BP lowering in acute cerebral hemorrhage (ATACH-2). N Engl J Med. 2016." },
    { pmid: "27178479", text: "Baharoglu MI, et al. Platelet transfusion after antiplatelet-associated ICH (PATCH). Lancet. 2016." }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "se",
  group: "Seizures",
  title: "Status epilepticus",
  short: "Time-based treatment, dosing, refractory SE, finding the cause",
  audience: ["Residents/fellows", "Nurses/APPs", "Attendings"],
  status: "draft", reviewer: null, reviewed: null, updated: "2026-12-30",
  related: { algo: ["se"], tools: ["sedose"], quiz: "se" },
  sections: [
    { h: "Key points", html: `
      <div class="callout pearl"><span class="tag">Key points</span><ul>
        <li>Status epilepticus = a seizure lasting &ge;5 min, or repeated seizures without recovery in between.</li>
        <li>Time is brain: give an adequate benzodiazepine dose early. Under-dosing is the most common error.</li>
        <li>Levetiracetam, fosphenytoin/phenytoin and valproate work equally well as second-line drugs (ESETT).</li>
        <li>If the patient does not wake after convulsions stop, get an EEG to exclude non-convulsive status.</li>
      </ul></div>` },
    { h: "Treatment by time", html: `
      <p>Step through the <a href="#/algo/se">status epilepticus pathway</a>, or calculate doses with the <a href="#/tool/sedose">dose calculator</a>.</p>
      <div class="table-wrap"><table>
        <tr><th>Phase</th><th>Action</th></tr>
        <tr><td>0&ndash;5 min</td><td>ABC, oxygen, IV access, check capillary glucose. Thiamine 100 mg IV before glucose if malnutrition or alcohol use is possible. Glucose if &lt;60 mg/dL.</td></tr>
        <tr><td>5&ndash;20 min<br><strong>First line</strong></td><td>Lorazepam 0.1 mg/kg IV (max 4 mg/dose, may repeat once), <em>or</em> midazolam IM 10 mg (&gt;40 kg) / 5 mg (13&ndash;40 kg), <em>or</em> diazepam 0.15&ndash;0.2 mg/kg IV (max 10 mg/dose, may repeat once)</td></tr>
        <tr><td>20&ndash;40 min<br><strong>Second line</strong></td><td>Levetiracetam 60 mg/kg IV (max 4500 mg), <em>or</em> fosphenytoin 20 mg PE/kg (max 1500 mg PE), <em>or</em> valproate 40 mg/kg (max 3000 mg). Phenytoin 20 mg/kg at &le;50 mg/min is an alternative.</td></tr>
        <tr><td>&gt;40 min<br><strong>Refractory</strong></td><td>Intubate. Continuous midazolam or propofol infusion (ketamine is an option), titrated to seizure control on continuous EEG.</td></tr>
      </table></div>
      <div class="callout warn"><span class="tag">Safety</span><ul>
        <li>Phenytoin: give in saline only (precipitates in dextrose); monitor ECG and BP; watch for extravasation (purple glove syndrome).</li>
        <li>Valproate: avoid in liver disease, suspected mitochondrial disorders, and pregnancy or women of childbearing potential where alternatives exist.</li>
        <li>Propofol infusions &gt;4 mg/kg/h for &gt;48 h risk propofol infusion syndrome.</li>
      </ul></div>` },
    { h: "Find and treat the cause", html: `
      <ul>
        <li>Check glucose, sodium, calcium, magnesium, renal and liver function, toxicology, and antiseizure drug levels in known epilepsy.</li>
        <li>Do CT, then MRI. Do a lumbar puncture if infection is possible; start empirical antimicrobials without waiting for the LP.</li>
        <li>Causes to consider include CNS infection (bacterial, viral and autoimmune encephalitis, tuberculosis, neurocysticercosis and cerebral malaria where endemic), stroke and cerebral venous thrombosis, metabolic causes such as hyponatraemia, drug withdrawal or toxicity, and eclampsia.</li>
        <li><strong>Eclampsia:</strong> magnesium sulfate is the drug of choice. Pritchard regimen: 4 g IV plus 10 g IM loading dose, then 5 g IM every 4 h; or Zuspan regimen: 4 g IV, then 1 g/h. Follow your obstetric unit's protocol.</li>
      </ul>` }
  ],
  refs: [
    { pmid: "22528274", text: "Brophy GM, et al. Guidelines for the evaluation and management of status epilepticus. Neurocrit Care. 2012." },
    { pmid: "26900382", text: "Glauser T, et al. AES guideline: treatment of convulsive status epilepticus in children and adults. Epilepsy Curr. 2016." },
    { pmid: "31774955", text: "Kapur J, et al. Randomized trial of three anticonvulsant medications for status epilepticus (ESETT). N Engl J Med. 2019." }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "bsd",
  group: "Brain death and donation",
  title: "Brain death (death by neurologic criteria)",
  short: "Prerequisites, the examination, apnoea test, ancillary tests, family and donation",
  audience: ["Residents/fellows", "Attendings", "Nurses/APPs"],
  status: "draft", reviewer: null, reviewed: null, updated: "2026-12-31",
  related: { algo: [], tools: [], quiz: "bsd" },
  sections: [
    { h: "Key points", html: `
      <div class="callout pearl"><span class="tag">Key points</span><ul>
        <li>Brain death is death: the complete and permanent loss of brain function, including the brainstem.</li>
        <li>It is a clinical diagnosis: prerequisites, a full examination showing coma, absent brainstem reflexes, and a positive apnoea test.</li>
        <li>Confirm the prerequisites before examining: a known, irreversible cause, with confounders excluded.</li>
        <li>Who may certify, how many examinations are needed, and the documentation required are set by local law and hospital policy. Follow them.</li>
      </ul></div>` },
    { h: "Prerequisites", html: `
      <ul>
        <li>An established, irreversible cause of coma consistent with brain death, confirmed on imaging. After cardiac arrest or other hypoxic-ischaemic injury, wait at least 24 h before evaluation.</li>
        <li>No sedative, analgesic or neuromuscular-blocking drug effect. Allow adequate clearance time (commonly at least 5 half-lives), longer in renal or hepatic failure or after hypothermia; confirm a normal train-of-four if a blocker was given.</li>
        <li>Core temperature &ge;36 &deg;C; in adults, systolic BP &ge;100 mmHg or MAP &ge;60 mmHg</li>
        <li>No severe metabolic or endocrine disturbance that could explain the coma (sodium, glucose, uraemia, hepatic encephalopathy, thyroid)</li>
      </ul>` },
    { h: "Clinical examination", html: `
      <ul>
        <li>Coma: no motor response to central pain within cranial nerve distribution. Spinal reflexes may persist.</li>
        <li>Absent pupillary light reflex (pupils fixed, mid-size or dilated)</li>
        <li>Absent corneal reflexes</li>
        <li>Absent oculocephalic reflex (only if the cervical spine has been cleared) and absent oculovestibular reflex (cold caloric test, 50 mL ice water each ear after confirming intact tympanic membranes)</li>
        <li>Absent gag and cough (tracheal suction) reflexes</li>
        <li>Absent facial movement to noxious stimulus</li>
      </ul>
      <p>The 2023 consensus guideline requires one examination in adults and two examinations, by different clinicians at least 12 h apart, in children. Local law may require more.</p>` },
    { h: "Apnoea test", html: `
      <ol>
        <li>Preoxygenate with 100% O<sub>2</sub> for at least 10 min. Start from normocapnia (PaCO<sub>2</sub> 35&ndash;45 mmHg) and confirm with a baseline blood gas.</li>
        <li>Disconnect from the ventilator, or use CPAP, while maintaining oxygenation (e.g., an O<sub>2</sub> catheter at the carina, or CPAP).</li>
        <li>Watch closely for any respiratory effort.</li>
        <li>The test is positive (consistent with brain death) when there are no respiratory movements and PaCO<sub>2</sub> &ge;60 mmHg <em>and</em> &ge;20 mmHg above baseline.</li>
        <li>Abort if SBP falls below 90 mmHg or SpO<sub>2</sub> below 85% despite intervention. Draw an arterial blood gas before reconnecting.</li>
      </ol>` },
    { h: "Ancillary tests", html: `
      <ul>
        <li>Use an ancillary test only when the full examination or the apnoea test cannot be completed or interpreted. It does not replace the clinical examination.</li>
        <li>The 2023 guideline recommends blood flow studies (such as digital subtraction angiography or radionuclide perfusion scintigraphy) rather than EEG.</li>
      </ul>` },
    { h: "Family communication and donation", html: `
      <ul>
        <li>Explain clearly that brain death is death. Avoid phrases such as &ldquo;life support&rdquo; or &ldquo;nothing more can be done&rdquo;.</li>
        <li>Keep the conversation about death separate from the conversation about organ donation where possible, and involve the hospital donation or transplant coordinator.</li>
        <li>Follow local law and policy on informing families about donation and on notifying the organ procurement organisation.</li>
      </ul>` }
  ],
  refs: [
    { pmid: "37821233", text: "Greer DM, et al. Pediatric and Adult Brain Death/Death by Neurologic Criteria Consensus Guideline. Neurology. 2023." }
  ]
},

/* ------------------------------------------------------------------ */
{
  id: "rounds",
  group: "Clinical skills",
  title: "Presenting a patient on neuro ICU rounds",
  short: "A neuro-first structure, a pocket script, worked examples and common pitfalls",
  audience: ["Residents/fellows", "Nurses/APPs", "Attendings"],
  status: "draft", reviewer: null, reviewed: null, updated: "2026-12-31",
  related: { algo: [], tools: ["gcs", "four", "cpp"], quiz: "rounds" },
  sections: [
    { h: "Key points", html: `
      <div class="callout pearl"><span class="tag">Key points</span><ul>
        <li>Lead with the neurological exam and what has <em>changed</em> since yesterday. On a neuro ICU, the exam is the vital sign.</li>
        <li>Report findings, not labels: &ldquo;opens eyes to voice, localises with the right arm&rdquo; is more useful than &ldquo;GCS 10&rdquo; or &ldquo;stable&rdquo;.</li>
        <li>Give numbers with ranges and trends (ICP 12&ndash;18, two spikes to 26 with suctioning), not single values.</li>
        <li>Finish with a numbered, problem-based plan and a clear daily goal for the team and the family.</li>
        <li>Aim for 3&ndash;5 minutes for a stable patient. Say early if the patient is unstable.</li>
      </ul></div>` },
    { h: "The order of the presentation", html: `
      <ol>
        <li><strong>One-liner.</strong> Age, sex, the one or two background conditions that matter, the diagnosis, and the day count that matters for this disease (ICU day, post-bleed day for SAH, post-operative day, day since injury).</li>
        <li><strong>Last 24 hours.</strong> Events in time order: deterioration, procedures, imaging, new drugs, escalation or weaning.</li>
        <li><strong>Neurological examination</strong> (see the next section), compared with the last exam.</li>
        <li><strong>Neuromonitoring.</strong> ICP range and time above threshold, CPP, EVD (level, open or clamped, 24-h output, CSF appearance), brain oxygen, TCD, and continuous EEG findings.</li>
        <li><strong>Imaging and key results</strong> since the last round, compared with the previous study.</li>
        <li><strong>Systems</strong> (see below), briefly, unless a system is the active problem.</li>
        <li><strong>Lines, tubes and drains</strong> with their day count, and whether each one is still needed.</li>
        <li><strong>Assessment and plan</strong> by problem, neurological problems first.</li>
        <li><strong>Goals, family and disposition.</strong> What the family has been told, who is the decision-maker, and the plan for the next 24 h.</li>
      </ol>` },
    { h: "Presenting the neurological examination", html: `
      <ul>
        <li><strong>Sedation first.</strong> Name the drugs and doses, the sedation score (for example RASS), and whether the exam was done on, off or during a sedation hold.</li>
        <li><strong>Level of consciousness.</strong> Give the GCS by component (E, V, M; V as &ldquo;T&rdquo; if intubated) and what the patient actually does, such as following commands, tracking, or localising. Use the <a href="#/tool/gcs">GCS</a> or <a href="#/tool/four">FOUR score</a> tools.</li>
        <li><strong>Pupils.</strong> Size in mm and reactivity on each side, with pupillometer values if used.</li>
        <li><strong>Brainstem reflexes</strong> when the patient is comatose: corneal, cough, gag, oculocephalic.</li>
        <li><strong>Motor exam by limb</strong>, strength grade or best response, and any new asymmetry.</li>
        <li><strong>Language, vision and cranial nerves</strong> where relevant to the lesion.</li>
        <li><strong>Seizures.</strong> Clinical events and EEG findings.</li>
        <li>End with one sentence: <em>better, worse or unchanged</em> compared with the last exam, and since when.</li>
      </ul>` },
    { h: "Systems, briefly", html: `
      <div class="table-wrap"><table>
        <tr><th>System</th><th>What to say</th></tr>
        <tr><td>Cardiovascular</td><td>BP range against the target for this disease (for example SBP &lt;160 before the aneurysm is secured), vasopressors or antihypertensives and doses, CPP target</td></tr>
        <tr><td>Respiratory</td><td>Airway, ventilator mode and settings, SpO<sub>2</sub>, PaCO<sub>2</sub> against the target, plans to wean or extubate</td></tr>
        <tr><td>Renal, fluids, electrolytes</td><td>Fluid balance, sodium trend and target, osmolality and hyperosmolar doses (<a href="#/tool/osm">osmolality tool</a>), urine output</td></tr>
        <tr><td>GI and nutrition</td><td>Feeding route and goal reached, bowel care, stress ulcer prophylaxis if indicated</td></tr>
        <tr><td>Haematology</td><td>Hb, platelets, coagulation; anticoagulation or reversal status; VTE prophylaxis and when it can start</td></tr>
        <tr><td>Infection</td><td>Temperature curve, cultures (including CSF if there is a drain), antimicrobials with day number and planned duration</td></tr>
        <tr><td>Endocrine</td><td>Glucose range, steroid use</td></tr>
      </table></div>` },
    { h: "Daily checklist before you finish", html: `
      <p>Run through a short checklist at the end, adapted from FAST HUG and the ICU daily goals form:</p>
      <ul>
        <li><strong>F</strong>eeding &middot; <strong>A</strong>nalgesia &middot; <strong>S</strong>edation (and the plan for a sedation hold) &middot; <strong>T</strong>hromboprophylaxis</li>
        <li><strong>H</strong>ead of bed elevated &middot; <strong>U</strong>lcer prophylaxis &middot; <strong>G</strong>lucose control</li>
        <li>Seizure prophylaxis: indicated, and for how long? &middot; Lines and drains: still needed? &middot; Mobilisation and therapy</li>
        <li>Today's goal in one sentence, and who will update the family</li>
      </ul>` },
    { h: "Worked example", html: `
      <div class="callout pearl"><span class="tag">Example (fictional patient)</span>
        <p><strong>One-liner:</strong> 54-year-old woman with hypertension, admitted with Hunt&ndash;Hess 3, modified Fisher 4 aneurysmal SAH from an anterior communicating artery aneurysm, coiled on day 0; now post-bleed day 6.</p>
        <p><strong>Last 24 h:</strong> at 02:00 the nurse found new word-finding difficulty. CT showed no new bleed or hydrocephalus; CTA showed moderate A2 vasospasm. Induced hypertension was started with noradrenaline.</p>
        <p><strong>Exam:</strong> no sedation. Eyes open spontaneously, follows commands, mild expressive aphasia that is improving since 06:00. Pupils 3 mm, brisk both sides. Full strength in all four limbs. Better than at 02:00, worse than yesterday morning.</p>
        <p><strong>Monitoring:</strong> EVD open at 15 cmH<sub>2</sub>O, 180 mL in 24 h, clear CSF, ICP 8&ndash;12. TCD: right MCA mean velocity 165 cm/s, up from 110.</p>
        <p><strong>Systems:</strong> noradrenaline 0.08 &micro;g/kg/min with SBP 170&ndash;185 against a goal of 180. Sodium 131, down from 136, positive 1.2 L, urine output 3.1 L.</p>
        <p><strong>Plan:</strong> (1) DCI with symptomatic vasospasm: continue induced hypertension to effect, neuro checks every hour, and a low threshold for angiography with intra-arterial therapy if there is no improvement. (2) Hyponatraemia, likely cerebral salt wasting: no fluid restriction; sodium tablets and 3% saline to a target of 135&ndash;140, sodium every 6 h. (3) Continue nimodipine, day 7 of 21. (4) EVD: no clamp trial during vasospasm. Family to be updated this afternoon.</p>
      </div>` },
    { h: "Common pitfalls", html: `
      <ul>
        <li>&ldquo;Neuro exam stable&rdquo; with no detail. Stable compared with what, and when?</li>
        <li>A GCS total with no components, or no mention of sedation.</li>
        <li>Reading out every value from the chart. Choose the values that change decisions, and give trends.</li>
        <li>Presenting the EVD without its level, whether it is open, and the CSF output.</li>
        <li>Missing the disease-specific day count (post-bleed day, post-operative day).</li>
        <li>A plan that lists facts but no decisions. Each problem should end in an action or a target.</li>
        <li>Forgetting the family update and goals of care.</li>
        <li>Guessing. &ldquo;I don't know; I'll find out by 10:00&rdquo; is a good answer.</li>
      </ul>` },
    { h: "Nurse and APP presentations, and handover", html: `
      <ul>
        <li>Bedside nurses often see the change first. A short nursing report of the neuro exam trend, ICP and EVD events, and family concerns at the start of rounds is valuable.</li>
        <li>At shift handover, use a structured format such as <strong>I-PASS</strong>: Illness severity, Patient summary, Action list, Situation awareness and contingency planning (&ldquo;if the ICP stays above 22 for 5 minutes, then&hellip;&rdquo;), and Synthesis by the receiver.</li>
        <li>For any patient at risk of herniation, hand over the specific triggers to escalate and who to call.</li>
      </ul>` }
  ],
  refs: [
    { pmid: "25372088", text: "Starmer AJ, et al. Changes in medical errors after implementation of a handoff program (I-PASS). N Engl J Med. 2014." },
    { pmid: "15942334", text: "Vincent JL. Give your patient a fast hug (at least) once a day. Crit Care Med. 2005." },
    { pmid: "12800116", text: "Pronovost P, et al. Improving communication in the ICU using daily goals. J Crit Care. 2003." }
  ]
}

];
