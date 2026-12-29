import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { portfolioData } from '../data/portfolio';
import { ListenerDoodle } from '../components/CaseDoodles';
import CaseStudyRating from '../components/CaseStudyRating';
import '../styles/dossier.css';

const PROTOTYPE_URL = 'https://vibe-adapt.vercel.app/';

const TABS = [
  { id: 'problem', num: '01', label: 'Problem', time: '~1 min' },
  { id: 'flow', num: '02', label: 'Users & Flow', time: '~1 min' },
  { id: 'system', num: '03', label: 'System & Impact', time: '~1 min' },
  { id: 'risks', num: '04', label: 'Risks & Demo', time: '~1 min' },
];

const METHODS = [
  'AI Product Strategy',
  'Competitive Teardown',
  'User Personas',
  'Gen-AI Architecture',
  'Behavioral Sensing',
  'Impact Modeling',
  'AI Risk & Safety',
  'Interactive Prototyping',
];

const PERSONAS = [
  {
    id: 'focus',
    name: 'Focus Seekers',
    role: 'Students & knowledge workers',
    age: 'Age 22–35',
    prompt: '“Exhausted, two deadlines left, and every vocal playlist breaks my concentration.”',
    pain: 'Needs cognitive regulation: sudden vocals or tempo spikes derail deep work.',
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
    role: 'Expressive listeners',
    age: 'Age 18–30',
    prompt: '“Late-night calm: I don’t want upbeat pop yet, I want songs that actually get how tonight feels.”',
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
    role: 'Burnout, stress & anxiety',
    age: 'Age 25–40',
    prompt: '“It’s 11pm after a brutal week, I need to decompress, not hunt through 20 playlists.”',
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
    happens: 'A complete 4-phase emotional session arc is composed before playback begins while the user sees a calm breathing orb, never feeling raw wait time.',
    aiRole: 'Gen-AI selects the 4-phase progression, track types, BPM curve, and exact lyrical density per phase (deciding when lyrics help vs. hurt).',
  },
  {
    num: '03',
    name: 'Runtime',
    happens: 'Music plays seamlessly like native Spotify: zero pop-ups, zero surveys, zero sliders demanding attention while the user is working or resting.',
    aiRole: 'AI agent passively observes signals Spotify already collects: skip timing, dwell duration, repeat behaviour, and early exits (no mic or biometrics).',
  },
  {
    num: '04',
    name: 'Recalibration',
    happens: 'If the user’s state shifts mid-session or tracks miss the mark, the remaining phases adjust silently and narrate the change in one plain sentence.',
    aiRole: 'Agent reasons over behavioral drift within 2 minutes and re-sequences remaining phases, understanding without turning the UI into a data dashboard.',
  },
  {
    num: '05',
    name: 'Reflection',
    happens: 'The session wraps with a quiet reflection card (e.g., Focus Time 42m · Effectiveness 87% · 3 Adaptations) and a 1-tap check-in ("Calmer / Focused / Reset").',
    aiRole: 'Generates a grounded summary from actual session behavior and writes to Emotional Session History, compounding accuracy for every future session.',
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
      'Session composition happens once before playback behind a calm visual orb animation, so users feel an intentional breath rather than a loading spinner.',
    principle: 'Mask inference latency with intentional ritual UX.',
  },
  {
    id: 'trust',
    label: 'User Trust',
    risk: 'If the AI shifts music mid-session without explanation, users feel confused or out of control.',
    mitigation:
      'Every AI recalibration is narrated in one plain, human sentence, giving effortless clarity without overwhelming listeners with charts or a data dashboard.',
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
      'Aura lives right on the Spotify Home screen with a 1-tap "How do you want to feel?" card and preset chips, so the product teaches itself through immediate use.',
    principle: 'Zero-friction home entry beats educational onboarding tours.',
  },
];

