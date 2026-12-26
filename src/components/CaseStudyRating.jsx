import { useEffect, useRef, useState } from 'react';
import { portfolioData } from '../data/portfolio';
import { trackCaseStudyRating } from '../utils/analytics';

const RATING_PREFIX = 'riya-portfolio-rating:';

const RESPONSE_COPY = {
  1: 'appreciate the honesty! tell me what felt off →',
  2: 'thanks for reading! would love to know how to sharpen this →',
  3: 'thanks for stopping by — always open to feedback :)',
  4: 'so glad you enjoyed reading this! :)',
  5: 'thank you!! genuinely made my day :)',
};

const FLYING_STAR_SVG = `
  <svg viewBox="0 0 64 64" width="28" height="28" fill="none" aria-hidden="true">
    <path d="M35.5 7.5 L41.5 24 L59 24.5 L45 35 L50.5 52.5 L35 42 L20 52 L25 35 L12.5 24.5 L29.5 23.5 Z" fill="#FCE588"/>
    <path d="M32.5 9.5 C34.8 14.5, 37.2 21.2, 39 25.2 C44.5 25, 51.8 25.2, 56.5 26 C52.2 30.2, 46.8 34.4, 42.8 37.2 C44.6 43.2, 46.4 49.8, 47.4 54.4 C42.8 51.4, 37.2 46.6, 33.4 43.2 C28.6 47.2, 23.8 51.4, 19.6 54.2 C20.8 48.2, 22.8 41.8, 24.4 37.2 C19.8 34.2, 14.2 30.8, 10.2 28.2 C15.8 26.8, 22.5 26.2, 27.6 25.8 C29.2 20.5, 30.8 14.2, 32.5 9.5" stroke="#C85A3A" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
`;

export function getTotalCollectedStars() {
  try {
    let total = 0;
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith(RATING_PREFIX)) {
        const val = Number(window.localStorage.getItem(key) || 0);
        if (val >= 1 && val <= 5) total += val;
      }
    }
    return total;
  } catch {
    return 0;
  }
}

function launchFlyingStar({ startX, startY, index, count, onLand }) {
  const targetEl = document.getElementById('navbar-brand-star');
  if (!targetEl) {
    onLand();
    return;
  }

  const starEl = document.createElement('div');
  starEl.className = 'flying-doodle-star';
  starEl.innerHTML = FLYING_STAR_SVG;
  starEl.style.left = '0px';
  starEl.style.top = '0px';
  starEl.style.transform = `translate3d(${startX - 14}px, ${startY - 14}px, 0) scale(0.95)`;
  document.body.appendChild(starEl);

  const duration = 780 + index * 35;
  const spinDir = index % 2 === 0 ? 1 : -1;
  const totalSpin = spinDir * (280 + index * 45);
  const spreadOffset = (index - (count - 1) / 2) * 34;

  let startTime = null;

  const step = (timestamp) => {
    if (startTime === null) startTime = timestamp;
    const elapsed = timestamp - startTime;
    const rawT = Math.min(elapsed / duration, 1);

    const t =
      rawT < 0.5
        ? 4 * rawT * rawT * rawT
        : 1 - Math.pow(-2 * rawT + 2, 3) / 2;

    const endRect = targetEl.getBoundingClientRect();
    const endX = endRect.left + endRect.width / 2;
    const endY = endRect.top + endRect.height / 2;

    const ctrlX = (startX + endX) * 0.5 - 95 + spreadOffset;
    const ctrlY = Math.min(startY, endY) + (startY - endY) * 0.28 - 45;

    const invT = 1 - t;
    const x = invT * invT * startX + 2 * invT * t * ctrlX + t * t * endX;
    const y = invT * invT * startY + 2 * invT * t * ctrlY + t * t * endY;

    const scale =
      rawT < 0.35
        ? 0.95 + (rawT / 0.35) * 0.28
        : 1.23 - ((rawT - 0.35) / 0.65) * 0.68;

    const opacity = rawT > 0.85 ? Math.max(0, 1 - (rawT - 0.85) / 0.15) : 1;
    const rotation = totalSpin * t;

    starEl.style.transform = `translate3d(${x - 14}px, ${y - 14}px, 0) rotate(${rotation}deg) scale(${scale})`;
    starEl.style.opacity = String(opacity);

    if (rawT < 1) {
      window.requestAnimationFrame(step);
    } else {
      starEl.remove();
      onLand();
    }
  };

  window.requestAnimationFrame(step);
}

