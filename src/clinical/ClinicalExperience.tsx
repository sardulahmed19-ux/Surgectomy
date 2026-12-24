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
  const [screen, setScreen] = useState<"treatments" | "success" | "review">("treatments");
  const [expanded, setExpanded] = useState<string[]>(["insights", "reasoning"]);
  const [tab, setTab] = useState("Tests");
  const [showAll, setShowAll] = useState(false);
  const [sound, setSound] = useState(true);
  const toggle = (name: string) => setTray(current => current.includes(name) ? current.filter(x => x !== name) : [...current, name]);
  const groups = [...new Set(treatments.map(x => x.group))];

  if (screen === "success") return <main className="replica replica-success">
    <div className="replica-sky"><span className="replica-cloud cloud-one"/><span className="replica-cloud cloud-two"/></div>
    <div className="replica-earned">XP earned</div><div className="replica-score">60</div>
    <div className="replica-burst"><span>ϟ</span></div>
    <h1>You nailed the diagnosis</h1>
    <p className="replica-subtitle">That's the hardest part of clinical reasoning —<br/> great job identifying the root cause.</p>
    <div className="replica-patient"><span>✚</span><span>✚</span><i/></div>
    <h2>Hodgkin Lymphoma</h2>
    <h3>Fever, Lymphadenopathy, Splenomegaly</h3>
    <section className="replica-case-review">
      <header>▣ CASE REVIEW</header>
      <nav>{["Tests", "Diagnosis", "Treatment"].map(x => <button className={tab === x ? "active" : ""} onClick={() => setTab(x)} key={x}>{x}</button>)}</nav>
      {tab === "Tests" ? <div className="replica-review-tab"><h4>✓ Efficient Test Choices</h4><p>• ESR &amp; CRP (Supportive)</p><p>• Lymph node biopsy</p><p>• Serum ferritin (Supportive)</p><hr/><h4 className="brown">● Efficient Test Choices</h4><p>• CBC with differential</p></div> : tab === "Diagnosis" ? <div className="replica-review-tab"><h4>✓ Correct Diagnosis</h4><p>Classical Hodgkin lymphoma with secondary anemia of chronic disease.</p><p>• Painless cervical lymphadenopathy</p><p>• Splenomegaly and constitutional symptoms</p></div> : <div className="replica-review-tab"><h4>✓ Treatment Overview</h4><p>Specialist-led staging and protocol-based treatment planning.</p><p>• Histological confirmation</p><p>• Oncology referral</p></div>}
    </section>
    <button className="replica-primary replica-success-continue" onClick={() => setScreen("review")}>Continue <span>→</span></button>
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
    <footer className="replica-tools"><button aria-label="History">◴</button><button aria-label="Treatment checklist">☷</button><button className="replica-primary" onClick={() => setScreen("success")}>Continue <span>→</span></button></footer>
  </main>;
}
