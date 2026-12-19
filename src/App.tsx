import { useMemo, useState } from "react";
import type { AnatomyTopic, Environment, User } from "./domain/models";
import { regions, topics } from "./content/anatomy";
import { departments } from "./content/departments";
import {
  getProgress,
  getAuditEvents,
  openTopic,
  completeTopic,
  saveAttempt,
  completionRate
} from "./domain/progress";
import { can, canEnterEnvironment } from "./domain/permissions";

const user: User = {
  id: "local-demo-user",
  displayName: "Medical student",
  role: "student",
  activeEnvironment: "education"
};

const questions = [
  {
    id: "q1",
    question: "Which artery is the principal supply to the midgut?",
    options: [
      "Coeliac trunk",
      "Superior mesenteric artery",
      "Inferior mesenteric artery",
      "Internal iliac artery"
    ],
    answer: 1,
    explanation: "The superior mesenteric artery supplies the midgut territory."
  },
  {
    id: "q2",
    question: "Which peritoneal layer lines the internal abdominal wall?",
    options: [
      "Visceral peritoneum",
      "Parietal peritoneum",
      "Mesentery",
      "Greater omentum"
    ],
    answer: 1,
    explanation: "The parietal peritoneum lines the internal abdominopelvic wall."
  },
  {
    id: "q3",
    question: "Which structure is mostly secondarily retroperitoneal?",
    options: ["Stomach", "Jejunum", "Pancreas", "Greater omentum"],
    answer: 2,
    explanation: "Most of the pancreas is secondarily retroperitoneal; its tail is an exception."
  }
];

type Page = "overview" | "anatomy" | "assessment" | "departments" | "governance";

