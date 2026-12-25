import { useCallback, useEffect, useRef, useState } from 'react';
import VikiLink from './VikiLink';
import '../styles/volumetric.css';

const asset = (file) => `${import.meta.env.BASE_URL}${file.replace(/^\//, '')}`;

const WORK_PROJECTS = [
  {
    id: 'aura',
    num: '01',
    title: 'spotify aura',
    basis: 'ideation',
    timeline: 'may – jun 2026',
    year: '2026',
    role: 'AI Product Manager · Live Prototype',
    domain: 'Consumer Audio · Personalization · AI Evals',
    summary:
      'Biometric-aware focus audio arc designed to guide listeners back into flow without manual playlist hunting.',
    impact: '4-phase 40-min recovery arc · < 1.8s P95 latency target',
    href: '/work/aura-spotify',
    upcoming: false,
    // 3D Volumetric Z-corridor placement (Top-Left foreground — LEFT outer 3D edge visible)
    vol: {
      x: -252,
      y: -128,
      z: 0,
      ry: 32,
      rx: 0,
      sideLight: '#d8bea4',
      sideDark: '#b49273',
      topColor: '#ebd9c6',
      bottomColor: '#9c7c60',
    },
  },
  {
    id: 'pixel',
    num: '02',
    title: 'pixelpay growth',
    basis: 'pm capstone',
    timeline: 'oct – dec 2026',
    year: '2026',
    role: 'Product Manager · Growth & Monetization',
    domain: 'Kirana Fintech · Retention · Experimentation',
    summary:
      'Activation, D7 retention, and ₹149/mo Pro monetization strategy for kirana merchants on PixelPay.',
    impact: '+6 pp D7 retention lift · ₹149/mo Pro · RICE 10,800',
    href: '/work/pixelpay-growth',
    upcoming: false,
    // Bottom-Right mid-foreground — RIGHT outer 3D edge visible
    vol: {
      x: 252,
      y: 124,
      z: -300,
      ry: -32,
      rx: 0,
      sideLight: '#c2cfba',
      sideDark: '#99ab8e',
      topColor: '#dde6d6',
      bottomColor: '#829477',
    },
  },
  {
    id: 'olist',
    num: '03',
    title: 'marketplace leakage',
    basis: 'product analytics',
    timeline: 'dec 2026',
    year: '2026',
    role: 'Product Analyst · SQL & BI',
    domain: 'Marketplace · Logistics SLA · Impact Sizing',
    summary:
      'SQL & BI root-cause teardown of delivery SLA cliffs and review-driven GMV leakage across 99.4K Olist orders.',
    impact: 'R$70.1K/yr Line A GMV protected · Late 6.79% → 5.66%',
    href: '/work/mkt-leakage',
    upcoming: false,
    // Bottom-Left mid-depth — LEFT outer 3D edge visible
    vol: {
      x: -252,
      y: 130,
      z: -600,
      ry: 32,
      rx: 0,
      sideLight: '#d9cbb3',
      sideDark: '#b5a282',
      topColor: '#ece2cf',
      bottomColor: '#9c8a6c',
    },
  },
  {
    id: 'upcoming',
    num: '04',
    title: 'next case study',
    basis: 'in research',
    timeline: 'in progress',
    year: '2026',
    role: 'Product Strategy · Discovery',
    domain: 'Telemetry · Cohort Teardown',
    summary:
      'Next product teardown & cohort experiment currently in discovery and telemetry analysis.',
    impact: 'Hypothesis tree & cohort teardown underway',
    href: null,
    upcoming: true,
    // Top-Right deeper corridor — RIGHT outer 3D edge visible
    vol: {
      x: 252,
      y: -128,
      z: -900,
      ry: -32,
      rx: 0,
      sideLight: '#d8d0c1',
      sideDark: '#b3a998',
      topColor: '#eae4d8',
      bottomColor: '#9b9181',
    },
  },
];

