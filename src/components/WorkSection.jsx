import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import VikiLink from './VikiLink';

const asset = (file) => `${import.meta.env.BASE_URL}${file.replace(/^\//, '')}`;

function ProjectGlyph({ id }) {
  if (id === 'aura') {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M2 2h8a8 8 0 1 1 0 16H2V2z" fill="#C85A3A" />
      </svg>
    );
  }
  if (id === 'pixel') {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="16" height="16" rx="4" fill="#4E6B52" />
      </svg>
    );
  }
  if (id === 'olist') {
    return (
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <path d="M2 18L18 18A16 16 0 0 0 2 2Z" fill="#D49A2A" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <polygon
        points="10,1 12.6,7.4 19,10 12.6,12.6 10,19 7.4,12.6 1,10 7.4,7.4"
        fill="#8C867C"
      />
    </svg>
  );
}

function CoverVisual({ project }) {
  if (project.id === 'aura') {
    return (
      <div className="wk-cv-aura">
        <div className="wk-cv-topmeta" style={{ color: '#6e564a' }}>
          <span>01 · IDEATION</span>
          <span>LIVE SIGNAL</span>
        </div>
        <div className="wk-cv-orb" />
        <div className="wk-cv-center">
          <div className="wk-cv-serif">deep focus arc</div>
          <div className="wk-cv-submono" style={{ color: '#6e564a' }}>
            SENSE → ANCHOR → LIFT → SUSTAIN
          </div>
        </div>
      </div>
    );
  }

  if (project.id === 'pixel') {
    return (
      <div className="wk-cv-pixel">
        <div className="wk-cv-topmeta" style={{ color: '#4e6b52' }}>
          <span>02 · PM CAPSTONE</span>
          <span>PRO ₹149</span>
        </div>
        <div>
          <div className="wk-cv-stat">+6 pp</div>
          <div className="wk-cv-submono" style={{ color: '#4e6b52', marginTop: 6 }}>
            D7 MERCHANT RETENTION LIFT
          </div>
          <p className="wk-cv-caption">
            Day-End Settlement Summary replacing manual nightly register tallies.
          </p>
        </div>
        <div className="wk-cv-topmeta" style={{ color: '#c85a3a' }}>
          <span>RICE 10,800</span>
          <span>5-PHASE ROLLOUT</span>
        </div>
      </div>
    );
  }

  if (project.id === 'olist') {
    return (
      <img
        className="wk-cv-img"
        src={asset('/olist/01_sla_cliff_dsat.png')}
        alt="Olist Delivery SLA Cliff vs 1–2 Star DSAT chart"
        loading="lazy"
      />
    );
  }

  return (
    <div className="wk-cv-draft">
      <span className="wk-cv-hand">brewing in the lab...</span>
      <span className="wk-cv-tag">COMING SOON</span>
      <span className="wk-cv-caption" style={{ maxWidth: '24ch' }}>
        Room reserved cleanly for the 4th case study.
      </span>
    </div>
  );
}

