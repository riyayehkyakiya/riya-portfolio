import { useEffect, useRef, useState } from 'react';

export default function HeroPortrait({
  photoUrl,
  photoAlt,
  photos = [],
  outline = 'yellow',
  caption = "that's me!",
}) {
  const outlineHex = outline === 'terracotta' ? '#C85A3A' : '#FCE588';
  const doodlePrimary = outline === 'terracotta' ? '#FCE588' : '#C85A3A';
  const doodleSecondary = outline === 'terracotta' ? '#EBDCC8' : '#D98E4E';

  const slides =
    photos && photos.length > 0
      ? photos
      : photoUrl
      ? [{ src: photoUrl, caption, alt: photoAlt }]
      : [];

  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const timerRef = useRef(null);
  const initialFlipRef = useRef(null);

  const hasMultiple = slides.length > 1;
  const currentSlide = slides[activeIndex] || { src: '', caption, alt: photoAlt };

  // Smooth hover-flipbook: quick gentle first peek (420ms), then calm 1.65s cadence while hovered
  useEffect(() => {
    if (!hasMultiple || !isHovered) {
      clearTimeout(initialFlipRef.current);
      clearInterval(timerRef.current);
      return;
    }

    initialFlipRef.current = setTimeout(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
      timerRef.current = setInterval(() => {
        setActiveIndex((prev) => (prev + 1) % slides.length);
      }, 1650);
    }, 420);

    return () => {
      clearTimeout(initialFlipRef.current);
      clearInterval(timerRef.current);
    };
  }, [isHovered, hasMultiple, slides.length]);

  const handleManualNext = () => {
    if (!hasMultiple) return;
    clearTimeout(initialFlipRef.current);
    clearInterval(timerRef.current);
    setActiveIndex((prev) => (prev + 1) % slides.length);
    if (isHovered) {
      timerRef.current = setInterval(() => {
        setActiveIndex((prev) => (prev + 1) % slides.length);
      }, 1650);
    }
  };

  return (
    <div
      className={`hero-portrait-wrap ${isHovered ? 'is-hovered' : ''} ${
        hasMultiple ? 'is-interactive' : ''
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Shared SVG filter: wraps any transparent PNG cutout in a smooth, chunky organic sticker outline */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <filter id="sticker-outline-filter" x="-20%" y="-20%" width="140%" height="140%">
            <feMorphology in="SourceAlpha" result="DILATED" operator="dilate" radius="12" />
            <feGaussianBlur in="DILATED" stdDeviation="4.5" result="SOFT_DILATED" />
            <feColorMatrix
              in="SOFT_DILATED"
              type="matrix"
              values="
                1 0 0 0 0
                0 1 0 0 0
                0 0 1 0 0
                0 0 0 28 -10"
              result="ROUNDED_EDGE"
            />
            <feFlood floodColor={outlineHex} result="OUTLINE_COLOR" />
            <feComposite
              in="OUTLINE_COLOR"
              in2="ROUNDED_EDGE"
              operator="in"
              result="STICKER_BG"
            />
            <feMerge>
              <feMergeNode in="STICKER_BG" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      </svg>

      <div
        className="portrait-stage"
        role={hasMultiple ? 'button' : undefined}
        tabIndex={hasMultiple ? 0 : undefined}
        aria-label={
          hasMultiple
            ? `Riya Nigam photo ${activeIndex + 1} of ${slides.length}. Click or hover to cycle photos.`
            : undefined
        }
        onClick={handleManualNext}
        onKeyDown={(e) => {
          if (hasMultiple && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault();
            handleManualNext();
          }
        }}
      >
        {slides.length > 0 ? (
          <div className="portrait-photo-clip">
            {slides.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <div
                  key={slide.src}
                  className={`portrait-photo-frame portrait-slide ${
                    isActive ? 'is-active' : 'is-inactive'
                  }`}
                  style={{ filter: 'url(#sticker-outline-filter)' }}
                  aria-hidden={!isActive}
                >
                  <img
                    src={slide.src}
                    alt={slide.alt || photoAlt}
                    className="portrait-photo-cutout"
                  />
                </div>
              );
            })}
          </div>
        ) : null}

        {/* Hand-drawn zine doodles that draw themselves on & float on hover */}
        <svg
          className="portrait-doodle portrait-doodle--loop"
          viewBox="0 0 92 72"
          fill="none"
          aria-hidden="true"
        >
          <path
            className="doodle-draw doodle-draw--1"
            pathLength="100"
            d="M8 58 C18 32, 34 34, 28 48 C22 60, 12 46, 28 28 C44 10, 56 18, 48 32 C42 42, 34 28, 52 14 C64 4, 78 12, 82 22"
            stroke={doodlePrimary}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </svg>

        <svg
          className="portrait-doodle portrait-doodle--spiral"
          viewBox="0 0 68 68"
          fill="none"
          aria-hidden="true"
        >
          <path
            className="doodle-draw doodle-draw--3"
            pathLength="100"
            d="M34 34 C34 28, 42 28, 42 35 C42 44, 28 46, 25 36 C21 24, 34 15, 46 21 C58 27, 58 46, 44 54 C30 62, 12 52, 12 34 C12 18, 26 8, 42 10"
            stroke={doodlePrimary}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>

        <svg
          className="portrait-doodle portrait-doodle--sparkle"
          viewBox="0 0 56 56"
          fill="none"
          aria-hidden="true"
        >
          <path
            className="doodle-draw doodle-draw--2"
            pathLength="100"
            d="M28 6 L28 50 M6 28 L50 28 M13 13 L43 43 M43 13 L13 43"
            stroke={doodleSecondary}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {currentSlide.caption && (
        <div className="portrait-caption">
          <span>{currentSlide.caption}</span>
          <svg width="24" height="18" viewBox="0 0 24 18" fill="none" aria-hidden="true">
            <path
              d="M3 14 C10 14, 16 10, 18 3 M13 5 L18 2 L21 7"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      {hasMultiple && (
        <div className="portrait-controls">
          <div className="portrait-dots" role="tablist" aria-label="Select hero photo">
            {slides.map((slide, idx) => (
              <button
                key={slide.src}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`Photo ${idx + 1}: ${slide.caption}`}
                className={`portrait-dot ${idx === activeIndex ? 'is-active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex(idx);
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
