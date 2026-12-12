import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { portfolioData } from '../data/portfolio';
import { ListenerDoodle } from '../components/CaseDoodles';
import CaseStudyRating from '../components/CaseStudyRating';

const PROTOTYPE_URL = 'https://vibe-adapt.vercel.app/';

const CHAPTERS = [
  { id: 'aura-ch-1', label: '01 · Problem & Why Gen-AI' },
  { id: 'aura-ch-2', label: '02 · Users & The Aura Flow' },
  { id: 'aura-ch-3', label: '03 · Architecture & Impact' },
  { id: 'aura-ch-4', label: '04 · AI Risks & Prototype' },
];

const PERSONAS = [
  {
    id: 'focus',
    name: 'Focus Seekers',
    who: 'Students & knowledge workers · 22–35',
    prompt: '“Exhausted, two deadlines left, and every vocal playlist breaks my concentration.”',
    pain: 'Needs cognitive regulation — sudden vocals or tempo spikes derail deep work.',
    normalNarration:
      'Aura built a 40-min cognitive lock-in arc: holding space with low-distraction warmth before removing vocals entirely for deep focus.',
    recalNarration:
      '2 rapid skips detected → Aura silently dropped vocal tracks from Phase 3–4 and shifted to steady rhythmic ambient textures.',
    phases: [
      { step: 'PHASE 01', name: 'Acknowledge', desc: 'Warm low-tempo tracks match mental fatigue without jarring energy.', lyrics: 'Sparse lyrics' },
      { step: 'PHASE 02', name: 'Declutter', desc: 'Vocals fade out; steady BPM reduces cognitive load.', lyrics: 'Zero lyrics' },
      { step: 'PHASE 03', name: 'Deep Lock-in', desc: 'Predictable instrumental cadence sustains attention.', lyrics: 'Instrumental', adaptedDesc: 'Recalibrated: softer acoustic textures, zero percussive spikes.', adaptedLyrics: 'Pure ambient' },
      { step: 'PHASE 04', name: 'Gentle Release', desc: 'Soft harmonic lift signals session wrap-up.', lyrics: 'Light acoustic', adaptedDesc: 'Recalibrated: calm cooldown preserving focus clarity.', adaptedLyrics: 'Zero lyrics' },
    ],
  },
  {
    id: 'emotional',
    name: 'Emotional Listeners',
    who: 'Expressive listeners · 18–30',
    prompt: '“Late-night calm — I don’t want upbeat pop yet, I want songs that actually get how tonight feels.”',
    pain: 'Processes feelings through music; needs lyrical resonance and familiar emotional anchors.',
    normalNarration:
      'Aura started with familiar lyrical anchors that validate the mood before gently brightening acoustic warmth over 4 phases.',
    recalNarration:
      '2 skips detected on brighter track → Aura slowed the emotional lift and returned to familiar indie ballads to keep resonance intact.',
    phases: [
      { step: 'PHASE 01', name: 'Hold Space', desc: 'Familiar vocal anchors meet the exact present mood.', lyrics: 'High resonance' },
      { step: 'PHASE 02', name: 'Mirror & Soothe', desc: 'Intimate acoustic tracks deepen emotional comfort.', lyrics: 'Familiar lyrics' },
      { step: 'PHASE 03', name: 'Soften Edges', desc: 'Gradual harmonic shift eases emotional heaviness.', lyrics: 'Warm vocals', adaptedDesc: 'Recalibrated: held longer in comforting familiar acoustic anchors.', adaptedLyrics: 'Familiar lyrics' },
      { step: 'PHASE 04', name: 'Grounded Calm', desc: 'Leaves the listener settled rather than artificially hyped.', lyrics: 'Gentle lyrics', adaptedDesc: 'Recalibrated: unhurried, reflective closer with softer tempo.', adaptedLyrics: 'Soft vocals' },
    ],
  },
  {
    id: 'recovery',
    name: 'Recovery Users',
    who: 'Burnout, stress & anxiety · 25–40',
    prompt: '“It’s 11pm after a brutal week — I need to decompress, not hunt through 20 playlists.”',
    pain: 'High cognitive & emotional exhaustion; needs gradual decompression, not a static playlist.',
    normalNarration:
      'Midnight Recovery Session (40 min · 4 phases): meets high stress with structured rhythm, then steps down energy toward near-rest.',
    recalNarration:
      'Early skips + low dwell detected → Aura stepped down tempo faster within 2 minutes and removed lyrical friction completely.',
    phases: [
      { step: 'PHASE 01', name: 'De-escalate', desc: 'Structured mid-slow rhythm intercepts racing thoughts.', lyrics: 'Minimal lyrics' },
      { step: 'PHASE 02', name: 'Exhale', desc: 'Tempo steps down; softer timbres lower nervous tension.', lyrics: 'Whisper / low' },
      { step: 'PHASE 03', name: 'Unwind', desc: 'Long-form ambient waves remove abrupt track breaks.', lyrics: 'Zero lyrics', adaptedDesc: 'Recalibrated: deeper slow-wave decompression with seamless crossfade.', adaptedLyrics: 'Pure soundscape' },
      { step: 'PHASE 04', name: 'Near-Rest', desc: 'Steadily settles listener into calm recovery state.', lyrics: 'Zero lyrics', adaptedDesc: 'Recalibrated: ultra-quiet rest floor with gentle fade-out.', adaptedLyrics: 'Rest floor' },
    ],
  },
];

