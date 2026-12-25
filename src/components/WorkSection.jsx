import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import '../styles/volumetric.css';

const asset = (file) => `${import.meta.env.BASE_URL}${file.replace(/^\//, '')}`;

const WORK_PROJECTS = [
  {
    id: 'aura',
    num: '01',
    title: 'spotify aura',
    basis: 'ideation',
    timeline: 'may – jun 2026',
    role: 'AI Product Manager · Live Prototype',
    domain: 'Consumer Audio · Personalization · AI Evals',
    impact: '4-phase 40-min recovery arc · < 1.8s P95 latency target',
    href: '/work/aura-spotify',
    upcoming: false,
    // 3D Volumetric Z-corridor placement (Top-Left foreground)
    vol: {
      x: -285,
      y: -126,
      z: 0,
      ry: -24,
      rx: -8,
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
    role: 'Product Manager · Growth & Monetization',
    domain: 'Kirana Fintech · Retention · Experimentation',
    impact: '+6 pp D7 retention lift · ₹149/mo Pro · RICE 10,800',
    href: '/work/pixelpay-growth',
    upcoming: false,
    // Bottom-Right mid-foreground
    vol: {
      x: 285,
      y: 126,
      z: -240,
      ry: 24,
      rx: 8,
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
    role: 'Product Analyst · SQL & BI',
    domain: 'Marketplace · Logistics SLA · Impact Sizing',
    impact: 'R$70.1K/yr Line A GMV protected · Late 6.79% → 5.66%',
    href: '/work/mkt-leakage',
    upcoming: false,
    // Bottom-Left mid-depth
    vol: {
      x: -285,
      y: 126,
      z: -480,
      ry: -24,
      rx: 8,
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
    role: 'Product Strategy · Discovery',
    domain: 'Telemetry · Cohort Teardown',
    impact: 'Hypothesis tree & cohort teardown underway',
    href: null,
    upcoming: true,
    // Top-Right deeper corridor
    vol: {
      x: 285,
      y: -126,
      z: -720,
      ry: 24,
      rx: -8,
      sideLight: '#d8d0c1',
      sideDark: '#b3a998',
      topColor: '#eae4d8',
      bottomColor: '#9b9181',
    },
  },
];

function SlabArtwork({ project, compact = false }) {
  if (project.id === 'aura') {
    return (
      <div className={`vol-art-aura ${compact ? 'is-compact' : ''}`}>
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
      <div className={`vol-art-photo ${compact ? 'is-compact' : ''}`}>
        <img
          src={asset('/cover-pixelpay.jpg')}
          alt="PixelPay Growth case study"
          draggable={false}
          loading="eager"
        />
        {!compact && (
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
      <div className={`vol-art-chart ${compact ? 'is-compact' : ''}`}>
        <img
          src={asset('/olist/01_sla_cliff_dsat.png')}
          alt="Olist Marketplace Leakage SLA cliff chart"
          draggable={false}
          loading="eager"
        />
        {!compact && (
          <div className="vol-art-caption-bar vol-art-caption-bar--light">
            <span>marketplace leakage</span>
            <span>R$70.1K/YR · 99.4K ORDERS</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`vol-art-draft ${compact ? 'is-compact' : ''}`}>
      <span className="vol-art-hand">brewing in the lab...</span>
      {!compact && <span className="vol-art-soon">04 · COMING SOON</span>}
    </div>
  );
}

/**
 * Viki Studio Volumetric Mode:
 * - Fullscreen 3D Z-corridor with extruded rectangular project slabs over the moving-pixel canvas
 * - Scroll wheel flies the camera along the Z-axis; pointer adds subtle parallax tilt
 * - Right-edge vertical thumbnail rail snaps camera depth directly to any project
 */
function VolumetricGallery() {
  const stageRef = useRef(null);
  const cameraZRef = useRef(0);
  const targetZRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0, sx: 0, sy: 0 });
  const slabRefs = useRef([]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const maxZ = 720;

  const focusProject = (idx) => {
    setActiveIdx(idx);
    targetZRef.current = Math.abs(WORK_PROJECTS[idx].vol.z);
  };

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
      // Allow vertical scrolling on narrow/mobile fallback layout
      if (window.innerWidth <= 960) return;
      e.preventDefault();
      targetZRef.current = Math.max(-60, Math.min(maxZ + 60, targetZRef.current + e.deltaY * 0.65));
    };

    const onMouseMove = (e) => {
      if (prefersReduced) return;
      pointerRef.current.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerRef.current.y = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    const onKeyDown = (e) => {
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

    stageEl.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    const tick = () => {
      const lerp = prefersReduced ? 1 : 0.085;
      cameraZRef.current += (targetZRef.current - cameraZRef.current) * lerp;
      pointerRef.current.sx += (pointerRef.current.x - pointerRef.current.sx) * 0.07;
      pointerRef.current.sy += (pointerRef.current.y - pointerRef.current.sy) * 0.07;

      const camZ = cameraZRef.current;
      const px = pointerRef.current.sx;
      const py = pointerRef.current.sy;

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

        // Fade out gently only if a slab has flown well past the camera plane
        let opacity = 1;
        if (relZ > 190) {
          opacity = Math.max(0, 1 - (relZ - 190) / 180);
        } else if (relZ < -950) {
          opacity = Math.max(0.2, 1 - (-950 - relZ) / 600);
        }

        const tx = p.vol.x - px * 22;
        const ty = p.vol.y - py * 14;
        const ry = p.vol.ry + px * 4.5;
        const rx = p.vol.rx - py * 3;

        el.style.transform = `translate3d(-50%, -50%, 0) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${relZ.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;
        el.style.opacity = opacity < 0.99 ? opacity.toFixed(3) : '';
        el.style.pointerEvents = opacity > 0.25 ? 'auto' : 'none';
        el.style.zIndex = String(Math.round(1000 + relZ));
      });

      setActiveIdx((prev) => (prev === closestIdx ? prev : closestIdx));

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      stageEl.removeEventListener('wheel', onWheel);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('keydown', onKeyDown);
      if (window.__lenis) {
        window.__lenis.start();
      }
    };
  }, []);

  return (
    <div className="vol-stage" ref={stageRef}>
      {/* Fullscreen 3D Perspective Z-Corridor */}
      <div className="vol-scene" aria-label="3D Volumetric project gallery">
        {WORK_PROJECTS.map((project, idx) => {
          const isActive = activeIdx === idx;
          const isHovered = hoveredIdx === idx;
          const slabContent = (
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
                <span className="vol-hover-tag" aria-hidden="true">
                  {project.upcoming ? 'COMING SOON' : 'OPEN DOSSIER ↗'}
                </span>
              </div>
              <div className="vol-face vol-face--back" aria-hidden="true" />
              <div className="vol-face vol-face--left" aria-hidden="true" />
              <div className="vol-face vol-face--right" aria-hidden="true" />
              <div className="vol-face vol-face--top" aria-hidden="true" />
              <div className="vol-face vol-face--bottom" aria-hidden="true" />
            </div>
          );

          return (
            <div
              key={project.id}
              ref={(el) => {
                slabRefs.current[idx] = el;
              }}
              className="vol-slab-anchor"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {project.upcoming || !project.href ? (
                <button
                  type="button"
                  className="vol-slab-hit vol-slab-hit--upcoming"
                  onClick={() => focusProject(idx)}
                  aria-label={`${project.title} — coming soon`}
                >
                  {slabContent}
                </button>
              ) : (
                <Link
                  to={project.href}
                  className="vol-slab-hit"
                  data-cta-cursor=""
                  aria-label={`Open ${project.title} case study`}
                >
                  {slabContent}
                </Link>
              )}
            </div>
          );
        })}
      </div>

      {/* Right-Edge Vertical Thumbnail Rail (Viki Volumetric signature) */}
      <nav className="vol-thumb-rail" aria-label="Jump to project slab">
        {WORK_PROJECTS.map((project, idx) => {
          const isCurrent = activeIdx === idx;
          return (
            <button
              key={project.id}
              type="button"
              className={`vol-thumb-btn ${isCurrent ? 'is-current' : ''}`}
              aria-current={isCurrent ? 'true' : undefined}
              aria-label={`Focus ${project.title}`}
              data-cta-cursor=""
              onClick={() => focusProject(idx)}
            >
              <div className="vol-thumb-visual">
                <SlabArtwork project={project} compact />
              </div>
              <span className="vol-thumb-num">{project.num}</span>
            </button>
          );
        })}
      </nav>

      {/* Quiet Bottom-Center Z-Scroll Cue */}
      <div className="vol-scroll-hint" aria-hidden="true">
        <span>[ scroll to fly through · click slab to open ]</span>
      </div>
    </div>
  );
}

/**
 * WorkSection — Viki Studio Volumetric 3D Gallery (default) + Open 2×2 Viewfinder Grid toggle.
 */
export default function WorkSection() {
  const [viewMode, setViewMode] = useState('volumetric');

  return (
    <section
      id="work-section"
      aria-labelledby="work-heading"
      className={`rd-work-section ${viewMode === 'volumetric' ? 'rd-work-section--volumetric' : ''}`}
    >
      <div className="rd-page-head rd-page-head--with-tools">
        <h1 id="work-heading" className="rd-page-title">
          work
        </h1>

        {/* Clean Viki Mono Mode Switcher */}
        <div className="wk-mode-toggle" role="tablist" aria-label="Work layout view">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'volumetric'}
            className={`wk-mode-btn ${viewMode === 'volumetric' ? 'is-active' : ''}`}
            data-cta-cursor=""
            onClick={() => setViewMode('volumetric')}
          >
            VOLUMETRIC
          </button>
          <span className="wk-mode-sep" aria-hidden="true">
            |
          </span>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'grid'}
            className={`wk-mode-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
            data-cta-cursor=""
            onClick={() => setViewMode('grid')}
          >
            GRID
          </button>
        </div>
      </div>

      {viewMode === 'volumetric' ? (
        <VolumetricGallery />
      ) : (
        <div className="wk-quad-grid">
          {WORK_PROJECTS.map((p) => {
            const inner = (
              <div className="wk-quad-inner">
                <span className="wk-tick wk-tick--tl" aria-hidden="true" />
                <span className="wk-tick wk-tick--tr" aria-hidden="true" />
                <span className="wk-tick wk-tick--bl" aria-hidden="true" />
                <span className="wk-tick wk-tick--br" aria-hidden="true" />

                <div className="wk-quad-bar">
                  <span className="wk-quad-index">
                    [ {p.num} · {p.basis} · {p.timeline} ]
                  </span>
                  <span className="wk-quad-action">{p.upcoming ? 'SOON' : 'OPEN ↗'}</span>
                </div>

                <h2 className="wk-quad-title">{p.title}</h2>
                <span className="wk-quad-rule" aria-hidden="true" />

                <dl className="wk-quad-specs">
                  <div className="wk-quad-spec-row">
                    <dt>role</dt>
                    <dd>{p.role}</dd>
                  </div>
                  <div className="wk-quad-spec-row">
                    <dt>domain</dt>
                    <dd>{p.domain}</dd>
                  </div>
                  <div className="wk-quad-spec-row wk-quad-spec-row--impact">
                    <dt>impact</dt>
                    <dd>{p.impact}</dd>
                  </div>
                </dl>
              </div>
            );

            if (p.upcoming || !p.href) {
              return (
                <div
                  key={p.id}
                  tabIndex={0}
                  className="wk-quad wk-quad--upcoming"
                  aria-label={`${p.title} — coming soon`}
                >
                  {inner}
                </div>
              );
            }

            return (
              <Link
                key={p.id}
                to={p.href}
                className="wk-quad"
                data-cta-cursor=""
                aria-label={`Open ${p.title} case study`}
              >
                {inner}
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
