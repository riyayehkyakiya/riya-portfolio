/**
 * Bespoke editorial wireframe SVG previews for each of Riya's 3 projects.
 * All strictly stay within White + Black + Terracotta + Warm Sand + Pastel Yellow.
 */
export default function ProjectVisual({ type, image, alt }) {
  if (image) {
    return <img src={image} alt={alt} />;
  }

  if (type === 'aura') {
    return (
      <svg
        viewBox="0 0 260 175"
        width="100%"
        height="175"
        role="img"
        aria-label="Aura Spotify AI-PM wireframe preview"
      >
        {/* Outer phone / player wireframe */}
        <rect
          x="18"
          y="10"
          width="224"
          height="155"
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="1.5"
        />
        {/* Top bar */}
        <line x1="18" y1="34" x2="242" y2="34" stroke="#111111" strokeWidth="1.2" />
        <circle cx="32" cy="22" r="4" fill="#C85A3A" stroke="#111111" strokeWidth="1" />
        <rect x="44" y="18" width="64" height="8" fill="#FCE588" stroke="#111111" strokeWidth="1" />
        <rect x="196" y="18" width="34" height="8" fill="#EBDCC8" stroke="#111111" strokeWidth="1" />

        {/* AI Mood Prompt Input Box */}
        <rect x="30" y="46" width="200" height="28" fill="#FAF6EF" stroke="#111111" strokeWidth="1.2" />
        <text x="38" y="64" fontFamily="IBM Plex Mono, monospace" fontSize="9.5" fill="#111111">
          "rainy late-night focus..."
        </text>
        <circle cx="216" cy="60" r="6" fill="#C85A3A" />

        {/* Adaptive Mood Sliders */}
        <text x="30" y="92" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fill="#4A4540">
          ENERGY
        </text>
        <line x1="82" y1="89" x2="226" y2="89" stroke="#111111" strokeWidth="1.3" />
        <rect x="134" y="83" width="12" height="12" fill="#FCE588" stroke="#111111" strokeWidth="1.2" />

        <text x="30" y="112" fontFamily="IBM Plex Mono, monospace" fontSize="8.5" fill="#4A4540">
          DISCOVERY
        </text>
        <line x1="82" y1="109" x2="226" y2="109" stroke="#111111" strokeWidth="1.3" />
        <rect x="176" y="103" width="12" height="12" fill="#C85A3A" stroke="#111111" strokeWidth="1.2" />

        {/* Audio wave / generated queue bars */}
        <rect x="30" y="126" width="200" height="28" fill="#EBDCC8" stroke="#111111" strokeWidth="1.2" />
        <g stroke="#111111" strokeWidth="1.6" strokeLinecap="round">
          <line x1="46" y1="145" x2="46" y2="135" />
          <line x1="54" y1="148" x2="54" y2="132" />
          <line x1="62" y1="144" x2="62" y2="136" />
          <line x1="70" y1="149" x2="70" y2="131" />
          <line x1="78" y1="145" x2="78" y2="135" />
        </g>
        <text x="94" y="143" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#111111">
          AURA QUEUE · 18 TRACKS
        </text>
      </svg>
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
