import { useEffect, useRef, useState } from 'react';
import { portfolioData } from '../data/portfolio';
import VikiLink from '../components/VikiLink';
import CaseStudyRating from '../components/CaseStudyRating';
import '../styles/slide-deck.css';

const HOLD_FRAC = 0.34;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Reusable 3D Reverse-Stacked Peel-Away Slide Deck Case Study
 * Renders ordered PNG/PDF slides inside Riya's Warm Humanist Studio frame
 * over the live AmbientPixelCanvas background.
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

  const [activeIdx, setActiveIdx] = useState(0);

  const projects = portfolioData.projects || [];
  const currentIdx = projects.findIndex((p) => p.slug === project.slug);
  const nextProject = projects[(currentIdx + 1) % projects.length];

  // Dynamic track height (~72vh per slide transition + stage + final hold)
  const trackHeightVh = Math.max(240, Math.round(totalTransitions * 72 + 145));

  const getTrackMetrics = () => {
    const track = trackRef.current;
    const vh = window.innerHeight || 900;
    const trackH = track ? track.offsetHeight : vh * 3;
    const maxScroll = Math.max(1, trackH - vh);
    const finalHold = maxScroll * 0.12;
    const activeRange = Math.max(1, maxScroll - finalHold);
    return { vh, maxScroll, activeRange };
  };

  const jumpToSlide = (idx) => {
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
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    window.__lenis?.scrollTo?.(0, { immediate: true });
    activeIdxRef.current = 0;
    setActiveIdx(0);
  }, [project.slug]);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage || !totalSlides) return undefined;

    const mobileQuery = window.matchMedia('(max-width: 860px)');
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let ticking = false;

    const updateDeck = () => {
      ticking = false;
      const slots = slotRefs.current;
      const veils = veilRefs.current;

      if (mobileQuery.matches) {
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
      const prefersReduced = reducedMotionQuery.matches;

      // Immune to SiteShell transform context: translate stage down by exact clamped scroll
      const pinnedY = Math.max(0, Math.min(maxScroll, scrolled));
      stage.style.transform = `translate3d(0px, ${pinnedY.toFixed(1)}px, 0px)`;

      // Smooth pure-px entrance glide as user scrolls past the heading
      const enterRatio = Math.max(0, Math.min(1, trackRect.top / (vh * 0.6)));
      const enterOffsetPx = enterRatio * vh * 0.08;

      const norm = Math.max(0, Math.min(1, scrolled / activeRange));
      const segFloat = norm * totalTransitions;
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
          const tyPx = 18 * visualDelta + enterOffsetPx;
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

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateDeck);
      }
    };

    const onKeyDown = (e) => {
      if (mobileQuery.matches) return;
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
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    if (mobileQuery.addEventListener) {
      mobileQuery.addEventListener('change', onScroll);
    }
    updateDeck();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('keydown', onKeyDown);
      if (mobileQuery.removeEventListener) {
        mobileQuery.removeEventListener('change', onScroll);
      }
    };
  }, [totalSlides, totalTransitions]);

  const headlineParts = (project.deckHeadline || project.title).split('—');

  return (
    <div className="sdeck-page">
      {/* Intro Header */}
      <header className="sdeck-intro">
        <div className="sdeck-intro-top">
          <VikiLink to="/work" label="← BACK TO WORK" srLabel="Back to Work gallery" />
          <span className="sdeck-meta-item" style={{ fontFamily: 'var(--font-code)', fontSize: '11px', color: 'var(--rd-ink-soft)', letterSpacing: '0.08em' }}>
            {String(activeIdx + 1).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')} SLIDES
          </span>
        </div>

        <div className="sdeck-meta-strip">
          {(project.metadata || []).map((m, idx) => (
            <span key={m.label} className="sdeck-meta-item">
              {idx > 0 && <span className="sdeck-meta-sep" aria-hidden="true" />}
              <span>
                {m.label}: {m.value}
              </span>
            </span>
          ))}
        </div>

        <div className="sdeck-title-row">
          <div>
            <h1 className="sdeck-title">
              {headlineParts.length > 1 ? (
                <>
                  {headlineParts[0].trim()} — <em>{headlineParts.slice(1).join('—').trim()}</em>
                </>
              ) : (
                project.deckHeadline || project.title
              )}
            </h1>
            <p className="sdeck-subtitle">{project.deckSubtitle || project.introParagraph}</p>
          </div>
          <p className="sdeck-hand-cue">scroll to peel through {totalSlides} slides ↓</p>
        </div>
      </header>

      {/* 3D Reverse-Stacked Peel-Away Slide Track */}
      <main
        ref={trackRef}
        className="sdeck-track"
        style={{ height: `${trackHeightVh}vh` }}
        aria-label={`${project.title} interactive slide deck`}
      >
        <div ref={stageRef} className="sdeck-stage">
          {/* Right-Edge Vertical Scroll Progress Rail */}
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
              <article className="sdeck-card">
                <div
                  ref={(el) => {
                    veilRefs.current[idx] = el;
                  }}
                  className="sdeck-card__veil"
                  aria-hidden="true"
                />
                <div className="sdeck-card-bar">
                  <div className="sdeck-card-bar-left">
                    <span className="sdeck-card-dot" aria-hidden="true" />
                    <span className="sdeck-card-chapter">{slide.label}</span>
                    {slide.caption && <span className="sdeck-card-caption">— {slide.caption}</span>}
                  </div>
                  <span className="sdeck-card-index">
                    ({slide.index} / {String(totalSlides).padStart(2, '0')})
                  </span>
                </div>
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

      {/* Closing Band: Rating + Next Case Study */}
      <section className="sdeck-closing">
        <CaseStudyRating slug={project.slug} title={project.title} />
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
    </div>
  );
}