function DoodleStar({ filled }) {
  return (
    <svg viewBox="0 0 64 64" width="32" height="32" fill="none" aria-hidden="true">
      {filled && (
        <path
          d="M35.5 7.5 L41.5 24 L59 24.5 L45 35 L50.5 52.5 L35 42 L20 52 L25 35 L12.5 24.5 L29.5 23.5 Z"
          fill="#FCE588"
        />
      )}
      <path
        d="M32.5 9.5 C34.8 14.5, 37.2 21.2, 39 25.2 C44.5 25, 51.8 25.2, 56.5 26 C52.2 30.2, 46.8 34.4, 42.8 37.2 C44.6 43.2, 46.4 49.8, 47.4 54.4 C42.8 51.4, 37.2 46.6, 33.4 43.2 C28.6 47.2, 23.8 51.4, 19.6 54.2 C20.8 48.2, 22.8 41.8, 24.4 37.2 C19.8 34.2, 14.2 30.8, 10.2 28.2 C15.8 26.8, 22.5 26.2, 27.6 25.8 C29.2 20.5, 30.8 14.2, 32.5 9.5"
        stroke="#C85A3A"
        strokeWidth={filled ? '3.6' : '2.6'}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={filled ? 1 : 0.65}
      />
    </svg>
  );
}

export default function CaseStudyRating({ slug, title, variant = 'box' }) {
  const storageKey = `${RATING_PREFIX}${slug}`;
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const starButtonRefs = useRef([]);

  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem(storageKey) || 0);
      if (saved >= 1 && saved <= 5) {
        setRating(saved);
      } else {
        setRating(0);
      }
    } catch {
      setRating(0);
    }
    setHovered(0);
  }, [storageKey]);

  const handleSelect = (stars) => {
    const prevRating = rating;
    const prevTotal = getTotalCollectedStars();
    setRating(stars);
    try {
      window.localStorage.setItem(storageKey, String(stars));
    } catch {
      // ignore storage errors in private browsing
    }
    trackCaseStudyRating({
      slug,
      title,
      stars,
      previousRating: prevRating,
    });
    const newTotal = getTotalCollectedStars();

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      window.dispatchEvent(
        new CustomEvent('riya-star-catch', {
          detail: { total: newTotal, isLast: true },
        })
      );
      return;
    }

    const delta = newTotal - prevTotal;
    for (let i = 0; i < stars; i += 1) {
      const btn = starButtonRefs.current[i];
      if (!btn) continue;
      const rect = btn.getBoundingClientRect();
      const startX = rect.left + rect.width / 2;
      const startY = rect.top + rect.height / 2;
      const isLast = i === stars - 1;

      window.setTimeout(() => {
        launchFlyingStar({
          startX,
          startY,
          index: i,
          count: stars,
          onLand: () => {
            const progressiveTotal =
              delta > 0
                ? Math.min(newTotal, prevTotal + Math.ceil(((i + 1) / stars) * delta))
                : isLast
                  ? newTotal
                  : null;

            window.dispatchEvent(
              new CustomEvent('riya-star-catch', {
                detail: { total: progressiveTotal, isLast },
              })
            );
          },
        });
      }, i * 90);
    }
  };

  const activeCount = hovered || rating;
  const email = portfolioData.site.email;
  const mailSubject = encodeURIComponent(`Feedback on your ${title} case study (${rating}/5 ★)`);

  const starsContent = (
    <>
      <h3 className={variant === 'inline' ? 'dossier-rating-prompt' : 'case-rating-prompt'}>
        read this far? i&apos;d love to know your review on this case study
      </h3>
      <p className={variant === 'inline' ? 'dossier-rating-sub' : 'case-rating-sub'}>
        tap a star to rate how clearly the story &amp; product thinking landed
      </p>

      <div
        className="case-rating-stars"
        role="radiogroup"
        aria-label={`Rate ${title} from 1 to 5 stars`}
        onMouseLeave={() => setHovered(0)}
      >
        {[1, 2, 3, 4, 5].map((star, idx) => {
          const isFilled = star <= activeCount;
          return (
            <button
              key={star}
              ref={(el) => {
                starButtonRefs.current[idx] = el;
              }}
              type="button"
              role="radio"
              aria-checked={rating === star}
              aria-label={`${star} out of 5 stars`}
              className={`rating-star-btn ${isFilled ? 'is-filled' : ''}`}
              onMouseEnter={() => setHovered(star)}
              onFocus={() => setHovered(star)}
              onBlur={() => setHovered(0)}
              onClick={() => handleSelect(star)}
            >
              <DoodleStar filled={isFilled} />
            </button>
          );
        })}
      </div>

      {rating > 0 && (
        <div className="case-rating-thanks" role="status">
          <span className="case-rating-note">
            {rating}/5 — {RESPONSE_COPY[rating]}
          </span>
          <a
            href={`mailto:${email}?subject=${mailSubject}`}
            className="inline-text-link"
            style={{ fontSize: 12.5 }}
          >
            send a quick note ↗
          </a>
        </div>
      )}
    </>
  );

  if (variant === 'inline') {
    return (
      <div className="dossier-inline-rating" aria-label="Rate this case study">
        <div className="dossier-rating-divider" aria-hidden="true">
          <span />
          <span className="dossier-rating-spark">✦</span>
          <span />
        </div>
        {starsContent}
      </div>
    );
  }

  return (
    <section className="case-rating-wrap" aria-label="Rate this case study">
      <div className="case-rating-box">{starsContent}</div>
    </section>
  );
}
