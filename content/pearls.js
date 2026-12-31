/*
  PEARL OF THE DAY (starter set; offline fallback and the seed imported into Firestore).
  Live pearls are edited in the content editor (Pearls tab). One pearl is shown per day, in order.
  Each pearl: id, text (plain text, 1–3 sentences), topic (a module id) or tool (a calculator id),
  pmid (optional, verified against PubMed), status "draft" until faculty review.
*/
window.NCC = window.NCC || {};
NCC.pearls = [
  { id: "p01", topic: "overview", pmid: "15640647", text: "Specialised neurocritical care teams have been associated with lower hospital mortality and shorter length of stay. Much of that benefit comes from simple things done reliably: frequent neurological exams and early recognition of deterioration." },
  { id: "p02", topic: "tbi", pmid: "27654000", text: "In severe TBI, a single episode of hypotension or hypoxia is linked with worse outcome. Prevent it: secure the airway early and keep the blood pressure up during intubation and transport." },
  { id: "p03", tool: "gcs", pmid: "4136544", text: "Report the GCS by component (E2 V1 M4), not just the total. The same total can describe very different patients, and the motor score is the most useful component in intubated patients." },
  { id: "p04", topic: "tbi", pmid: "27654000", text: "Brain Trauma Foundation guidance: treat ICP above 22 mmHg and aim for a CPP of 60–70 mmHg. CPP = MAP − ICP, so a falling blood pressure is as dangerous as a rising ICP." },
  { id: "p05", topic: "tbi", text: "Hyperventilation lowers ICP by narrowing cerebral vessels, which also lowers cerebral blood flow. Use it briefly as a bridge to definitive treatment of herniation, not as routine therapy." },
  { id: "p06", topic: "tbi", text: "A new dilated pupil with a falling GCS is herniation until proven otherwise. Raise the head of the bed, give hyperosmolar therapy, call neurosurgery, and get an urgent CT." },
  { id: "p07", topic: "sah", pmid: "37212182", text: "Oral nimodipine for 21 days improves outcome after aneurysmal SAH, even though it does not reverse angiographic vasospasm. If it drops the blood pressure, give smaller doses more often rather than stopping it." },
  { id: "p08", topic: "sah", pmid: "37212182", text: "Delayed cerebral ischaemia after SAH is most common between days 3 and 14. Any new focal deficit or drop in consciousness in that window needs urgent assessment." },
  { id: "p09", topic: "sah", pmid: "37212182", text: "Aim for euvolaemia after SAH. Prophylactic hypervolaemia (the old triple-H therapy) is not recommended and causes harm." },
  { id: "p10", topic: "sah", text: "Hyponatraemia is common after SAH. Do not treat it with fluid restriction: that risks hypovolaemia and delayed cerebral ischaemia." },
  { id: "p11", tool: "vasograde", pmid: "25977276", text: "VASOGRADE combines the WFNS grade and the modified Fisher grade to estimate the risk of delayed cerebral ischaemia. Use it to decide how closely to watch, not whether to give nimodipine." },
  { id: "p12", topic: "ich", pmid: "35579034", text: "Most haematoma expansion after ICH happens in the first hours. Fast blood pressure control and fast reversal of anticoagulants are the time-critical treatments." },
  { id: "p13", tool: "abc2", pmid: "8711791", text: "ABC/2 estimates haematoma volume at the bedside: the largest diameter (A) × the diameter at right angles to it (B) × the number of slices with blood × slice thickness (C), divided by 2." },
  { id: "p14", tool: "ichscore", pmid: "35579034", text: "The ICH score and FUNC score describe groups of patients. Guidelines advise against using them alone to limit treatment early after ICH, because early limits of care can become self-fulfilling." },
  { id: "p15", topic: "se", pmid: "26900382", text: "In status epilepticus, the commonest error is too little benzodiazepine, too late. Give a full first dose by about 5 minutes, and a second-line drug if seizures continue." },
  { id: "p16", topic: "se", pmid: "31774955", text: "In the ESETT trial, levetiracetam, fosphenytoin and valproate worked about equally well for benzodiazepine-refractory status epilepticus. Choose by availability and the patient's other conditions." },
  { id: "p17", topic: "se", text: "If a patient does not wake up as expected after convulsions stop, think of non-convulsive status epilepticus and get an EEG." },
  { id: "p18", topic: "bsd", pmid: "37821233", text: "Before testing for brain death, confirm the prerequisites: a known, irreversible cause, and no confounders such as sedative drugs, hypothermia, shock or severe metabolic disturbance." },
  { id: "p19", topic: "bsd", pmid: "37821233", text: "The apnoea test is positive when there is no breathing effort with PaCO₂ at least 60 mmHg and at least 20 mmHg above the patient's baseline." },
  { id: "p20", tool: "four", pmid: "16178024", text: "The FOUR score tests eye response, motor response, brainstem reflexes and breathing, so it still works when the patient is intubated and the verbal GCS cannot be scored." },
  { id: "p21", tool: "sodium", text: "When correcting chronic hyponatraemia, raise the sodium by no more than 8–10 mmol/L in 24 hours to avoid osmotic demyelination. Check sodium often while correcting." },
  { id: "p22", tool: "cpot", pmid: "16823021", text: "Analgesia first: a patient who cannot speak may be agitated because of pain. A CPOT score above 2 suggests pain; treat it before adding sedatives." },
  { id: "p23", tool: "camicu", pmid: "11730446", text: "Hypoactive delirium (quiet, withdrawn, drowsy) is common and easily missed. Screen with the CAM-ICU every shift once RASS is −3 or above." },
  { id: "p24", tool: "rass", pmid: "12421743", text: "Agree a target RASS for each patient on rounds. In brain injury, lighter sedation allows a better neurological exam, but some patients with refractory ICP need deep sedation; say which applies." },
  { id: "p25", tool: "psh", pmid: "24731076", text: "Paroxysmal sympathetic hyperactivity (episodes of fast heart rate, fast breathing, high blood pressure, fever, sweating and posturing) is a diagnosis of exclusion. Rule out sepsis, pain, withdrawal, seizures and raised ICP first." },
  { id: "p26", tool: "fourts", pmid: "16634744", text: "Platelets falling on days 5–10 of heparin: calculate the 4Ts score. A low score makes heparin-induced thrombocytopenia unlikely; an intermediate or high score means stop heparin and test." },
  { id: "p27", tool: "nihss", pmid: "2749846", text: "The NIHSS under-scores posterior circulation strokes. A low score does not rule out a disabling stroke, for example with severe vertigo, ataxia or difficulty swallowing." },
  { id: "p28", tool: "mrs", pmid: "3363593", text: "Record the pre-stroke modified Rankin Scale on admission. It shapes treatment decisions and is needed to interpret outcome later." },
  { id: "p29", topic: "rounds", pmid: "12800116", text: "End every rounds presentation with explicit goals for today. A shared daily goals list has been shown to improve the team's understanding of the plan." },
  { id: "p30", topic: "rounds", pmid: "15942334", text: "Before leaving the bedside, run through FAST HUG: feeding, analgesia, sedation, thromboprophylaxis, head of bed elevation, ulcer prophylaxis and glucose control." },
  { id: "p31", topic: "overview", text: "Level and zero an external ventricular drain at the tragus (the level of the foramen of Monro). A transducer below that level reads the ICP falsely high, and a drip chamber set too low over-drains CSF." },
  { id: "p32", tool: "rotterdam", pmid: "16331165", text: "The Rotterdam CT score counts basal cisterns, midline shift, epidural mass and intraventricular or subarachnoid blood. It describes the scan; it does not replace the bedside exam." }
].map((p, i) => Object.assign({ order: i, status: "draft" }, p));