function SlabArtwork({ project, compact = false, hero = false }) {
  const mod = `${compact ? 'is-compact' : ''} ${hero ? 'is-hero' : ''}`.trim();

  if (project.id === 'aura') {
    return (
      <div className={`vol-art-aura ${mod}`}>
        {!compact && (
          <div className="vol-art-top">
            <span>01 · AI-PM</span>
            <span>LIVE PROTOTYPE</span>
          </div>
        )}
        <div className="vol-art-orb" aria-hidden="true" />
        <div className="vol-art-aura-cap">
          <span className="vol-art-aura-name">spotify aura</span>
          {!compact && <span className="vol-art-aura-sub">DEEP FOCUS RECOVERY ARC</span>}
        </div>
      </div>
    );
  }

  if (project.id === 'pixel') {
    return (
      <div className={`vol-art-photo ${mod}`}>
        <img
          src={asset('/cover-pixelpay.jpg')}
          alt="PixelPay Growth case study"
          draggable={false}
          loading="eager"
        />
        {!compact && !hero && (
          <div className="vol-art-caption-bar">
            <span>pixelpay growth</span>
            <span>+6 pp D7 · ₹149 PRO</span>
          </div>
        )}
      </div>
    );
  }

  if (project.id === 'olist') {
    return (
      <div className={`vol-art-chart ${mod}`}>
        <img
          src={asset('/olist/01_sla_cliff_dsat.png')}
          alt="Olist Marketplace Leakage SLA cliff chart"
          draggable={false}
          loading="eager"
        />
        {!compact && !hero && (
          <div className="vol-art-caption-bar vol-art-caption-bar--light">
            <span>marketplace leakage</span>
            <span>R$70.1K/YR · 99.4K ORDERS</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`vol-art-draft ${mod}`}>
      <span className="vol-art-hand">brewing in the lab...</span>
      {!compact && <span className="vol-art-soon">04 · COMING SOON</span>}
    </div>
  );
}

/**
 * Pixel-crafted 5-dot diagonal cross icon matching Viki Studio's 49×49 close button.
 */
function PixelCloseIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      className="vol-modal-close-icon"
    >
      <rect x="2" y="2" width="3" height="3" />
      <rect x="11" y="2" width="3" height="3" />
      <rect x="6.5" y="6.5" width="3" height="3" />
      <rect x="2" y="11" width="3" height="3" />
      <rect x="11" y="11" width="3" height="3" />
    </svg>
  );
}

/**
 * Viki Studio Volumetric Mode:
 * - Fullscreen 3D Z-corridor with extruded rectangular project slabs over the moving-pixel canvas
 * - Scroll wheel flies the camera along the Z-axis; pointer adds subtle parallax tilt
 * - Hovering a slab sweeps a luminous noise wash and highlights the matching right-rail thumbnail
 * - Clicking any slab fades out the 3D corridor, keeps the right thumbnail rail active (z-index: 11),
 *   and slides in a centered architectural project preview modal from the right (650ms)
 */
