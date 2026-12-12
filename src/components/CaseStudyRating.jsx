import { useEffect, useState } from 'react';
import { portfolioData } from '../data/portfolio';

const RESPONSE_COPY = {
  1: 'appreciate the honesty! tell me what felt off →',
  2: 'thanks for reading! would love to know how to sharpen this →',
  3: 'thanks for stopping by — always open to feedback :)',
  4: 'so glad you enjoyed reading this! :)',
  5: 'thank you!! genuinely made my day :)',
};

function DoodleStar({ filled }) {
  return (
    <svg viewBox="0 0 64 64" width="32" height="32" fill="none" aria-hidden="true">
      {/* Same signature offset soft pastel-yellow fill as the navbar star when filled */}
      {filled && (
        <path
          d="M35.5 7.5 L41.5 24 L59 24.5 L45 35 L50.5 52.5 L35 42 L20 52 L25 35 L12.5 24.5 L29.5 23.5 Z"
          fill="#FCE588"
        />
      )}
      {/* Hand-drawn rounded terracotta outline */}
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

export default function CaseStudyRating({ slug, title }) {
  const storageKey = `riya-portfolio-rating:${slug}`;
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);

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
    setRating(stars);
    try {
      window.localStorage.setItem(storageKey, String(stars));
    } catch {
      // ignore storage errors in private browsing
    }
  };

  const activeCount = hovered || rating;
  const email = portfolioData.site.email;
  const mailSubject = encodeURIComponent(`Feedback on your ${title} case study (${rating}/5 ★)`);

  return (
    <section className="case-rating-wrap" aria-label="Rate this case study">
      <div className="case-rating-box">
        <h3 className="case-rating-prompt">
          read this far? would love to know your review on this case study
        </h3>
        <p className="case-rating-sub">
          tap a star to rate how clearly the story &amp; product thinking landed
        </p>

        <div
          className="case-rating-stars"
          role="radiogroup"
          aria-label={`Rate ${title} from 1 to 5 stars`}
          onMouseLeave={() => setHovered(0)}
        >
          {[1, 2, 3, 4, 5].map((star) => {
            const isFilled = star <= activeCount;
            return (
              <button
                key={star}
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
      </div>
    </section>
  );
}