const AI_LAYERS = [
  {
    num: '01',
    name: 'Input',
    happens: 'The user taps Aura right from Spotify Home and types how they feel in natural language (or taps a quick state chip like "Exhausted but need focus").',
    aiRole: 'LLM parses emotional intent, cognitive need, time-of-day context, and extracts structured audio & lyrical parameters.',
  },
  {
    num: '02',
    name: 'Composition',
    happens: 'A complete 4-phase emotional session arc is composed before playback begins while the user sees a calm breathing orb—never feeling raw wait time.',
    aiRole: 'Gen-AI selects the 4-phase progression, track types, BPM curve, and exact lyrical density per phase (deciding when lyrics help vs. hurt).',
  },
  {
    num: '03',
    name: 'Runtime',
    happens: 'Music plays seamlessly like native Spotify—zero pop-ups, zero surveys, zero sliders demanding attention while the user is working or resting.',
    aiRole: 'AI agent passively observes signals Spotify already collects: skip timing, dwell duration, repeat behaviour, and early exits (no mic or biometrics).',
  },
  {
    num: '04',
    name: 'Recalibration',
    happens: 'If the user’s state shifts mid-session or tracks miss the mark, the remaining phases adjust silently and narrate the change in one plain sentence.',
    aiRole: 'Agent reasons over behavioral drift within 2 minutes and re-sequences remaining phases—understanding without turning the UI into a data dashboard.',
  },
  {
    num: '05',
    name: 'Reflection',
    happens: 'The session wraps with a quiet reflection card (e.g., Focus Time 42m · Effectiveness 87% · 3 Adaptations) and a 1-tap check-in ("Calmer / Focused / Reset").',
    aiRole: 'Generates a grounded summary from actual session behavior and writes to Emotional Session History—compounding accuracy for every future session.',
  },
];

const RISKS = [
  {
    id: 'hallucinations',
    label: 'Hallucinations',
    risk: 'LLM misreads the user’s emotional state and composes a tonally wrong session (or encounters sensitive crisis language).',
    mitigation:
      'Skip signals trigger silent recalibration within 2 minutes. Crisis-language inputs bypass standard music generation, default to safe decompression, and surface verified support resources.',
    principle: 'Safety & tone recovery built directly into the runtime loop.',
  },
  {
    id: 'privacy',
    label: 'Privacy',
    risk: 'Users feel monitored or uncomfortable if they think an AI is reading their emotions invasively.',
    mitigation:
      'Aura strictly uses behavioral signals Spotify already collects (skips, dwell, playback). Zero microphone access, zero biometrics, zero new OS permissions required.',
    principle: 'Behavioral sensing without biometric surveillance.',
  },
  {
    id: 'latency',
    label: 'Latency',
    risk: 'Live LLM inference slows session start and breaks Spotify’s instant-playback expectation.',
    mitigation:
      'Session composition happens once before playback behind a calm visual orb animation—users feel an intentional breath rather than a loading spinner.',
    principle: 'Mask inference latency with intentional ritual UX.',
  },
  {
    id: 'trust',
    label: 'User Trust',
    risk: 'If the AI shifts music mid-session without explanation, users feel confused or out of control.',
    mitigation:
      'Every AI recalibration is narrated in one plain, human sentence—giving effortless clarity without overwhelming listeners with charts or a data dashboard.',
    principle: 'Explainability in one sentence, never a dashboard.',
  },
  {
    id: 'scalability',
    label: 'Scalability',
    risk: 'Continuous LLM inference across 252M Premium users at peak hours could create unsustainable compute spikes.',
    mitigation:
      'Generation runs once at session start (and only on recalibration triggers), not per-song. Load distribution mirrors existing search infrastructure.',
    principle: 'One-shot arc composition keeps unit compute bounded.',
  },
  {
    id: 'adoption',
    label: 'Adoption',
    risk: 'Users don’t immediately understand how Aura differs from static mood playlists or AI DJ.',
    mitigation:
      'Aura lives right on the Spotify Home screen with a 1-tap "How do you want to feel?" card and preset chips—so the product teaches itself through immediate use.',
    principle: 'Zero-friction home entry beats educational onboarding tours.',
  },
];

