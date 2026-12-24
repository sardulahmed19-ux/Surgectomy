import { useState } from "react";

type Treatment = { name: string; group: string };
const treatments: Treatment[] = [
  { group: "Medications", name: "Broad-spectrum antibiotics" },
  { group: "Medications", name: "Prednisone (as part of lymphoma protocol)" },
  { group: "Medications", name: "Methotrexate" },
  { group: "Medications", name: "Folic acid supplementation" },
  { group: "Medications", name: "Antiretroviral therapy" },
  { group: "Medications", name: "ABVD chemotherapy regimen" },
  { group: "Medications", name: "Iron supplementation" },
  { group: "Medications", name: "NSAIDs for fever" },
  { group: "Medications", name: "Erythropoietin stimulating agents" },
  { group: "Medications", name: "Hydroxychloroquine" },
  { group: "Medications", name: "Levothyroxine" },
  { group: "Lifestyle & Preventive Medicine", name: "Nutritional support" },
  { group: "Lifestyle & Preventive Medicine", name: "Smoking cessation counseling" },
  { group: "Procedural & Surgical", name: "Lymph node excision biopsy" },
  { group: "Interventional Radiology", name: "Radiotherapy (select cases)" }
];

const reviewSections = [
  { id: "insights", title: "Core Clinical Insights", tone: "teal", icon: "❯", body: [
    ["Correct Diagnosis", "Classical Hodgkin lymphoma with secondary anemia of chronic disease."],
    ["Key Clues", "Painless cervical lymphadenopathy with splenomegaly, elevated ESR/CRP and ferritin, and negative infectious/autoimmune workup in a young adult favor lymphoma."],
    ["Essential Tests", "Excisional lymph node biopsy demonstrating Reed–Sternberg cells; CBC/CMP; baseline staging imaging (PET-CT or CXR) plus echocardiogram and PFTs before ABVD."],
    ["Immediate Management", "Oncology referral for staging, then initiate ABVD with supportive care (tumor lysis risk labs/monitoring, vaccinations as indicated, fertility counseling, and nutrition)."],
    ["Pitfalls to Avoid", "Starting steroids or empiric antibiotics before biopsy, which can obscure histology and delay definitive diagnosis and treatment."]
  ]},
  { id: "reasoning", title: "How We Landed on the Diagnosis", tone: "orange", icon: "ⓘ", body: [
    ["", "Persistent fever, fatigue, and weight loss in a young adult raised suspicion for chronic infection, malignancy, or autoimmune disease."],
    ["", "Physical exam showed non-tender cervical lymphadenopathy and splenomegaly—classic for lymphoproliferative disorders."],
    ["", "CBC revealed mild normocytic anemia, leukocytosis, and thrombocytosis, all consistent with chronic inflammation or malignancy."],
    ["", "Inflammatory markers (ESR, CRP) were elevated, supporting a systemic process."],
    ["", "Abdominal ultrasound confirmed splenomegaly without focal liver lesions or additional lymphadenopathy, narrowing the differential."],
    ["", "Lymph node biopsy identified Reed-Sternberg cells, which are pathognomonic for Hodgkin lymphoma."]
  ]},
  { id: "alternatives", title: "Why Other Diagnoses Didn't Fit", tone: "teal", icon: "☷", body: [
    ["", "Infectious mononucleosis, tuberculosis and other chronic infections were less consistent with the full clinical picture and tissue diagnosis."],
    ["", "Autoimmune disease did not explain the biopsy findings."],
    ["", "Non-Hodgkin lymphoma remains a differential until histopathology and immunophenotyping establish the subtype."]
  ]},
  { id: "tests", title: "Test Selection Rationale", tone: "orange", icon: "⚒", body: [
    ["", "Excisional lymph node biopsy preserves nodal architecture and is preferred when lymphoma is suspected."],
    ["", "CBC, metabolic profile, ESR and CRP establish baseline status and support assessment; none independently diagnoses lymphoma."],
    ["", "PET-CT is used for staging and response assessment according to the oncology pathway."]
  ]},
  { id: "priorities", title: "Treatment Priorities & Sequencing", tone: "teal", icon: "✚", body: [
    ["", "Confirm histology before starting lymphoma-directed treatment whenever clinically safe."],
    ["", "Refer to hematology/oncology for staging, risk assessment and protocol selection."],
    ["", "ABVD is a recognised regimen for classical Hodgkin lymphoma; selection and dose scheduling depend on stage, risk, current guidance and specialist assessment."],
    ["", "Assess cardiac function and pulmonary status before relevant agents; discuss fertility preservation and supportive care."]
  ]},
  { id: "traps", title: "Clinical Traps to Avoid", tone: "orange", icon: "⚠", body: [
    ["", "Avoid empiric corticosteroids before diagnostic biopsy when possible because they may alter lymphoma histology."],
    ["", "Do not treat a suspected lymphoma based on inflammatory markers alone; obtain tissue diagnosis."],
    ["", "Do not assume every listed medication is indicated. Select treatment only after confirming diagnosis, stage, comorbidities and contraindications."]
  ]},
  { id: "learning", title: "Learning Points", tone: "teal", icon: "◉", body: [
    ["", "Painless, persistent lymphadenopathy with constitutional symptoms warrants structured evaluation and tissue diagnosis."],
    ["", "Reed–Sternberg cells in the appropriate histological and immunophenotypic context support classical Hodgkin lymphoma."],
    ["", "Staging and baseline organ-function assessment guide treatment planning."]
  ]}
];

