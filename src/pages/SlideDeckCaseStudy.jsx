import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { portfolioData } from '../data/portfolio';
import VikiLink from '../components/VikiLink';
import PixelHeading from '../components/PixelHeading';
import '../styles/slide-deck.css';

const HOLD_FRAC = 0.34;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Reusable 3D Reverse-Stacked Peel-Away Slide Deck Case Study
 * Driven by GSAP quickTo smooth scrubbed interpolation over a transform-pinned stage,
 * with PixelHeading intro, minimal right-edge progress rail, and click-to-zoom lightbox.
 */
export default function SlideDeckCaseStudy({ project }) {
  const slides = project?.slides || [];
  const totalSlides = slides.length;
  const totalTransitions = Math.max(1, totalSlides - 1);

  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const slotRefs = useRef([]);
  const veilRefs = useRef([]);
  const activeIdxRef = useRef(0);
  const lightboxOpenRef = useRef(false);

  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const projects = portfolioData.projects || [];
  const currentIdx = projects.findIndex((p) => p.slug === project.slug);
  const nextProject = projects[(currentIdx + 1) % projects.length];

  // Dynamic track height (~72vh per slide transition + stage + final hold)
  const trackHeightVh = Math.max(240, Math.round(totalTransitions * 72 + 145));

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
      const isMobile = window.matchMedia('(max-width: 860px)').matches;
      if (isMobile) {
        const el = slotRefs.current[clamped];
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      const track = trackRef.current;
      if (!track) return;
      const trackAbsTop = track.getBoundingClientRect().top + window.scrollY;
      const { activeRange } = getTrackMetrics();
      const holdOffset = clamped < totalTransitions ? (HOLD_FRAC * 0.35) / totalTransitions : 0.02;
      const targetFrac = Math.min(1, clamped / totalTransitions + holdOffset);
      const targetY = trackAbsTop + targetFrac * activeRange;
      if (window.__lenis?.scrollTo) {
        window.__lenis.scrollTo(targetY, { duration: 0.75 });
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

  // GSAP-driven 3D reverse-stacked peel-away scroll engine
  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage || !totalSlides) return undefined;

    const mobileQuery = window.matchMedia('(max-width: 860px)');
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const proxy = { norm: 0, enterOffsetPx: 0 };

    const renderCards = () => {
      if (mobileQuery.matches) return;
      const slots = slotRefs.current;
      const veils = veilRefs.current;
      const vh = window.innerHeight || 900;
      const prefersReduced = reducedMotionQuery.matches;

      const segFloat = proxy.norm * totalTransitions;
      const currentSeg = Math.min(totalTransitions - 1, Math.floor(segFloat));
      const localP = segFloat >= totalTransitions ? 1 : segFloat - currentSeg;

      let peelP = 0;
      if (segFloat >= totalTransitions) {
        peelP = 1;
      } else if (localP > HOLD_FRAC) {
        peelP = easeInOutCubic((localP - HOLD_FRAC) / (1 - HOLD_FRAC));
      }

      const effectiveProgress =
        segFloat >= totalTransitions ? totalTransitions : currentSeg + peelP;

      for (let i = 0; i < totalSlides; i++) {
        const slot = slots[i];
        const veil = veils[i];
        if (!slot) continue;

        const delta = i - effectiveProgress;

        if (delta <= -1) {
          const rot = prefersReduced ? 0 : 12;
          const exitY = -1.18 * vh;
          slot.style.transform = `translate3d(0px, ${exitY.toFixed(1)}px, 0px) rotateX(${rot}deg)`;
          slot.style.opacity = '0';
          slot.style.pointerEvents = 'none';
          if (veil) veil.style.opacity = '0';
        } else if (delta < 0) {
          const p = -delta;
          const exitY = -1.18 * vh * p;
          const rot = prefersReduced ? 0 : 12 * p;
          const opacity = p > 0.78 ? Math.max(0, 1 - (p - 0.78) / 0.22) : 1;
          slot.style.transform = `translate3d(0px, ${exitY.toFixed(1)}px, 0px) rotateX(${rot.toFixed(2)}deg)`;
          slot.style.opacity = opacity.toFixed(3);
          slot.style.pointerEvents = p > 0.25 ? 'none' : 'auto';
          if (veil) veil.style.opacity = '0';
        } else {
          // Cap visual depth peek to 3 slots behind active card for crisp stack silhouette
          const visualDelta = Math.min(delta, 3.2);
          const scale = 1 - 0.042 * visualDelta;
          const tyPx = 18 * visualDelta + proxy.enterOffsetPx;
          const opacity = delta > 3.2 ? Math.max(0, 1 - (delta - 3.2)) : 1;
          const veilOpacity = Math.min(0.24, visualDelta * 0.075);
          slot.style.transform = `translate3d(0px, ${tyPx.toFixed(1)}px, 0px) scale(${scale.toFixed(4)}) rotateX(0deg)`;
          slot.style.opacity = opacity.toFixed(3);
          slot.style.pointerEvents = delta < 0.15 ? 'auto' : 'none';
          if (veil) veil.style.opacity = veilOpacity.toFixed(3);
        }
      }

      const nextActive = Math.max(0, Math.min(totalSlides - 1, Math.round(effectiveProgress)));
      if (nextActive !== activeIdxRef.current) {
        activeIdxRef.current = nextActive;
        setActiveIdx(nextActive);
      }
    };

    const quickNorm = gsap.quickTo(proxy, 'norm', {
      duration: 0.42,
      ease: 'power3.out',
      onUpdate: renderCards,
    });

    const quickEnter = gsap.quickTo(proxy, 'enterOffsetPx', {
      duration: 0.35,
      ease: 'power2.out',
      onUpdate: renderCards,
    });

    const syncScroll = (immediate = false) => {
      const slots = slotRefs.current;
      const veils = veilRefs.current;

      if (mobileQuery.matches) {
        gsap.killTweensOf(proxy);
        stage.style.transform = '';
        for (let i = 0; i < totalSlides; i++) {
          if (slots[i]) {
            slots[i].style.transform = '';
            slots[i].style.opacity = '';
            slots[i].style.pointerEvents = '';
          }
          if (veils[i]) veils[i].style.opacity = '0';
        }
        return;
      }

      const { vh, maxScroll, activeRange } = getTrackMetrics();
      const trackRect = track.getBoundingClientRect();
      const scrolled = -trackRect.top;

      // Bulletproof transform-pinned stage (immune to SiteShell transform context)
      const pinnedY = Math.max(0, Math.min(maxScroll, scrolled));
      stage.style.transform = `translate3d(0px, ${pinnedY.toFixed(1)}px, 0px)`;

      // Pull Card 1 gently up toward the intro at scroll=0, then glide to dead-center when pinned
      const enterRatio = Math.max(0, Math.min(1, trackRect.top / Math.max(180, vh * 0.32)));
      const targetEnterPx = -enterRatio * Math.min(108, vh * 0.12);
      const targetNorm = Math.max(0, Math.min(1, scrolled / activeRange));

      if (immediate || reducedMotionQuery.matches) {
        gsap.killTweensOf(proxy);
        proxy.norm = targetNorm;
        proxy.enterOffsetPx = targetEnterPx;
        renderCards();
      } else {
        quickNorm(targetNorm);
        quickEnter(targetEnterPx);
      }
    };

    const onScroll = () => syncScroll(false);
    const onResize = () => syncScroll(true);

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

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    if (mobileQuery.addEventListener) {
      mobileQuery.addEventListener('change', onResize);
    }
    syncScroll(true);

    return () => {
      gsap.killTweensOf(proxy);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      if (mobileQuery.removeEventListener) {
        mobileQuery.removeEventListener('change', onResize);
      }
    };
  }, [getTrackMetrics, jumpToSlide, totalSlides, totalTransitions]);

  const headingText = (project.deckHeadline || project.title).replace(/\s*—\s*/g, ': ');
  const readTimeLabel = (project.readTime || '~4 min read').toUpperCase();
  const pmFocusLabel = (project.pmFocus || 'Retention & Habit Loops').toUpperCase();
  const activeLightboxSlide = lightboxIdx !== null ? slides[lightboxIdx] : null;

  return (
    <div className="sdeck-page">
      {/* Intro Header */}
      <header className="sdeck-intro">
        <div className="sdeck-intro-top">
          <VikiLink
            to="/work"
            label="← BACK TO WORK GALLERY"
            srLabel="Back to Work gallery"
            className="sdeck-back-link"
          />
          <span className="sdeck-read-time">{readTimeLabel}</span>
        </div>

        <p className="sdeck-eyebrow">
          <span className="sdeck-eyebrow-kicker">PM FOCUS</span>
          <span className="sdeck-eyebrow-sep" aria-hidden="true">
            ·
          </span>
          <span className="sdeck-eyebrow-topic">{pmFocusLabel}</span>
        </p>

        <div className="sdeck-heading-row">
          <div className="sdeck-heading-wrap">
            <PixelHeading
              id="sdeck-heading"
              text={headingText}
              align="left"
              className="sdeck-pixel-heading"
            />
          </div>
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
              <span>{project.liveDemo.ctaLabel || 'VIEW PROTOTYPE ↗'}</span>
            </a>
          )}
        </div>

        <p className="sdeck-subtitle">{project.deckSubtitle || project.introParagraph}</p>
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
          <aside className="sdeck-rail" aria-label="Slide navigation">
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
                    alt={`${project.title} — Slide ${slide.index}: ${slide.label}`}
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
              data-no-cta-cursor=""
            >
              <img
                src={activeLightboxSlide.src}
                alt={`${project.title} — Slide ${activeLightboxSlide.index}: ${activeLightboxSlide.label}`}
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