function GarlandVisual({ item }) {
  if (item.image) {
    return <img className="wk-cv-img" src={item.image} alt={item.alt} loading="lazy" />;
  }
  return (
    <div className="wk-g-note" style={item.bg ? { background: item.bg } : undefined}>
      <span className="wk-g-kicker" style={item.kickerColor ? { color: item.kickerColor } : undefined}>
        {item.kicker}
      </span>
      {item.list ? (
        <ul className="wk-g-list">
          {item.list.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      ) : (
        <div className="wk-g-title" style={item.big ? { fontSize: '32px' } : undefined}>
          {item.title}
        </div>
      )}
      {item.hand ? (
        <span className="wk-g-hand">{item.hand}</span>
      ) : (
        <p className="wk-g-body">{item.body}</p>
      )}
    </div>
  );
}

const WORK_PROJECTS = [
  {
    id: 'aura',
    num: '01',
    title: 'spotify aura',
    italic: 'emotion-sensing audio',
    basis: 'ideation',
    role: 'ai-pm · live prototype',
    timeline: 'may – jun 2026',
    stack: 'PRD, Prompt & Eval Systems, Live Prototype',
    outcome: '0 → 1 AI concept + live interactive demo',
    href: '/work/aura-spotify',
    liveDemoUrl: 'https://vibe-adapt.vercel.app/',
    upcoming: false,
    story:
      'Static mood playlists trap listeners in repetitive loops when their energy shifts mid-session. Spotify Aura pairs lightweight behavioral signals Spotify already collects with a 4-phase emotional recovery arc and an interactive prototype.',
    kpis: [
      { k: '4-phase', v: '40-min arc' },
      { k: '15–20%', v: 'target skip drop' },
      { k: '< 1.8s', v: 'P95 latency' },
    ],
    garland: [
      {
        cap: 'ARTIFACT 02 · BEHAVIORAL LOOP',
        tilt: '-1.5deg',
        kicker: 'BEHAVIORAL SIGNAL',
        kickerColor: '#c85a3a',
        title: 'Zero manual playlist switching',
        body: 'Skip timing and dwell duration silently re-sequence remaining phases within 2 minutes — no mic or biometrics.',
      },
      {
        cap: 'ARTIFACT 03 · EVAL GUARDRAILS',
        tilt: '1.3deg',
        bg: '#fcfaf5',
        kicker: 'SUCCESS TARGETS',
        kickerColor: '#5a5751',
        title: '≥ 4.2 / 5 relevance',
        big: true,
        hand: 'calm focus without friction',
      },
    ],
  },
  {
    id: 'pixel',
    num: '02',
    title: 'pixelpay growth',
    italic: 'kirana fintech growth',
    basis: 'pm capstone',
    role: 'core pm · experimentation',
    timeline: 'oct – dec 2026',
    stack: 'Funnel Analytics, RICE, A/B Testing',
    outcome: '+6 pp D7 retention · ₹149 Pro tier',
    href: '/work/pixelpay-growth',
    upcoming: false,
    story:
      'Small kirana merchants onboarded onto digital UPI payments but churned before day 7 because nightly cashbook reconciliation remained manual. Prioritized a Day-End Settlement Summary (RICE 10,800) and ₹149/month Pro tier.',
    kpis: [
      { k: '+6 pp', v: 'D7 retention lift' },
      { k: '10,800', v: 'RICE score' },
      { k: '₹149/mo', v: 'Pro tier' },
    ],
    garland: [
      {
        cap: 'ARTIFACT 02 · RETENTION FUNNEL',
        tilt: '-1.3deg',
        kicker: 'ACTIVATION TO HABIT',
        kickerColor: '#4e6b52',
        title: 'Closing the D3–D7 drop-off',
        body: 'Anchored daily merchant habits around automated day-end settlement summaries instead of manual register tallies.',
      },
      {
        cap: 'ARTIFACT 03 · PRO PAYWALL',
        tilt: '1.4deg',
        bg: '#f8faf6',
        kicker: 'MONETIZATION TIER',
        kickerColor: '#5a5751',
        title: '₹149 / month',
        big: true,
        body: 'Positioned ~25% below Vyapar without paywalling core daily UPI collections.',
      },
    ],
  },
  {
    id: 'olist',
    num: '03',
    title: 'marketplace leakage',
    italic: '99.4k-order audit',
    basis: 'product analytics',
    role: 'sql · python · excel · power bi',
    timeline: 'dec 2026',
    stack: 'MySQL 8.0, Python, Excel, Power BI',
    outcome: 'R$70.1K/yr Line A · Late 6.79% → 5.66%',
    href: '/work/mkt-leakage',
    upcoming: false,
    story:
      'Audited 99,441 Olist orders in a zero-variance MySQL 8.0 Star Schema to isolate a 6.73× Day +1 SLA cliff and 135 chronic bad sellers. Built a deduplicated 4-pool impact simulator protecting R$70.1K/yr in Base-Case GMV (Line A).',
    kpis: [
      { k: '99,441', v: 'orders audited' },
      { k: 'R$70.1K/yr', v: 'Line A protected' },
      { k: '6.79% → 5.66%', v: 'late rate' },
    ],
    garland: [
      {
        cap: 'ARTIFACT 02 · ROUTE 2×2 MATRIX',
        tilt: '-1.5deg',
        image: asset('/olist/03_route_2x2_matrix.png'),
        alt: 'Olist Interstate Route 2x2 Bottleneck Matrix',
      },
      {
        cap: 'ARTIFACT 03 · IMPACT WATERFALL',
        tilt: '1.2deg',
        image: asset('/olist/07_impact_sizing_waterfall.png'),
        alt: 'Olist Deduplicated Impact Sizing Waterfall',
      },
    ],
  },
  {
    id: 'upcoming',
    num: '04',
    title: 'next case study',
    italic: 'brewing in the lab',
    basis: 'in research',
    role: 'coming soon',
    timeline: 'in progress',
    stack: 'Discovery, Telemetry, Prototyping',
    outcome: 'Reserved 4th archive slot',
    href: null,
    upcoming: true,
    story:
      'Currently conducting user discovery, tearing down product telemetry, and structuring the next end-to-end case study. This slot stays cleanly reserved so the 4th dossier slots seamlessly into the archive.',
    kpis: [
      { k: '04 / 04', v: 'reserved' },
      { k: 'active', v: 'research' },
    ],
    garland: [
      {
        cap: 'WORKBENCH · NEXT MILESTONES',
        tilt: '-1.2deg',
        bg: '#fffdf8',
        kicker: 'IN PROGRESS',
        kickerColor: '#8c867c',
        list: [
          '✓ Problem framing & hypothesis tree',
          '→ Quantitative cohort teardown',
          '○ Interactive prototype & dossier',
        ],
        hand: 'shipping soon',
      },
    ],
  },
];

/**
 * WorkSection — iterated from public/work-prototypes/work-iter-3.html:
 * Keny 12-col Swiss Split Stage with anchored cover handoff, unfurling beaded garland spine,
 * editorial index hover preview, and direct React Router links to full case studies.
 */
export default function WorkSection() {
  const sectionRef = useRef(null);
  const swapTimerRef = useRef(0);
  const leaveTimerRef = useRef(0);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isDetail, setIsDetail] = useState(false);
  const [isCoverSwapping, setIsCoverSwapping] = useState(false);
  const [isDetailSwapping, setIsDetailSwapping] = useState(false);

  const activeProject = WORK_PROJECTS[selectedIdx];

  useEffect(() => {
    return () => {
      window.clearTimeout(swapTimerRef.current);
      window.clearTimeout(leaveTimerRef.current);
    };
  }, []);

  const scrollToWorkTop = useCallback(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.__lenis) {
      window.__lenis.scrollTo(el, { offset: -20, duration: 0.75 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const selectPreview = useCallback(
    (idx) => {
      if (idx === selectedIdx || isDetail) return;
      window.clearTimeout(swapTimerRef.current);
      setIsCoverSwapping(true);
      swapTimerRef.current = window.setTimeout(() => {
        setSelectedIdx(idx);
        requestAnimationFrame(() => setIsCoverSwapping(false));
      }, 150);
    },
    [selectedIdx, isDetail]
  );

  const openProject = useCallback(
    (idx) => {
      window.clearTimeout(leaveTimerRef.current);
      if (idx !== selectedIdx) {
        setSelectedIdx(idx);
      }
      setIsLeaving(true);
      leaveTimerRef.current = window.setTimeout(() => {
        setIsLeaving(false);
        setIsDetail(true);
        scrollToWorkTop();
      }, 250);
    },
    [selectedIdx, scrollToWorkTop]
  );

  const switchDetailProject = useCallback(
    (idx) => {
      if (idx === selectedIdx) return;
      window.clearTimeout(swapTimerRef.current);
      setIsCoverSwapping(true);
      setIsDetailSwapping(true);
      swapTimerRef.current = window.setTimeout(() => {
        setSelectedIdx(idx);
        requestAnimationFrame(() => {
          setIsCoverSwapping(false);
          setIsDetailSwapping(false);
        });
      }, 160);
    },
    [selectedIdx]
  );

  const closeToIndex = useCallback(() => {
    setIsDetail(false);
    scrollToWorkTop();
  }, [scrollToWorkTop]);

  // Keyboard navigation while quick-dossier detail view is open
  useEffect(() => {
    if (!isDetail) return undefined;
    const onKeyDown = (e) => {
      const site = document.getElementById('siteRoot');
      if (site && site.classList.contains('is-shown')) return;
      if (e.key === 'Escape') {
        closeToIndex();
      } else if (e.key === 'ArrowRight') {
        switchDetailProject((selectedIdx + 1) % WORK_PROJECTS.length);
      } else if (e.key === 'ArrowLeft') {
        switchDetailProject((selectedIdx - 1 + WORK_PROJECTS.length) % WORK_PROJECTS.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDetail, selectedIdx, closeToIndex, switchDetailProject]);

  return (
    <section
      id="work-section"
      ref={sectionRef}
      aria-labelledby="work-heading"
      className={`rd-work-section ${isDetail ? 'is-detail' : ''} ${isLeaving ? 'is-leaving' : ''}`}
    >
      <div className="wk-swiss-stage">
        {/* Cols 1–3: Left Intro (Index Mode) ↔ Sticky Back Rail (Detail Mode) */}
        <div className="wk-col-left">
          <div className="wk-left-intro">
            <span className="wk-stage-kicker">(work) 04 dossiers</span>
            <h2 id="work-heading" className="wk-stage-h2 rd-reveal-head">
              work
            </h2>
            <p className="wk-stage-intro-text">
              Selected product teardowns, AI-PM prototypes, and a 99K-order audit built for real
              decisions.
            </p>
            <span className="wk-stage-hint">hover index · click to anchor &amp; inspect ↘</span>
            <span className="wk-stage-count">03 published · 01 in progress</span>
          </div>

          <div className="wk-left-detail-rail">
            <button type="button" className="wk-back-rule-btn" onClick={closeToIndex}>
              <span>← all work</span>
              <span className="wk-back-count">04 projects</span>
            </button>

            <div className="wk-rail-list">
              <span className="wk-rail-list-lbl">(jump to project)</span>
              <div className="wk-rail-buttons">
                {WORK_PROJECTS.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`wk-rail-btn ${i === selectedIdx ? 'is-active' : ''}`}
                    onClick={() => switchDetailProject(i)}
                  >
                    <span className="wk-rail-btn-num">{item.num}</span>
                    <span>{item.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Cols 4–6: Anchored Shared-Element Cover Stage + Unfurling Garland Spine */}
        <div className="wk-col-cover">
          <button
            type="button"
            className={`wk-cover-stage-btn ${isCoverSwapping ? 'is-swapping' : ''}`}
            aria-label={`Inspect ${activeProject.title}`}
            onClick={() => {
              if (!isDetail) openProject(selectedIdx);
            }}
          >
            <div className="wk-cover-visual">
              <CoverVisual project={activeProject} />
            </div>
          </button>

          <div className="wk-cover-meta-under">
            <span className="wk-meta-k">(Basis)</span>
            <span className="wk-meta-v">{activeProject.basis}</span>
            <span className="wk-meta-k">(Role)</span>
            <span className="wk-meta-v">{activeProject.role}</span>
            <span className="wk-meta-k">(Timeline)</span>
            <span className="wk-meta-v">{activeProject.timeline}</span>
          </div>

          {isDetail && (
            <div className="wk-garland-spine" key={`garland-${activeProject.id}`}>
              {activeProject.garland.map((g, idx) => (
                <div className="wk-garland-unit" key={`${activeProject.id}-g-${idx}`}>
                  <div className="wk-garland-thread" aria-hidden="true" />
                  <div className="wk-garland-card" style={{ '--tilt': g.tilt }}>
                    <div className="wk-garland-inner">
                      <GarlandVisual item={g} />
                    </div>
                    <div className="wk-garland-cap">
                      <span>{g.cap}</span>
                      <span>({activeProject.num} / 04)</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cols 7–12: Kinetic Editorial Index ↔ Sticky Structured Quick Dossier */}
        <div className="wk-col-right">
          <div className="wk-index-pane">
            <ul className="wk-index-list">
              {WORK_PROJECTS.map((p, i) => (
                <li key={p.id} className="wk-index-mask">
                  <button
                    type="button"
                    className={`wk-index-row-btn ${i === selectedIdx ? 'is-active' : ''}`}
                    onMouseEnter={() => selectPreview(i)}
                    onFocus={() => selectPreview(i)}
                    onClick={() => openProject(i)}
                  >
                    <span className="wk-idx-num">{p.num}</span>
                    <span className="wk-idx-glyph" aria-hidden="true">
                      <ProjectGlyph id={p.id} />
                    </span>
                    <span className="wk-idx-title">{p.title}</span>
                    <span className="wk-idx-italic">{p.italic}</span>
                  </button>
                </li>
              ))}
            </ul>

            <div className="wk-index-actions">
              <div className="wk-open-rule-wrap">
                <button
                  type="button"
                  className="wk-swap-rule-btn"
                  onClick={() => openProject(selectedIdx)}
                >
                  <span>
                    {activeProject.upcoming
                      ? `Preview ${activeProject.title}`
                      : `Inspect ${activeProject.title}`}
                  </span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>

              {!activeProject.upcoming && activeProject.href && (
                <VikiLink
                  label="FULL DOSSIER ↗"
                  srLabel={`Open full ${activeProject.title} dossier`}
                  to={activeProject.href}
                />
              )}
            </div>
          </div>

          {isDetail && (
            <div className={`wk-detail-pane ${isDetailSwapping ? 'is-swapping' : ''}`}>
              <div className="wk-detail-top-cols">
                <div>
                  <div className="wk-detail-counter">({activeProject.num} / 04)</div>
                  <div className="wk-spec-grid">
                    <span className="wk-spec-k">(Basis)</span>
                    <span className="wk-spec-v">{activeProject.basis}</span>
                    <span className="wk-spec-k">(Role)</span>
                    <span className="wk-spec-v">{activeProject.role}</span>
                    <span className="wk-spec-k">(Timeline)</span>
                    <span className="wk-spec-v">{activeProject.timeline}</span>
                    <span className="wk-spec-k">(Stack)</span>
                    <span className="wk-spec-v">{activeProject.stack}</span>
                    <span className="wk-spec-k">(Outcome)</span>
                    <span className="wk-spec-v">{activeProject.outcome}</span>
                  </div>
                </div>

                <div>
                  <div className="wk-summary-k">(Summary)</div>
                  <p className="wk-summary-p">{activeProject.story}</p>
                  <div className="wk-kpi-row">
                    {activeProject.kpis.map((kpi) => (
                      <span key={kpi.k} className="wk-kpi-pill">
                        <strong>{kpi.k}</strong> {kpi.v}
                      </span>
                    ))}
                  </div>

                  <div className="wk-detail-ctas">
                    <div className="wk-detail-primary-wrap">
                      {activeProject.upcoming ? (
                        <span className="wk-swap-rule-btn is-muted">
                          <span>in progress · reserved</span>
                          <span aria-hidden="true">✦</span>
                        </span>
                      ) : (
                        <Link className="wk-swap-rule-btn" to={activeProject.href}>
                          <span>open full dossier</span>
                          <span aria-hidden="true">↗</span>
                        </Link>
                      )}
                    </div>

                    {activeProject.liveDemoUrl && (
                      <VikiLink
                        label="LIVE PROTOTYPE ↗"
                        srLabel="Launch live Spotify Aura prototype"
                        href={activeProject.liveDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                    )}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="wk-detail-bottom-title">
                  <ProjectGlyph id={activeProject.id} />
                  <span>{activeProject.title}</span>
                </h3>
                <div className="wk-detail-foot-bar">
                  <button
                    type="button"
                    className="wk-pager-btn"
                    onClick={() =>
                      switchDetailProject(
                        (selectedIdx - 1 + WORK_PROJECTS.length) % WORK_PROJECTS.length
                      )
                    }
                  >
                    ← previous project
                  </button>
                  <span className="wk-kbd-hint">esc to close · ← → to browse</span>
                  <button
                    type="button"
                    className="wk-pager-btn"
                    onClick={() => switchDetailProject((selectedIdx + 1) % WORK_PROJECTS.length)}
                  >
                    next project →
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
