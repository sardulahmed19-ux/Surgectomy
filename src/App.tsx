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

type Page = "overview" | "clinicals" | "surgicals" | "mindmap" | "practicals" | "anatomy" | "assessment" | "departments" | "governance";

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
    <div className={`shell ${page === "overview" ? "home-only" : ""}`}>
      <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
        <button
          className="sidebar-close"
          onClick={() => setMenuOpen(false)}
          aria-label="Close navigation"
        >×</button>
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
      {menuOpen && (
        <button
          className="sidebar-backdrop"
          onClick={() => setMenuOpen(false)}
          aria-label="Close navigation"
        />
      )}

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
            <section className="module-home" aria-label="Learning modules">
              <div className="module-grid">
                <button className="module-tile module-clinicals" onClick={() => navigate("clinicals")}>
                  <span>CLINICALS</span>
                  <i aria-hidden="true">↗</i>
                </button>
                <button className="module-tile module-surgicals" onClick={() => navigate("surgicals")}>
                  <span>SURGICALS</span>
                  <i aria-hidden="true">↗</i>
                </button>
                <button className="module-tile module-mindmap" onClick={() => navigate("mindmap")}>
                  <span className="module-short">M.M</span>
                  <span>MED MIND MAP</span>
                  <i aria-hidden="true">↗</i>
                </button>
                <button className="module-tile module-practicals" onClick={() => navigate("practicals")}>
                  <span>PRACTICALS</span>
                  <i aria-hidden="true">↗</i>
                </button>
              </div>
            </section>
          )}

          {page === "clinicals" && (
            <section className="clinical-entry">
              <div className="clinical-entry-mark" aria-hidden="true">＋</div>
              <small>SURGECTOMY</small>
              <h1>Clinicals</h1>
              <p>The clinical learning space is ready for its first module.</p>
              <button
                className="clinical-back-button"
                onClick={() => navigate("overview")}
              >
                ← Home
              </button>
            </section>
          )}

          {(["surgicals", "mindmap", "practicals"] as Page[]).includes(page) && (
            <section className="module-placeholder">
              <span className="module-placeholder-kicker">SURGECTOMY / LEARNING SPACE</span>
              <h1>{page === "surgicals" ? "Surgicals" : page === "mindmap" ? "Med Mind Map" : "Practicals"}</h1>
              <button className="module-back" onClick={() => navigate("overview")}>
                ← Back to modules
              </button>
            </section>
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
          <StudyBuddy page={page} onNavigate={navigate} />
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

function ContentBlock({ title, items }: { title: string; items: string[] }) {
  return <section className="content-block"><h3>{title}</h3><ul>{items.map((item) => <li key={item}>{item}</li>)}</ul></section>;
}


// SURGECTOMY_ATLAS_REDPANDA
function StudyBuddy({ page, onNavigate }: { page: Page; onNavigate: (page: Page) => void }) {
  const [open, setOpen] = useState(false);

  const messages: Record<Page, { title: string; text: string; action: string; target: Page }> = {
    clinicals: {
      title: "Clinical learning",
      text: "Your clinical learning space is ready for new modules.",
      action: "Return home",
      target: "overview"
    },
    surgicals: {
      title: "Surgicals",
      text: "Explore the surgical learning space.",
      action: "Back to modules",
      target: "overview"
    },
    mindmap: {
      title: "Med Mind Map",
      text: "Explore connected medical concepts.",
      action: "Back to modules",
      target: "overview"
    },
    practicals: {
      title: "Practicals",
      text: "Explore practical learning and demonstrations.",
      action: "Back to modules",
      target: "overview"
    },
    overview: { title: "Ready for an adventure?", text: "Let's explore the human body! Pick an anatomical region and discover something new.", action: "Explore anatomy", target: "anatomy" },
    anatomy: { title: "Anatomy explorer!", text: "Study the structures, relations, blood supply and nerves. Then test your memory.", action: "Take a quiz", target: "assessment" },
    assessment: { title: "Quiz time!", text: "Take your time, review the explanations and learn from every question.", action: "Back to anatomy", target: "anatomy" },
    departments: { title: "Explore specialities", text: "Discover the different medical specialities in the department registry.", action: "Visit anatomy lab", target: "anatomy" },
    governance: { title: "Learn responsibly", text: "Always check content sources and review status. This is an educational tool, not a clinical decision system.", action: "Back to overview", target: "overview" }
  };

  const current = messages[page];

  return (
    <div className="redpanda-widget">
      {open && (
        <section className="redpanda-panel" role="dialog" aria-label="Atlas study companion">
          <header className="redpanda-panel-header">
            <div><span>YOUR STUDY COMPANION</span><strong>Atlas the Red Panda</strong></div>
            <button onClick={() => setOpen(false)} aria-label="Close Atlas">×</button>
          </header>
          <div className="redpanda-panel-body">
            <span className="redpanda-mini">🐾 A LITTLE BOOST FROM ATLAS</span>
            <h3>{current.title}</h3>
            <p>{current.text}</p>
          </div>
          <button className="redpanda-action" onClick={() => { setOpen(false); onNavigate(current.target); }}>
            {current.action} <span>→</span>
          </button>
          <small className="redpanda-footnote">For learning and revision. Verify facts using trusted medical references.</small>
        </section>
      )}

      <button className="redpanda-launcher" onClick={() => setOpen(value => !value)}
        aria-expanded={open} aria-label={open ? "Close Atlas" : "Meet Atlas"}>
        <span className="redpanda-art" aria-hidden="true">
          <svg viewBox="0 0 120 112">
            <ellipse cx="60" cy="105" rx="36" ry="5" fill="#263e43" opacity=".12"/>
            <path d="M28 39 Q5 1 35 15 L49 31 M92 39 Q115 1 85 15 L71 31" fill="#b9653f" stroke="#563c34" strokeWidth="3" strokeLinecap="round"/>
            <path d="M25 47 Q24 20 60 18 Q96 20 95 47 L88 79 Q82 98 60 99 Q38 98 32 79Z" fill="#bd7048" stroke="#563c34" strokeWidth="3"/>
            <path d="M35 51 Q34 31 60 31 Q86 31 85 51 Q83 76 60 83 Q37 76 35 51Z" fill="#f5e8d4"/>
            <path d="M36 47 Q44 37 53 46 Q49 57 39 58Z M84 47 Q76 37 67 46 Q71 57 81 58Z" fill="#fffaf1"/>
            <ellipse cx="47" cy="51" rx="5" ry="7" fill="#263e43"/><ellipse cx="73" cy="51" rx="5" ry="7" fill="#263e43"/>
            <circle cx="48.5" cy="49" r="2" fill="white"/><circle cx="74.5" cy="49" r="2" fill="white"/>
            <path d="M55 64 Q60 59 65 64 Q63 70 60 70 Q57 70 55 64Z" fill="#49352f"/>
            <path d="M54 73 Q60 78 66 73" fill="none" stroke="#70473a" strokeWidth="2" strokeLinecap="round"/>
            <path d="M36 82 Q60 72 84 82 L91 106 L29 106Z" fill="#f7f2e7" stroke="#314e4a" strokeWidth="2.5"/>
            <path d="M60 82 L60 105" stroke="#b9653f" strokeWidth="2"/>
            <path d="M49 83 L60 93 L71 83" fill="none" stroke="#d5bd92" strokeWidth="2"/>
            <path d="M51 88 Q43 88 45 98 Q47 105 54 100" fill="none" stroke="#b9653f" strokeWidth="3"/>
            <circle cx="54" cy="99" r="3" fill="#d5bd92" stroke="#314e4a" strokeWidth="1.5"/>
            <path d="M76 88 L87 84 L92 100 L81 103Z" fill="#d9c39d" stroke="#314e4a" strokeWidth="1.5"/>
            <path d="M82 91 L88 89 M83 96 L89 94" stroke="#52776d" strokeWidth="1.5"/>
            <path d="M41 25 Q60 13 79 25" fill="none" stroke="#f0c18f" strokeWidth="3" strokeLinecap="round"/>
            <path d="M55 17 L60 9 L65 17" fill="#d6bd91" stroke="#563c34" strokeWidth="1.5"/>
          </svg>
        </span>
        <span className="redpanda-label">{open ? "Close Atlas" : "Meet Atlas"}</span>
        <i aria-hidden="true"/>
      </button>
    </div>
  );
}
