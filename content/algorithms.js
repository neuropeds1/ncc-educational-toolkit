/*
  PATHWAYS (step-through algorithms)
  ----------------------------------
  Each pathway is a set of nodes. A node has a title, html body, and options
  that point to the next node id. A node with no options is an end point.
*/
window.NCC = window.NCC || {};
NCC.algorithms = [

/* ------------------------------------------------------------------ */
{
  id: "icp-sim", kind: "scenario", title: "Crisis scenario: an ICP crisis at night", module: "case-tbi",
  short: "Manage a sudden rise in ICP in a patient with severe TBI: choose, see the monitor respond, get feedback and a score",
  status: "draft", pmid: "31659383",
  start: "call",
  nodes: {
    call: { title: "02:10, night of day 2",
      vitals: { icp: 30, cpp: 58, map: 88, hr: 96, spo2: 97, etco2: 38, temp: "37.8", na: 146, pupils: "3 mm equal, brisk" },
      html: `<p>You are the night resident. Mr A (34, severe TBI, right frontotemporal contusions, ICP monitor; see the <a href="#/module/case-tbi">case</a>) has been stable all evening. The nurse calls: <strong>"His ICP has been 30 for six minutes."</strong></p>`,
      options: [
        { label: "Go to the bedside now: check the transducer and waveform, and look for a cause", next: "bedside", score: 2,
          feedback: "Right. First confirm the number is real and look for a simple, reversible cause. Most ICP rises at night have one." },
        { label: "Order mannitol 1 g/kg by phone and review in the morning", next: "bedside", score: 0,
          feedback: "Osmotherapy may be needed, but not before you have seen the patient. A sustained ICP rise needs a doctor at the bedside: an artefact, a kinked tube, a seizure or a new haematoma would all be missed by a phone order." },
        { label: "Ask the nurse to hyperventilate him to an EtCO₂ of 25", next: "bedside", score: 0,
          feedback: "Deep hyperventilation lowers ICP by narrowing cerebral vessels, which also cuts cerebral blood flow and can cause ischaemia. Keep it for impending herniation, briefly, as a bridge." }
      ] },
    bedside: { title: "At the bedside",
      vitals: { icp: 31, cpp: 57, map: 88, hr: 104, spo2: 96, etco2: 41, temp: "37.8", na: 146, pupils: "3 mm equal, brisk" },
      html: `<p>The waveform looks good and the transducer is level with the tragus. Mr A is coughing and biting on the tube; the ventilator is alarming for high pressure. His head has slipped to the right and the tube tie is tight around his neck. RASS −1. Propofol 30 µg/kg/min and fentanyl 50 µg/h are running.</p>`,
      options: [
        { label: "Head midline, loosen the tie, head of bed 30°; fentanyl bolus and increase sedation; check ventilator synchrony", next: "basics", score: 2,
          feedback: "Good: these are the tier 0 and tier 1 basics. Venous outflow, pain, agitation and coughing are among the commonest causes of an ICP rise." },
        { label: "Give a dose of rocuronium to stop the coughing", next: "basics", score: 0,
          feedback: "Neuromuscular blockade is a tier 2 option. It hides seizures and the neurological exam. Treat the obvious causes first: position, pain, sedation and ventilator settings." },
        { label: "Lie him flat to improve cerebral perfusion", next: "basics", score: 0,
          feedback: "Lying flat raises ICP by reducing venous drainage. Keep the head of the bed at 30° with the neck straight." }
      ] },
    basics: { title: "Ten minutes later",
      vitals: { icp: 25, cpp: 63, map: 88, hr: 92, spo2: 98, etco2: 37, temp: "37.8", na: 146, pupils: "3 mm equal, brisk" },
      html: `<p>He is calmer, synchronous with the ventilator, and the cough has stopped. But the ICP stays at 24–26 mmHg for another 10 minutes. You check the latest blood gas: PaCO<sub>2</sub> 39 mmHg.</p>`,
      options: [
        { label: "Give a hypertonic saline bolus (for example 3% saline 250 mL) and check sodium in 2 hours", next: "settle", score: 2,
          feedback: "Good. Hyperosmolar therapy is tier 1 for ICP above 22 mmHg that persists after the basics. Hypertonic saline also supports blood pressure." },
        { label: "Give mannitol 20%, 0.5 g/kg", next: "diuresis", score: 2,
          feedback: "Also a correct tier 1 choice. Mannitol causes a diuresis, so watch the blood pressure, fluid balance and osmolar gap." },
        { label: "Start a barbiturate coma", next: "basics", score: 0,
          feedback: "Barbiturates are tier 3 rescue therapy, for ICP that stays high despite tiers 1 and 2. They cause hypotension and remove the neurological exam for days." }
      ] },
    diuresis: { title: "Forty minutes after mannitol",
      vitals: { icp: 18, cpp: 50, map: 68, hr: 112, spo2: 98, etco2: 36, temp: "37.8", na: 148, pupils: "3 mm equal, brisk" },
      html: `<p>ICP has fallen to 18 mmHg. But he has passed 900 mL of urine, his heart rate is rising and MAP has fallen to 68 mmHg. CPP is now 50 mmHg.</p>`,
      options: [
        { label: "Give an isotonic fluid bolus to replace the losses and increase norepinephrine to keep CPP above 60", next: "settle", score: 2,
          feedback: "Right. Low CPP is as harmful as high ICP. Replace the mannitol diuresis and support MAP to keep CPP at 60–70 mmHg." },
        { label: "Accept it: the ICP is now normal", next: "settle", score: 0,
          feedback: "A normal ICP with a CPP of 50 still means poor brain perfusion. CPP = MAP − ICP: treat the falling MAP." }
      ] },
    settle: { title: "03:30: a new change",
      vitals: { icp: 34, cpp: 50, map: 84, hr: 64, spo2: 97, etco2: 37, temp: "37.9", na: 149, pupils: "R 5 mm sluggish, L 3 mm brisk" },
      html: `<p>The ICP settled for about 40 minutes. Now it has risen to 34 mmHg. The nurse calls you back: <strong>his right pupil is 5 mm and sluggish</strong>. His heart rate has slowed to 64.</p>`,
      options: [
        { label: "Treat as herniation: osmotic bolus, brief hyperventilation as a bridge, call neurosurgery and go for an urgent CT", next: "ct", score: 2,
          feedback: "Correct. A new unilateral dilated pupil with a rising ICP is herniation until proven otherwise. Treat it now and look for a surgical cause." },
        { label: "Increase the sedation and recheck the pupils in 30 minutes", next: "late", score: 0,
          feedback: "This is an emergency. Waiting 30 minutes with a new dilated pupil risks irreversible brainstem injury." },
        { label: "Book a CT for the morning list", next: "late", score: 0,
          feedback: "A new pupil change needs an urgent scan and an urgent neurosurgical review, not a morning scan." }
      ] },
    late: { title: "03:55",
      vitals: { icp: 42, cpp: 40, map: 82, hr: 52, spo2: 97, etco2: 38, temp: "37.9", na: 149, pupils: "R 6 mm fixed, L 3 mm brisk" },
      html: `<p>The nurse calls again: the right pupil is now 6 mm and does not react. ICP 42 mmHg. He is bradycardic and hypertensive for his baseline.</p>`,
      options: [
        { label: "Treat as herniation now: osmotic bolus, brief hyperventilation, neurosurgery and an urgent CT", next: "ct", score: 2,
          feedback: "The right actions now. The delay was scored at the step before: escalate at the first pupil change, not the second." }
      ] },
    ct: { title: "Urgent CT",
      vitals: { icp: 27, cpp: 58, map: 85, hr: 70, spo2: 99, etco2: 31, temp: "37.9", na: 152, pupils: "R 4 mm sluggish, L 3 mm brisk" },
      html: `<p>After 23.4% saline and brief hyperventilation (EtCO<sub>2</sub> 31), the right pupil is a little smaller and ICP has fallen to 27 mmHg. CT shows the right temporal contusion has grown from 22 to 38 mL, with midline shift 9 mm and effaced basal cisterns. The neurosurgeon is on the phone.</p>`,
      options: [
        { label: "Agree on emergency surgery; keep tier 1 measures going and CPP above 60 for transfer; stop hyperventilating once he is in theatre", next: "end", score: 2,
          feedback: "Correct. An expanding mass lesion with herniation needs surgery. Hyperventilation and osmotherapy are only a bridge." },
        { label: "Start a barbiturate coma instead of surgery", next: "end", score: 0,
          feedback: "Barbiturates are a rescue for refractory ICP without a surgical target. An expanding contusion with 9 mm of shift needs evacuation or decompression." }
      ] },
    end: { title: "Debrief",
      vitals: { icp: 14, cpp: 68, map: 82, hr: 78, spo2: 99, etco2: 37, temp: "37.4", na: 150, pupils: "3 mm equal, brisk" },
      html: `<p>Mr A had a right temporal decompression and evacuation of the contusion at 04:40. He returned with ICP 10–15 mmHg and equal pupils.</p>
      <div class="callout pearl"><span class="tag">Key lessons</span><ul>
        <li><strong>Go and see.</strong> Confirm the reading, then look for simple causes: position, the tube tie, pain, coughing, ventilator asynchrony, fever, seizures.</li>
        <li><strong>Escalate in tiers.</strong> Basics, then sedation and hyperosmolar therapy, before tier 2 and 3 measures.</li>
        <li><strong>Watch the CPP, not just the ICP.</strong> Mannitol can drop the blood pressure through diuresis.</li>
        <li><strong>A new dilated pupil is an emergency</strong>: an osmotic bolus and brief hyperventilation as a bridge, urgent CT and neurosurgery.</li>
        <li><strong>Hyperventilation is a bridge</strong>, not a treatment.</li>
        <li>Write the event in the notes: times, numbers, treatments and responses.</li>
      </ul></div>
      <p>Review the <a href="#/algo/icp">tiered ICP pathway</a>, the <a href="#/tool/cpp">CPP calculator</a> and the <a href="#/tool/osm">osmolality calculator</a>.</p>` }
  }
},

/* ------------------------------------------------------------------ */
{
  id: "icp", title: "ICP crisis (tiered therapy)", module: "tbi",
  short: "SIBICC-based tiered management of raised ICP in TBI",
  status: "draft", pmid: "31659383",
  start: "start",
  nodes: {
    start: { title: "Is the ICP really high?",
      html: `<p>Is ICP &gt;22 mmHg, sustained for &gt;5 min, and not caused by suctioning, coughing or repositioning?</p>`,
      options: [ { label: "Yes, sustained", next: "quick" }, { label: "No, brief spikes only", next: "observe" } ] },
    observe: { title: "Observe and optimise basics",
      html: `<p>Brief spikes during care are expected. Check sedation before stimulating procedures, then re-check ICP and CPP.</p>
      <p>Continue the <a href="#/module/tbi">TBI basics</a>: SBP and SpO<sub>2</sub> targets, normocapnia, normothermia, Na &ge;135 mmol/L.</p>` },
    quick: { title: "First: check the quick fixes",
      html: `<ul>
        <li>Transducer level and zero; waveform quality; EVD open and draining?</li>
        <li>Head of bed 30&deg;, neck neutral, no tight ties or collar</li>
        <li>Pain, agitation, ventilator asynchrony, coughing</li>
        <li>Hypoxia, hypercapnia, fever, hyponatraemia, seizures</li>
      </ul>
      <p><strong>New or enlarging mass lesion?</strong> Get an urgent repeat CT and a neurosurgical review.</p>`,
      options: [ { label: "Surgical lesion on CT", next: "surgery" }, { label: "No surgical lesion: start Tier 1", next: "tier1" } ] },
    surgery: { title: "Surgical evacuation",
      html: `<p>Evacuate the haematoma or mass lesion. Continue Tier 0/1 measures before and after surgery.</p>` },
    tier1: { title: "Tier 1",
      html: `<ul>
        <li>Keep CPP 60&ndash;70 mmHg</li>
        <li>Increase analgesia and sedation</li>
        <li>PaCO<sub>2</sub> at the low-normal end (35&ndash;38 mmHg)</li>
        <li>Hyperosmolar bolus: mannitol 20% 0.25&ndash;1 g/kg <em>or</em> 3% NaCl 2.5&ndash;5 mL/kg</li>
        <li>CSF drainage if an EVD is in place</li>
        <li>Consider EEG to exclude non-convulsive seizures</li>
      </ul>`,
      options: [ { label: "ICP controlled", next: "controlled" }, { label: "Still >22 mmHg: Tier 2", next: "tier2" } ] },
    tier2: { title: "Tier 2",
      html: `<ul>
        <li>Mild hypocapnia: PaCO<sub>2</sub> 32&ndash;35 mmHg</li>
        <li>Neuromuscular blockade if a test dose lowers ICP</li>
        <li>Experienced centres: a MAP challenge to assess autoregulation, then adjust the CPP target</li>
        <li>Repeat CT if not done recently</li>
      </ul>`,
      options: [ { label: "ICP controlled", next: "controlled" }, { label: "Still refractory: Tier 3", next: "tier3" } ] },
    tier3: { title: "Tier 3 (rescue)",
      html: `<ul>
        <li><strong>Barbiturate coma</strong> (thiopentone or pentobarbital), titrated to burst suppression on EEG. Expect hypotension; have vasopressors ready.</li>
        <li><strong>Secondary decompressive craniectomy</strong>: lowers mortality but leaves more survivors with severe disability (RESCUEicp). Discuss goals with the family.</li>
        <li><strong>Mild hypothermia</strong> (35&ndash;36 &deg;C)</li>
      </ul>` },
    controlled: { title: "ICP controlled",
      html: `<p>Continue current therapy and reassess frequently. Wean the most recently added treatments first, one at a time, watching ICP after each step.</p>` }
  }
},

/* ------------------------------------------------------------------ */
{
  id: "se", title: "Status epilepticus", module: "se",
  short: "Time-based convulsive SE treatment for adults",
  status: "draft", pmid: "26900382",
  start: "start",
  nodes: {
    start: { title: "Seizure ≥5 minutes, or recurrent without recovery?",
      html: `<p>Note the time of onset. Call for help.</p>`,
      options: [ { label: "Yes: treat as status epilepticus", next: "stab" }, { label: "No: seizure stopped, patient waking", next: "single" } ] },
    single: { title: "Single seizure",
      html: `<p>Recovery position, check glucose, and look for a cause. Evaluate for a first seizure or for breakthrough seizures in known epilepsy.</p>` },
    stab: { title: "0–5 min: stabilise",
      html: `<ul><li>Airway, oxygen, monitoring, IV access &times;2</li><li>Capillary glucose: if &lt;60 mg/dL give thiamine 100 mg IV, then 50 mL of 50% dextrose</li><li>Send electrolytes (Na, Ca, Mg), CBC, renal and liver function, antiseizure drug levels, toxicology, and pregnancy test where relevant</li></ul>`,
      options: [ { label: "IV access available", next: "benzoIV" }, { label: "No IV access", next: "benzoIM" }, { label: "Pregnant or postpartum with hypertension", next: "eclampsia" } ] },
    benzoIV: { title: "5–20 min: IV benzodiazepine",
      html: `<p><strong>Lorazepam 0.1 mg/kg IV</strong> (max 4 mg), may repeat once after 5 min.<br>Or <strong>diazepam 0.15&ndash;0.2 mg/kg IV</strong> (max 10 mg), may repeat once.<br>Or <strong>midazolam IV</strong> per local protocol.</p>
      <p><a href="#/tool/sedose">Calculate doses</a></p>`,
      options: [ { label: "Seizure stopped", next: "stopped" }, { label: "Still seizing after 2 doses", next: "second" } ] },
    benzoIM: { title: "5–20 min: IM midazolam",
      html: `<p><strong>Midazolam IM 10 mg</strong> (&gt;40 kg) or <strong>5 mg</strong> (13&ndash;40 kg), single dose. Buccal or intranasal midazolam are alternatives. Keep trying for IV/IO access.</p>`,
      options: [ { label: "Seizure stopped", next: "stopped" }, { label: "Still seizing", next: "second" } ] },
    eclampsia: { title: "Eclampsia",
      html: `<p><strong>Magnesium sulfate</strong>: Pritchard regimen (4 g IV plus 10 g IM loading, then 5 g IM every 4 h) or Zuspan regimen (4 g IV, then 1 g/h). Control BP, and call obstetrics. Monitor reflexes, respiratory rate and urine output. The antidote is calcium gluconate. Follow your obstetric unit's protocol.</p>` },
    second: { title: "20–40 min: second-line drug (choose one)",
      html: `<ul>
        <li><strong>Levetiracetam</strong> 60 mg/kg IV over 10 min (max 4500 mg)</li>
        <li><strong>Fosphenytoin</strong> 20 mg PE/kg IV (max 1500 mg PE), or <strong>phenytoin</strong> 20 mg/kg at &le;50 mg/min in saline, with ECG monitoring</li>
        <li><strong>Valproate</strong> 40 mg/kg IV over 10 min (max 3000 mg). Avoid in liver disease and pregnancy.</li>
      </ul><p>ESETT: all three work about equally well.</p>`,
      options: [ { label: "Seizure stopped", next: "stopped" }, { label: "Still seizing: refractory SE", next: "refractory" } ] },
    refractory: { title: ">40 min: refractory status epilepticus",
      html: `<ul>
        <li>Intubate. Move to the ICU and start continuous EEG where available.</li>
        <li><strong>Midazolam</strong> 0.2 mg/kg bolus, then 0.05&ndash;2 mg/kg/h, <em>or</em></li>
        <li><strong>Propofol</strong> 1&ndash;2 mg/kg bolus, then 20&ndash;200 &micro;g/kg/min (watch for PRIS), <em>or</em></li>
        <li><strong>Ketamine</strong> as an adjunct</li>
        <li>Titrate to seizure suppression for 24&ndash;48 h, then wean while continuing maintenance antiseizure drugs.</li>
      </ul>`,
      options: [ { label: "Recurs on weaning (super-refractory)", next: "super" } ] },
    super: { title: "Super-refractory SE",
      html: `<p>Seek expert neurology input. Re-examine the cause: autoimmune encephalitis, infection (including tuberculosis and neurocysticercosis where endemic). Options include further anaesthetic cycles, additional antiseizure drugs, and immunotherapy when autoimmune encephalitis is suspected.</p>` },
    stopped: { title: "Seizure stopped",
      html: `<ul><li>Is the patient waking up? If not by 20&ndash;30 min (or if not following commands), get an <strong>EEG</strong> to exclude non-convulsive status.</li><li>Start a maintenance antiseizure drug.</li><li>Find the cause: CT and MRI; LP if infection is possible (do not delay antimicrobials).</li></ul>` }
  }
},

/* ------------------------------------------------------------------ */
{
  id: "reversal", title: "Antithrombotic reversal in ICH", module: "ich",
  short: "Choose the agent and get reversal steps",
  status: "draft", pmid: "35579034",
  start: "start",
  nodes: {
    start: { title: "What was the patient taking?",
      html: `<p>Check the time of the last dose, renal function, INR/aPTT and platelets. Do not wait for results before starting reversal of a known agent.</p>`,
      options: [
        { label: "Warfarin / acenocoumarol", next: "vka" },
        { label: "Dabigatran", next: "dabi" },
        { label: "Apixaban / rivaroxaban / edoxaban", next: "fxa" },
        { label: "Unfractionated heparin", next: "ufh" },
        { label: "Enoxaparin (LMWH)", next: "lmwh" },
        { label: "Aspirin / clopidogrel / other antiplatelet", next: "plt" } ] },
    vka: { title: "Vitamin K antagonist",
      html: `<ul><li><strong>4-factor PCC</strong> (dose by INR and weight per product), plus <strong>vitamin K 10 mg IV</strong> slowly</li><li>If PCC is unavailable: <strong>FFP 10&ndash;15 mL/kg</strong> plus vitamin K IV. It is slower, carries a volume load, and may need repeat INR checks.</li><li>Recheck INR 15&ndash;60 min after PCC; aim for INR &lt;1.3.</li></ul>` },
    dabi: { title: "Dabigatran",
      html: `<ul><li><strong>Idarucizumab 5 g IV</strong> (2 &times; 2.5 g)</li><li>If unavailable: <strong>PCC 50 U/kg</strong> (activated PCC is an option); consider <strong>haemodialysis</strong>, especially with renal impairment</li><li>Activated charcoal if the last dose was within 2 h</li></ul>` },
    fxa: { title: "Factor Xa inhibitor",
      html: `<ul><li><strong>Andexanet alfa</strong> if available, <em>or</em> <strong>4-factor PCC 50 U/kg</strong></li><li>Activated charcoal if the last dose was within 2 h</li></ul>` },
    ufh: { title: "Unfractionated heparin",
      html: `<p><strong>Protamine 1 mg per 100 units</strong> of heparin given in the previous 2&ndash;3 h (max 50 mg), IV slowly. Recheck aPTT.</p>` },
    lmwh: { title: "Enoxaparin",
      html: `<p>Dose within 8 h: <strong>protamine 1 mg per 1 mg enoxaparin</strong> (max 50 mg). Dose 8&ndash;12 h ago: 0.5 mg per 1 mg. Protamine reverses LMWH only partially.</p>` },
    plt: { title: "Antiplatelet agent",
      html: `<ul><li><strong>No platelet transfusion</strong> unless going to neurosurgery. PATCH showed worse outcomes with transfusion.</li><li><strong>Desmopressin 0.4 &micro;g/kg IV</strong> may be considered. Watch for hyponatraemia.</li></ul>` }
  }
}

];
