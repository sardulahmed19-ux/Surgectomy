import { useMemo, useState } from "react";

type Area = "Overview" | "Clinical cases" | "Question bank" | "Specialties" | "Simulation" | "My progress";
type CaseItem = { id: string; title: string; specialty: string; level: string; duration: string; summary: string; tags: string[] };

const caseLibrary: CaseItem[] = [
  { id: "case-01", title: "Acute right iliac fossa pain", specialty: "General Surgery", level: "Core", duration: "12 min", summary: "Work through a structured abdominal-pain assessment, differential diagnosis and initial investigation choices.", tags: ["History", "Abdominal examination", "Differentials"] },
  { id: "case-02", title: "Chest pain in the emergency unit", specialty: "Medicine", level: "Core", duration: "15 min", summary: "Interpret the presenting history, identify red flags and organise an initial assessment pathway.", tags: ["Cardiology", "ECG reasoning", "Triage"] },
  { id: "case-03", title: "Fever with altered sensorium", specialty: "Medicine", level: "Advanced", duration: "18 min", summary: "Build a safe problem representation and prioritise urgent causes, investigations and escalation.", tags: ["Neurology", "Infection", "Emergency"] },
  { id: "case-04", title: "Post-operative day one review", specialty: "General Surgery", level: "Core", duration: "10 min", summary: "Practise a systematic post-operative review, including observations, fluids, wound and escalation.", tags: ["Post-op", "Ward round", "Safety"] },
  { id: "case-05", title: "Antenatal booking visit", specialty: "Obstetrics & Gynaecology", level: "Core", duration: "14 min", summary: "Structure an antenatal history and identify key baseline assessments and risk factors.", tags: ["Antenatal", "History", "Prevention"] },
  { id: "case-06", title: "Acute wheeze in a child", specialty: "Paediatrics", level: "Advanced", duration: "16 min", summary: "Assess severity, recognise warning signs and plan an age-appropriate initial approach.", tags: ["Paediatrics", "Respiratory", "Assessment"] }
];

const specialties = [
  ["General Medicine", "Clinical reasoning, symptoms and systems"],
  ["General Surgery", "Peri-operative care and surgical presentations"],
  ["Obstetrics & Gynaecology", "Maternal health and reproductive medicine"],
  ["Paediatrics", "Child health and development"],
  ["Orthopaedics", "Musculoskeletal assessment"],
  ["Ophthalmology", "Eye examination and common presentations"],
  ["ENT", "Ear, nose and throat assessment"],
  ["Community Medicine", "Prevention, epidemiology and public health"],
  ["Dermatology", "Skin morphology and clinical patterns"],
  ["Psychiatry", "Mental-state examination and formulation"],
  ["Anaesthesiology", "Peri-operative assessment and safety"],
  ["Emergency Medicine", "Prioritisation and acute presentations"]
];

const questions = [
  { prompt: "In a structured clinical encounter, what should generally happen before forming a differential diagnosis?", options: ["Order every available investigation", "Obtain a focused history and assess the patient", "Start definitive treatment without assessment", "Document a final diagnosis immediately"], answer: 1, explanation: "A focused history and appropriate examination establish the clinical problem and guide a proportionate differential and investigation plan." },
  { prompt: "Which is the safest response when a patient appears acutely unstable?", options: ["Complete the full history first", "Wait for routine investigations", "Seek immediate help and begin an ABCDE assessment", "Arrange an outpatient review"], answer: 2, explanation: "Recognise deterioration, call for appropriate help and use a structured ABCDE approach within your training and local protocols." },
  { prompt: "What is the main purpose of a problem representation?", options: ["Replace the patient's history", "Summarise key discriminating clinical features", "List every possible diagnosis", "Avoid documenting uncertainty"], answer: 1, explanation: "A concise problem representation highlights the features that most meaningfully shape clinical reasoning." }
];

