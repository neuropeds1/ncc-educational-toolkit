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

/* ------------------------------------------------------------------ */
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
}
];
