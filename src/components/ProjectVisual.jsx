/**
 * Bespoke editorial wireframe SVG previews for each of Riya's 3 projects.
 * All strictly stay within White + Black + Terracotta + Warm Sand + Pastel Yellow.
 */
export default function ProjectVisual({ type, image, alt }) {
  if (image) {
    return (
      <div className="work-card-photo-frame">
        <img src={image} alt={alt} className="work-card-photo" loading="lazy" />
      </div>
    );
  }

  if (type === 'aura') {
    return (
      <div
        className="aura-cover-screen"
        role="img"
        aria-label="Spotify Aura Deep Focus Recovery Arc screen re-themed in warm cream, terracotta, warm sand, and pastel yellow"
      >
        {/* Top Aura Session Bar */}
        <div className="aura-cover-topbar">
          <span className="aura-cover-chevron" aria-hidden="true">⌄</span>
          <div className="aura-cover-session">
            <span className="aura-cover-kicker">AURA SESSION</span>
            <span className="aura-cover-arc-title">Deep Focus Recovery Arc</span>
          </div>
          <span className="aura-cover-dots" aria-hidden="true">•••</span>
        </div>

        {/* Luminous 3D Aura Orb (terracotta + pastel yellow theme) */}
        <div className="aura-cover-orb-stage" aria-hidden="true">
          <div className="aura-cover-orb-halo" />
          <div className="aura-cover-orb" />
        </div>

        {/* Phase + Now Playing Track Bar */}
        <div className="aura-cover-track-wrap">
          <div className="aura-cover-track-row">
            <div className="aura-cover-track-info">
              <span className="aura-cover-phase">✳ PHASE 2 OF 4 · ACTIVATE</span>
              <div className="aura-cover-song-line">
                <span className="aura-cover-song">Kerala</span>
                <span className="aura-cover-artist">· Bonobo</span>
              </div>
            </div>
            <div className="aura-cover-controls" aria-hidden="true">
              <svg className="aura-cover-heart" viewBox="0 0 20 20" width="13" height="13" fill="none">
                <path
                  d="M10 16.5C10 16.5 3 12.1 3 7.2C3 5 4.7 3.5 6.8 3.5C8.1 3.5 9.3 4.2 10 5.3C10.7 4.2 11.9 3.5 13.2 3.5C15.3 3.5 17 5 17 7.2C17 12.1 10 16.5 10 16.5Z"
                  stroke="#C85A3A"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="aura-cover-pause">
                <span />
                <span />
              </span>
            </div>
          </div>
          <div className="aura-cover-progress" aria-hidden="true">
            <div className="aura-cover-progress-fill" />
          </div>
        </div>

        {/* Emotional Arc Live Curve */}
        <div className="aura-cover-arc-wrap">
          <div className="aura-cover-arc-head">
            <span className="aura-cover-arc-label">EMOTIONAL ARC</span>
            <span className="aura-cover-arc-live">
              <span className="aura-cover-live-dot" aria-hidden="true" />
              adapting live
            </span>
          </div>

          <svg
            className="aura-cover-arc-svg"
            viewBox="0 0 260 32"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="auraArcStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#E4B35B" />
                <stop offset="40%" stopColor="#C85A3A" />
                <stop offset="100%" stopColor="#D89B72" />
              </linearGradient>
              <linearGradient id="auraArcFill" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#C85A3A" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#FCE588" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <line x1="0" y1="27" x2="260" y2="27" stroke="rgba(17,17,17,0.08)" strokeWidth="1" />
            <path
              d="M4 26 C26 24, 48 6, 86 6 C122 6, 146 21, 186 20 C216 19, 236 22, 256 21 L256 30 L4 30 Z"
              fill="url(#auraArcFill)"
            />
            <path
              d="M4 26 C26 24, 48 6, 86 6 C122 6, 146 21, 186 20 C216 19, 236 22, 256 21"
              fill="none"
              stroke="url(#auraArcStroke)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="80" cy="6.5" r="5" fill="rgba(252, 229, 136, 0.7)" />
            <circle cx="80" cy="6.5" r="2.7" fill="#C85A3A" stroke="#FAF6F0" strokeWidth="1.2" />
          </svg>

          <div className="aura-cover-arc-phases" aria-hidden="true">
            <span>Settle</span>
            <span className="is-active">Activate</span>
            <span>Flow</span>
            <span>Release</span>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'pixelpay') {
    return (
      <svg
        viewBox="0 0 260 175"
        width="100%"
        height="175"
        role="img"
        aria-label="PixelPay experimentation and monetization wireframe preview"
      >
        {/* Split A/B experiment frame */}
        <rect
          x="16"
          y="12"
          width="106"
          height="150"
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="1.5"
        />
        <rect
          x="138"
          y="12"
          width="106"
          height="150"
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="1.5"
        />

        {/* Variant A header */}
        <rect x="16" y="12" width="106" height="24" fill="#EBDCC8" stroke="#111111" strokeWidth="1.4" />
        <text x="28" y="28" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#111111">
          CONTROL (A)
        </text>
        {/* Funnel bars in A */}
        <rect x="28" y="50" width="82" height="14" fill="#FAF6EF" stroke="#111111" strokeWidth="1.1" />
        <rect x="28" y="72" width="56" height="14" fill="#FAF6EF" stroke="#111111" strokeWidth="1.1" />
        <rect x="28" y="94" width="28" height="14" fill="#EBDCC8" stroke="#111111" strokeWidth="1.1" />
        <text x="28" y="132" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#4A4540">
          CONV: BASE
        </text>
        <line x1="28" y1="142" x2="108" y2="142" stroke="#111111" strokeWidth="1" strokeDasharray="3 3" />

        {/* Variant B header (winner) */}
        <rect x="138" y="12" width="106" height="24" fill="#FCE588" stroke="#111111" strokeWidth="1.4" />
        <text x="150" y="28" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#111111">
          VARIANT (B) ★
        </text>
        {/* Improved Funnel bars in B */}
        <rect x="150" y="50" width="82" height="14" fill="#FAF6EF" stroke="#111111" strokeWidth="1.1" />
        <rect x="150" y="72" width="70" height="14" fill="#FCE588" stroke="#111111" strokeWidth="1.1" />
        <rect x="150" y="94" width="54" height="14" fill="#C85A3A" stroke="#111111" strokeWidth="1.1" />
        <text x="150" y="132" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#C85A3A" fontWeight="600">
          +LIFT TARGET
        </text>
        <rect x="150" y="139" width="82" height="12" fill="#EBDCC8" stroke="#111111" strokeWidth="1" />
      </svg>
    );
  }

  /* Default: analytics (SQL + Python + Power BI) */
  return (
    <svg
      viewBox="0 0 260 175"
      width="100%"
      height="175"
      role="img"
      aria-label="Product analytics SQL Python Power BI wireframe preview"
    >
      {/* Dashboard wireframe container */}
      <rect
        x="16"
        y="12"
        width="228"
        height="152"
        fill="#FFFFFF"
        stroke="#111111"
        strokeWidth="1.5"
      />
      {/* KPI top tiles */}
      <rect x="16" y="12" width="76" height="36" fill="#FAF6EF" stroke="#111111" strokeWidth="1.2" />
      <rect x="92" y="12" width="76" height="36" fill="#FCE588" stroke="#111111" strokeWidth="1.2" />
      <rect x="168" y="12" width="76" height="36" fill="#EBDCC8" stroke="#111111" strokeWidth="1.2" />
      <text x="26" y="34" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#111111">
        SQL
      </text>
      <text x="102" y="34" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#111111">
        PYTHON
      </text>
      <text x="176" y="34" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#111111">
        POWER BI
      </text>

      {/* Retention curve + cohort grid */}
      <polyline
        points="32,140 66,118 100,124 134,94 168,84 202,68 228,62"
        fill="none"
        stroke="#C85A3A"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Data points */}
      {[
        [32, 140],
        [66, 118],
        [100, 124],
        [134, 94],
        [168, 84],
        [202, 68],
        [228, 62],
      ].map(([cx, cy], idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r="3.2"
          fill="#FCE588"
          stroke="#111111"
          strokeWidth="1.2"
        />
      ))}

      {/* Subtle cohort bars beneath */}
      <rect x="32" y="146" width="24" height="10" fill="#EBDCC8" stroke="#111111" strokeWidth="1" />
      <rect x="64" y="146" width="38" height="10" fill="#FCE588" stroke="#111111" strokeWidth="1" />
      <rect x="110" y="146" width="52" height="10" fill="#C85A3A" stroke="#111111" strokeWidth="1" />
      <rect x="170" y="146" width="56" height="10" fill="#FAF6EF" stroke="#111111" strokeWidth="1" />
    </svg>
  );
}