export default function AuraCaseStudy() {
  const [activeChapter, setActiveChapter] = useState('aura-ch-1');
  const [activePersonaId, setActivePersonaId] = useState('focus');
  const [recalibrated, setRecalibrated] = useState(false);
  const [activeLayerIdx, setActiveLayerIdx] = useState(0);
  const [activeRiskId, setActiveRiskId] = useState('hallucinations');

  const nextProject = portfolioData.projects[1]; // pixelpay growth

  const activePersona =
    PERSONAS.find((p) => p.id === activePersonaId) || PERSONAS[0];
  const activeLayer = AI_LAYERS[activeLayerIdx];
  const activeRisk = RISKS.find((r) => r.id === activeRiskId) || RISKS[0];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const offset = 180;
      let current = CHAPTERS[0].id;
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (el && el.getBoundingClientRect().top <= offset) {
          current = ch.id;
        }
      }
      setActiveChapter(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const jumpTo = (id) => {
    setActiveChapter(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handlePersonaChange = (id) => {
    setActivePersonaId(id);
    setRecalibrated(false);
  };

  return (
    <main className="case-page">
      {/* Breadcrumb Bar */}
      <div className="case-back-bar">
        <Link to="/" className="case-back-link">
          ← back to all work
        </Link>
        <span>case study 01 / 03 · ai-pm strategy + live prototype</span>
      </div>

      {/* Hero Banner — Warm Terracotta-to-Yellow Gradient Offset */}
      <header className="pp-hero-banner">
        <div className="pp-hero-left">
          <div className="pp-hero-kicker">
            OPEN PROJECT 2026 · AI-PM STRATEGY DECK &amp; LIVE DEMO
          </div>
          <h1 className="pp-hero-title">Aura by Spotify</h1>
          <p className="pp-hero-subtitle" style={{ marginBottom: 24 }}>
            Reimagining Spotify&apos;s mobile experience through Generative AI—shifting
            music from backward-looking historical prediction to real-time emotional
            regulation.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
            <div className="offset-btn-wrap">
              <div className="offset-btn-back offset-btn-back--yellow" aria-hidden="true" />
              <a
                href={PROTOTYPE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="offset-btn"
              >
                <span>launch live prototype ↗</span>
              </a>
            </div>
            <button
              type="button"
              className="inline-text-link"
              style={{ background: 'none', borderTop: 'none', borderLeft: 'none', borderRight: 'none', cursor: 'pointer', fontFamily: 'var(--font-mono)' }}
              onClick={() => jumpTo('aura-ch-2')}
            >
              try the 4-phase flow ↓
            </button>
          </div>
        </div>

        <div className="pp-hero-right aura-grad-bg">
          <div className="pp-throughline-card">
            <div className="pp-throughline-label">THE CORE THESIS</div>
            <p className="pp-throughline-text">
              &ldquo;Spotify knows what you&apos;ve listened to, but it has no idea how you
              feel right now. <strong>Traditional ML looks backward.</strong> Aura needs to
              understand right now.&rdquo;
            </p>
          </div>
        </div>
      </header>

      {/* Sticky 4-Chapter Story Navigator */}
      <nav className="pp-chapter-nav" aria-label="Aura case study chapters">
        {CHAPTERS.map((ch) => (
          <button
            key={ch.id}
            type="button"
            className={`pp-chapter-pill ${activeChapter === ch.id ? 'is-active' : ''}`}
            onClick={() => jumpTo(ch.id)}
          >
            {ch.label}
          </button>
        ))}
      </nav>

      {/* Main Story Container */}
      <article className="case-container">
        {/* Metadata Chips */}
        <div className="case-meta-chips">
          <div className="meta-chip">
            <span className="meta-chip-label">ROLE</span>
            <span>AI Product Manager</span>
          </div>
          <div className="meta-chip">
            <span className="meta-chip-label">TYPE</span>
            <span>Open Project 2026 · 0→1 Concept</span>
          </div>
          <div className="meta-chip">
            <span className="meta-chip-label">FOCUS</span>
            <span>Gen-AI · Emotional Adaptation · Retention</span>
          </div>
          <div className="meta-chip">
            <span className="meta-chip-label">PROTOTYPE</span>
            <a
              href={PROTOTYPE_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'underline', color: 'var(--terracotta)' }}
            >
              vibe-adapt.vercel.app ↗
            </a>
          </div>
        </div>

        {/* Methods Row */}
        <div className="case-methods-row">
          <span className="case-methods-label">Methods</span>
          {[
            'AI Product Strategy',
            'Competitive Teardown',
            'User Personas',
            'Gen-AI Architecture',
            'Behavioral Sensing',
            'Impact Modeling',
            'AI Risk & Safety',
            'Interactive Prototyping',
          ].map((method) => (
            <span key={method} className="skill-tag">
              {method}
            </span>
          ))}
        </div>

        {/* =================================================================
            CHAPTER 01 — THE PROBLEM & WHY GEN-AI NOW
            ================================================================= */}
        <section id="aura-ch-1" className="pp-chapter">
          <div className="pp-chapter-header aura-grad-bg--soft">
            <div>
              <div className="pp-chapter-tag">Chapter 01 · Problem &amp; Paradigm Shift</div>
              <h2 className="pp-chapter-title">
                Why music discovery fails at emotional regulation
              </h2>
            </div>
            <span className="pp-chapter-weeks">Problem · Market · Why Gen-AI</span>
          </div>

          <p className="pp-narrative">
            Music affects cognition and emotion differently depending on mental state—lyrics
            comfort in some moments and actively shatter focus in others. Yet Spotify treats
            every listening session identically. When users feel burnt out, anxious, or
            stuck trying to focus, they are forced to manually hunt through static playlists—or
            leave Spotify altogether for meditation apps like Calm or Endel.
          </p>

          <div className="pp-stat-grid">
            <div className="pp-stat-cell">
              <div className="pp-micro-label">
                Ecosystem Scale <span className="ev-pill ev-pill--research">Market</span>
              </div>
              <div className="pp-stat-num">640M+</div>
              <div className="pp-stat-desc">
                Users worldwide—functional growth plateaued; needs a new emotional value
                proposition.
              </div>
            </div>
            <div className="pp-stat-cell">
              <div className="pp-micro-label">
                Monetisation Signal <span className="ev-pill ev-pill--estimate">Signal</span>
              </div>
              <div className="pp-stat-num">1 in 3</div>
              <div className="pp-stat-desc">
                Premium users report willingness to pay more for deeply personalised
                listening experiences.
              </div>
            </div>
            <div className="pp-stat-cell">
              <div className="pp-micro-label">White Space</div>
              <div className="pp-stat-num">
                0 <span>Apps</span>
              </div>
              <div className="pp-stat-desc">
                Streaming platforms adapting audio &amp; lyrics in real time to present
                emotional state.
              </div>
            </div>
          </div>

          <h3 className="pp-subhead">
            <span>Competitive Landscape: Where Every Existing Tool Stops</span>
          </h3>

          <div className="case-table-wrap" style={{ marginTop: 12 }}>
            <table className="case-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>What It Provides</th>
                  <th>What It Misses</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>Spotify Playlists</strong></td>
                  <td>Static mood and activity curation</td>
                  <td>No real-time emotional adaptation</td>
                </tr>
                <tr>
                  <td><strong>Spotify AI DJ</strong></td>
                  <td>Familiarity-based voice curation</td>
                  <td>Cannot interpret present emotional state</td>
                </tr>
                <tr>
                  <td><strong>Apple Music</strong></td>
                  <td>Activity playlists, Siri voice control</td>
                  <td>Algorithm-driven, not emotion-driven</td>
                </tr>
                <tr>
                  <td><strong>YouTube Music</strong></td>
                  <td>Auto-generated mood playlists</td>
                  <td>Engagement-optimised, not wellbeing-optimised</td>
                </tr>
                <tr>
                  <td><strong>Calm / Endel</strong></td>
                  <td>Focus and sleep soundscapes</td>
                  <td>Lives entirely outside music streaming</td>
                </tr>
                <tr>
                  <td><strong>Headspace</strong></td>
                  <td>Guided meditation</td>
                  <td>Not music at all</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3 className="pp-subhead">
            <span>Why Gen-AI Now (And Not Traditional ML)</span>
            <span className="ev-pill ev-pill--plan">Strategy Thesis</span>
          </h3>
          <p className="pp-narrative" style={{ marginBottom: 14 }}>
            For twenty years, music recommendation rested on one assumption: <em>what you
            listened to yesterday predicts what you need today</em>. That works for
            discovery—it completely breaks for emotional regulation, which is expressed in
            language, felt in the present moment, and shifts faster than history can catch.
          </p>

          <div className="aura-compare-grid">
            <div className="aura-compare-card">
              <div className="pp-micro-label">What Traditional ML Can Do</div>
              <div className="aura-compare-title">Predict from the past</div>
              <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.65 }}>
                Matches historical listening patterns to guess your next familiar track or
                static activity playlist.
              </p>
            </div>
            <div className="aura-compare-card aura-compare-card--ai">
              <div className="pp-micro-label">What Only Gen-AI Unlocks</div>
              <div className="aura-compare-title">Understand right now</div>
              <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.65 }}>
                Understands that <em>right now, at 11pm, after a brutal day</em>, you need
                music that first holds space for how you feel—and only then gradually lifts
                you.
              </p>
            </div>
          </div>

          <div className="case-table-wrap">
            <table className="case-table">
              <thead>
                <tr>
                  <th>The Old ML Question</th>
                  <th>The New Question Gen-AI Enables</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>What did you listen to?</td>
                  <td><strong>How do you feel right now?</strong></td>
                </tr>
                <tr>
                  <td>What songs match your history?</td>
                  <td><strong>What emotional arc do you need?</strong></td>
                </tr>
                <tr>
                  <td>Which playlist fits this activity?</td>
                  <td><strong>When do lyrics help you and when do they hurt?</strong></td>
                </tr>
                <tr>
                  <td>What will you probably skip?</td>
                  <td><strong>How is your state shifting mid-session?</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* =================================================================
            CHAPTER 02 — USERS & THE 4-PHASE AURA FLOW (INTERACTIVE #1)
            ================================================================= */}
        <section id="aura-ch-2" className="pp-chapter">
          <div className="pp-chapter-header aura-grad-bg--soft">
            <div>
              <div className="pp-chapter-tag">Chapter 02 · Listeners &amp; Session Arc</div>
              <h2 className="pp-chapter-title">
                From feeling → 4-phase arc → silent adaptation
              </h2>
            </div>
            <span className="pp-chapter-weeks">Personas · Interactive Flow</span>
          </div>

          <p className="pp-narrative">
            Aura is designed around three distinct listening mindsets where static playlists
            break down. Click any listener persona below to see how Aura composes a{' '}
            <strong>4-phase emotional arc</strong> with deliberate lyrical density—and hit{' '}
            <strong>Simulate 2 skips</strong> to see how Aura recalibrates silently
            mid-session:
          </p>

          {/* INTERACTIVE WIDGET 1: Persona + 4-Phase Emotional Arc + Skip Recalibration */}
          <div className="aura-offset-box">
            <div className="aura-offset-inner">
              <div className="pp-merchant-tabs" role="tablist" aria-label="Aura user personas">
                {PERSONAS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={activePersonaId === p.id}
                    className={`pp-merchant-btn ${
                      activePersonaId === p.id ? 'is-active' : ''
                    }`}
                    onClick={() => handlePersonaChange(p.id)}
                  >
                    <ListenerDoodle persona={p.id} active={activePersonaId === p.id} />
                    <span className="pp-merchant-name">{p.name}</span>
                    <span className="pp-merchant-ctx">{p.who}</span>
                  </button>
                ))}
              </div>

              <div className="pp-speech-panel" role="tabpanel">
                <div className="pp-quote-bubble">
                  <div>{activePersona.prompt}</div>
                  <div className="pp-quote-author">
                    — {activePersona.name} · Core pain: {activePersona.pain}
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 8,
                  }}
                >
                  <div className="pp-micro-label" style={{ marginBottom: 0 }}>
                    Composed 4-Phase Emotional Arc
                  </div>
                  <span className="ev-pill ev-pill--plan">
                    {recalibrated ? 'Recalibrated Live' : 'Initial Composition'}
                  </span>
                </div>

                <div className="aura-arc-grid">
                  {activePersona.phases.map((ph, idx) => {
                    const isAdapted = recalibrated && idx >= 2;
                    return (
                      <div
                        key={ph.step}
                        className={`aura-phase-card ${isAdapted ? 'is-adapted' : ''}`}
                      >
                        <div>
                          <div className="aura-phase-step">
                            {ph.step} {isAdapted ? '· ADJUSTED' : ''}
                          </div>
                          <div className="aura-phase-name">{ph.name}</div>
                          <p className="aura-phase-desc" style={{ margin: '6px 0 0' }}>
                            {isAdapted && ph.adaptedDesc ? ph.adaptedDesc : ph.desc}
                          </p>
                        </div>
                        <span className="aura-lyric-pill">
                          {isAdapted && ph.adaptedLyrics ? ph.adaptedLyrics : ph.lyrics}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Skip Recalibration Toggle + 1-Sentence Plain Narration */}
                <div className="aura-recal-bar">
                  <button
                    type="button"
                    className={`aura-recal-toggle ${recalibrated ? 'is-active' : ''}`}
                    onClick={() => setRecalibrated((prev) => !prev)}
                  >
                    {recalibrated
                      ? 'reset to initial arc ↺'
                      : 'simulate 2 skips mid-session →'}
                  </button>
                  <div className="aura-narration-box">
                    <strong style={{ color: 'var(--terracotta)' }}>
                      1-sentence AI narration:{' '}
                    </strong>
                    {recalibrated
                      ? activePersona.recalNarration
                      : activePersona.normalNarration}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            CHAPTER 03 — 5-LAYER ARCHITECTURE & BUSINESS IMPACT (INTERACTIVE #2)
            ================================================================= */}
        <section id="aura-ch-3" className="pp-chapter">
          <div className="pp-chapter-header aura-grad-bg--soft">
            <div>
              <div className="pp-chapter-tag">Chapter 03 · System &amp; Strategy</div>
              <h2 className="pp-chapter-title">
                Six screens, one AI, and three numbers that move
              </h2>
            </div>
            <span className="pp-chapter-weeks">AI System · Differentiators · Impact</span>
          </div>

          <p className="pp-narrative">
            Great consumer AI hides complexity behind effortless ritual. Click through the{' '}
            <strong>5-layer Aura architecture</strong> below to see what the listener
            experiences versus what the Gen-AI agent handles silently underneath:
          </p>

          {/* INTERACTIVE WIDGET 2: 5-Layer AI Architecture Stepper */}
          <div className="aura-offset-box" style={{ marginBottom: 32 }}>
            <div className="aura-offset-inner">
              <div className="aura-layer-tabs" role="tablist" aria-label="Aura AI layers">
                {AI_LAYERS.map((layer, idx) => (
                  <button
                    key={layer.name}
                    type="button"
                    role="tab"
                    aria-selected={activeLayerIdx === idx}
                    className={`aura-layer-btn ${activeLayerIdx === idx ? 'is-active' : ''}`}
                    onClick={() => setActiveLayerIdx(idx)}
                  >
                    <div className="aura-layer-num">LAYER {layer.num}</div>
                    <div className="aura-layer-name">{layer.name}</div>
                  </button>
                ))}
              </div>

              <div className="aura-layer-panel" role="tabpanel">
                <div className="pp-jtbd-box">
                  <div className="pp-micro-label">What Happens (User Experience)</div>
                  <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7 }}>
                    {activeLayer.happens}
                  </p>
                </div>
                <div className="pp-jtbd-box pp-jtbd-box--sand">
                  <div className="pp-micro-label">Gen-AI Agent Role</div>
                  <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7 }}>
                    {activeLayer.aiRole}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Key Product Differentiators */}
          <h3 className="pp-subhead">
            <span>Three Defensible Product Differentiators</span>
          </h3>
          <div className="pp-bets-grid">
            <div className="pp-bet-card">
              <div className="pp-bet-num">01 · COGNITIVE MOAT</div>
              <div className="pp-bet-title">Phase-Based Music Intelligence</div>
              <p>
                Aura decides when in a session lyrics help emotion and when they harm
                cognition. No existing streaming product does this.
              </p>
            </div>
            <div className="pp-bet-card">
              <div className="pp-bet-num">02 · ZERO FRICTION</div>
              <div className="pp-bet-title">Behavioral Sensing, No Biometrics</div>
              <p>
                Uses skip, dwell, and exit signals Spotify already collects—no microphone,
                no wearables, no invasive privacy permissions.
              </p>
            </div>
            <div className="pp-bet-card">
              <div className="pp-bet-num">03 · SWITCHING COST</div>
              <div className="pp-bet-title">Emotional Session History</div>
              <p>
                Every completed session sharpens future accuracy. Leaving for Apple Music or
                YouTube Music means starting from zero.
              </p>
            </div>
          </div>

          {/* Business Impact: If Aura Ships, Three Numbers Move */}
          <h3 className="pp-subhead" style={{ marginTop: 42 }}>
            <span>If Aura Ships, Three Numbers Move</span>
            <span className="ev-pill ev-pill--target">Projected Targets</span>
          </h3>
          <p className="pp-narrative" style={{ marginBottom: 12 }}>
            Spotify&apos;s growth problem is no longer discovery—it is{' '}
            <strong>depth of engagement</strong> with existing listeners:
          </p>

          <div className="aura-impact-list">
            <div className="aura-impact-card">
              <div className="aura-impact-left">
                <div className="pp-micro-label">01 · Premium Conversion</div>
                <div className="aura-impact-num">+6–8%</div>
                <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                  Target in 18–30 segment
                </div>
              </div>
              <div className="aura-impact-right">
                Spotify&apos;s free-to-Premium conversion plateaued at <strong>~35%</strong>{' '}
                because the current pitch (no ads, downloads) is purely functional. Aura
                introduces an <strong>emotional value proposition</strong> for the first
                time—and every <strong>1% lift ≈ 3.8M subscribers ≈ $500M ARR</strong>{' '}
                <span className="ev-pill ev-pill--estimate">Sizing Est.</span>.
              </div>
            </div>

            <div className="aura-impact-card">
              <div className="aura-impact-left">
                <div className="pp-micro-label">02 · Churn Reduction</div>
                <div className="aura-impact-num">-10–15%</div>
                <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                  Among active Aura users
                </div>
              </div>
              <div className="aura-impact-right">
                Monthly Premium churn sits at an estimated <strong>4–5%</strong>, driven by
                exit-survey feedback like <em>&ldquo;not using it enough.&rdquo;</em>{' '}
                Non-transferable Emotional Session History creates a genuine switching cost
                for the first time.
              </div>
            </div>

            <div className="aura-impact-card">
              <div className="aura-impact-left">
                <div className="pp-micro-label">03 · Session Depth</div>
                <div className="aura-impact-num">+20–25%</div>
                <div style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
                  Session length lift
                </div>
              </div>
              <div className="aura-impact-right">
                Aura converts passive background play into <strong>intentional listening
                sessions</strong>—driving longer duration, lower skip rates, and richer
                first-party behavioral signals across the ecosystem.
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            CHAPTER 04 — AI RISKS & LIVE PROTOTYPE (INTERACTIVE #3)
            ================================================================= */}
        <section id="aura-ch-4" className="pp-chapter">
          <div className="pp-chapter-header aura-grad-bg--soft">
            <div>
              <div className="pp-chapter-tag">Chapter 04 · AI Safety &amp; Live Demo</div>
              <h2 className="pp-chapter-title">
                Designing for where AI fails &amp; testing it live
              </h2>
            </div>
            <span className="pp-chapter-weeks">6 AI Risks · Live Prototype</span>
          </div>

          <p className="pp-narrative">
            <em>&ldquo;Every product fails somewhere. The question is whether you&apos;ve
            designed for it.&rdquo;</em> Click any of the six AI product risk dimensions
            below to inspect the failure mode and built-in product mitigation:
          </p>

          {/* INTERACTIVE WIDGET 3: 6-Risk Failure-Mode Inspector */}
          <div className="aura-offset-box" style={{ marginBottom: 40 }}>
            <div className="aura-offset-inner">
              <div className="aura-risk-pills" role="tablist" aria-label="AI risks">
                {RISKS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    role="tab"
                    aria-selected={activeRiskId === r.id}
                    className={`aura-risk-btn ${activeRiskId === r.id ? 'is-active' : ''}`}
                    onClick={() => setActiveRiskId(r.id)}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              <div className="aura-risk-panel" role="tabpanel">
                <div>
                  <div className="pp-micro-label">
                    Failure Mode <span className="ev-pill ev-pill--simulator">Risk</span>
                  </div>
                  <h4
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: 28,
                      fontWeight: 400,
                      margin: '4px 0 10px',
                      lineHeight: 1.1,
                    }}
                  >
                    {activeRisk.label}
                  </h4>
                  <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7 }}>
                    {activeRisk.risk}
                  </p>
                </div>

                <div className="pp-jtbd-box pp-jtbd-box--sand">
                  <div className="pp-micro-label">
                    Product Mitigation <span className="ev-pill ev-pill--plan">Guardrail</span>
                  </div>
                  <p style={{ margin: '0 0 14px', fontSize: 14, lineHeight: 1.7 }}>
                    {activeRisk.mitigation}
                  </p>
                  <div
                    style={{
                      borderTop: '1px solid var(--border)',
                      paddingTop: 10,
                      fontSize: 12,
                      color: 'var(--terracotta)',
                    }}
                  >
                    <strong>Design Principle:</strong> {activeRisk.principle}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* LIVE INTERACTIVE PROTOTYPE SHOWCASE */}
          <h3 className="pp-subhead">
            <span>Try the Live Interactive Prototype</span>
            <span className="ev-pill ev-pill--assumption">Live App ↗</span>
          </h3>

          <div className="aura-offset-box">
            <div className="aura-offset-inner">
              <div className="aura-proto-showcase">
                <div>
                  <div className="pp-micro-label">Built &amp; Deployed Concept App</div>
                  <h4
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: 32,
                      fontWeight: 400,
                      margin: '4px 0 12px',
                      lineHeight: 1.08,
                    }}
                  >
                    Experience Aura end-to-end
                  </h4>
                  <p style={{ margin: '0 0 20px', fontSize: 14, lineHeight: 1.7 }}>
                    Don&apos;t just read the strategy deck—test the live mobile prototype.
                    Pick a mood chip or type how you feel, watch Aura compose a 4-phase
                    adaptive session behind the breathing orb, and explore the session
                    reflection flow directly in your browser.
                  </p>
                  <div className="offset-btn-wrap">
                    <div className="offset-btn-back" aria-hidden="true" />
                    <a
                      href={PROTOTYPE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="offset-btn"
                    >
                      <span>open vibe-adapt.vercel.app ↗</span>
                    </a>
                  </div>
                </div>

                {/* Styled dark-mode mobile preview echoing slides 4 & 8 */}
                <div className="aura-mini-session">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 10.5,
                      color: '#EBDCC8',
                    }}
                  >
                    <span>✦ AURA</span>
                    <span>+ PREMIUM</span>
                  </div>
                  <div className="aura-orb" aria-hidden="true" />
                  <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>
                    How do you want to feel?
                  </div>
                  <div style={{ fontSize: 11.5, color: '#CFC8BE', lineHeight: 1.5 }}>
                    Describe your state — Aura shapes a 4-phase session that adapts as you
                    listen.
                  </div>
                  <div className="aura-mini-chips">
                    <span className="aura-mini-chip">Exhausted but need focus</span>
                    <span className="aura-mini-chip">Late-night calm</span>
                    <span className="aura-mini-chip">Recover after burnout</span>
                  </div>
                  <div
                    style={{
                      borderTop: '1px solid rgba(255,255,255,0.16)',
                      paddingTop: 10,
                      marginTop: 10,
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 11,
                      color: '#FCE588',
                    }}
                  >
                    <span>FOCUS 42m</span>
                    <span>EFFECTIVENESS 87%</span>
                    <span>ADAPTATIONS 3</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </article>

      {/* 5-STAR DOODLE REVIEW */}
      <CaseStudyRating slug="aura-spotify" title="Aura by Spotify" />

      {/* UP NEXT BANNER → PixelPay Growth */}
      <section className="up-next-section" aria-label="Next case study">
        <Link to={`/work/${nextProject.slug}`} className="up-next-wrapper">
          <div
            className={`up-next-backing work-card-backing--${nextProject.theme}`}
            aria-hidden="true"
          />
          <div className="up-next-card">
            <div className="up-next-label">up next →</div>
            <div className="up-next-content">
              <h3 className="up-next-title">{nextProject.title}</h3>
              <div className="up-next-role">{nextProject.cardRole}</div>
            </div>
            <div className="up-next-arrow" aria-hidden="true">
              ↗
            </div>
          </div>
        </Link>
      </section>
    </main>
  );
}
