import { useEffect, useMemo, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { TextInput } from "@astryxdesign/core/TextInput";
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

const pages: Page[] = ["overview", "clinicals", "surgicals", "mindmap", "practicals", "anatomy", "assessment", "departments", "governance"];

function pageFromHash(hash: string): Page {
  const candidate = hash.replace(/^#\/?/, "");
  return pages.includes(candidate as Page) ? candidate as Page : "overview";
}

export default function App() {
  const [page, setPage] = useState<Page>(() => pageFromHash(window.location.hash));
  const [topicId, setTopicId] = useState(topics[0].id);
  const [progress, setProgress] = useState(getProgress);
  const [menuOpen, setMenuOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [notice, setNotice] = useState("");
  const [departmentQuery, setDepartmentQuery] = useState("");

  const topic = useMemo(
    () => topics.find((item) => item.id === topicId) ?? topics[0],
    [topicId]
  );

  useEffect(() => {
    const syncPage = () => setPage(pageFromHash(window.location.hash));
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("popstate", syncPage);
    window.addEventListener("hashchange", syncPage);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.removeEventListener("popstate", syncPage);
      window.removeEventListener("hashchange", syncPage);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, []);


  function navigate(next: Page) {
    setPage(next);
    setMenuOpen(false);
    setNotice("");
    if (pageFromHash(window.location.hash) !== next) {
      window.history.pushState(null, "", `#${next}`);
    }
  }

  function selectTopic(item: AnatomyTopic) {
    setTopicId(item.id);
    try {
      setProgress(openTopic(user, item.id));
      setNotice("");
    } catch {
      setNotice("This topic is open, but browser storage is unavailable. Progress and audit events could not be saved.");
    }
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
    if (Object.keys(answers).length !== questions.length) {
      setNotice("Answer every question before submitting.");
      return;
    }

    const score = questions.filter(
      (question) => answers[question.id] === question.answer
    ).length;

    try {
      saveAttempt(user, {
        id: crypto.randomUUID(),
        assessmentId: "abdominal-anatomy-basics",
        score,
        total: questions.length,
        submittedAt: new Date().toISOString()
      });
      setProgress(getProgress());
      setSubmitted(true);
      setNotice("");
    } catch {
      setNotice("The assessment could not be saved in this browser. Check storage settings and try again.");
    }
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
        <nav id="primary-navigation" aria-label="Main navigation">
          {nav.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? "active" : ""}`}
              aria-current={page === item.id ? "page" : undefined}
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
          <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? "Close navigation" : "Open navigation"} aria-expanded={menuOpen} aria-controls="primary-navigation">☰</button>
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
              <div className="module-home-intro">
                <span className="module-home-kicker">SURGECTOMY / LEARNING ENVIRONMENT</span>
                <h1>Medical learning, grounded in anatomy.</h1>
                <p>Explore the available learning area. Additional spaces are shown for orientation and will open when content is available.</p>
              </div>
              <div className="module-grid">
                <button className="module-tile module-clinicals" onClick={() => { window.open(`${window.location.pathname}${window.location.search}#clinicals`, "_blank", "noopener,noreferrer"); }}>
                  <svg className="module-art module-art-stethoscope" viewBox="0 0 180 180" fill="none" aria-hidden="true">
                    <path d="M48 22v39c0 25 17 42 42 42s42-17 42-42V22" />
                    <path d="M37 22h22M121 22h22M48 22v-8m84 8v-8" />
                    <path d="M90 103v13c0 17 11 29 28 29h10" />
                    <circle cx="143" cy="145" r="14" />
                    <path d="M137 145h12m-6-6v12" />
                    <path d="M48 61c0 17 8 27 21 33m63-33c0 17-8 27-21 33" />
                  </svg>
                  <span>CLINICALS</span>
                </button>
                <button className="module-tile module-surgicals" onClick={() => navigate("surgicals")}>
                  <svg className="module-art module-art-scalpel" viewBox="0 0 180 180" fill="none" aria-hidden="true">
                    <path d="M34 135 112 57l18 18-78 78-18-18Z" />
                    <path d="m112 57 19-19 18 18-19 19M34 135l-8 20 26-2" />
                    <path d="m123 46 18 18M43 126l18 18M53 116l18 18M63 106l18 18" />
                    <path d="M130 38 151 17l12 12-21 21" />
                    <path d="m26 155 9-20 18 18-27 2Z" />
                  </svg>
                  <span>SURGICALS</span>
                </button>
                <button className="module-tile module-mindmap" onClick={() => navigate("mindmap")} aria-label="Open Medicine Mind Maps">
                  <svg className="module-art module-art-brain" viewBox="0 0 180 180" fill="none" aria-hidden="true">
                    <path d="M87 39c-9-16-31-12-34 5-17-3-27 17-17 30-13 12-6 33 10 37-3 18 17 30 31 20 8 12 25 10 30-3V45c-5-9-13-11-20-6Z" />
                    <path d="M93 39c9-16 31-12 34 5 17-3 27 17 17 30 13 12 6 33-10 37 3 18-17 30-31 20-8 12-25 10-30-3V45c5-9 13-11 20-6Z" />
                    <path d="M90 39v91M57 57c13 0 18 9 17 20m-34 0c12-5 21 1 22 12m-8 22c11-8 21-5 26 5m43-59c-13 0-18 9-17 20m34 0c-12-5-21 1-22 12m8 22c-11-8-21-5-26 5" />
                    <circle cx="90" cy="90" r="5" />
                  </svg>
                  <span className="mindmap-card-kicker">VISUAL REVISION</span>
                  <span className="mindmap-card-title">MEDICINE<br />MIND MAPS</span>
                  <span className="mindmap-card-foot">Connect the concepts</span>
                </button>
                <button className="module-tile module-practicals" onClick={() => navigate("practicals")}>
                  <svg className="module-art module-art-microscope" viewBox="0 0 180 180" fill="none" aria-hidden="true">
                    <path d="m65 29 17-10 31 49-17 11-31-50Z" />
                    <path d="m59 34 29-18m-22 30 29-18M100 76l-13 8m26-16 14-9" />
                    <path d="M111 77c18 12 22 33 11 48-8 11-21 16-35 13" />
                    <path d="M82 90c-15 5-24 19-24 35 0 19 15 34 34 34h44" />
                    <path d="M74 91 55 73l-11 11 19 19m62-50 13-9 11 14-13 9" />
                    <path d="M91 133h33m-47 26h73M111 76l-8-13" />
                    <circle cx="93" cy="124" r="7" />
                  </svg>
                  <span>PRACTICALS</span>
                </button>
              </div>
              <div className="module-home-primary">
                <Button label="Open anatomy lab" variant="primary" onClick={() => navigate("anatomy")} />
                <p>Start with available regional anatomy topics and a formative knowledge check.</p>
              </div>
            </section>
          )}

          {page === "clinicals" && (
            <section className="clinical-entry" aria-labelledby="clinical-heading">
              <h1 id="clinical-heading">Clinicals</h1>
              <EmptyState
                title="Clinical learning is not available in this prototype"
                description="This area has no clinical workflow or modules. Clinical environments remain disabled."
                actions={<Button label="Return to overview" variant="secondary" onClick={() => navigate("overview")} />}
              />
            </section>
          )}

          {page === "mindmap" && (
            <section className="mindmap-space" aria-labelledby="mindmap-heading">
              <div className="mindmap-hero">
                <div className="mindmap-hero-copy">
                  <span className="module-placeholder-kicker">SURGECTOMY / VISUAL LEARNING</span>
                  <span className="mindmap-eyebrow">SEE THE BIG PICTURE</span>
                  <h1 id="mindmap-heading">Medicine, <em>mapped.</em></h1>
                  <p>Turn complex medical topics into clear, connected ideas. A visual revision space for linking mechanisms, signs, investigations and management.</p>
                  <div className="mindmap-tags"><span>Understand</span><span>Connect</span><span>Recall</span></div>
                </div>
                <div className="mindmap-preview" aria-label="Illustration of a connected medical mind map">
                  <span className="mindmap-node node-top">CAUSES</span>
                  <span className="mindmap-node node-left">MECHANISM</span>
                  <span className="mindmap-node node-center">TOPIC</span>
                  <span className="mindmap-node node-right">CLINICAL</span>
                  <span className="mindmap-node node-bottom">RECALL</span>
                  <i className="mindmap-line line-a" /><i className="mindmap-line line-b" /><i className="mindmap-line line-c" /><i className="mindmap-line line-d" />
                </div>
              </div>
              <div className="mindmap-coming">
                <span className="mindmap-coming-icon" aria-hidden="true">✦</span>
                <div>
                  <span className="mindmap-coming-label">YOUR VISUAL REVISION LIBRARY</span>
                  <h2>Big topics. Beautifully connected.</h2>
                  <p>Medicine mind maps will be organised here by subject and topic, making it easier to see how the pieces fit together.</p>
                </div>
                <Button label="Back to learning home" variant="secondary" onClick={() => navigate("overview")} />
              </div>
            </section>
          )}

          {(["surgicals", "practicals"] as Page[]).includes(page) && (
            <section className="module-placeholder">
              <span className="module-placeholder-kicker">SURGECTOMY / LEARNING SPACE</span>
              <h1>{page === "surgicals" ? "Surgicals" : "Practicals"}</h1>
              <EmptyState
                title="No learning modules are available here yet"
                description="This learning space is a navigation entry only. No content or simulation is provided."
                actions={<Button label="Back to overview" variant="secondary" onClick={() => navigate("overview")} />}
              />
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
                  <Button
                    variant="primary"
                    isDisabled={progress.completedTopicIds.includes(topic.id)}
                    label={progress.completedTopicIds.includes(topic.id) ? "Completed" : "Mark topic complete"}
                    onClick={() => {
                      if (can(user, "education.progress.write")) {
                        try {
                          setProgress(completeTopic(user, topic.id));
                          setNotice("");
                        } catch {
                          setNotice("This topic could not be saved. Check browser storage settings and try again.");
                        }
                      }
                    }}
                  />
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
                  <Button variant="primary" isDisabled={Object.keys(answers).length !== questions.length} label="Submit assessment" onClick={submit} />
                ) : (
                  <div className="result">
                    <strong>Result: {questions.filter((q) => answers[q.id] === q.answer).length} / {questions.length}</strong>
                    <p>Attempt saved in this browser.</p>
                    <Button variant="secondary" label="Try again" onClick={() => { setAnswers({}); setSubmitted(false); }} />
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
              <div className="registry-search">
                <TextInput
                  label="Search specialities"
                  isLabelHidden
                  type="search"
                  value={departmentQuery}
                  placeholder="Search specialities"
                  onChange={setDepartmentQuery}
                  hasClear
                  width="100%"
                />
              </div>
              <div className="registry">
                {departments.filter((department) => department.name.toLocaleLowerCase().includes(departmentQuery.trim().toLocaleLowerCase())).map((department) => (
                  <div className="registry-row" key={department.id}>
                    <strong>{department.name}</strong>
                    <span>{department.completion}</span>
                  </div>
                ))}
                {departments.filter((department) => department.name.toLocaleLowerCase().includes(departmentQuery.trim().toLocaleLowerCase())).length === 0 && (
                  <EmptyState title="No specialities match this search" description="Change or clear the search to see the identified registry entries." isCompact />
                )}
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
                {getAuditEvents().length === 0 && <EmptyState title="No local events recorded yet" description="Opening a topic or saving a formative assessment adds an event in this browser." isCompact />}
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
      title: "Clinical learning is disabled",
      text: "This prototype has no clinical workflows or clinical modules.",
      action: "Return home",
      target: "overview"
    },
    surgicals: {
      title: "Surgicals",
      text: "No surgical learning modules are available in this prototype.",
      action: "Back to modules",
      target: "overview"
    },
    mindmap: {
      title: "Med Mind Map",
      text: "A concept map has not been added to this learning space.",
      action: "Back to modules",
      target: "overview"
    },
    practicals: {
      title: "Practicals",
      text: "No practical demonstrations are available in this prototype.",
      action: "Back to modules",
      target: "overview"
    },
    overview: { title: "Continue learning", text: "Open the anatomy lab to study the available draft topics.", action: "Open anatomy lab", target: "anatomy" },
    anatomy: { title: "Review anatomy", text: "Study the available draft material and check its review status before use.", action: "Open formative check", target: "assessment" },
    assessment: { title: "Formative knowledge check", text: "Review the explanations. This short assessment is for practice and is not validated.", action: "Back to anatomy", target: "anatomy" },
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
