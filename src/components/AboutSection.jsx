import { useEffect, useState } from 'react';
import { portfolioData } from '../data/portfolio';
import VikiLink from './VikiLink';

/**
 * AboutSection (Menu 04):
 * Asymmetric editorial spread + tactile museum-mat photo contact sheet over the moving pixels,
 * followed by an open-ground close-type invitation (no boxed CTA cards).
 */
export default function AboutSection() {
  const { aboutSection, site } = portfolioData;
  const [selectedPhotoIdx, setSelectedPhotoIdx] = useState(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const landedHere = aboutSection.highlights.find((h) => h.heading === 'how i landed here');
  const photos = aboutSection.polaroids || [];
  const activePhoto = selectedPhotoIdx !== null ? photos[selectedPhotoIdx] : null;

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
      <div className="ab-grid">
        {/* Left Editorial Narrative (Cols 1–5) */}
        <div className="ab-left">
          <span className="rd-section-kicker">(04) about</span>
          <h2 id="about-heading" className="rd-section-h2 rd-reveal-head">
            about
          </h2>
          <p className="ab-italic-sub">a little bit more about me :)</p>

          <div className="ab-copy">
            {aboutSection.paragraphs.map((text, idx) => (
              <p key={idx}>{text}</p>
            ))}
          </div>

          {landedHere && (
            <aside className="ab-origin-note" aria-label={landedHere.heading}>
              <span className="ab-origin-kicker">({landedHere.heading})</span>
              <p>{landedHere.text}</p>
            </aside>
          )}

          <dl className="ab-meta-ledger">
            <div>
              <dt>(Location)</dt>
              <dd>Delhi NCR, India</dd>
            </div>
            <div>
              <dt>(Campus)</dt>
              <dd>IIT Roorkee · Final Sem, Mechanical Engg.</dd>
            </div>
            <div>
              <dt>(Looking for)</dt>
              <dd>PM · AI-PM · Product Analyst · Growth</dd>
            </div>
          </dl>
        </div>

        {/* Right Editorial Photo Contact Sheet (Cols 6–12) — Rhythm of Sizes */}
        <div className="ab-right">
          <div className="ab-sheet-head">
            <span className="ab-sheet-kicker">(life in the margins · 06 frames)</span>
            <span className="ab-sheet-hint">click any frame to view</span>
          </div>

          <div className="ab-contact-sheet">
            {photos.map((photo, idx) => (
              <button
                key={photo.caption}
                type="button"
                className={`ab-photo-tile ab-photo-tile--${idx + 1}`}
                onClick={() => setSelectedPhotoIdx(idx)}
                aria-label={`View photo: ${photo.caption}`}
              >
                <figure className="ab-photo-mat">
                  <div className="ab-photo-frame">
                    <img src={photo.image} alt={photo.caption} loading="lazy" />
                  </div>
                  <figcaption className="ab-photo-cap">
                    <span className="ab-photo-tag">{photo.tag}</span>
                    <span className="ab-photo-text">{photo.caption}</span>
                  </figcaption>
                </figure>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Open-Ground Editorial Close (taste-skill close-type, never a boxed card) */}
      {aboutSection.sayHiNote && (
        <div id="say-hi" className="ab-close">
          <span className="rd-section-kicker">(say hi)</span>
          <h3 className="ab-close-title">
            let&apos;s talk <span className="ab-close-italic">product, data,</span> or playlists.
          </h3>
          <p className="ab-close-text">{aboutSection.sayHiNote.text}</p>

          <div className="ab-close-actions">
            <VikiLink
              label={`${site.email.toUpperCase()} ↗`}
              srLabel={`Email Riya at ${site.email}`}
              href={`mailto:${site.email}`}
              className="ab-email-link"
            />
            <button type="button" className="ab-copy-btn" onClick={copyEmail}>
              {copiedEmail ? 'copied ✓' : 'copy email'}
            </button>
          </div>
        </div>
      )}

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
                onClick={() => setSelectedPhotoIdx(null)}
              >
                close ×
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
