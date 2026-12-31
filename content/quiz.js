/*
  QUIZ BANK
  ---------
  topic must match a module id. answer = index (0-based) of the correct option.
  Keep each question's id unique: progress is stored against it.
*/
window.NCC = window.NCC || {};
NCC.quiz = [

/* TBI */
{ id: "tbi-1", topic: "tbi",
  stem: "A 35-year-old with severe TBI has an ICP monitor. At what sustained ICP does the Brain Trauma Foundation guideline recommend treatment?",
  options: ["15 mmHg", "20 mmHg", "22 mmHg", "30 mmHg"], answer: 2,
  explain: "The 4th-edition BTF guideline recommends treating ICP above 22 mmHg, because values above this threshold are associated with higher mortality.",
  pmid: "27654000" },
{ id: "tbi-2", topic: "tbi",
  stem: "A 60-year-old with severe TBI arrives from a district hospital. What is the minimum systolic BP target for this age group?",
  options: ["≥90 mmHg", "≥100 mmHg", "≥110 mmHg", "≥120 mmHg"], answer: 1,
  explain: "BTF: maintain SBP ≥100 mmHg for patients aged 50–69, and ≥110 mmHg for patients aged 15–49 or over 70.",
  pmid: "27654000" },
{ id: "tbi-3", topic: "tbi",
  stem: "Which intervention is NOT recommended in severe TBI?",
  options: ["Phenytoin for 7 days to prevent early seizures", "Methylprednisolone to reduce cerebral oedema", "Head of bed elevation to 30°", "Enteral feeding reaching basal calories by day 5–7"], answer: 1,
  explain: "Corticosteroids increased mortality in the CRASH trial and are contraindicated in TBI. The other options are all recommended.",
  pmid: "27654000" },

/* SAH */
{ id: "sah-1", topic: "sah",
  stem: "What is the standard nimodipine regimen after aneurysmal SAH?",
  options: ["30 mg orally every 8 h for 7 days", "60 mg orally every 4 h for 21 days", "60 mg orally every 12 h for 14 days", "IV infusion only, until the aneurysm is secured"], answer: 1,
  explain: "Oral nimodipine 60 mg every 4 h for 21 days reduced cerebral infarction and poor outcome. If it causes hypotension, split the dose to 30 mg every 2 h.",
  pmid: "2496789" },
{ id: "sah-2", topic: "sah",
  stem: "On day 5 after SAH, a patient's sodium is 128 mmol/L with a negative fluid balance and high urine output. What is the best next step?",
  options: ["Fluid restriction to 1 L/day", "Hypertonic or isotonic saline to maintain euvolaemia; consider fludrocortisone", "Tolvaptan, then fluid restriction", "Observe; this is expected and harmless"], answer: 1,
  explain: "This picture suggests cerebral salt wasting. Fluid restriction increases the risk of delayed cerebral ischaemia after SAH. Replace sodium and volume, and consider fludrocortisone.",
  pmid: "37212182" },
{ id: "sah-3", topic: "sah",
  stem: "A patient is drowsy and confused after SAH, with a mild hemiparesis. GCS is 13. What is the WFNS grade?",
  options: ["II", "III", "IV", "V"], answer: 1,
  explain: "WFNS III = GCS 13–14 with a motor deficit. GCS 13–14 without a deficit is grade II.",
  pmid: "37212182" },

/* ICH */
{ id: "ich-1", topic: "ich",
  stem: "A patient with ICH presents with SBP 190 mmHg. According to the 2022 AHA/ASA guideline, which target is reasonable?",
  options: ["SBP 110–120 mmHg", "SBP 140 mmHg, avoiding values below 130 mmHg", "SBP <180 mmHg only", "Do not treat BP in the first 24 h"], answer: 1,
  explain: "For SBP 150–220 mmHg, a target of 140 mmHg (range 130–150) is safe and may improve function. Lowering below 130 mmHg is potentially harmful (see ATACH-2).",
  pmid: "35579034" },
{ id: "ich-2", topic: "ich",
  stem: "A patient on acenocoumarol (INR 3.4) has ICH, and PCC is not available. What is the best initial reversal?",
  options: ["Vitamin K 10 mg orally only", "FFP 10–15 mL/kg plus vitamin K 10 mg IV", "Platelet transfusion", "Protamine sulfate"], answer: 1,
  explain: "4-factor PCC plus IV vitamin K is preferred. When PCC is unavailable, FFP plus IV vitamin K is the alternative; start early and monitor volume status.",
  pmid: "35579034" },
{ id: "ich-3", topic: "ich",
  stem: "A 70-year-old has GCS 10, a 35 mL supratentorial ICH, no IVH, and is not on anticoagulation. What is the ICH score?",
  options: ["1", "2", "3", "4"], answer: 1,
  explain: "GCS 5–12 = 1 point and volume ≥30 mL = 1 point. No IVH, supratentorial origin and age under 80 add 0. Total = 2 (about 26% 30-day mortality in the derivation cohort).",
  pmid: "11283388" },

/* SE */
{ id: "se-1", topic: "se",
  stem: "A 70 kg adult is still seizing 10 min after onset and has no IV access. What is the best first-line treatment?",
  options: ["Phenytoin 20 mg/kg IM", "Midazolam 10 mg IM", "Diazepam 5 mg rectally", "Wait for IV access"], answer: 1,
  explain: "IM midazolam 10 mg (for >40 kg) is at least as effective as IV lorazepam when there is no IV access. Phenytoin should never be given IM.",
  pmid: "26900382" },
{ id: "se-2", topic: "se",
  stem: "In ESETT, how did levetiracetam, fosphenytoin and valproate compare for benzodiazepine-refractory status epilepticus?",
  options: ["Valproate was clearly superior", "Fosphenytoin was clearly superior", "All three were similarly effective (about half of patients responded)", "Levetiracetam was inferior"], answer: 2,
  explain: "Each drug stopped seizures in roughly 45–47% of patients, with similar adverse event rates. Choose based on the patient's comorbidities and local availability.",
  pmid: "31774955" },
{ id: "se-3", topic: "se",
  stem: "A 25-year-old woman at 36 weeks' gestation has a generalised seizure and BP 170/110 mmHg. What is the first-choice antiseizure treatment?",
  options: ["Phenytoin", "Levetiracetam", "Magnesium sulfate", "Diazepam infusion"], answer: 2,
  explain: "Magnesium sulfate is the drug of choice for eclampsia (Pritchard or Zuspan regimen). Control BP, and involve obstetrics urgently.",
  pmid: null },

/* BSD */
{ id: "bsd-1", topic: "bsd",
  stem: "The apnoea test cannot be completed because the patient desaturates. Which ancillary test does the 2023 consensus guideline recommend?",
  options: ["EEG", "Somatosensory evoked potentials", "A cerebral blood flow study", "Repeat CT of the head"], answer: 2,
  explain: "When the examination or apnoea test cannot be completed, the guideline recommends a blood flow study (such as angiography or radionuclide perfusion scintigraphy) rather than EEG. It does not replace the parts of the examination that can be done.",
  pmid: "37821233" },
{ id: "bsd-2", topic: "bsd",
  stem: "Which PaCO2 result during the apnoea test is consistent with brain death, provided there is no respiratory effort?",
  options: ["PaCO2 ≥45 mmHg", "PaCO2 ≥50 mmHg", "PaCO2 ≥60 mmHg and ≥20 mmHg above baseline", "Any rise of 10 mmHg"], answer: 2,
  explain: "The apnoea test is positive when there is no respiratory effort at PaCO2 ≥60 mmHg and ≥20 mmHg above the pre-test baseline.",
  pmid: "37821233" },
{ id: "bsd-3", topic: "bsd",
  stem: "Which of these is NOT a prerequisite for starting brain death evaluation?",
  options: ["Core temperature ≥36 °C", "Exclusion of sedative drug effect", "A known irreversible cause of coma", "An EEG showing electrocerebral silence"], answer: 3,
  explain: "Brain death is a clinical diagnosis. Ancillary tests are used only when the examination or apnoea test cannot be completed.",
  pmid: "37821233" }

];