export default function AuraCaseStudy() {
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [slideDir, setSlideDir] = useState('next');
  const [activePersonaId, setActivePersonaId] = useState('focus');
  const [recalibrated, setRecalibrated] = useState(false);
  const [activeLayerIdx, setActiveLayerIdx] = useState(0);
  const [activeRiskId, setActiveRiskId] = useState('hallucinations');
  const activeTabRef = useRef(0);
  const dossierRef = useRef(null);

  const nextProject = portfolioData.projects[1]; // pixelpay growth
  const activeTab = TABS[activeTabIdx];
  const activePersona = PERSONAS.find((p) => p.id === activePersonaId) || PERSONAS[0];
  const activeLayer = AI_LAYERS[activeLayerIdx];
  const activeRisk = RISKS.find((r) => r.id === activeRiskId) || RISKS[0];

  useEffect(() => {
    activeTabRef.current = activeTabIdx;
  }, [activeTabIdx]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, []);

  const selectTab = (nextIdx, shouldScroll = true) => {
    const currentIdx = activeTabRef.current;
    if (nextIdx < 0 || nextIdx >= TABS.length || nextIdx === currentIdx) return;
    setSlideDir(nextIdx > currentIdx ? 'next' : 'prev');
    activeTabRef.current = nextIdx;
    setActiveTabIdx(nextIdx);
    if (shouldScroll && dossierRef.current) {
      const top = dossierRef.current.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  // Keyboard arrow navigation
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const cur = activeTabRef.current;
      if (e.key === 'ArrowRight' && cur < TABS.length - 1) {
        selectTab(cur + 1, true);
      } else if (e.key === 'ArrowLeft' && cur > 0) {
        selectTab(cur - 1, true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handlePersonaChange = (id) => {
    setActivePersonaId(id);
    setRecalibrated(false);
  };

  return (
    <main className="dossier-page">
      {/* Medium-Inspired Minimalist Header: < Back Arrow + Methods → Title → Read Time & Chapters */}
      <header className="dossier-cover">
        <div className="dossier-header-row">
          <Link
            to="/work"
            className="dossier-back-btn"
            aria-label="Back to all work"
            title="Back to all work"
          >
            <svg
              viewBox="0 0 24 24"
              width="24"
              height="24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M15.5 4.5L8 12L15.5 19.5"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>

          <div className="dossier-header-main">
            <div className="dossier-methods-top" aria-label="Methods">
              {METHODS.map((method) => (
                <span key={method} className="dossier-mono-chip">
                  {method}
                </span>
              ))}
            </div>

            <h1 className="dossier-title">Aura by Spotify</h1>

            <div className="dossier-meta-line">
              <span>~4 min read</span>
              <span className="dossier-meta-dot" aria-hidden="true">·</span>
              <span>4 chapters</span>
              <span className="dossier-meta-dot" aria-hidden="true">·</span>
              <a
                href={PROTOTYPE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="dossier-proto-link"
              >
                live prototype ↗
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* THE TABBED EDITORIAL DOSSIER (Option 2 + Clickable Left/Right Sheet Edges) */}
      <section
        ref={dossierRef}
        className="dossier-shell"
        aria-label="Aura by Spotify interactive dossier"
      >
        {/* Top Protruding Binder Tabs */}
        <div className="dossier-tabs-row">
          <div className="dossier-tabs" role="tablist" aria-label="Case study chapters">
            {TABS.map((tab, idx) => {
              const isActive = activeTabIdx === idx;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`dossier-tab ${isActive ? 'is-active' : ''}`}
                  onClick={() => selectTab(idx, true)}
                >
                  <span className="dossier-tab-num">{tab.num}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="dossier-progress-readout">
            tab {activeTabIdx + 1} of {TABS.length} · {activeTab.time}
          </div>
        </div>

        {/* Crisp Pure-White Dossier Sheet */}
        <article className="dossier-sheet" role="tabpanel">
          {/* Subtle Clickable Left & Right Edge Zones (No visible floating arrows) */}
          {activeTabIdx > 0 && (
            <button
              type="button"
              data-no-cta-cursor=""
              className="dossier-edge-zone dossier-edge-zone--left"
              aria-label={`Previous chapter: ${TABS[activeTabIdx - 1].label}`}
              title={`← Previous: ${TABS[activeTabIdx - 1].num} ${TABS[activeTabIdx - 1].label}`}
              onClick={() => selectTab(activeTabIdx - 1, true)}
            />
          )}
          {activeTabIdx < TABS.length - 1 && (
            <button
              type="button"
              data-no-cta-cursor=""
              className="dossier-edge-zone dossier-edge-zone--right"
              aria-label={`Next chapter: ${TABS[activeTabIdx + 1].label}`}
              title={`Next: ${TABS[activeTabIdx + 1].num} ${TABS[activeTabIdx + 1].label} →`}
              onClick={() => selectTab(activeTabIdx + 1, true)}
            />
          )}
          <div
            key={activeTab.id}
            className={`dossier-slide-panel ${
              slideDir === 'prev' ? 'dossier-slide-panel--prev' : ''
            }`}
          >
            {/* ===============================================================
                TAB 01 · PROBLEM & WHY GEN-AI NOW
                =============================================================== */}
            {activeTabIdx === 0 && (
              <>
                <div className="dossier-ch-head">
                  <h2 className="dossier-ch-title">
                    Why music discovery fails at emotional regulation
                  </h2>
                </div>

                <aside className="dossier-thesis-note" aria-label="Core thesis">
                  <div className="dossier-thesis-label">CORE THESIS</div>
                  <p className="dossier-thesis-text">
                    &ldquo;Spotify knows what you&apos;ve listened to, but it has no idea
                    how you feel right now. <strong>Traditional ML looks backward.</strong>{' '}
                    Aura shifts music to{' '}
                    <span className="dossier-hl">real-time emotional regulation</span>.&rdquo;
                  </p>
                </aside>

                <p className="dossier-body">
                  Music affects cognition and emotion differently depending on mental
                  state: lyrics comfort in some moments and actively shatter focus in others.
                  Yet Spotify treats every listening session identically. When users feel
                  burnt out, anxious, or stuck trying to focus, they are forced to manually
                  hunt through static playlists, or leave Spotify altogether for Calm or
                  Endel.
                </p>

                <div className="dossier-stat-row">
                  <div className="dossier-stat-cell">
                    <div className="dossier-stat-top">
                      <span>Ecosystem Scale</span>
                      <span className="dossier-tag">Market</span>
                    </div>
                    <div className="dossier-stat-val">640M+</div>
                    <div className="dossier-stat-desc">
                      Users worldwide; functional growth plateaued; needs a new emotional
                      value proposition.
                    </div>
                  </div>
                  <div className="dossier-stat-cell">
                    <div className="dossier-stat-top">
                      <span>Monetisation Signal</span>
                      <span className="dossier-tag">Signal</span>
                    </div>
                    <div className="dossier-stat-val">1 in 3</div>
                    <div className="dossier-stat-desc">
                      Premium users report willingness to pay more for deeply personalised
                      listening experiences.
                    </div>
                  </div>
                  <div className="dossier-stat-cell">
                    <div className="dossier-stat-top">
                      <span>White Space</span>
                      <span className="dossier-tag">Gap</span>
                    </div>
                    <div className="dossier-stat-val">
                      <span className="dossier-hl">0 Apps</span>
                    </div>
                    <div className="dossier-stat-desc">
                      Streaming platforms adapting audio &amp; lyrics in real time to
                      present emotional state.
                    </div>
                  </div>
                </div>

                <h3 className="dossier-section-label">
                  <span>Where Every Existing Tool Stops</span>
                  <span className="dossier-tag">Competitive Teardown</span>
                </h3>

                <div className="dossier-table-wrap">
                  <table className="dossier-table">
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

                <h3 className="dossier-section-label">
                  <span>Why Gen-AI Now (And Not Traditional ML)</span>
                  <span className="dossier-tag">Strategy Thesis</span>
                </h3>

                <div className="dossier-two-col">
                  <div className="dossier-card">
                    <div className="dossier-card-kicker">Traditional ML</div>
                    <h4 className="dossier-card-title">Predicts from the past</h4>
                    <p>
                      Matches historical listening patterns to guess your next familiar
                      track or static activity playlist. Breaks whenever your current state
                      differs from yesterday.
                    </p>
                  </div>
                  <div className="dossier-card dossier-card--focus">
                    <div className="dossier-card-kicker" style={{ color: 'var(--terracotta)' }}>
                      What Only Gen-AI Unlocks
                    </div>
                    <h4 className="dossier-card-title">Understands right now</h4>
                    <p>
                      Understands that <em>right now, at 11pm, after a brutal day</em>, you
                      need music that first holds space for how you feel, and only then
                      gradually lifts you.
                    </p>
                  </div>
                </div>

                <div className="dossier-table-wrap" style={{ marginBottom: 0 }}>
                  <table className="dossier-table">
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
              </>
            )}

            {/* ===============================================================
                TAB 02 · USERS & THE 4-PHASE AURA FLOW
                =============================================================== */}
            {activeTabIdx === 1 && (
              <>
                <div className="dossier-ch-head">
                  <h2 className="dossier-ch-title">
                    From feeling → 4-phase arc → silent adaptation
                  </h2>
                </div>

                <p className="dossier-body">
                  Aura is designed around three listening mindsets where static playlists
                  break down. Select any persona below to inspect how Aura composes a{' '}
                  <span className="dossier-hl">4-phase emotional arc</span> with deliberate
                  lyrical density, then hit <strong>simulate 2 skips</strong> to watch it
                  recalibrate silently mid-session:
                </p>

                <div className="dossier-interactive-box">
                  <div
                    className="dossier-persona-grid"
                    role="tablist"
                    aria-label="Aura user personas"
                  >
                    {PERSONAS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        role="tab"
                        aria-selected={activePersonaId === p.id}
                        className={`dossier-persona-btn ${
                          activePersonaId === p.id ? 'is-active' : ''
                        }`}
                        onClick={() => handlePersonaChange(p.id)}
                      >
                        <ListenerDoodle persona={p.id} active={activePersonaId === p.id} />
                        <span className="dossier-persona-name">{p.name}</span>
                        <span className="dossier-persona-who">{p.role}</span>
                        <span className="dossier-persona-age">{p.age}</span>
                      </button>
                    ))}
                  </div>

                  <div className="dossier-quote-strip">
                    <div>{activePersona.prompt}</div>
                    <div className="dossier-quote-meta">
                      {activePersona.name} · Core pain: {activePersona.pain}
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 8,
                    }}
                  >
                    <span className="dossier-card-kicker" style={{ marginBottom: 0 }}>
                      Composed 4-Phase Emotional Arc
                    </span>
                    <span className="dossier-tag">
                      {recalibrated ? 'Recalibrated Live' : 'Initial Composition'}
                    </span>
                  </div>

                  <div className="dossier-arc-grid">
                    {activePersona.phases.map((ph, idx) => {
                      const isAdapted = recalibrated && idx >= 2;
                      return (
                        <div
                          key={ph.step}
                          className={`dossier-phase-card ${isAdapted ? 'is-adapted' : ''}`}
                        >
                          <div>
                            <div className="dossier-phase-step">
                              {ph.step} {isAdapted ? '· ADJUSTED' : ''}
                            </div>
                            <div className="dossier-phase-name">{ph.name}</div>
                            <p className="dossier-phase-desc">
                              {isAdapted && ph.adaptedDesc ? ph.adaptedDesc : ph.desc}
                            </p>
                          </div>
                          <span className="dossier-phase-pill">
                            {isAdapted && ph.adaptedLyrics ? ph.adaptedLyrics : ph.lyrics}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="dossier-recal-row">
                    <button
                      type="button"
                      className={`dossier-recal-btn ${recalibrated ? 'is-active' : ''}`}
                      onClick={() => setRecalibrated((prev) => !prev)}
                    >
                      {recalibrated
                        ? 'reset to initial arc ↺'
                        : 'simulate 2 skips mid-session →'}
                    </button>
                    <div className="dossier-narration">
                      <strong style={{ color: 'var(--terracotta)' }}>
                        1-sentence AI narration:{' '}
                      </strong>
                      {recalibrated
                        ? activePersona.recalNarration
                        : activePersona.normalNarration}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ===============================================================
                TAB 03 · 5-LAYER SYSTEM & BUSINESS IMPACT
                =============================================================== */}
            {activeTabIdx === 2 && (
              <>
                <div className="dossier-ch-head">
                  <h2 className="dossier-ch-title">
                    Five quiet layers, three numbers that move
                  </h2>
                </div>

                <p className="dossier-body">
                  Great consumer AI hides complexity behind effortless ritual. Click any of
                  the <strong>5 Aura layers</strong> below to compare what the listener
                  experiences against what the Gen-AI agent handles silently underneath:
                </p>

                <div className="dossier-interactive-box">
                  <div
                    className="dossier-layer-tabs"
                    role="tablist"
                    aria-label="Aura AI layers"
                  >
                    {AI_LAYERS.map((layer, idx) => (
                      <button
                        key={layer.name}
                        type="button"
                        role="tab"
                        aria-selected={activeLayerIdx === idx}
                        className={`dossier-layer-btn ${
                          activeLayerIdx === idx ? 'is-active' : ''
                        }`}
                        onClick={() => setActiveLayerIdx(idx)}
                      >
                        <div className="dossier-layer-num">LAYER {layer.num}</div>
                        <div className="dossier-layer-name">{layer.name}</div>
                      </button>
                    ))}
                  </div>

                  <div className="dossier-two-col" style={{ margin: 0 }}>
                    <div className="dossier-card">
                      <div className="dossier-card-kicker">
                        What Happens (User Experience)
                      </div>
                      <p style={{ color: 'var(--ink)' }}>{activeLayer.happens}</p>
                    </div>
                    <div className="dossier-card dossier-card--focus">
                      <div
                        className="dossier-card-kicker"
                        style={{ color: 'var(--terracotta)' }}
                      >
                        Gen-AI Agent Role
                      </div>
                      <p style={{ color: 'var(--ink)' }}>{activeLayer.aiRole}</p>
                    </div>
                  </div>
                </div>

                <h3 className="dossier-section-label">
                  <span>Three Defensible Differentiators</span>
                </h3>

                <div className="dossier-three-col">
                  <div className="dossier-card">
                    <div className="dossier-card-kicker">01 · Cognitive Moat</div>
                    <h4 className="dossier-card-title">Phase-Based Intelligence</h4>
                    <p>
                      Decides when in a session lyrics help emotion and when they harm
                      cognition. No streaming product does this.
                    </p>
                  </div>
                  <div className="dossier-card">
                    <div className="dossier-card-kicker">02 · Zero Friction</div>
                    <h4 className="dossier-card-title">No Biometrics Needed</h4>
                    <p>
                      Uses skip, dwell, and exit signals Spotify already collects, with zero mic,
                      wearables, or invasive permissions.
                    </p>
                  </div>
                  <div className="dossier-card">
                    <div className="dossier-card-kicker">03 · Switching Cost</div>
                    <h4 className="dossier-card-title">Emotional History</h4>
                    <p>
                      Every completed session sharpens accuracy. Leaving for Apple or
                      YouTube Music means starting from zero.
                    </p>
                  </div>
                </div>

                <h3 className="dossier-section-label">
                  <span>If Aura Ships, Three Numbers Move</span>
                  <span className="dossier-tag">Projected Targets</span>
                </h3>

                <div className="dossier-impact-stack">
                  <div className="dossier-impact-row">
                    <div className="dossier-impact-metric">
                      <div className="dossier-card-kicker">01 · Conversion</div>
                      <div className="dossier-impact-num">+6–8%</div>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                        18–30 segment target
                      </div>
                    </div>
                    <div className="dossier-impact-copy">
                      Free-to-Premium conversion plateaued at <strong>~35%</strong> on a
                      purely functional pitch. Aura adds an emotional value proposition, and{' '}
                      <span className="dossier-hl">
                        every 1% lift ≈ 3.8M subscribers ≈ $500M ARR
                      </span>{' '}
                      (sizing est.).
                    </div>
                  </div>

                  <div className="dossier-impact-row">
                    <div className="dossier-impact-metric">
                      <div className="dossier-card-kicker">02 · Churn</div>
                      <div className="dossier-impact-num">-10–15%</div>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                        Among active Aura users
                      </div>
                    </div>
                    <div className="dossier-impact-copy">
                      Monthly Premium churn sits at an estimated <strong>4–5%</strong>,
                      driven by <em>&ldquo;not using it enough.&rdquo;</em> Non-transferable
                      Emotional Session History introduces real switching cost.
                    </div>
                  </div>

                  <div className="dossier-impact-row">
                    <div className="dossier-impact-metric">
                      <div className="dossier-card-kicker">03 · Depth</div>
                      <div className="dossier-impact-num">+20–25%</div>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                        Session length lift
                      </div>
                    </div>
                    <div className="dossier-impact-copy">
                      Converts passive background play into <strong>intentional listening
                      sessions</strong>, driving longer duration, lower skip rates, and
                      richer behavioral signals.
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ===============================================================
                TAB 04 · AI RISKS & LIVE PROTOTYPE
                =============================================================== */}
            {activeTabIdx === 3 && (
              <>
                <div className="dossier-ch-head">
                  <h2 className="dossier-ch-title">
                    Designing for where AI fails &amp; testing it live
                  </h2>
                </div>

                <p className="dossier-body">
                  <em>
                    &ldquo;Every product fails somewhere. The question is whether
                    you&apos;ve designed for it.&rdquo;
                  </em>{' '}
                  Select any of the six AI risk dimensions below to inspect the failure mode
                  and built-in product guardrail:
                </p>

                <div className="dossier-interactive-box">
                  <div className="dossier-risk-pills" role="tablist" aria-label="AI risks">
                    {RISKS.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        role="tab"
                        aria-selected={activeRiskId === r.id}
                        className={`dossier-risk-btn ${
                          activeRiskId === r.id ? 'is-active' : ''
                        }`}
                        onClick={() => setActiveRiskId(r.id)}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>

                  <div className="dossier-two-col" style={{ margin: 0 }}>
                    <div className="dossier-card">
                      <div className="dossier-card-kicker">Failure Mode</div>
                      <h4 className="dossier-card-title">{activeRisk.label}</h4>
                      <p style={{ color: 'var(--ink)' }}>{activeRisk.risk}</p>
                    </div>

                    <div className="dossier-card dossier-card--focus">
                      <div
                        className="dossier-card-kicker"
                        style={{ color: 'var(--terracotta)' }}
                      >
                        Built-In Product Guardrail
                      </div>
                      <p style={{ color: 'var(--ink)', marginBottom: 12 }}>
                        {activeRisk.mitigation}
                      </p>
                      <div
                        style={{
                          borderTop: '1px solid rgba(17,17,17,0.12)',
                          paddingTop: 10,
                          fontSize: 12,
                          color: 'var(--ink-muted)',
                        }}
                      >
                        <strong style={{ color: 'var(--ink)' }}>Principle:</strong>{' '}
                        <span className="dossier-hl">{activeRisk.principle}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <h3 className="dossier-section-label">
                  <span>Try the Live Interactive Prototype</span>
                  <span className="dossier-tag">Vibe-Coded Live App ↗</span>
                </h3>

                <div className="dossier-interactive-box" style={{ marginBottom: 0 }}>
                  <div className="dossier-proto-grid">
                    <div>
                      <div className="dossier-card-kicker">
                        Vibe-Coded &amp; Deployed Concept App
                      </div>
                      <h4
                        className="dossier-card-title"
                        style={{ fontSize: 30, marginBottom: 10 }}
                      >
                        Experience Aura end-to-end
                      </h4>
                      <p
                        style={{
                          margin: '0 0 20px',
                          fontSize: 13.5,
                          lineHeight: 1.7,
                          color: 'var(--ink-muted)',
                        }}
                      >
                        Pick a mood chip or type how you feel, watch Aura compose a 4-phase
                        adaptive session behind the breathing orb, and explore the session
                        reflection flow directly in your browser.
                      </p>
                      <div className="offset-btn-wrap">
                        <div
                          className="offset-btn-back offset-btn-back--yellow"
                          aria-hidden="true"
                        />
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

                    {/* Calm Warm-Cream Preview matching Card 01 */}
                    <div className="dossier-proto-preview">
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: 10,
                          letterSpacing: '0.08em',
                          color: 'var(--ink-muted)',
                        }}
                      >
                        <span>✦ AURA</span>
                        <span>PREMIUM CONCEPT</span>
                      </div>
                      <div className="dossier-proto-orb" aria-hidden="true" />
                      <div
                        style={{
                          fontFamily: 'var(--font-serif)',
                          fontSize: 22,
                          lineHeight: 1.1,
                          marginBottom: 4,
                        }}
                      >
                        How do you want to feel?
                      </div>
                      <div
                        style={{
                          fontSize: 11.5,
                          color: 'var(--ink-muted)',
                          lineHeight: 1.5,
                        }}
                      >
                        Describe your state, and Aura shapes a 4-phase session that adapts as
                        you listen.
                      </div>
                      <div className="dossier-proto-chips">
                        <span className="dossier-proto-chip">Exhausted but need focus</span>
                        <span className="dossier-proto-chip">Late-night calm</span>
                        <span className="dossier-proto-chip">Recover after burnout</span>
                      </div>
                      <div
                        style={{
                          borderTop: '1px solid rgba(17,17,17,0.14)',
                          paddingTop: 9,
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: 10.5,
                          color: 'var(--terracotta)',
                          fontWeight: 500,
                        }}
                      >
                        <span>FOCUS 42m</span>
                        <span>EFFECTIVENESS 87%</span>
                        <span>3 ADAPTS</span>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Seamless Inline 5-Star Doodle Review at the End of the Final Tab */}
                <CaseStudyRating
                  slug="aura-spotify"
                  title="Aura by Spotify"
                  variant="inline"
                />
              </>
            )}
          </div>

          {/* Minimal Centered Chapter Dots Footer (No extra prev/next boxes) */}
          <div className="dossier-pager dossier-pager--dots-only">
            <div className="dossier-dots" aria-label="Jump to chapter">
              {TABS.map((tab, idx) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`dossier-dot ${activeTabIdx === idx ? 'is-active' : ''}`}
                  aria-label={`Chapter ${tab.num}: ${tab.label}`}
                  onClick={() => selectTab(idx, true)}
                />
              ))}
            </div>
          </div>
        </article>
      </section>

      {/* MINIMAL EDITORIAL UP NEXT (No heavy box!) */}
      <section className="dossier-up-next-wrap" aria-label="Next case study">
        <Link to={`/work/${nextProject.slug}`} className="dossier-up-next">
          <div className="dossier-up-next-left">
            <span className="dossier-up-next-eyebrow">up next</span>
            <h3 className="dossier-up-next-title">{nextProject.title}</h3>
            <span className="dossier-up-next-role">{nextProject.cardRole}</span>
          </div>
          <span className="dossier-up-next-arrow" aria-hidden="true">
            →
          </span>
        </Link>
      </section>
    </main>
  );
}
