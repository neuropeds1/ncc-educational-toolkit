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
      </ul>
      <div class="callout india"><span class="tag">India context &middot; VERIFY</span><p>Thiopentone is widely available; pentobarbital usually is not.</p></div>` },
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
      html: `<p><strong>Magnesium sulfate</strong>: Pritchard regimen (4 g IV plus 10 g IM loading, then 5 g IM every 4 h) or Zuspan regimen (4 g IV, then 1 g/h). Control BP, and call obstetrics. Monitor reflexes, respiratory rate and urine output. The antidote is calcium gluconate.</p>
      <div class="callout india"><span class="tag">VERIFY</span><p>Follow your obstetric unit's protocol.</p></div>` },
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
      html: `<p>Seek expert neurology input. Re-examine the cause: autoimmune encephalitis, infection, and in India especially neurocysticercosis and tuberculosis. Options include further anaesthetic cycles, additional antiseizure drugs, and immunotherapy when autoimmune encephalitis is suspected.</p>` },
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
      html: `<ul><li><strong>4-factor PCC</strong> (dose by INR and weight per product), plus <strong>vitamin K 10 mg IV</strong> slowly</li><li>If PCC is unavailable: <strong>FFP 10&ndash;15 mL/kg</strong> plus vitamin K IV. It is slower, carries a volume load, and may need repeat INR checks.</li><li>Recheck INR 15&ndash;60 min after PCC; aim for INR &lt;1.3.</li></ul>
      <div class="callout india"><span class="tag">India context &middot; VERIFY</span><p>Acenocoumarol is common in India; reverse it in the same way. PCC cost can delay its use, so do not delay FFP if PCC cannot be obtained quickly.</p></div>` },
    dabi: { title: "Dabigatran",
      html: `<ul><li><strong>Idarucizumab 5 g IV</strong> (2 &times; 2.5 g)</li><li>If unavailable: <strong>PCC 50 U/kg</strong> (activated PCC is an option); consider <strong>haemodialysis</strong>, especially with renal impairment</li><li>Activated charcoal if the last dose was within 2 h</li></ul>
      <div class="callout india"><span class="tag">India context &middot; VERIFY</span><p>Idarucizumab availability is limited. Find out in advance where it can be obtained in your city.</p></div>` },
    fxa: { title: "Factor Xa inhibitor",
      html: `<ul><li><strong>Andexanet alfa</strong> if available, <em>or</em> <strong>4-factor PCC 50 U/kg</strong></li><li>Activated charcoal if the last dose was within 2 h</li></ul>
      <div class="callout india"><span class="tag">India context &middot; VERIFY</span><p>Andexanet alfa is not marketed in India, so 4-factor PCC is the practical choice.</p></div>` },
    ufh: { title: "Unfractionated heparin",
      html: `<p><strong>Protamine 1 mg per 100 units</strong> of heparin given in the previous 2&ndash;3 h (max 50 mg), IV slowly. Recheck aPTT.</p>` },
    lmwh: { title: "Enoxaparin",
      html: `<p>Dose within 8 h: <strong>protamine 1 mg per 1 mg enoxaparin</strong> (max 50 mg). Dose 8&ndash;12 h ago: 0.5 mg per 1 mg. Protamine reverses LMWH only partially.</p>` },
    plt: { title: "Antiplatelet agent",
      html: `<ul><li><strong>No platelet transfusion</strong> unless going to neurosurgery. PATCH showed worse outcomes with transfusion.</li><li><strong>Desmopressin 0.4 &micro;g/kg IV</strong> may be considered. Watch for hyponatraemia.</li></ul>` }
  }
}

];