export default function ClinicalExperience({ onBack }: { onBack: () => void }) {
  const [tray, setTray] = useState<string[]>([]);
  const [screen, setScreen] = useState<"library" | "case" | "treatments" | "success" | "review">("library");
  const [expanded, setExpanded] = useState<string[]>(["insights", "reasoning"]);
  const [tab, setTab] = useState("Tests");
  const [showAll, setShowAll] = useState(false);
  const [sound, setSound] = useState(true);
  const toggle = (name: string) => setTray(current => current.includes(name) ? current.filter(x => x !== name) : [...current, name]);
  const groups = [...new Set(treatments.map(x => x.group))];
  const planFeedback = {
    appropriate: tray.filter(x => ["ABVD chemotherapy regimen", "Lymph node excision biopsy", "Nutritional support"].includes(x)),
    conditional: tray.filter(x => x === "Radiotherapy (select cases)"),
    notIndicated: tray.filter(x => !["ABVD chemotherapy regimen", "Lymph node excision biopsy", "Nutritional support", "Radiotherapy (select cases)"].includes(x))
  };

  if (screen === "library") return <main className="replica replica-library">
    <header className="replica-library-heading">
      <span className="replica-earned">CLINICAL CASE LIBRARY</span>
      <h1>Choose a case</h1>
      <p>Open a patient case and work through the clinical problem before planning management.</p>
    </header>
    <button className="replica-case-card" onClick={() => setScreen("case")}>
      <span className="replica-case-label">CASE 001 · HAEMATOLOGY</span>
      <strong>Fever and persistent lymphadenopathy</strong>
      <span className="replica-case-summary">A young adult presents with fever, fatigue, weight loss and painless cervical lymphadenopathy.</span>
      <span className="replica-case-meta"><span>Intermediate</span><span>History · Examination · Management</span></span>
      <span className="replica-case-open">Open case <b>→</b></span>
    </button>
  </main>;

  if (screen === "case") return <main className="replica replica-case-page">
    <button className="replica-case-back" onClick={() => setScreen("library")}>← Back to cases</button>
    <header className="replica-case-intro">
      <span className="replica-earned">CASE 001 · HAEMATOLOGY</span>
      <h1>Fever and persistent lymphadenopathy</h1>
      <p>Meet the patient. Review the information available and decide what to investigate next.</p>
    </header>
    <section className="replica-case-panel">
      <span className="replica-case-label">PRESENTING COMPLAINT</span>
      <h2>“I have had a fever and a lump in my neck.”</h2>
      <p>A 24-year-old adult presents with a 6-week history of intermittent fever, progressive fatigue, unintentional weight loss and a painless swelling on the left side of the neck.</p>
    </section>
    <section className="replica-case-panel">
      <h2>History</h2>
      <ul>
        <li>Intermittent fever, predominantly in the evenings.</li>
        <li>Unintentional weight loss and reduced appetite.</li>
        <li>Painless, progressively enlarging cervical lump.</li>
        <li>No recent dental infection or obvious local skin infection.</li>
      </ul>
    </section>
    <section className="replica-case-panel">
      <h2>Examination</h2>
      <ul>
        <li>Enlarged, firm, non-tender left cervical lymph node.</li>
        <li>Splenomegaly on abdominal examination.</li>
        <li>No acute cardiorespiratory instability in this teaching scenario.</li>
      </ul>
    </section>
    <section className="replica-case-note">
      <strong>Your task</strong>
      <p>Build a differential diagnosis, select appropriate investigations and establish a tissue diagnosis before considering treatment.</p>
    </section>
    <button className="replica-primary replica-case-continue" onClick={() => setScreen("treatments")}>Continue to case decisions <span>→</span></button>
    <p className="replica-case-disclaimer">Synthetic educational case. Findings are illustrative and are not a real patient record or a clinical decision-support recommendation.</p>
  </main>;

  if (screen === "success") return <main className="replica replica-success replica-plan-result">
    <div className="replica-earned">TREATMENT PLAN REVIEW</div>
    <h1>{tray.length === 0 ? "No plan submitted" : planFeedback.notIndicated.length ? "Review your selections" : "Plan submitted for review"}</h1>
    <p className="replica-subtitle">{tray.length === 0 ? "You did not add any items to the tray. Go back, select your proposed actions and evaluate them." : "Feedback below is based on the exact items you placed in the tray."}</p>
    <section className="replica-case-review replica-plan-feedback">
      <header>YOUR SELECTED ITEMS ({tray.length})</header>
      {tray.length === 0 ? <p className="replica-plan-empty">No selections were made.</p> : <>
        {planFeedback.appropriate.length > 0 && <div className="replica-plan-group"><h4>✓ Appropriate in the stated context</h4>{planFeedback.appropriate.map(item => <p key={item}>• {item}{item === "ABVD chemotherapy regimen" ? " — a recognised option only after confirmed histology, staging and specialist protocol selection." : item === "Lymph node excision biopsy" ? " — a diagnostic step to establish tissue diagnosis, not a treatment." : " — supportive care, not definitive lymphoma treatment."}</p>)}</div>}
        {planFeedback.conditional.length > 0 && <div className="replica-plan-group conditional"><h4>◇ Conditional / specialist decision</h4>{planFeedback.conditional.map(item => <p key={item}>• {item} — not routine for every patient; depends on stage, response and multidisciplinary planning.</p>)}</div>}
        {planFeedback.notIndicated.length > 0 && <div className="replica-plan-group caution"><h4>! Not supported by the information provided</h4>{planFeedback.notIndicated.map(item => <p key={item}>• {item}{item.startsWith("Prednisone") ? " — avoid empiric corticosteroids before diagnostic biopsy when clinically safe." : item === "Broad-spectrum antibiotics" ? " — no bacterial infection is established in this case." : " — no indication is established by the case information."}</p>)}</div>}
      </>}
      <p className="replica-plan-disclaimer">Educational feedback for this synthetic case only. Actual treatment requires confirmed pathology, staging, patient-specific assessment and specialist oversight.</p>
    </section>
    <div className="replica-plan-actions">
      <button className="replica-primary" onClick={() => setScreen("treatments")}>Revise selections <span>↺</span></button>
      <button className="replica-primary" onClick={() => setScreen("review")}>Continue to case review <span>→</span></button>
    </div>
  </main>;

  if (screen === "review") return <main className="replica replica-review-page">
    <div className="replica-review-top"><div className="replica-earned">CASE REVIEW</div><h1>Hodgkin Lymphoma</h1><p>Fever, Lymphadenopathy, Splenomegaly</p></div>
    <div className="replica-review-stack">{reviewSections.map(section => <section className={`replica-accordion ${section.tone}`} key={section.id}>
      <button className="replica-accordion-head" onClick={() => setExpanded(old => old.includes(section.id) ? old.filter(x => x !== section.id) : [...old, section.id])} aria-expanded={expanded.includes(section.id)}>
        <span>{section.icon}</span>{section.title}<b>{expanded.includes(section.id) ? "⌃" : "⌄"}</b>
      </button>
      {expanded.includes(section.id) && <div className="replica-accordion-body">{section.body.map(([heading, text], i) => <p key={i}>{heading && <strong>{heading}<br/></strong>}{text}</p>)}{section.id === "insights" && <button className="replica-summary">Summary <span>▶</span></button>}</div>}
    </section>)}</div>
    <section className="replica-mcq"><h2>Review What You Learned with MCQs</h2><button className="replica-primary">Attempt MCQs <span>→</span></button></section>
    <div className="replica-bottom-actions"><button>Challenge Friends</button><button className="replica-primary" onClick={onBack}>Continue <span>→</span></button></div>
    <div className="replica-hills" aria-hidden="true"/>
  </main>;

  return <main className="replica replica-treatment">
    <header className="replica-header">
      <button className="replica-close" onClick={onBack} aria-label="Close">×</button>
      <h1>Choose the Treatments</h1>
      <div className="replica-shelf" aria-hidden="true"><span>🌵</span><span>🧴</span><span>💊</span><span>🧪</span></div>
      <button className="replica-sound" onClick={() => setSound(x => !x)} aria-label={sound ? "Mute sound" : "Enable sound"}>{sound ? "◖))" : "◖"}</button>
    </header>
    <section className="replica-tray">
      <h2>ADD TO TRAY HERE</h2>
      {tray.length ? <div className="replica-tray-items">{tray.map(x => <button key={x} onClick={() => toggle(x)}>{x} <b>×</b></button>)}</div> : <button className="replica-tray-empty" onClick={() => setShowAll(x => !x)} aria-label="Show tray" aria-expanded={showAll}><span>＋</span></button>}
    </section>
    <div className="replica-treatment-list">
      {groups.map(group => <section className="replica-treatment-group" key={group}>
        <h2><span>{group === "Medications" ? "💊" : group === "Lifestyle & Preventive Medicine" ? "🍎" : group === "Procedural & Surgical" ? "⚒" : "🩻"}</span>{group}</h2>
        {treatments.filter(x => x.group === group).map(t => <article className="replica-treatment-row" key={t.name}>
          <strong>{t.name}</strong><button className={tray.includes(t.name) ? "added" : ""} onClick={() => toggle(t.name)}>{tray.includes(t.name) ? "Added ✓" : "Add to Tray"}</button>
        </article>)}
      </section>)}
    </div>
    <button className="replica-scroll-down" onClick={() => window.scrollBy({top: window.innerHeight * .78, behavior: "smooth"})} aria-label="Scroll down">⌄</button>
    <footer className="replica-tools"><button aria-label="History">◴</button><button aria-label="Treatment checklist">☷</button><button className="replica-primary" onClick={() => setScreen("success")}>Evaluate selected plan <span>→</span></button></footer>
  </main>;
}
