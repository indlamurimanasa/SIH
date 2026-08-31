import { useState } from "react";
import LessonTranslator from "./components/LessonTranslator";
import VoiceTranslator from "./components/VoiceTranslator";
import WorksheetGenerator from "./components/WorksheetGenerator";
import SyncManager from "./components/SyncManager";

const TABS = [
  { id: "sync", label: "1. Sync Content", component: SyncManager },
  { id: "lesson", label: "2. Translate Lesson", component: LessonTranslator },
  { id: "voice", label: "3. Voice-to-Voice", component: VoiceTranslator },
  { id: "worksheet", label: "4. Worksheets", component: WorksheetGenerator },
];

const HIGHLIGHTS = [
  { value: "3", label: "tribal languages" },
  { value: "<3s", label: "voice latency" },
  { value: "100%", label: "offline-ready flow" },
  { value: "NIPUN", label: "aligned learning outcomes" },
];

const IMPACT_FEATURES = [
  {
    title: "Hindi-to-mother-tongue instruction",
    text: "Teachers can convert FLN scripts, activity instructions, and assessment prompts into Ho, Mundari, and Santhali with contextual classroom phrasing.",
  },
  {
    title: "Real-time classroom dialogue",
    text: "The voice mode captures a teacher's Hindi speech, translates it instantly, and speaks the tribal-language response back to students.",
  },
  {
    title: "Offline-first delivery",
    text: "After one sync, schools can continue instruction without internet access using cached lesson content and local translation data.",
  },
  {
    title: "NIPUN-aligned outcomes",
    text: "Worksheets and flashcards are generated in bilingual form to support foundational literacy and numeracy milestones across grades.",
  },
];

const PROCESS = [
  "Download grade-wise curriculum package once while connected",
  "Translate Hindi FLN lessons and prompts into tribal language",
  "Use live voice mode for classroom dialogue and oral interaction",
  "Print or share bilingual worksheets and flashcards for practice",
];

const IMPACT_METRICS = [
  { value: "5,000+", label: "tribal-area schools in scope" },
  { value: "1 tablet", label: "per classroom workflow" },
  { value: "0", label: "reliance on live internet for core teaching" },
  { value: "24/7", label: "local classroom support after sync" },
];

const TESTIMONIALS = [
  {
    quote: "The translation flow helps us explain lessons in a language students actually understand, without waiting for a specialist teacher.",
    person: "Block Resource Teacher",
    role: "Jharkhand education cluster",
  },
  {
    quote: "The voice prompt feature makes classroom interaction easier for Hindi-medium teachers who are new to tribal languages.",
    person: "Primary School Teacher",
    role: "Tribal area school",
  },
];

const PRICING = [
  {
    name: "Pilot Pack",
    price: "₹49,000",
    detail: "For 1 block or pilot cluster",
  },
  {
    name: "School Rollout",
    price: "₹1.8L",
    detail: "For 25–50 classrooms with sync support",
  },
  {
    name: "District Scale",
    price: "Custom",
    detail: "For district-wide deployment and onboarding",
  },
];