export default function App() {
  const [page, setPage] = useState<Page>("overview");
  const [topicId, setTopicId] = useState(topics[0].id);
  const [progress, setProgress] = useState(getProgress);
  const [menuOpen, setMenuOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [notice, setNotice] = useState("");

  const topic = useMemo(
    () => topics.find((item) => item.id === topicId) ?? topics[0],
    [topicId]
  );

  const rate = completionRate(progress.completedTopicIds, topics.length);

  function navigate(next: Page) {
    setPage(next);
    setMenuOpen(false);
    setNotice("");
  }

  function selectTopic(item: AnatomyTopic) {
    setTopicId(item.id);
    setProgress(openTopic(user, item.id));
  }

  function changeEnvironment(environment: Environment) {
    if (!canEnterEnvironment(user, environment)) {
      setNotice("This environment is disabled in the educational prototype.");
      return;
    }
    setNotice("Education environment selected.");
  }

  function submit() {
    if (!can(user, "assessment.submit")) return;

    const score = questions.filter(
      (question) => answers[question.id] === question.answer
    ).length;

    saveAttempt(user, {
      id: crypto.randomUUID(),
      assessmentId: "abdominal-anatomy-basics",
      score,
      total: questions.length,
      submittedAt: new Date().toISOString()
    });

    setProgress(getProgress());
    setSubmitted(true);
  }

  const nav: { id: Page; label: string; icon: string }[] = [
    { id: "overview", label: "Overview", icon: "⌂" },
    { id: "anatomy", label: "Anatomy lab", icon: "✳" },
    { id: "assessment", label: "Assessments", icon: "▤" },
    { id: "departments", label: "Department registry", icon: "⌘" },
    { id: "governance", label: "Governance & audit", icon: "◈" }
  ];

  return (
    <div className="shell">
      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <div className="brand">
          <span className="brand-mark">S</span>
          <div>
            <strong>SURGECTOMY</strong>
            <small>LEARN · THINK · OPERATE</small>
          </div>
        </div>

        <div className="nav-label">EDUCATION ENVIRONMENT</div>
        <nav aria-label="Main navigation">
          {nav.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? "active" : ""}`}
              onClick={() => navigate(item.id)}
            >
              <span>{item.icon}</span>{item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="environment-card">
            <small>ACTIVE ENVIRONMENT</small>
            <strong>Medical education</strong>
            <span>Synthetic learning data only</span>
          </div>
          <div className="user-profile">
            <span className="avatar">M</span>
            <div><strong>Medical student</strong><small>Local demo profile</small></div>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">☰</button>
          <span>SURGECTOMY / {page.replace("-", " ")}</span>
          <span className="online"><i /> Education environment</span>
        </header>

        <div className="content">
          <div className="environment-switcher">
            <button className="selected" onClick={() => changeEnvironment("education")}>Education & simulation</button>
            <button onClick={() => changeEnvironment("clinical")}>Clinical practice · Locked</button>
            <button onClick={() => changeEnvironment("hospital")}>Hospital operations · Locked</button>
          </div>

          {notice && <div className="notice" role="status">{notice}</div>}

          {page === "overview" && (
            <>
              <section className="hero">
                <div>
                  <small>MEDICAL EDUCATION & SIMULATION</small>
                  <h1>Understand the human body.<br /><em>Build clinical understanding.</em></h1>
                  <p>A structured learning environment for anatomy, scientific foundations and clinical reasoning.</p>
                  <button className="primary" onClick={() => navigate("anatomy")}>Continue learning →</button>
                </div>
                <div className="hero-symbol" aria-hidden="true">＋</div>
              </section>

              <div className="stats">
                <Stat label="Anatomy topics" value={String(topics.length)} detail="Available in prototype" />
                <Stat label="Topics completed" value={String(progress.completedTopicIds.length)} detail="Saved on this device" />
                <Stat label="Learning progress" value={`${rate}%`} detail="Available topics" />
                <Stat label="Assessment attempts" value={String(progress.assessmentAttempts.length)} detail="Recorded locally" />
              </div>

              <SectionTitle title="Your learning workspace" eyebrow="CONTINUE YOUR STUDIES" />
              <div className="cards">
                <Feature title="Anatomy lab" text="Regional anatomy, structures, vessels, nerves and clinical relevance." onClick={() => navigate("anatomy")} />
                <Feature title="Assessments" text="Test anatomical knowledge with explanations and recorded results." onClick={() => navigate("assessment")} />
                <Feature title="Department registry" text="Explore the speciality catalogue and its implementation status." onClick={() => navigate("departments")} />
              </div>
              <div className="notice">Educational prototype using synthetic demonstration data. Content has not yet undergone formal clinical review.</div>
            </>
          )}

          {page === "anatomy" && (
            <>
              <SectionTitle title="Anatomy lab" eyebrow="FOUNDATIONAL SCIENCES" text="Study regional anatomy through structured topics and applied clinical relationships." />
              <div className="anatomy-layout">
                <aside className="regions">
                  <small>ANATOMICAL REGIONS</small>
                  {regions.map((region) => {
                    const items = topics.filter((item) => item.regionId === region.id);
                    return (
                      <div className="region" key={region.id}>
                        <strong>{region.name}</strong>
                        {items.length === 0
                          ? <small className="planned">Content planned</small>
                          : items.map((item) => (
                            <button
                              key={item.id}
                              className={topicId === item.id ? "topic-link active" : "topic-link"}
                              onClick={() => selectTopic(item)}
                            >
                              {item.title}
                              {progress.completedTopicIds.includes(item.id) && " ✓"}
                            </button>
                          ))}
                      </div>
                    );
                  })}
                </aside>

                <article className="topic">
                  <div className="topic-meta"><span>REGIONAL ANATOMY</span><span>VERSION {topic.version}</span></div>
                  <h2>{topic.title}</h2>
                  <p className="summary">{topic.summary}</p>
                  <ContentBlock title="Key structures" items={topic.structures} />
                  <ContentBlock title="Anatomical relations" items={topic.relations} />
                  <ContentBlock title="Arterial supply" items={topic.arterialSupply} />
                  <ContentBlock title="Venous drainage" items={topic.venousDrainage} />
                  <ContentBlock title="Lymphatic drainage" items={topic.lymphaticDrainage} />
                  <ContentBlock title="Innervation" items={topic.innervation} />
                  <ContentBlock title="Clinical relevance" items={topic.clinicalRelevance} />
                  <ContentBlock title="Learning objectives" items={topic.objectives} />
                  <div className="source">
                    <strong>Content provenance</strong>
                    <p>{topic.source}</p>
                    <small>Review status: {topic.reviewStatus}. Not yet clinically approved.</small>
                  </div>
                  <button
                    className="primary"
                    disabled={progress.completedTopicIds.includes(topic.id)}
                    onClick={() => {
                      if (can(user, "education.progress.write")) {
                        setProgress(completeTopic(user, topic.id));
                      }
                    }}
                  >
                    {progress.completedTopicIds.includes(topic.id) ? "Completed ✓" : "Mark topic complete"}
                  </button>
                </article>
              </div>
            </>
          )}

          {page === "assessment" && (
            <>
              <SectionTitle title="Anatomy assessment" eyebrow="KNOWLEDGE CHECK" text="Formative questions. Select one answer for each question and submit." />
              <div className="assessment">
                {questions.map((question, index) => (
                  <fieldset className="question" key={question.id}>
                    <legend><small>QUESTION {index + 1}</small>{question.question}</legend>
                    {question.options.map((option, i) => (
                      <label className="answer" key={option}>
                        <input
                          type="radio"
                          name={question.id}
                          checked={answers[question.id] === i}
                          disabled={submitted}
                          onChange={() => setAnswers((old) => ({ ...old, [question.id]: i }))}
                        />
                        {option}
                      </label>
                    ))}
                    {submitted && (
                      <div className="explanation">
                        <strong>{answers[question.id] === question.answer ? "Correct" : `Correct answer: ${question.options[question.answer]}`}</strong>
                        <p>{question.explanation}</p>
                      </div>
                    )}
                  </fieldset>
                ))}
                {!submitted ? (
                  <button className="primary" disabled={Object.keys(answers).length !== questions.length} onClick={submit}>Submit assessment</button>
                ) : (
                  <div className="result">
                    <strong>Result: {questions.filter((q) => answers[q.id] === q.answer).length} / {questions.length}</strong>
                    <p>Attempt saved in this browser.</p>
                    <button className="secondary" onClick={() => { setAnswers({}); setSubmitted(false); }}>Try again</button>
                  </div>
                )}
              </div>
            </>
          )}

          {page === "departments" && (
            <>
              <SectionTitle title="Department registry" eyebrow="SPECIALITY CATALOGUE" text="Identified specialities. Listing a department does not mean its clinical workflows have been implemented." />
              <div className="stats three">
                <Stat label="Identified" value={String(departments.length)} detail="Initial catalogue" />
                <Stat label="Specified" value="0" detail="Not yet specified" />
                <Stat label="Clinically approved" value="0" detail="None approved" />
              </div>
              <div className="registry">
                {departments.map((department) => (
                  <div className="registry-row" key={department.id}>
                    <strong>{department.name}</strong>
                    <span>{department.completion}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {page === "governance" && (
            <>
              <SectionTitle title="Governance and audit" eyebrow="PLATFORM GOVERNANCE" text="Local learning events, content provenance and environment boundaries." />
              <div className="governance">
                <article><small>IDENTITY</small><h3>Local demo identity</h3><p>{user.displayName}</p><p>Role: {user.role}</p><p>Authentication: not implemented</p></article>
                <article><small>ACCESS CONTROL</small><h3>Capability checks</h3><p>Education read: {String(can(user, "education.read"))}</p><p>Assessment submit: {String(can(user, "assessment.submit"))}</p><p>Clinical access: {String(canEnterEnvironment(user, "clinical"))}</p><p>Hospital access: {String(canEnterEnvironment(user, "hospital"))}</p></article>
              </div>
              <h2 className="subheading">Recent local audit events</h2>
              <div className="registry">
                {getAuditEvents().slice().reverse().slice(0, 30).map((event) => (
                  <div className="registry-row" key={event.id}>
                    <div><strong>{event.action}</strong><small>{event.resourceId}</small></div>
                    <span>{new Date(event.occurredAt).toLocaleString()}</span>
                  </div>
                ))}
                {getAuditEvents().length === 0 && <p className="empty">No events recorded yet.</p>}
              </div>
              <div className="notice">This browser-based audit history is not tamper-proof and is not suitable for regulated clinical records.</div>
            </>
          )}

          <footer>SURGECTOMY · MEDICAL EDUCATION <span>Educational use only · Not for clinical decision-making</span></footer>
        </div>
      </main>
    </div>
  );
}

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return <article className="stat"><span>{label}</span><strong>{value}</strong><small>{detail}</small></article>;
}

function SectionTitle({ title, eyebrow, text }: { title: string; eyebrow: string; text?: string }) {
  return <div className="section-title"><small>{eyebrow}</small><h1>{title}</h1>{text && <p>{text}</p>}</div>;
}

function Feature({ title, text, onClick }: { title: string; text: string; onClick: () => void }) {
  return <article className="feature"><small>SURGECTOMY LEARNING</small><h3>{title}</h3><p>{text}</p><button onClick={onClick}>Open module →</button></article>;
}

function ContentBlock({ title, items }: { title: string; items: string[] }) {
  return <section className="content-block"><h3>{title}</h3><ul>{items.map((item) => <li key={item}>{item}</li>)}</ul></section>;
}
