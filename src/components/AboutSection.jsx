import { useEffect, useRef, useState } from 'react';
import { portfolioData } from '../data/portfolio';
import VikiLink from './VikiLink';

const LEFT_TILTS = ['-1.5deg', '1.3deg', '-1.2deg'];
const RIGHT_TILTS = ['1.4deg', '-1.4deg', '1.2deg'];

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function PhotoGarland({ items, offset, tilts, onSelect, label, spineRef, registerCard, side }) {
  return (
    <div className={`ab-garland-track ab-garland-track--${side}`}>
      <span className="ab-garland-anchor" aria-hidden="true" />
      <div ref={spineRef} className="ab-garland-spine" aria-label={label}>
        {items.map((photo, idx) => {
          const globalIdx = offset + idx;
          return (
            <div key={photo.caption} className="ab-garland-unit">
              <span
                className={`ab-garland-thread ${idx === 0 ? 'ab-garland-thread--lead' : ''}`}
                aria-hidden="true"
              />
              <button
                ref={(el) => registerCard(globalIdx, el)}
                type="button"
                className="ab-garland-card"
                style={{ '--tilt': tilts[idx % tilts.length] }}
                onClick={() => onSelect(globalIdx)}
                aria-label={`View photo: ${photo.caption}`}
              >
                <figure className="ab-garland-mat">
                  <div className="ab-garland-frame">
                    <img
                      src={photo.image}
                      alt={photo.caption}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                    />
                  </div>
                  <figcaption className="ab-photo-cap">
                    <span className="ab-photo-tag">{photo.tag}</span>
                    <span className="ab-photo-text">{photo.caption}</span>
                  </figcaption>
                </figure>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * AboutSection (Menu 04):
 * Balanced 3-column editorial composition over moving pixels:
 * - Left & right columns: beaded vertical garlands attached directly to the header hairline,
 *   with differential vertical scroll parallax and damped pendulum sway
 * - Center column (sticky on desktop): personal narrative + minimal say hi CTA
 */
export default function AboutSection() {
  const { aboutSection, site } = portfolioData;
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const leftSpineRef = useRef(null);
  const rightSpineRef = useRef(null);
  const cardRefs = useRef([]);

  const photos = aboutSection.polaroids || [];
  const leftPhotos = photos.slice(0, 3);
  const rightPhotos = photos.slice(3, 6);
  const activePhoto = selectedPhotoIdx !== null ? photos[selectedPhotoIdx] : null;

  const registerCard = (index, el) => {
    cardRefs.current[index] = el;
  };

  // Scroll-driven differential parallax + damped pendulum sway on hanging photo cards
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) return undefined;

    let rafId = 0;
    let running = false;
    let lastScrollY = Math.max(0, window.scrollY);
    let lastTime = performance.now();
    let smoothLeftY = 0;
    let smoothRightY = 0;
    let swayAngle = 0;
    let swayVel = 0;

    const resetTransforms = () => {
      if (leftSpineRef.current) leftSpineRef.current.style.transform = '';
      if (rightSpineRef.current) rightSpineRef.current.style.transform = '';
      cardRefs.current.forEach((card) => {
        if (card) card.style.setProperty('--sway', '0deg');
      });
    };

    const tick = (now) => {
      if (window.innerWidth <= 1080) {
        resetTransforms();
        running = false;
        rafId = 0;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const sy = Math.max(0, window.scrollY);
      const deltaY = sy - lastScrollY;
      const vy = deltaY / dt;
      lastScrollY = sy;

      // Differential upward drift: left glides gently, right moves slightly faster
      const targetLeftY = -Math.min(72, sy * 0.055);
      const targetRightY = -Math.min(138, sy * 0.115);

      const lerp = 1 - Math.exp(-10 * dt);
      smoothLeftY += (targetLeftY - smoothLeftY) * lerp;
      smoothRightY += (targetRightY - smoothRightY) * lerp;

      // Damped pendulum spring proportional to scroll velocity (±2.2deg)
      const targetSway = clamp(vy * 0.0014, -2.2, 2.2);
      const stiffness = 38;
      const damping = 7.5;
      const accel = (targetSway - swayAngle) * stiffness - swayVel * damping;
      swayVel += accel * dt;
      swayAngle = clamp(swayAngle + swayVel * dt, -2.4, 2.4);

      if (leftSpineRef.current) {
        leftSpineRef.current.style.transform = `translate3d(0, ${smoothLeftY.toFixed(2)}px, 0)`;
      }
      if (rightSpineRef.current) {
        rightSpineRef.current.style.transform = `translate3d(0, ${smoothRightY.toFixed(2)}px, 0)`;
      }

      for (let i = 0; i < cardRefs.current.length; i += 1) {
        const card = cardRefs.current[i];
        if (!card) continue;
        const sideSign = i < 3 ? 1 : -1;
        const phase = (i % 2 === 0 ? 1 : -1) * sideSign;
        card.style.setProperty('--sway', `${(swayAngle * phase).toFixed(3)}deg`);
      }

      const settled =
        Math.abs(targetLeftY - smoothLeftY) < 0.05 &&
        Math.abs(targetRightY - smoothRightY) < 0.05 &&
        Math.abs(swayAngle) < 0.01 &&
        Math.abs(swayVel) < 0.01 &&
        Math.abs(deltaY) < 0.01;

      if (settled) {
        running = false;
        rafId = 0;
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (running) return;
      running = true;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    wake();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake, { passive: true });

    return () => {
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
      if (rafId) window.cancelAnimationFrame(rafId);
      resetTransforms();
    };
  }, []);

  useEffect(() => {
    if (selectedPhotoIdx === null) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedPhotoIdx(null);
      if (e.key === 'ArrowRight') {
        setSelectedPhotoIdx((prev) => (prev === null ? null : (prev + 1) % photos.length));
      }
      if (e.key === 'ArrowLeft') {
        setSelectedPhotoIdx((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedPhotoIdx, photos.length]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };

  return (
    <section id="about-section" aria-labelledby="about-heading" className="rd-about-section">
      <div className="rd-page-head ab-page-head">
        <h1 id="about-heading" className="rd-page-title">
          about
        </h1>
      </div>

      <div className="ab-triptych">
        {/* Left Beaded Photo Garland (3 frames) */}
        <div className="ab-col-side ab-col-side--left">
          <PhotoGarland
            items={leftPhotos}
            offset={0}
            tilts={LEFT_TILTS}
            onSelect={setSelectedPhotoIdx}
            label="Personal photo garland — left"
            spineRef={leftSpineRef}
            registerCard={registerCard}
            side="left"
          />
        </div>

        {/* Center Sticky Minimal Editorial Column */}
        <div className="ab-col-center">
          <div className="ab-copy">
            {aboutSection.paragraphs.map((text, idx) => (
              <p key={idx}>{text}</p>
            ))}
          </div>

          <div id="say-hi" className="ab-say-hi">
            <p className="ab-say-hi-line">
              say hi — pm, ai-pm, analytics, or a good playlist.
            </p>
            <div className="ab-close-actions">
              <VikiLink
                label={`${site.email.toUpperCase()} ↗`}
                srLabel={`Email Riya at ${site.email}`}
                href={`mailto:${site.email}`}
                className="ab-email-link"
              />
              <button
                type="button"
                className="ab-copy-btn"
                data-cta-cursor=""
                onClick={copyEmail}
              >
                {copiedEmail ? 'COPIED ✓' : 'COPY'}
              </button>
            </div>
          </div>
        </div>

        {/* Right Beaded Photo Garland (3 frames, staggered) */}
        <div className="ab-col-side ab-col-side--right">
          <PhotoGarland
            items={rightPhotos}
            offset={3}
            tilts={RIGHT_TILTS}
            onSelect={setSelectedPhotoIdx}
            label="Personal photo garland — right"
            spineRef={rightSpineRef}
            registerCard={registerCard}
            side="right"
          />
        </div>
      </div>

      {/* Minimal Photo Lightbox */}
      {activePhoto && (
        <div
          className="ab-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.caption}
          onClick={() => setSelectedPhotoIdx(null)}
        >
          <div className="ab-lightbox-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="ab-lightbox-bar">
              <span className="ab-photo-tag">{activePhoto.tag}</span>
              <button
                type="button"
                className="ab-lightbox-close"
                data-cta-cursor=""
                onClick={() => setSelectedPhotoIdx(null)}
              >
                CLOSE ×
              </button>
            </div>
            <img
              src={activePhoto.image}
              alt={activePhoto.caption}
              className="ab-lightbox-img"
            />
            <div className="ab-lightbox-foot">
              <span className="ab-lightbox-cap">{activePhoto.caption}</span>
              <div className="ab-lightbox-nav">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedPhotoIdx((selectedPhotoIdx - 1 + photos.length) % photos.length)
                  }
                >
                  ← prev
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPhotoIdx((selectedPhotoIdx + 1) % photos.length)}
                >
                  next →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
