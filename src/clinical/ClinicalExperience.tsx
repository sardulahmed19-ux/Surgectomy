import { Fragment, useEffect, useMemo, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Card } from "@astryxdesign/core/Card";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { TextInput } from "@astryxdesign/core/TextInput";
import { clinicalCases, clinicalSpecialties, validateClinicalCase } from "./cases";
import { completeClinicalCase, getClinicalProgress, toggleSavedCase } from "./progress";
import type { ClinicalCase } from "./types";

type Stage = "brief" | "patient" | "workup" | "diagnosis" | "management" | "review";
const stages: { id: Stage; label: string }[] = [
  { id: "brief", label: "Brief" }, { id: "patient", label: "Patient" }, { id: "workup", label: "Investigations" },
  { id: "diagnosis", label: "Diagnosis" }, { id: "management", label: "Treatments" }, { id: "review", label: "Results & review" }
];
const invalidRecords = clinicalCases.flatMap(validateClinicalCase);

function routeCase(): string | null {
  const match = window.location.hash.match(/^#clinicals\/([^/]+)$/);
  return match?.[1] ?? null;
}

export default function ClinicalExperience({ onBack }: { onBack: () => void }) {
  const [caseId, setCaseId] = useState<string | null>(routeCase);
  const [stage, setStage] = useState<Stage>("brief");
  const [query, setQuery] = useState("");
  const [specialty, setSpecialty] = useState("All specialties");
  const [savedOnly, setSavedOnly] = useState(false);
  const [mentor, setMentor] = useState(false);
  const [selectedTests, setSelectedTests] = useState<string[]>([]);
  const [diagnosis, setDiagnosis] = useState("");
  const [diagnosisChecked, setDiagnosisChecked] = useState(false);
  const [actions, setActions] = useState<string[]>([]);
  const [planChecked, setPlanChecked] = useState(false);
  const [notice, setNotice] = useState("");
  const [progress, setProgress] = useState(getClinicalProgress);

  useEffect(() => {
    const sync = () => setCaseId(routeCase());
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => { window.removeEventListener("hashchange", sync); window.removeEventListener("popstate", sync); };
  }, []);

  const selectedCase = useMemo(() => clinicalCases.find((item) => item.id === caseId) ?? null, [caseId]);
  const filtered = useMemo(() => clinicalCases.filter((item) => {
    const matchesQuery = `${item.title} ${item.specialty} ${item.diagnosis}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
    return matchesQuery && (specialty === "All specialties" || item.specialty === specialty) &&
      (!savedOnly || progress.savedCaseIds.includes(item.id));
  }), [progress.savedCaseIds, query, savedOnly, specialty]);

  function openCase(item: ClinicalCase) {
    setCaseId(item.id); setStage("brief"); setSelectedTests([]); setDiagnosis(""); setDiagnosisChecked(false);
    setActions([]); setPlanChecked(false); setNotice(""); setMentor(false);
    window.history.pushState(null, "", `#clinicals/${item.id}`);
  }
  function leaveCase() {
    setCaseId(null); setStage("brief"); setNotice(""); window.history.pushState(null, "", "#clinicals");
  }
  function toggleTest(id: string) {
    setSelectedTests((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  }
  function save(item: ClinicalCase) {
    try { setProgress(toggleSavedCase(progress, item.id)); setNotice(""); }
    catch { setNotice("Browser storage is unavailable. This save could not be stored."); }
  }
  function finish(item: ClinicalCase) {
    const correct = diagnosisChecked && planChecked && diagnosis === item.diagnosis && item.recommendedActions.every((action) => actions.includes(action)) &&
      !actions.includes("Skip contraindication review and reassessment");
    if (selectedTests.length === 0 || !correct) {
      setNotice("Review the case findings, choose at least one investigation, select the best diagnosis and build a safe plan before completing.");
      setStage(selectedTests.length === 0 ? "workup" : diagnosis !== item.diagnosis ? "diagnosis" : "management");
      return;
    }
    try { setProgress(completeClinicalCase(progress, item.id)); setNotice("Case review complete. First-time completion earns 50 XP and 15 coins."); }
    catch { setNotice("Browser storage is unavailable. Completion could not be saved."); }
  }

  if (invalidRecords.length) return <section className="clinical-platform"><EmptyState title="Case library needs review" description="One or more case records failed the required-section check." /></section>;
  if (selectedCase) return <CaseWorkspace
    item={selectedCase} stage={stage} setStage={setStage} progress={progress} onBack={leaveCase} onSave={() => save(selectedCase)}
    mentor={mentor} setMentor={setMentor} selectedTests={selectedTests} onToggleTest={toggleTest} diagnosis={diagnosis}
    setDiagnosis={setDiagnosis} diagnosisChecked={diagnosisChecked} setDiagnosisChecked={setDiagnosisChecked}
    actions={actions} setActions={setActions} planChecked={planChecked} setPlanChecked={setPlanChecked}
    notice={notice} onFinish={() => finish(selectedCase)} />;

  const completed = progress.completedCaseIds.length;
  const levels = ["Foundation", "Intermediate", "Advanced"] as const;
  const levelCounts = levels.map((level) => {
    const cases = clinicalCases.filter((item) => item.level === level);
    return `${cases.filter((item) => progress.completedCaseIds.includes(item.id)).length}/${cases.length} ${level}`;
  });

  return (
    <section className="clinical-platform" aria-labelledby="clinical-platform-title">
      <header className="clinical-hero">
        <p className="clinical-kicker">SURGECTOMY / INTERACTIVE CASE STUDIO</p>
        <h1 id="clinical-platform-title">Think through the case.</h1>
        <p>Original synthetic scenarios for clinical reasoning practice. Use local protocols and supervision for real care.</p>
        <section className="clinical-feature" aria-label="Featured case">
          <p>FEATURED CHALLENGE · {clinicalCases[1].specialty.toUpperCase()}</p>
          <h2>{clinicalCases[1].title}</h2>
          <p>{clinicalCases[1].presentation}</p>
          <Button label="Start featured case" variant="primary" onClick={() => openCase(clinicalCases[1])} />
        </section>
      </header>

      {notice && <p className="clinical-notice" role="status">{notice}</p>}

      <section className="clinical-stats" aria-label="Learning progress">
        <Card variant="orange" elevation="low"><p>EXPERIENCE</p><strong>{progress.xp} XP</strong><small>Earned through completed reviews</small></Card>
        <Card variant="teal" elevation="low"><p>COINS</p><strong>{progress.coins}</strong><small>First completion rewards</small></Card>
        <Card variant="default" elevation="low"><p>CASES COMPLETED</p><strong>{completed} / {clinicalCases.length}</strong><small>{clinicalSpecialties.length} specialty pathways</small></Card>
        <Card variant="default" elevation="low"><p>DIFFICULTY PROGRESSION</p><strong>{levelCounts[0]}</strong><small>{levelCounts.slice(1).join(" · ")}</small></Card>
      </section>

      <section className="clinical-progress-panel" aria-label="Achievements and saved cases">
        <article><h2>Your study record</h2><p>{completed === 0 ? "Complete your first case to begin your learning streak and earn an achievement." : `${progress.streak}-day learning streak · ${completed >= 5 ? "Case explorer achievement earned" : `${5 - completed} more cases to Case explorer`}`}</p></article>
        <Button label={savedOnly ? "Show all cases" : `Saved cases (${progress.savedCaseIds.length})`} variant="secondary" onClick={() => setSavedOnly((value) => !value)} />
      </section>

      <section className="clinical-library" aria-labelledby="case-library-title">
        <header className="clinical-library-heading"><section><p className="clinical-kicker">BUILD YOUR CLINICAL REASONING</p><h2 id="case-library-title">Specialty case library</h2></section>
          <TextInput label="Search cases" type="search" value={query} onChange={setQuery} placeholder="Search specialty, case or diagnosis" hasClear width="100%" />
        </header>
      <nav className="clinical-specialty-filter" aria-label="Filter by specialty">
          {["All specialties", ...clinicalSpecialties].map((name) => {
            const count = clinicalCases.filter((item) => item.specialty === name).length;
            const done = clinicalCases.filter((item) => item.specialty === name && progress.completedCaseIds.includes(item.id)).length;
            return <Button key={name} label={name === "All specialties" ? `${name} · ${clinicalCases.length}` : `${name} · ${done}/${count}`} variant={specialty === name ? "primary" : "secondary"} onClick={() => setSpecialty(name)} />;
          })}
        </nav>
        {filtered.length ? <section className="clinical-case-grid" aria-label="Available cases">
          {filtered.map((item) => <Card key={item.id} variant="default" elevation="low">
            <article className="clinical-case-card">
              <header><p>{item.specialty}</p><button className="clinical-save" onClick={() => save(item)} aria-label={progress.savedCaseIds.includes(item.id) ? `Remove ${item.title} from saved cases` : `Save ${item.title}`} aria-pressed={progress.savedCaseIds.includes(item.id)}>{progress.savedCaseIds.includes(item.id) ? "★" : "☆"}</button></header>
              <h3>{item.title}</h3><p>{item.presentation}</p>
              <footer><small>{item.level}</small><small>{item.minutes} min</small><small>{progress.completedCaseIds.includes(item.id) ? "Completed" : "50 XP"}</small><small>Clinical review required</small></footer>
              <Button label={progress.completedCaseIds.includes(item.id) ? "Review case" : "Open case"} variant="primary" onClick={() => openCase(item)} />
            </article>
          </Card>)}
        </section> : <EmptyState title={savedOnly ? "No saved cases yet" : "No cases match this search"} description={savedOnly ? "Save a case to keep it in this list." : "Try another case title or specialty."} />}
      </section>

      <footer className="clinical-disclaimer">All people and results are synthetic. This learning prototype is not clinically validated, does not provide patient-specific advice and is not a substitute for clinical supervision.</footer>
      <Button label="Return to Surgectomy overview" variant="secondary" onClick={onBack} />
    </section>
  );
}

function CaseWorkspace(props: {
  item: ClinicalCase; stage: Stage; setStage: (value: Stage) => void; progress: ReturnType<typeof getClinicalProgress>;
  onBack: () => void; onSave: () => void; mentor: boolean; setMentor: (value: boolean) => void;
  selectedTests: string[]; onToggleTest: (id: string) => void; diagnosis: string; setDiagnosis: (value: string) => void;
  diagnosisChecked: boolean; setDiagnosisChecked: (value: boolean) => void; actions: string[]; setActions: (value: string[]) => void;
  planChecked: boolean; setPlanChecked: (value: boolean) => void; notice: string; onFinish: () => void;
}) {
  const { item } = props;
  const [reviewTab, setReviewTab] = useState<"tests" | "diagnosis" | "treatment">("tests");
  const completed = props.progress.completedCaseIds.includes(item.id);
  const correct = props.diagnosis === item.diagnosis;
  function toggleAction(value: string) {
    props.setPlanChecked(false);
    props.setActions(props.actions.includes(value) ? props.actions.filter((item) => item !== value) : [...props.actions, value]);
  }
  return (
    <section className="clinical-platform clinical-workspace" aria-labelledby="case-title">
      <nav className="clinical-breadcrumb"><Button label="All clinical cases" variant="secondary" onClick={props.onBack} /><p>{item.specialty} / {item.level}</p></nav>
      <header className="clinical-case-heading"><section><p className="clinical-kicker">SYNTHETIC PATIENT · DRAFT CONTENT · CLINICAL REVIEW REQUIRED · {item.minutes} MINUTES</p><h1 id="case-title">{item.title}</h1><p>{item.presentation}</p></section>
        <Button label={props.progress.savedCaseIds.includes(item.id) ? "Saved ★" : "Save case ☆"} variant="secondary" onClick={props.onSave} />
      </header>
      <nav className="clinical-stage-nav" aria-label="Case steps">{stages.map((step, index) => <Button key={step.id} label={`${index + 1}. ${step.label}`} variant={props.stage === step.id ? "primary" : "secondary"} isDisabled={index > stages.findIndex((entry) => entry.id === props.stage)} onClick={() => props.setStage(step.id)} />)}</nav>
      {props.notice && <p className="clinical-notice" role="status">{props.notice}</p>}
      <section className="clinical-mentor" aria-label="Mentor mode"><strong>MENTOR MODE</strong><p>{props.mentor ? item.mentorHint : "Use a hint when you need a nudge. Your score is based on a safe completed reasoning pathway."}</p><Button label={props.mentor ? "Hide hint" : "Show mentor hint"} variant="secondary" onClick={() => props.setMentor(!props.mentor)} /></section>

      {props.stage === "brief" && <section className="clinical-stage"><p className="clinical-kicker">CASE BRIEFING</p><h2>What you will practice</h2><figure className="clinical-patient-art"><img src="/assets/clinical-patient.svg" alt="Original illustration of a synthetic patient" /><figcaption>Original artwork · synthetic patient · no real patient data</figcaption></figure><ul>{item.objectives.map((objective) => <li key={objective}>{objective}</li>)}</ul><Card variant="orange" elevation="low"><article className="clinical-alert"><strong>Learning scenario</strong><p>{item.patient.context}</p><p>Difficulty: {item.level} · Estimated time: {item.minutes} minutes</p></article></Card><Button label="Meet the patient" variant="primary" onClick={() => props.setStage("patient")} /></section>}

      {props.stage === "patient" && <section className="clinical-stage"><p className="clinical-kicker">PATIENT PRESENTATION</p><h2>Meet {item.patient.alias}</h2><p>{item.patient.age} years · {item.patient.sex} · {item.patient.pronouns}</p><p className="clinical-lead">{item.presentation}</p><p>{item.patient.context}</p><h3>Vital signs</h3><dl className="clinical-vitals"><dt>Temperature</dt><dd>{item.vitals.temperature}</dd><dt>Heart rate</dt><dd>{item.vitals.pulse}</dd><dt>Blood pressure</dt><dd>{item.vitals.bloodPressure}</dd><dt>Respiratory rate</dt><dd>{item.vitals.respiratoryRate}</dd><dt>Oxygen saturation</dt><dd>{item.vitals.oxygenSaturation}</dd><dt>Additional</dt><dd>{item.vitals.additional}</dd></dl><h3>History</h3><dl className="clinical-history">{Object.entries(item.history).map(([label, value]) => <Fragment key={label}><dt>{label.replace(/([A-Z])/g, " $1")}</dt><dd>{value}</dd></Fragment>)}</dl><h3>Examination</h3><p>{item.examination.general}</p><p>{item.examination.system}</p><ul>{[...item.examination.positive, ...item.examination.negative].map((finding) => <li key={finding}>{finding}</li>)}</ul><p>{item.examination.interpretation}</p><Button label="Choose investigations" variant="primary" onClick={() => props.setStage("workup")} /></section>}

      {props.stage === "workup" && <section className="clinical-stage"><p className="clinical-kicker">INVESTIGATION SELECTION</p><h2>Choose what will help</h2><p>Select investigations to add them to your tray. Each choice shows the expected question, synthetic result and limitations.</p><section className="clinical-investigation-list">{item.investigations.map((test) => <Card key={test.id} variant={props.selectedTests.includes(test.id) ? "teal" : "default"} elevation="low"><article><h3>{test.name}</h3><p>{test.reason}</p><Button label={props.selectedTests.includes(test.id) ? "Remove from tray" : "Add to tray"} variant={props.selectedTests.includes(test.id) ? "secondary" : "primary"} onClick={() => props.onToggleTest(test.id)} />{props.selectedTests.includes(test.id) && <section className="clinical-result"><h4>Why order it</h4><p>{test.reason}</p><h4>Expected finding</h4><p>{test.expected}</p><h4>Synthetic result</h4><p>{test.result}</p><h4>Interpretation</h4><p>{test.interpretation}</p><h4>Limitations</h4><p>{test.limitation}</p></section>}</article></Card>)}</section><aside className="clinical-tray"><h3>Investigation tray · {props.selectedTests.length}</h3>{props.selectedTests.length ? <ul>{item.investigations.filter((test) => props.selectedTests.includes(test.id)).map((test) => <li key={test.id}>{test.name}</li>)}</ul> : <p>Your selected investigations and results will appear here.</p>}</aside><Button label="Consider the differential" variant="primary" isDisabled={!props.selectedTests.length} onClick={() => props.setStage("diagnosis")} /></section>}

      {props.stage === "diagnosis" && <section className="clinical-stage"><p className="clinical-kicker">DIAGNOSTIC REASONING</p><h2>Which diagnosis best fits?</h2><fieldset className="clinical-diagnoses"><legend>Select one working diagnosis</legend>{item.differentials.map((option) => <label key={option.id}><input type="radio" name={`diagnosis-${item.id}`} checked={props.diagnosis === option.name} onChange={() => { props.setDiagnosis(option.name); props.setDiagnosisChecked(false); }} /><strong>{option.name}</strong><small>Supporting: {option.supporting}</small><small>Against / limitation: {option.against}</small></label>)}</fieldset><Button label="Check my diagnosis" variant="primary" onClick={() => props.setDiagnosisChecked(true)} />{props.diagnosisChecked && <Card variant={correct ? "teal" : "orange"} elevation="low"><article className="clinical-feedback"><strong>{correct ? "Best fit" : "Try again"}</strong><p>{correct ? item.review.reasoning : `Review the clues and alternatives. The teaching diagnosis is ${item.diagnosis}.`}</p></article></Card>}<Button label="Build a safe plan" variant="secondary" onClick={() => props.setStage("management")} /></section>}

      {props.stage === "management" && <section className="clinical-stage">
        <p className="clinical-kicker">TREATMENT SELECTION</p><h2>Choose the treatments</h2>
        <p>Build a case-specific plan. These are educational options derived from this synthetic case, not prescriptions or instructions for unsupervised care.</p>
        <section className="clinical-treatment-group"><h3>Immediate priorities</h3>{item.management.immediate.map((action) => <label key={action}><input type="checkbox" checked={props.actions.includes(action)} onChange={() => toggleAction(action)} /><span>{action}</span><Button label={props.actions.includes(action) ? "Added" : "Add to tray"} variant="secondary" onClick={() => toggleAction(action)} /></label>)}</section>
        <section className="clinical-treatment-group"><h3>Definitive management</h3>{item.management.definitive.map((action) => <label key={action}><input type="checkbox" checked={props.actions.includes(action)} onChange={() => toggleAction(action)} /><span>{action}</span><Button label={props.actions.includes(action) ? "Added" : "Add to tray"} variant="secondary" onClick={() => toggleAction(action)} /></label>)}</section>
        <section className="clinical-treatment-group"><h3>Supportive care & lifestyle</h3>{item.management.supportive.map((action) => <label key={action}><input type="checkbox" checked={props.actions.includes(action)} onChange={() => toggleAction(action)} /><span>{action}</span><Button label={props.actions.includes(action) ? "Added" : "Add to tray"} variant="secondary" onClick={() => toggleAction(action)} /></label>)}</section>
        <section className="clinical-treatment-group"><h3>Monitoring & follow-up</h3>{item.management.monitoring.map((action) => <label key={action}><input type="checkbox" checked={props.actions.includes(action)} onChange={() => toggleAction(action)} /><span>{action}</span><Button label={props.actions.includes(action) ? "Added" : "Add to tray"} variant="secondary" onClick={() => toggleAction(action)} /></label>)}</section>
        <aside className="clinical-tray"><h3>Treatment tray · {props.actions.length}</h3>{props.actions.length ? <ul>{props.actions.map((action) => <li key={action}>{action}</li>)}</ul> : <p>Add appropriate priorities to construct your plan.</p>}</aside>
        <section className="clinical-mentor"><strong>Safety checkpoint</strong><p>{item.management.medicationSafety} Review contraindications, patient preferences, local protocols and senior input before any real-world intervention.</p></section>
        <Button label="Check treatment plan" variant="primary" onClick={() => props.setPlanChecked(true)} />
        {props.planChecked && <Card variant={item.recommendedActions.every((action) => props.actions.includes(action)) && !props.actions.includes("Skip contraindication review and reassessment") ? "teal" : "orange"} elevation="low"><article className="clinical-feedback"><strong>Plan review</strong><p>{item.review.treatmentRationale}</p><p>{item.management.escalation}</p></article></Card>}
        <Button label="View results & case review" variant="secondary" onClick={() => props.setStage("review")} />
      </section>}

      {props.stage === "review" && <section className="clinical-stage clinical-review">
        <header className="clinical-result-hero"><p className="clinical-kicker">{completed ? "CASE COMPLETED" : "CASE REVIEW"}</p><h2>{completed ? "You nailed the diagnosis" : "Review your clinical reasoning"}</h2><p>{completed ? "Your case outcome and learning review are ready." : "Review the findings and rationale. Complete the case to earn the first-time learning reward."}</p><h3>{item.diagnosis}</h3><p>{item.title}</p>{completed && <strong className="clinical-award">+50 XP · +15 coins earned</strong>}</header>
        <section className="clinical-review-panel"><h2>Case review</h2><nav className="clinical-review-tabs" aria-label="Case review sections">
          <Button label="Tests" variant={reviewTab === "tests" ? "primary" : "secondary"} onClick={() => setReviewTab("tests")} />
          <Button label="Diagnosis" variant={reviewTab === "diagnosis" ? "primary" : "secondary"} onClick={() => setReviewTab("diagnosis")} />
          <Button label="Treatment" variant={reviewTab === "treatment" ? "primary" : "secondary"} onClick={() => setReviewTab("treatment")} />
        </nav>
        {reviewTab === "tests" && <section className="clinical-review-content"><h3>Investigation review</h3><p>{item.review.investigationRationale}</p>{item.investigations.map((test) => <details key={test.id}><summary>{test.name}</summary><p><strong>Why selected:</strong> {test.reason}</p><p><strong>Result:</strong> {test.result}</p><p><strong>Interpretation:</strong> {test.interpretation}</p><p><strong>Limitations:</strong> {test.limitation}</p></details>)}<h3>Test selection rationale</h3><p>{item.review.investigationRationale}</p></section>}
        {reviewTab === "diagnosis" && <section className="clinical-review-content"><h3>Core clinical insights</h3><p><strong>Correct diagnosis:</strong> {item.diagnosis}</p><p>{item.review.reasoning}</p><h3>How we landed on the diagnosis</h3>{item.differentials.map((option) => <details key={option.id}><summary>{option.name}</summary><p><strong>Supporting clues:</strong> {option.supporting}</p><p><strong>Against / limitation:</strong> {option.against}</p></details>)}<h3>Why other diagnoses did not fit</h3><p>Compare each alternative against the positive findings, negative findings and investigation results above.</p></section>}
        {reviewTab === "treatment" && <section className="clinical-review-content"><h3>Treatment priorities & sequencing</h3><p>{item.review.treatmentRationale}</p><h3>Immediate, definitive and supportive care</h3>{[...item.management.immediate,...item.management.definitive,...item.management.supportive].map((line) => <p key={line}>• {line}</p>)}<h3>Monitoring and escalation</h3>{item.management.monitoring.map((line) => <p key={line}>• {line}</p>)}<p>{item.management.followUp}</p><h3>Clinical traps to avoid</h3>{item.review.traps.map((line) => <p key={line}>• {line}</p>)}</section>}
        </section>
        <section className="clinical-review-panel"><h2>Learning points</h2><details open><summary>Clinical insights and physiology</summary><p>{item.review.physiology}</p>{item.review.learningPoints.map((line) => <p key={line}>• {line}</p>)}</details><details><summary>Examination interpretation</summary><p>{item.examination.interpretation} {item.examination.anatomy}</p></details><details><summary>Viva practice</summary><ol>{item.review.viva.map((line) => <li key={line}>{line}</li>)}</ol></details><details><summary>Further reading</summary><p><a href={item.reference.url} target="_blank" rel="noreferrer">{item.reference.name}</a></p><p>Check publication date, local guidance and scope before applying recommendations.</p></details></section>
        <p className="clinical-disclaimer">Synthetic case · educational draft · content requires qualified clinical review. Not a substitute for supervised clinical decision-making.</p>
        {completed ? <Button label="Back to case library" variant="primary" onClick={props.onBack} /> : <Button label="Complete case and claim first-time reward" variant="primary" onClick={props.onFinish} />}
      </section>}
    </section>
  );
}