function VolumetricGallery() {
  const stageRef = useRef(null);
  const cameraZRef = useRef(0);
  const targetZRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0, sx: 0, sy: 0 });
  const slabRefs = useRef([]);
  const isModalOpenRef = useRef(false);
  const slabFadeRef = useRef(1);
  const switchTimerRef = useRef(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalIdx, setModalIdx] = useState(0);
  const [isSwitching, setIsSwitching] = useState(false);

  const maxZ = 900;

  // Keep ref in sync for rAF loop without re-binding listeners
  useEffect(() => {
    isModalOpenRef.current = isModalOpen;
  }, [isModalOpen]);

  useEffect(() => {
    return () => {
      if (switchTimerRef.current) {
        window.clearTimeout(switchTimerRef.current);
      }
    };
  }, []);

  const openModal = useCallback((idx) => {
    if (switchTimerRef.current) {
      window.clearTimeout(switchTimerRef.current);
      switchTimerRef.current = null;
    }
    setActiveIdx(idx);
    setModalIdx(idx);
    setIsSwitching(false);
    setIsModalOpen(true);
    setHoveredIdx(null);
    targetZRef.current = Math.abs(WORK_PROJECTS[idx].vol.z);
  }, []);

  const closeModal = useCallback(() => {
    if (switchTimerRef.current) {
      window.clearTimeout(switchTimerRef.current);
      switchTimerRef.current = null;
    }
    setIsSwitching(false);
    setIsModalOpen(false);
  }, []);

  const switchModalProject = useCallback(
    (nextIdx) => {
      const normalized = (nextIdx + WORK_PROJECTS.length) % WORK_PROJECTS.length;
      setActiveIdx(normalized);
      targetZRef.current = Math.abs(WORK_PROJECTS[normalized].vol.z);

      if (normalized === modalIdx && !isSwitching) return;

      if (switchTimerRef.current) {
        window.clearTimeout(switchTimerRef.current);
      }

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        setModalIdx(normalized);
        setIsSwitching(false);
        return;
      }

      setIsSwitching(true);
      switchTimerRef.current = window.setTimeout(() => {
        setModalIdx(normalized);
        setIsSwitching(false);
        switchTimerRef.current = null;
      }, 220);
    },
    [modalIdx, isSwitching]
  );

  const handleRailClick = useCallback(
    (idx) => {
      if (isModalOpen) {
        switchModalProject(idx);
      } else {
        setActiveIdx(idx);
        targetZRef.current = Math.abs(WORK_PROJECTS[idx].vol.z);
      }
    },
    [isModalOpen, switchModalProject]
  );

  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    // Pause global Lenis while Volumetric Z-corridor owns the wheel so scrolling flies along Z
    if (window.__lenis) {
      window.__lenis.stop();
    }

    const onWheel = (e) => {
      // Allow vertical scrolling on narrow/mobile fallback or inside open modal
      if (window.innerWidth <= 767 || isModalOpenRef.current) return;
      e.preventDefault();
      targetZRef.current = Math.max(-60, Math.min(maxZ + 60, targetZRef.current + e.deltaY * 0.72));
    };

    const onMouseMove = (e) => {
      if (prefersReduced || isModalOpenRef.current) return;
      pointerRef.current.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerRef.current.y = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    stageEl.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    const tick = () => {
      const lerp = prefersReduced ? 1 : 0.085;
      cameraZRef.current += (targetZRef.current - cameraZRef.current) * lerp;

      if (!isModalOpenRef.current) {
        pointerRef.current.sx += (pointerRef.current.x - pointerRef.current.sx) * 0.07;
        pointerRef.current.sy += (pointerRef.current.y - pointerRef.current.sy) * 0.07;
      }

      // Smoothly fade 3D corridor slabs out when modal opens and back in on close
      const targetFade = isModalOpenRef.current ? 0 : 1;
      const fadeLerp = prefersReduced ? 1 : 0.14;
      slabFadeRef.current += (targetFade - slabFadeRef.current) * fadeLerp;
      if (Math.abs(targetFade - slabFadeRef.current) < 0.004) {
        slabFadeRef.current = targetFade;
      }

      const camZ = cameraZRef.current;
      const px = pointerRef.current.sx;
      const py = pointerRef.current.sy;
      const fade = slabFadeRef.current;

      // Determine closest slab in front of camera to highlight in the right thumbnail rail
      let closestIdx = 0;
      let closestDist = Infinity;

      WORK_PROJECTS.forEach((p, idx) => {
        const relZ = p.vol.z + camZ;
        const dist = Math.abs(relZ);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = idx;
        }

        const el = slabRefs.current[idx];
        if (!el) return;

        // Fade out gently if a slab has flown well past the camera plane or while modal is open.
        // Never set inline opacity: 1 so Chromium never flattens preserve-3d.
        let opacity = 1;
        if (relZ > 220) {
          opacity = Math.max(0, 1 - (relZ - 220) / 190);
        } else if (relZ < -1150) {
          opacity = Math.max(0.28, 1 - (-1150 - relZ) / 600);
        }

        const finalOpacity = opacity * fade;

        const tx = p.vol.x - px * 18;
        const ty = p.vol.y - py * 10;
        const ry = p.vol.ry + px * 2.5;

        el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${relZ.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg)`;
        el.style.opacity = finalOpacity < 0.99 ? finalOpacity.toFixed(3) : '';
        el.style.pointerEvents = !isModalOpenRef.current && finalOpacity > 0.25 ? 'auto' : 'none';
        el.style.zIndex = String(Math.round(1000 + relZ));
      });

      if (!isModalOpenRef.current) {
        setActiveIdx((prev) => (prev === closestIdx ? prev : closestIdx));
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      stageEl.removeEventListener('wheel', onWheel);
      window.removeEventListener('mousemove', onMouseMove);
      if (window.__lenis) {
        window.__lenis.start();
      }
    };
  }, []);

  // Keyboard navigation (Escape to close modal, Arrow keys to step slabs or switch modal project)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (isModalOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeModal();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          switchModalProject(activeIdx + 1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          switchModalProject(activeIdx - 1);
        }
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        setActiveIdx((prev) => {
          const next = (prev + 1) % WORK_PROJECTS.length;
          targetZRef.current = Math.abs(WORK_PROJECTS[next].vol.z);
          return next;
        });
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        setActiveIdx((prev) => {
          const next = (prev - 1 + WORK_PROJECTS.length) % WORK_PROJECTS.length;
          targetZRef.current = Math.abs(WORK_PROJECTS[next].vol.z);
          return next;
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModalOpen, activeIdx, closeModal, switchModalProject]);

  const currentModalProject = WORK_PROJECTS[modalIdx];

  return (
    <div className={`vol-stage ${isModalOpen ? 'is-modal-open' : ''}`} ref={stageRef}>
      {/* Fullscreen 3D Perspective Z-Corridor */}
      <div
        className="vol-scene"
        aria-label="3D Volumetric project gallery"
        aria-hidden={isModalOpen ? 'true' : undefined}
      >
        {WORK_PROJECTS.map((project, idx) => {
          const isActive = activeIdx === idx;
          const isHovered = hoveredIdx === idx && !isModalOpen;

          return (
            <div
              key={project.id}
              ref={(el) => {
                slabRefs.current[idx] = el;
              }}
              className="vol-slab-anchor"
              onMouseEnter={() => {
                if (!isModalOpen) setHoveredIdx(idx);
              }}
              onMouseLeave={() => setHoveredIdx((prev) => (prev === idx ? null : prev))}
            >
              <button
                type="button"
                className={`vol-slab-hit ${project.upcoming ? 'vol-slab-hit--upcoming' : ''}`}
                data-cta-cursor=""
                onClick={() => openModal(idx)}
                aria-label={`Preview ${project.title}`}
              >
                <div
                  className={`vol-box ${isActive ? 'is-active' : ''} ${isHovered ? 'is-hovered' : ''}`}
                  style={{
                    '--slab-side-light': project.vol.sideLight,
                    '--slab-side-dark': project.vol.sideDark,
                    '--slab-top': project.vol.topColor,
                    '--slab-bottom': project.vol.bottomColor,
                  }}
                >
                  {/* Real 3D Extruded Box Faces */}
                  <div className="vol-face vol-face--front">
                    <SlabArtwork project={project} />
                    {/* Viki Studio luminous noise-shimmer hover wash */}
                    <div className="vol-hover-wash" aria-hidden="true" />
                  </div>
                  <div className="vol-face vol-face--back" aria-hidden="true" />
                  <div className="vol-face vol-face--left" aria-hidden="true" />
                  <div className="vol-face vol-face--right" aria-hidden="true" />
                  <div className="vol-face vol-face--top" aria-hidden="true" />
                  <div className="vol-face vol-face--bottom" aria-hidden="true" />
                </div>
              </button>
            </div>
          );
        })}
      </div>

      {/* Click-outside backdrop at z-index: 10 (sits beneath right rail z-index: 11 & modal z-index: 12) */}
      <div
        className={`vol-modal-backdrop ${isModalOpen ? 'is-open' : ''}`}
        aria-hidden="true"
        onClick={closeModal}
      />

      {/* Right-Edge Vertical Thumbnail Rail (z-index: 5 idle -> z-index: 11 when modal is open) */}
      <nav
        className={`vol-thumb-rail ${isModalOpen ? 'is-modal-open' : ''}`}
        aria-label="Jump to project slab"
      >
        {WORK_PROJECTS.map((project, idx) => {
          const isCurrent = activeIdx === idx;
          const isSlabHovered = hoveredIdx === idx && !isModalOpen;
          return (
            <button
              key={project.id}
              type="button"
              className={`vol-thumb-btn ${isCurrent ? 'is-current' : ''} ${isSlabHovered ? 'is-hovered' : ''}`}
              aria-current={isCurrent ? 'true' : undefined}
              aria-label={isModalOpen ? `Switch preview to ${project.title}` : `Focus ${project.title}`}
              data-cta-cursor=""
              onClick={() => handleRailClick(idx)}
            >
              <div className="vol-thumb-visual">
                <SlabArtwork project={project} compact />
              </div>
              <span className="vol-thumb-num">{project.num}</span>
            </button>
          );
        })}
      </nav>

      {/* Viki Studio Centered Project Preview Modal (slides in from right over 650ms) */}
      <div
        className={`vol-modal ${isModalOpen ? 'vol-modal--open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!isModalOpen}
        aria-labelledby="vol-modal-title"
      >
        <div className="vol-modal-frame">
          <div className="vol-modal-dialog-wrap">
            {/* Sticky 49×49px dark charcoal square close button at top-right outside corner */}
            <button
              type="button"
              className="vol-modal-close"
              onClick={closeModal}
              aria-label="Close project preview"
              data-cta-cursor=""
              tabIndex={isModalOpen ? 0 : -1}
            >
              <PixelCloseIcon />
            </button>

            <article className="vol-modal-dialog">
              <div className={`vol-modal-body ${isSwitching ? 'is-switching' : ''}`}>
                {/* Large Hero Visual Preview */}
                <div className="vol-modal-hero">
                  <SlabArtwork project={currentModalProject} hero />
                </div>

                {/* Editorial Footer Bar (Title, Summary, Switcher, Counter, Tags & CTA) */}
                <div className="vol-modal-meta">
                  <div className="vol-modal-head-row">
                    <div className="vol-modal-title-group">
                      <span className="vol-modal-num">{currentModalProject.num}</span>
                      <h2 id="vol-modal-title" className="vol-modal-title">
                        {currentModalProject.title}
                      </h2>
                    </div>

                    <div className="vol-modal-controls">
                      <div className="vol-modal-nav" role="group" aria-label="Switch project preview">
                        <button
                          type="button"
                          className="vol-modal-nav-btn"
                          onClick={() => switchModalProject(activeIdx - 1)}
                          aria-label="Previous project"
                          data-cta-cursor=""
                          tabIndex={isModalOpen ? 0 : -1}
                        >
                          ◀
                        </button>
                        <button
                          type="button"
                          className="vol-modal-nav-btn"
                          onClick={() => switchModalProject(activeIdx + 1)}
                          aria-label="Next project"
                          data-cta-cursor=""
                          tabIndex={isModalOpen ? 0 : -1}
                        >
                          ▶
                        </button>
                      </div>
                      <span className="vol-modal-counter" aria-live="polite">
                        <strong>{activeIdx + 1}</strong>/{WORK_PROJECTS.length}
                      </span>
                      <span className="vol-modal-year">{currentModalProject.timeline}</span>
                    </div>
                  </div>

                  <p className="vol-modal-summary">{currentModalProject.summary}</p>

                  <div className="vol-modal-bottom-row">
                    <div className="vol-modal-tags">
                      <span className="vol-modal-tag">{currentModalProject.role}</span>
                      <span className="vol-modal-tag">{currentModalProject.domain}</span>
                      <span className="vol-modal-tag vol-modal-tag--metric">
                        {currentModalProject.impact}
                      </span>
                    </div>

                    <div className="vol-modal-cta-wrap">
                      {currentModalProject.upcoming || !currentModalProject.href ? (
                        <span className="vol-modal-soon">COMING SOON</span>
                      ) : (
                        <VikiLink
                          to={currentModalProject.href}
                          label="READ CASE STUDY ↗"
                          srLabel={`Read ${currentModalProject.title} case study`}
                          className="vol-modal-cta"
                          tabIndex={isModalOpen ? 0 : -1}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * WorkSection — Viki Studio Volumetric 3D Z-Corridor Gallery (sole Work view).
 */
export default function WorkSection() {
  return (
    <section
      id="work-section"
      aria-labelledby="work-heading"
      className="rd-work-section rd-work-section--volumetric"
    >
      <div className="rd-page-head vol-page-head">
        <h1 id="work-heading" className="rd-page-title">
          work
        </h1>
      </div>

      <VolumetricGallery />
    </section>
  );
}
