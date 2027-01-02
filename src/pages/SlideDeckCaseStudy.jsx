import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { portfolioData } from '../data/portfolio';
import VikiLink from '../components/VikiLink';
import PixelHeading from '../components/PixelHeading';
import '../styles/slide-deck.css';

const HOLD_FRAC = 0.14;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function easeOutSine(t) {
  return Math.sin((clamp(t, 0, 1) * Math.PI) / 2);
}

// Blended sine + quadratic ease-in-out so peel starts smoothly without a dead-zone freeze
function easePeel(t) {
  const x = clamp(t, 0, 1);
  const sine = 0.5 - 0.5 * Math.cos(Math.PI * x);
  const quad = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  return 0.55 * sine + 0.45 * quad;
}

/**
 * Reusable 3D Reverse-Stacked Peel-Away Slide Deck Case Study
 * Driven by a single frame-locked GSAP ticker engine with cascading per-layer inertia,
 * subtle Z-lift arc, velocity-reactive tilt, PixelHeading intro, and click-to-zoom lightbox.
 */
export default function SlideDeckCaseStudy({ project }) {
  const slides = project?.slides || [];
  const totalSlides = slides.length;
  const totalTransitions = Math.max(1, totalSlides - 1);

  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const railRef = useRef(null);
  const slotRefs = useRef([]);
  const veilRefs = useRef([]);
  const activeIdxRef = useRef(0);
  const lightboxOpenRef = useRef(false);
  const touchStartXRef = useRef(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const projects = portfolioData.projects || [];
  const currentIdx = projects.findIndex((p) => p.slug === project.slug);
  const nextProject = projects[(currentIdx + 1) % projects.length];

  // Dynamic track height (~62vh per slide transition + stage + final hold)
  const trackHeightVh = Math.max(220, Math.round(totalTransitions * 62 + 130));

  const getTrackMetrics = useCallback(() => {
    const track = trackRef.current;
    const vh = window.innerHeight || 900;
    const trackH = track ? track.offsetHeight : vh * 3;
    const maxScroll = Math.max(1, trackH - vh);
    const finalHold = maxScroll * 0.12;
    const activeRange = Math.max(1, maxScroll - finalHold);
    return { vh, maxScroll, activeRange };
  }, []);

  const jumpToSlide = useCallback(
    (idx) => {
      const clamped = Math.max(0, Math.min(totalSlides - 1, idx));
      const isMobile = window.matchMedia(
        '(max-width: 1080px), (hover: none) and (pointer: coarse) and (max-width: 1366px)'
      ).matches;
      if (isMobile) {
        const el = slotRefs.current[clamped];
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      const track = trackRef.current;
      if (!track) return;
      const trackAbsTop = track.getBoundingClientRect().top + window.scrollY;
      const { activeRange } = getTrackMetrics();
      const holdOffset = clamped < totalTransitions ? (HOLD_FRAC * 0.4) / totalTransitions : 0.02;
      const targetFrac = Math.min(1, clamped / totalTransitions + holdOffset);
      const targetY = trackAbsTop + targetFrac * activeRange;
      if (window.__lenis?.scrollTo) {
        window.__lenis.scrollTo(targetY, {
          duration: 0.68,
          easing: (t) => 1 - Math.pow(1 - t, 3),
        });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    },
    [getTrackMetrics, totalSlides, totalTransitions]
  );

  const openLightbox = useCallback((idx) => {
    setLightboxIdx(idx);
    setIsZoomed(false);
    setPan({ x: 0, y: 0 });
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxIdx(null);
    setIsZoomed(false);
    setPan({ x: 0, y: 0 });
  }, []);

  const stepLightbox = useCallback(
    (delta) => {
      setLightboxIdx((prev) => {
        if (prev === null) return null;
        const next = Math.max(0, Math.min(totalSlides - 1, prev + delta));
        if (next !== prev) {
          setIsZoomed(false);
          setPan({ x: 0, y: 0 });
        }
        return next;
      });
    },
    [totalSlides]
  );

  const toggleLightboxZoom = useCallback((e) => {
    e.stopPropagation();
    setIsZoomed((prev) => {
      if (prev) setPan({ x: 0, y: 0 });
      return !prev;
    });
  }, []);

  const handleLightboxPointerMove = useCallback(
    (e) => {
      if (!isZoomed) return;
      const rect = e.currentTarget.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      // Pan within ±18.5% so all edges of the 1.6x zoomed slide are cleanly reachable
      setPan({
        x: Math.max(-18.5, Math.min(18.5, -nx * 37)),
        y: Math.max(-18.5, Math.min(18.5, -ny * 37)),
      });
    },
    [isZoomed]
  );

  useEffect(() => {
    lightboxOpenRef.current = lightboxIdx !== null;
  }, [lightboxIdx]);

  // Lock page scroll + bind lightbox keyboard navigation
  useEffect(() => {
    if (lightboxIdx === null) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.__lenis?.stop?.();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepLightbox(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepLightbox(1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.__lenis?.start?.();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIdx, closeLightbox, stepLightbox]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    window.__lenis?.scrollTo?.(0, { immediate: true });
    activeIdxRef.current = 0;
    setActiveIdx(0);
    setLightboxIdx(null);
    setIsZoomed(false);
    setPan({ x: 0, y: 0 });
  }, [project.slug]);

  // Frame-locked GSAP ticker engine: cascading per-layer inertia + fluid 3D peel-away arc
  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage || !totalSlides) return undefined;

    const mobileQuery = window.matchMedia(
      '(max-width: 1080px), (hover: none) and (pointer: coarse) and (max-width: 1366px)'
    );
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let masterProg = 0;
    const cardProgs = new Float32Array(totalSlides);
    let smoothEnterPx = 0;
    let smoothVel = 0;
    let smoothDwell = 0;

    const clearMobileStyles = () => {
      const slots = slotRefs.current;
      const veils = veilRefs.current;
      stage.style.transform = '';
      if (railRef.current) railRef.current.classList.remove('is-visible');
      for (let i = 0; i < totalSlides; i++) {
        if (slots[i]) {
          slots[i].style.transform = '';
          slots[i].style.opacity = '';
          slots[i].style.pointerEvents = '';
        }
        if (veils[i]) veils[i].style.opacity = '0';
      }
    };

    const stepEngine = (immediate = false) => {
      if (mobileQuery.matches) {
        clearMobileStyles();
        return;
      }

      const slots = slotRefs.current;
      const veils = veilRefs.current;
      const prefersReduced = reducedMotionQuery.matches;
      const dtRatio = Math.min(2.5, gsap.ticker.deltaRatio(60));

      const { vh, maxScroll, activeRange } = getTrackMetrics();
      const trackRect = track.getBoundingClientRect();
      const scrolled = -trackRect.top;

      const rail = railRef.current;
      if (rail) {
        const showRail = scrolled >= -2;
        rail.classList.toggle('is-visible', showRail);
      }

      // Bulletproof transform-pinned stage synced frame-for-frame with Lenis on gsap.ticker
      const pinnedY = clamp(scrolled, 0, maxScroll);
      stage.style.transform = `translate3d(0px, ${pinnedY.toFixed(2)}px, 0px)`;

      // Pull Card 1 gently up toward the intro at scroll=0, then glide to dead-center when pinned
      const enterRatio = clamp(trackRect.top / Math.max(180, vh * 0.3), 0, 1);
      const targetEnterPx = -enterRatio * Math.min(96, vh * 0.11);
      // Lenis already smooths scroll — keep enter offset frame-accurate so it never lags behind peel
      smoothEnterPx = targetEnterPx;
      const targetNorm = clamp(scrolled / activeRange, 0, 1);

      const segFloat = targetNorm * totalTransitions;
      const currentSeg = Math.min(totalTransitions - 1, Math.floor(segFloat));
      const localP = segFloat >= totalTransitions ? 1 : segFloat - currentSeg;

      const targetDwell = segFloat >= totalTransitions ? 0 : clamp(localP / HOLD_FRAC, 0, 1);
      const targetPeel =
        segFloat >= totalTransitions
          ? 1
          : localP <= HOLD_FRAC
            ? 0
            : easePeel((localP - HOLD_FRAC) / (1 - HOLD_FRAC));
      const targetEffective = segFloat >= totalTransitions ? totalTransitions : currentSeg + targetPeel;

      if (immediate || prefersReduced) {
        masterProg = targetEffective;
        cardProgs.fill(targetEffective);
        smoothDwell = 0;
        smoothVel = 0;
      } else {
        const prevMaster = masterProg;
        masterProg += (targetEffective - masterProg) * (1 - Math.pow(1 - 0.22, dtRatio));
        const instVel = (masterProg - prevMaster) / Math.max(0.25, dtRatio);
        smoothVel += (instVel - smoothVel) * (1 - Math.pow(1 - 0.18, dtRatio));
        smoothDwell += (targetDwell - smoothDwell) * (1 - Math.pow(1 - 0.24, dtRatio));

        const leadFloor = Math.floor(masterProg);
        for (let i = 0; i < totalSlides; i++) {
          const depth = Math.max(0, i - leadFloor);
          const scrollingUp = masterProg < cardProgs[i];
          const layerAlpha = scrollingUp
            ? 0.24
            : depth === 0
              ? 0.24
              : depth === 1
                ? 0.155
                : depth === 2
                  ? 0.12
                  : 0.095;
          cardProgs[i] += (masterProg - cardProgs[i]) * (1 - Math.pow(1 - layerAlpha, dtRatio));
          // Enforce strict stack ordering so card i can NEVER overtake or peek above card i-1
          if (i > 0 && cardProgs[i] > cardProgs[i - 1]) {
            cardProgs[i] = cardProgs[i - 1];
          }
        }
      }

      const frontVelX = prefersReduced ? 0 : clamp(smoothVel * 10, -2.5, 2.5);
      const peelVelX = prefersReduced ? 0 : clamp(smoothVel * 22, -4.5, 4.5);
      const peelVelZ = prefersReduced ? 0 : clamp(smoothVel * 6, -1.2, 1.2);

      for (let i = 0; i < totalSlides; i++) {
        const slot = slots[i];
        const veil = veils[i];
        if (!slot) continue;

        const delta = i - cardProgs[i];

        if (delta <= -1) {
          const rot = prefersReduced ? 0 : 17;
          const exitY = -1.14 * vh - 10;
          slot.style.transform = `translate3d(0px, ${exitY.toFixed(1)}px, 0px) scale(0.945) rotateX(${rot}deg)`;
          slot.style.opacity = '0';
          slot.style.pointerEvents = 'none';
          if (veil) veil.style.opacity = '0';
        } else if (delta < 0) {
          const p = -delta;
          // Continuous exit trajectory starting from dwell anticipation (-10px, +10px Z, +1.6deg, 1.005 scale)
          const exitY = -(1.14 * vh) * Math.pow(p, 1.06) - 10 * (1 - p * 0.2) + smoothEnterPx * (1 - p);
          const zPx = prefersReduced ? 0 : 10 * (1 - p) + Math.sin(p * Math.PI) * 56;
          const velBlendX = frontVelX + (peelVelX - frontVelX) * Math.min(1, p * 3);
          const sideSign = i % 2 === 0 ? 1 : -1;
          const rotX = prefersReduced
            ? 0
            : 1.6 + 15.4 * Math.pow(p, 0.92) + velBlendX * (1 - p * 0.5);
          const rotZ = prefersReduced ? 0 : peelVelZ * sideSign * Math.sin(p * Math.PI);
          const scale = 1 + 0.005 * (1 - Math.min(1, p * 5)) - 0.055 * p;
          const opacity = p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.28) : 1;

          slot.style.transform = `translate3d(0px, ${exitY.toFixed(1)}px, ${zPx.toFixed(1)}px) scale(${scale.toFixed(4)}) rotateX(${rotX.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg)`;
          slot.style.opacity = opacity.toFixed(3);
          slot.style.pointerEvents = p > 0.22 ? 'none' : 'auto';
          if (veil) veil.style.opacity = '0';
        } else {
          const visualDelta = Math.min(delta, 3.2);
          // Subtle anticipation breath on active front card only so scroll feels tactile immediately
          const frontWeight = delta < 0.08 ? 1 - delta / 0.08 : 0;
          const breath = prefersReduced ? 0 : easeOutSine(smoothDwell) * frontWeight;
          const dwellY = -10 * breath;
          const dwellZ = 10 * breath;
          const dwellRotX = 1.6 * breath + frontVelX * frontWeight;
          const dwellScale = 1 + 0.005 * breath;

          const scale = (1 - 0.046 * visualDelta) * dwellScale;
          const tyPx = 20 * visualDelta + smoothEnterPx + dwellY;
          const zPx = prefersReduced ? 0 : -36 * visualDelta + dwellZ;
          const rotX = prefersReduced ? 0 : -3.2 * Math.min(visualDelta, 1.5) + dwellRotX;
          const opacity = delta > 3.2 ? Math.max(0, 1 - (delta - 3.2)) : 1;
          const veilOpacity = Math.min(0.22, visualDelta * 0.07);

          slot.style.transform = `translate3d(0px, ${tyPx.toFixed(1)}px, ${zPx.toFixed(1)}px) scale(${scale.toFixed(4)}) rotateX(${rotX.toFixed(2)}deg)`;
          slot.style.opacity = opacity.toFixed(3);
          slot.style.pointerEvents = delta < 0.15 ? 'auto' : 'none';
          if (veil) veil.style.opacity = veilOpacity.toFixed(3);
        }
      }

      const nextActive = Math.max(0, Math.min(totalSlides - 1, Math.round(masterProg)));
      if (nextActive !== activeIdxRef.current) {
        activeIdxRef.current = nextActive;
        setActiveIdx(nextActive);
      }
    };

    const tick = () => stepEngine(false);
    const syncImmediate = () => stepEngine(true);

    const onKeyDown = (e) => {
      if (mobileQuery.matches || lightboxOpenRef.current) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const rect = track.getBoundingClientRect();
      const inDeck = rect.top <= window.innerHeight * 0.5 && rect.bottom >= window.innerHeight * 0.5;
      if (!inDeck) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown') {
        if (activeIdxRef.current < totalSlides - 1) {
          e.preventDefault();
          jumpToSlide(activeIdxRef.current + 1);
        }
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
        if (activeIdxRef.current > 0) {
          e.preventDefault();
          jumpToSlide(activeIdxRef.current - 1);
        }
      }
    };

    syncImmediate();
    gsap.ticker.add(tick);
    window.addEventListener('resize', syncImmediate, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    if (mobileQuery.addEventListener) {
      mobileQuery.addEventListener('change', syncImmediate);
    }

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener('resize', syncImmediate);
      window.removeEventListener('keydown', onKeyDown);
      if (mobileQuery.removeEventListener) {
        mobileQuery.removeEventListener('change', syncImmediate);
      }
    };
  }, [getTrackMetrics, jumpToSlide, totalSlides, totalTransitions]);

  const headingText = (project.deckHeadline || project.title).replace(/\s*—\s*/g, ': ');
  const readTimeLabel = (project.readTime || '~4 min read').toUpperCase();
  const activeLightboxSlide = lightboxIdx !== null ? slides[lightboxIdx] : null;

  return (
    <div className="sdeck-page">
      {/* Intro Header */}
      <header className="sdeck-intro">
        <div className="sdeck-intro-top">
          <Link
            to="/work"
            className="sdeck-back-btn"
            data-cta-cursor=""
            aria-label="Back to work gallery"
          >
            <svg
              className="sdeck-back-chevron"
              viewBox="0 0 10 16"
              width="10"
              height="16"
              fill="none"
              aria-hidden="true"
            >
              <polyline
                points="8.5,1.5 2,8 8.5,14.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
            </svg>
            <span className="sdeck-back-label" aria-hidden="true">
              back to work gallery
            </span>
          </Link>
          <span className="sdeck-read-time sdeck-read-time--top">{readTimeLabel}</span>
        </div>

        <div className="sdeck-heading-row">
          <div className="sdeck-heading-wrap">
            <PixelHeading
              id="sdeck-heading"
              text={headingText}
              align="left"
              className="sdeck-pixel-heading"
            />
          </div>
          <div className="sdeck-heading-actions">
            {project.liveDemo?.url && (
              <a
                href={project.liveDemo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="sdeck-proto-btn"
                style={{ '--proto-accent': project.accentHex || '#1CC29F' }}
                data-cta-cursor=""
              >
                <span className="sdeck-proto-dot" aria-hidden="true" />
                <span className="sdeck-proto-label-desktop">
                  {project.liveDemo.ctaLabel || 'VIEW PROTOTYPE ↗'}
                </span>
                <span className="sdeck-proto-label-mobile">PROTOTYPE ↗</span>
              </a>
            )}
            <span className="sdeck-read-time sdeck-read-time--mobile">{readTimeLabel}</span>
          </div>
        </div>

        <p className="sdeck-subtitle">{project.deckSubtitle || project.introParagraph}</p>
        <p className="sdeck-mobile-hint">tap any slide to zoom</p>
      </header>

      {/* 3D Reverse-Stacked Peel-Away Slide Track */}
      <main
        ref={trackRef}
        className="sdeck-track"
        style={{ height: `${trackHeightVh}vh` }}
        aria-label={`${project.title} interactive slide deck`}
      >
        <div ref={stageRef} className="sdeck-stage">
          {/* Minimal Right-Edge Vertical Scroll Progress Rail */}
          <aside ref={railRef} className="sdeck-rail" aria-label="Slide navigation">
            {slides.map((slide, idx) => (
              <button
                key={slide.index}
                type="button"
                className={`sdeck-rail-tick ${idx === activeIdx ? 'is-active' : ''}`}
                data-label={`${slide.index} ${slide.label}`}
                aria-label={`Jump to slide ${slide.index}: ${slide.label}`}
                aria-current={idx === activeIdx ? 'step' : undefined}
                data-cta-cursor=""
                onClick={() => jumpToSlide(idx)}
              />
            ))}
          </aside>

          {slides.map((slide, idx) => (
            <section
              key={slide.index}
              ref={(el) => {
                slotRefs.current[idx] = el;
              }}
              className="sdeck-slot"
              style={{ zIndex: totalSlides - idx }}
              aria-label={`Slide ${slide.index}: ${slide.label}`}
            >
              <article
                className="sdeck-card"
                role="button"
                tabIndex={idx === activeIdx ? 0 : -1}
                data-cta-cursor=""
                aria-label={`Zoom slide ${slide.index}: ${slide.label}`}
                onClick={() => openLightbox(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openLightbox(idx);
                  }
                }}
              >
                <div
                  ref={(el) => {
                    veilRefs.current[idx] = el;
                  }}
                  className="sdeck-card__veil"
                  aria-hidden="true"
                />
                <div className="sdeck-slide-media">
                  <img
                    src={slide.src}
                    alt={`${project.title}: Slide ${slide.index} (${slide.label})`}
                    className="sdeck-slide-img"
                    loading={idx < 2 ? 'eager' : 'lazy'}
                    decoding="async"
                  />
                </div>
              </article>
            </section>
          ))}
        </div>
      </main>

      {/* Closing Band: Clean Navigation */}
      <section className="sdeck-closing">
        <div className="sdeck-closing-nav">
          <VikiLink to="/work" label="← ALL WORK" srLabel="Back to all work" />
          {nextProject && nextProject.slug !== project.slug && (
            <VikiLink
              to={`/work/${nextProject.slug}`}
              label={`UP NEXT: ${nextProject.title.toUpperCase()} →`}
              srLabel={`Next case study: ${nextProject.title}`}
            />
          )}
        </div>
      </section>

      {/* Fullscreen Click-to-Zoom Lightbox (portaled to body to escape SiteShell transform) */}
      {activeLightboxSlide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="sdeck-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`Slide ${activeLightboxSlide.index}: ${activeLightboxSlide.label}`}
            onClick={closeLightbox}
          >
            <div className="sdeck-lightbox-bar" onClick={(e) => e.stopPropagation()}>
              <span className="sdeck-lightbox-meta">
                {activeLightboxSlide.index} / {String(totalSlides).padStart(2, '0')} ·{' '}
                {activeLightboxSlide.label}
              </span>
              <div className="sdeck-lightbox-actions">
                <span className="sdeck-lightbox-hint">
                  {isZoomed ? '1.6× · MOVE TO PAN · CLICK TO RESET' : 'CLICK SLIDE TO ZOOM 1.6×'}
                </span>
                <button
                  type="button"
                  className="sdeck-lightbox-close"
                  onClick={closeLightbox}
                  aria-label="Close slide lightbox"
                >
                  × Close
                </button>
              </div>
            </div>

            <button
              type="button"
              className="sdeck-lightbox-arrow sdeck-lightbox-arrow--prev"
              onClick={(e) => {
                e.stopPropagation();
                stepLightbox(-1);
              }}
              disabled={lightboxIdx === 0}
              aria-label="Previous slide"
            >
              ←
            </button>

            <div
              className={`sdeck-lightbox-viewport ${isZoomed ? 'is-zoomed' : ''}`}
              onClick={toggleLightboxZoom}
              onPointerMove={handleLightboxPointerMove}
              onTouchStart={(e) => {
                if (isZoomed || !e.touches?.length) {
                  touchStartXRef.current = null;
                  return;
                }
                touchStartXRef.current = e.touches[0].clientX;
              }}
              onTouchEnd={(e) => {
                if (isZoomed || touchStartXRef.current === null || !e.changedTouches?.length) {
                  touchStartXRef.current = null;
                  return;
                }
                const dx = e.changedTouches[0].clientX - touchStartXRef.current;
                touchStartXRef.current = null;
                if (Math.abs(dx) >= 42) {
                  e.stopPropagation();
                  stepLightbox(dx < 0 ? 1 : -1);
                }
              }}
              data-no-cta-cursor=""
            >
              <img
                src={activeLightboxSlide.src}
                alt={`${project.title}: Slide ${activeLightboxSlide.index} (${activeLightboxSlide.label})`}
                className="sdeck-lightbox-img"
                style={{
                  transform: isZoomed
                    ? `translate3d(${pan.x.toFixed(2)}%, ${pan.y.toFixed(2)}%, 0) scale(1.6)`
                    : 'translate3d(0%, 0%, 0) scale(1)',
                }}
              />
            </div>

            <button
              type="button"
              className="sdeck-lightbox-arrow sdeck-lightbox-arrow--next"
              onClick={(e) => {
                e.stopPropagation();
                stepLightbox(1);
              }}
              disabled={lightboxIdx === totalSlides - 1}
              aria-label="Next slide"
            >
              →
            </button>
          </div>,
          document.body
        )}
    </div>
  );
}