export default function Clinicals() {
  const [area, setArea] = useState<Area>("Overview");
  const [query, setQuery] = useState("");
  const [specialty, setSpecialty] = useState("All specialties");
  const [activeCase, setActiveCase] = useState<CaseItem | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const [completed, setCompleted] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);

  const filteredCases = useMemo(() => caseLibrary.filter(item =>
    (specialty === "All specialties" || item.specialty === specialty) &&
    (item.title + " " + item.specialty + " " + item.tags.join(" ")).toLowerCase().includes(query.toLowerCase())
  ), [query, specialty]);

  const nav: { name: Area; icon: string; note?: string }[] = [
    { name: "Overview", icon: "⌂" },
    { name: "Clinical cases", icon: "▣", note: "06" },
    { name: "Question bank", icon: "✳", note: "03" },
    { name: "Specialties", icon: "⌘" },
    { name: "Simulation", icon: "◉" },
    { name: "My progress", icon: "◷" }
  ];

  return <section className="atrium">
    <aside className="atrium-rail">
      <div className="atrium-brand"><span className="atrium-brand-mark">A</span><div><b>ATRIUM</b><small>CLINICAL LEARNING</small></div></div>
      <div className="atrium-rail-label">LEARNING SPACE</div>
      <nav aria-label="Clinical learning navigation">{nav.map(item => <button key={item.name} className={area === item.name ? "active" : ""} onClick={() => { setArea(item.name); setActiveCase(null); }}><span>{item.icon}</span>{item.name}{item.note && <i>{item.note}</i>}</button>)}</nav>
      <div className="atrium-rail-bottom"><span className="atrium-status-dot"/> EDUCATION MODE <small>For guided learning only</small></div>
    </aside>
    <div className="atrium-main">
      <header className="atrium-head"><div><span>CLINICAL LEARNING</span><b>/</b><strong>{activeCase ? "CASE STUDY" : area.toUpperCase()}</strong></div><span className="atrium-student">STUDENT WORKSPACE <i>RA</i></span></header>
      {activeCase ? <div className="atrium-case-detail">
        <button className="atrium-back" onClick={() => setActiveCase(null)}>← Back to cases</button>
        <div className="atrium-case-hero"><span className="atrium-eyebrow">{activeCase.specialty} · {activeCase.level} CASE</span><h1>{activeCase.title}</h1><p>{activeCase.summary}</p><div className="atrium-tags">{activeCase.tags.map(tag => <span key={tag}>{tag}</span>)}</div></div>
        <div className="atrium-case-columns"><article><span className="atrium-eyebrow">CASE WORKFLOW</span><h2>Approach the case</h2><ol><li>Define the presenting problem and immediate priorities.</li><li>Gather a focused history and identify relevant risk factors.</li><li>Plan an appropriate examination and interpret the findings.</li><li>Construct and prioritise a differential diagnosis.</li><li>Select investigations and outline a safe initial management plan.</li></ol></article><aside><span className="atrium-eyebrow">LEARNING NOTE</span><h3>Think in clinical steps</h3><p>Use this case to practise structured reasoning. No patient-specific treatment decisions are generated here.</p><button className="atrium-primary" onClick={() => { setCompleted(old => old.includes(activeCase.id) ? old : [...old, activeCase.id]); setActiveCase(null); setArea("My progress"); }}>Mark learning session complete</button></aside></div>
      </div> : <>
      {area === "Overview" && <div className="atrium-overview">
        <div className="atrium-welcome"><div><span className="atrium-eyebrow">YOUR CLINICAL LEARNING SPACE</span><h1>Think clinically.<br/><em>Learn with purpose.</em></h1><p>Build confidence through case-based learning, clinical reasoning, question practice and guided simulations.</p><button className="atrium-primary" onClick={() => setArea("Clinical cases")}>Explore clinical cases <span>↗</span></button></div><div className="atrium-hero-art" aria-hidden="true"><div className="atrium-orbit orbit-one"/><div className="atrium-orbit orbit-two"/><div className="atrium-cross">✚</div><div className="atrium-hero-disc"><span>CLINICAL</span><b>ATRIUM</b><small>LEARN · REASON · REFLECT</small></div></div></div>
        <div className="atrium-section-heading"><div><span className="atrium-eyebrow">YOUR WORKSPACE</span><h2>Continue your learning</h2></div><span className="atrium-muted">A structured path from knowledge to application</span></div>
        <div className="atrium-metrics"><article><span>CASE LIBRARY</span><b>06</b><small>Practice scenarios</small></article><article><span>QUESTION SET</span><b>03</b><small>Knowledge checks</small></article><article><span>COMPLETED</span><b>{completed.length.toString().padStart(2,"0")}</b><small>Learning sessions</small></article><article><span>SPECIALTIES</span><b>12</b><small>Learning pathways</small></article></div>
        <div className="atrium-feature-grid"><button onClick={() => setArea("Clinical cases")}><span className="atrium-feature-icon">▣</span><small>APPLIED LEARNING</small><b>Clinical cases</b><p>Work through realistic presentations and practise a structured approach.</p><i>Explore cases ↗</i></button><button onClick={() => setArea("Question bank")}><span className="atrium-feature-icon">✳</span><small>ACTIVE RECALL</small><b>Question bank</b><p>Test core concepts with concise explanations and formative feedback.</p><i>Practise questions ↗</i></button><button onClick={() => setArea("Simulation")}><span className="atrium-feature-icon">◉</span><small>DECISION PRACTICE</small><b>Simulation room</b><p>Rehearse prioritisation, communication and safe clinical workflows.</p><i>Enter simulation ↗</i></button></div>
        <div className="atrium-bottom-note"><span>✦</span><div><b>Learn beyond memorisation</b><p>Connect symptoms, signs, investigations and management into a coherent clinical picture.</p></div><button onClick={() => setArea("Specialties")}>Browse specialties →</button></div>
      </div>}
      {area === "Clinical cases" && <div className="atrium-library"><div className="atrium-page-intro"><span className="atrium-eyebrow">CASE-BASED LEARNING</span><h1>Clinical cases</h1><p>Practise turning clinical information into a structured assessment and reasoned plan.</p></div><div className="atrium-filters"><input aria-label="Search cases" placeholder="Search cases, systems or topics…" value={query} onChange={e => setQuery(e.target.value)}/><select value={specialty} onChange={e => setSpecialty(e.target.value)}><option>All specialties</option><option>Medicine</option><option>General Surgery</option><option>Obstetrics & Gynaecology</option><option>Paediatrics</option></select></div><div className="atrium-case-grid">{filteredCases.map(item => <article key={item.id}><div className="atrium-case-card-top"><span>{item.specialty}</span><small>{item.duration}</small></div><h3>{item.title}</h3><p>{item.summary}</p><div className="atrium-tags">{item.tags.map(tag => <span key={tag}>{tag}</span>)}</div><button onClick={() => setActiveCase(item)}>Open case <span>↗</span></button><button className="atrium-save" aria-label={saved.includes(item.id) ? "Remove saved case" : "Save case"} onClick={() => setSaved(old => old.includes(item.id) ? old.filter(id => id !== item.id) : [...old,item.id])}>{saved.includes(item.id) ? "♥ Saved" : "♡ Save"}</button></article>)}</div>{filteredCases.length === 0 && <p className="atrium-empty">No cases match these filters.</p>}</div>}
      {area === "Question bank" && <div className="atrium-library"><div className="atrium-page-intro"><span className="atrium-eyebrow">FORMATIVE PRACTICE</span><h1>Question bank</h1><p>Check your understanding and read the reasoning behind each answer.</p></div><div className="atrium-question-panel">{questions.map((q,i) => <fieldset key={q.prompt}><legend><small>QUESTION {i+1} / {questions.length}</small>{q.prompt}</legend>{q.options.map((option,j) => <label key={option} className={checked && j === q.answer ? "correct" : ""}><input type="radio" name={"atrium-q-"+i} checked={answers[i] === j} disabled={checked} onChange={() => setAnswers(old => ({...old,[i]:j}))}/>{option}</label>)}{checked && <p className="atrium-explanation">{q.explanation}</p>}</fieldset>)}<div className="atrium-question-actions">{checked ? <button className="atrium-primary" onClick={() => {setAnswers({});setChecked(false);}}>Reset questions</button> : <button className="atrium-primary" disabled={Object.keys(answers).length !== questions.length} onClick={() => setChecked(true)}>Check answers</button>}{checked && <b>Score: {questions.filter((q,i) => answers[i] === q.answer).length} / {questions.length}</b>}</div></div></div>}
      {area === "Specialties" && <div className="atrium-library"><div className="atrium-page-intro"><span className="atrium-eyebrow">EXPLORE BY DISCIPLINE</span><h1>Specialty pathways</h1><p>Browse the clinical disciplines represented in this learning environment.</p></div><div className="atrium-specialty-grid">{specialties.map(([name,desc],i) => <button key={name} onClick={() => {setSpecialty(name === "General Medicine" ? "Medicine" : name);setArea("Clinical cases");}}><span>{String(i+1).padStart(2,"0")}</span><b>{name}</b><small>{desc}</small><i>Explore pathway ↗</i></button>)}</div></div>}
      {area === "Simulation" && <div className="atrium-library"><div className="atrium-page-intro"><span className="atrium-eyebrow">GUIDED DECISION PRACTICE</span><h1>Simulation room</h1><p>Use structured, non-patient simulations to rehearse safe thinking and communication.</p></div><div className="atrium-sim-grid"><article><span>01 / PRIORITISATION</span><h2>ABCDE assessment framework</h2><p>Practise a systematic approach to recognising and escalating deterioration. Follow local teaching and emergency protocols.</p><button onClick={() => setActiveCase({id:"sim-abcde",title:"ABCDE assessment framework",specialty:"Simulation",level:"Guided",duration:"10 min",summary:"A guided educational walkthrough for organising an initial assessment.",tags:["Airway","Breathing","Circulation","Disability","Exposure"]})}>Start guided exercise ↗</button></article><article><span>02 / COMMUNICATION</span><h2>Clinical handover</h2><p>Practise concise, structured communication using a recognised handover framework.</p><button onClick={() => setActiveCase({id:"sim-handover",title:"Structured clinical handover",specialty:"Simulation",level:"Guided",duration:"8 min",summary:"A guided exercise in communicating a clinical problem, relevant background, assessment and recommendation.",tags:["Situation","Background","Assessment","Recommendation"]})}>Start guided exercise ↗</button></article></div></div>}
      {area === "My progress" && <div className="atrium-library"><div className="atrium-page-intro"><span className="atrium-eyebrow">YOUR LEARNING RECORD</span><h1>My progress</h1><p>A local overview of activity in this browser. This is not an academic or clinical record.</p></div><div className="atrium-progress-card"><div><span className="atrium-eyebrow">COMPLETED CASE SESSIONS</span><b>{completed.length} <small>/ {caseLibrary.length}</small></b><p>Cases marked complete during this session.</p></div><div className="atrium-progress-track"><i style={{width:(completed.length / caseLibrary.length * 100)+"%"}}/></div></div><h2 className="atrium-subheading">Completed learning</h2>{completed.length ? completed.map(id => <div className="atrium-progress-row" key={id}>{caseLibrary.find(item => item.id === id)?.title ?? id}<span>Completed</span></div>) : <div className="atrium-empty">Your completed sessions will appear here.</div>}<h2 className="atrium-subheading">Saved cases</h2>{saved.length ? saved.map(id => <div className="atrium-progress-row" key={id}>{caseLibrary.find(item => item.id === id)?.title}<span>Saved</span></div>) : <div className="atrium-empty">Save a case to revisit it later.</div>}</div>}
      </>}
      <footer className="atrium-footer"><span>ATRIUM · SURGECTOMY CLINICAL LEARNING</span><span>EDUCATIONAL USE ONLY · NOT FOR CLINICAL DECISION-MAKING</span></footer>
    </div>
  </section>;
}