export default function App() {
  const [tab, setTab] = useState("lesson");
  const ActiveComponent = TABS.find((t) => t.id === tab).component;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-wrap">
          <div className="brand-mark">P</div>
          <div>
            <div className="brand-name">PALASH</div>
            <div className="brand-subtitle">MTB-MLE Teaching Suite</div>
          </div>
        </div>

        <div className="pill-row">
          <span className="status-pill online">Offline-ready</span>
          <span className="status-pill">Android 9+</span>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Jharkhand PALASH programme</span>
          <h1>AI-powered mother-tongue teaching for tribal classrooms.</h1>
          <p className="hero-text">
            PALASH helps Hindi-medium teachers deliver foundational literacy and numeracy instruction in Ho,
            Mundari, and Santhali with translation, speech support, bilingual worksheets, and offline classroom
            workflows designed for remote schools.
          </p>

          <div className="cta-row">
            <button className="primary-btn" onClick={() => setTab("lesson")}>Try translation</button>
            <button className="secondary-btn" onClick={() => setTab("voice")}>Open voice demo</button>
          </div>

          <div className="stats-grid">
            {HIGHLIGHTS.map((item) => (
              <div className="stat-card" key={item.label}>
                <div className="stat-value">{item.value}</div>
                <div className="stat-label">{item.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="hero-panel">
          <div className="sample-card">
            <div className="sample-header">
              <span>Live translation sample</span>
              <span className="tiny-badge">Hindi → Santhali</span>
            </div>
            <div className="sample-block">
              <label>Hindi</label>
              <p>आज हम गिनती सीखेंगे</p>
            </div>
            <div className="sample-block tribal">
              <label>Tribal language</label>
              <p>ᱚᱱᱟ ᱠᱷᱟᱛᱟ ᱨᱮ ᱡᱤᱱᱟᱛᱤ ᱥᱤᱠᱷᱤᱡᱽ ᱠᱟᱜᱚᱜᱽ</p>
            </div>
            <div className="sample-footer">
              <span>Lesson script</span>
              <span>Ready for classroom use</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section-block info-block">
        <div className="section-header left-aligned">
          <div>
            <span className="eyebrow">Why this matters</span>
            <h2>Bridging the language gap in tribal classrooms</h2>
          </div>
        </div>

        <div className="split-grid">
          <div className="problem-panel">
            <h3>The challenge</h3>
            <p>
              Most teachers assigned to tribal schools are trained in Hindi-medium instruction, while students
              often learn best in their mother tongue. Without digital support and contextual translation, the
              classroom becomes a barrier rather than a bridge.
            </p>
          </div>

          <div className="solution-panel">
            <h3>Our solution</h3>
            <p>
              PALASH gives teachers a local device-based teaching assistant that translates lesson scripts,
              supports oral classroom interaction, and produces bilingual worksheets for FLN learning outcomes.
            </p>
          </div>
        </div>
      </section>

      <section className="feature-grid">
        {IMPACT_FEATURES.map((feature) => (
          <article className="feature-card" key={feature.title}>
            <div className="feature-icon">✦</div>
            <h3>{feature.title}</h3>
            <p>{feature.text}</p>
          </article>
        ))}
      </section>

      <section className="section-block">
        <div className="section-header left-aligned">
          <div>
            <span className="eyebrow">Impact</span>
            <h2>Designed for scale in tribal education</h2>
          </div>
        </div>

        <div className="metric-row">
          {IMPACT_METRICS.map((metric) => (
            <div className="metric-card" key={metric.label}>
              <div className="metric-value">{metric.value}</div>
              <div className="metric-label">{metric.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="section-block">
        <div className="section-header left-aligned">
          <div>
            <span className="eyebrow">Workflow</span>
            <h2>How PALASH works in practice</h2>
          </div>
        </div>

        <div className="process-grid">
          {PROCESS.map((step, index) => (
            <div className="process-step" key={index}>
              <div className="step-number">0{index + 1}</div>
              <p>{step}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section-block">
        <div className="section-header left-aligned">
          <div>
            <span className="eyebrow">Field feedback</span>
            <h2>Teacher-first validation</h2>
          </div>
        </div>

        <div className="testimonial-grid">
          {TESTIMONIALS.map((item) => (
            <blockquote className="testimonial-card" key={item.person}>
              <p>“{item.quote}”</p>
              <footer>
                <strong>{item.person}</strong>
                <span>{item.role}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      <section className="section-block">
        <div className="section-header left-aligned">
          <div>
            <span className="eyebrow">Deployment</span>
            <h2>Simple rollout model</h2>
          </div>
        </div>

        <div className="pricing-grid">
          {PRICING.map((plan) => (
            <div className="pricing-card" key={plan.name}>
              <div className="plan-name">{plan.name}</div>
              <div className="plan-price">{plan.price}</div>
              <div className="plan-detail">{plan.detail}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="toolkit-panel">
        <div className="section-header">
          <div>
            <span className="eyebrow">Teacher toolkit</span>
            <h2>Classroom assistance workflow</h2>
          </div>
          <div className="section-note">Built for tablet-first delivery in low-connectivity schools</div>
        </div>

        <nav className="tabs" aria-label="PALASH feature tabs">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={tab === t.id ? "tab active" : "tab"}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <main className="tool-content">
          <ActiveComponent />
        </main>
      </section>

      <footer className="site-footer">
        <h3>Ready to support mother-tongue instruction at scale.</h3>
        <div className="cta-row footer-cta">
          <button className="primary-btn" onClick={() => setTab("lesson")}>Use translator</button>
          <button className="secondary-btn" onClick={() => setTab("worksheet")}>Generate worksheet</button>
        </div>
      </footer>
    </div>
  );
}
