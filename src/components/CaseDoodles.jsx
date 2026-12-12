/**
 * Lightweight, hand-drawn editorial doodles for the PixelPay case study.
 * Strictly follows Riya's portfolio palette:
 * Ink (#111111), White (#FFFFFF), Terracotta (#C85A3A), Warm Sand (#EBDCC8), Pastel Yellow (#FCE588).
 */

export function MerchantDoodle({ person, active = false }) {
  const halo = active ? '#FCE588' : '#EBDCC8';

  if (person === 'deepak') {
    // Deepak — Kirana Store Owner, Pune
    return (
      <svg viewBox="0 0 96 96" width="76" height="76" fill="none" aria-hidden="true">
        <circle cx="48" cy="50" r="36" fill={halo} />
        {/* Shoulders / casual kurta collar */}
        <path
          d="M22 86 C24 68, 34 62, 48 62 C62 62, 72 68, 74 86"
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path d="M48 62 L48 78" stroke="#C85A3A" strokeWidth="1.8" />
        {/* Head */}
        <circle cx="48" cy="40" r="17" fill="#FFFFFF" stroke="#111111" strokeWidth="2" />
        {/* Short hair */}
        <path
          d="M31 37 C32 23, 64 21, 65 37 C60 30, 38 29, 31 37 Z"
          fill="#111111"
        />
        {/* Glasses */}
        <rect x="36" y="37" width="10" height="7" rx="2" stroke="#111111" strokeWidth="1.6" />
        <rect x="50" y="37" width="10" height="7" rx="2" stroke="#111111" strokeWidth="1.6" />
        <line x1="46" y1="40" x2="50" y2="40" stroke="#111111" strokeWidth="1.5" />
        {/* Concerned / candid expression + moustache */}
        <path d="M43 48 Q48 45 53 48" stroke="#111111" strokeWidth="2" strokeLinecap="round" />
        <path d="M44 52 Q48 50 52 52" stroke="#111111" strokeWidth="1.5" strokeLinecap="round" />
        {/* Small kirana shelf badge */}
        <rect x="64" y="64" width="18" height="14" fill="#FCE588" stroke="#111111" strokeWidth="1.5" />
        <line x1="64" y1="71" x2="82" y2="71" stroke="#111111" strokeWidth="1.2" />
      </svg>
    );
  }

  if (person === 'rashida') {
    // Rashida — Salon Owner, Mumbai
    return (
      <svg viewBox="0 0 96 96" width="76" height="76" fill="none" aria-hidden="true">
        <circle cx="48" cy="50" r="36" fill={halo} />
        {/* Hair bun + flowing hair */}
        <circle cx="48" cy="21" r="8" fill="#111111" />
        <path
          d="M28 52 C26 30, 36 22, 48 22 C60 22, 70 30, 68 52 Z"
          fill="#111111"
        />
        {/* Shoulders */}
        <path
          d="M22 86 C24 68, 34 62, 48 62 C62 62, 72 68, 74 86"
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Face */}
        <circle cx="48" cy="42" r="16" fill="#FFFFFF" stroke="#111111" strokeWidth="2" />
        {/* Hair wave */}
        <path d="M33 36 Q42 28 63 36" stroke="#111111" strokeWidth="2.4" fill="none" />
        {/* Eyes & thoughtful expression */}
        <circle cx="42" cy="42" r="1.8" fill="#111111" />
        <circle cx="54" cy="42" r="1.8" fill="#111111" />
        <path d="M44 50 Q48 48 52 50" stroke="#111111" strokeWidth="1.8" strokeLinecap="round" />
        {/* Little hoop earrings */}
        <circle cx="31" cy="46" r="3" stroke="#C85A3A" strokeWidth="1.5" />
        <circle cx="65" cy="46" r="3" stroke="#C85A3A" strokeWidth="1.5" />
        {/* Salon sparkle */}
        <path d="M74 28 L74 36 M70 32 L78 32" stroke="#C85A3A" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  if (person === 'vikram') {
    // Vikram — Restaurant Owner, Bengaluru
    return (
      <svg viewBox="0 0 96 96" width="76" height="76" fill="none" aria-hidden="true">
        <circle cx="48" cy="50" r="36" fill={halo} />
        {/* Shoulders / apron straps */}
        <path
          d="M22 86 C24 68, 34 62, 48 62 C62 62, 72 68, 74 86"
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="2"
        />
        <line x1="37" y1="64" x2="37" y2="85" stroke="#C85A3A" strokeWidth="2" />
        <line x1="59" y1="64" x2="59" y2="85" stroke="#C85A3A" strokeWidth="2" />
        {/* Head */}
        <circle cx="48" cy="41" r="16.5" fill="#FFFFFF" stroke="#111111" strokeWidth="2" />
        {/* Wavy hair */}
        <path
          d="M31 37 C31 24, 42 21, 52 23 C62 24, 65 30, 64 38 C58 31, 40 31, 31 37 Z"
          fill="#111111"
        />
        {/* Eyes & light beard */}
        <circle cx="42" cy="41" r="1.8" fill="#111111" />
        <circle cx="54" cy="41" r="1.8" fill="#111111" />
        <path d="M36 48 C40 56, 56 56, 60 48" stroke="#111111" strokeWidth="1.6" fill="none" />
        <line x1="44" y1="49" x2="52" y2="49" stroke="#111111" strokeWidth="1.7" strokeLinecap="round" />
        {/* Little idle POS device doodle */}
        <rect x="65" y="62" width="16" height="20" rx="2" fill="#FFFFFF" stroke="#111111" strokeWidth="1.6" />
        <rect x="68" y="65" width="10" height="7" fill="#EBDCC8" stroke="#111111" strokeWidth="1" />
      </svg>
    );
  }

  // Asha Sharma — Tier-2 Kirana Owner (PRD Target User)
  return (
    <svg viewBox="0 0 110 110" width="88" height="88" fill="none" aria-hidden="true">
      <circle cx="55" cy="56" r="42" fill="#FCE588" />
      {/* Hair back */}
      <path d="M32 62 C30 34, 42 24, 55 24 C68 24, 80 34, 78 62 Z" fill="#111111" />
      {/* Shoulders */}
      <path
        d="M24 96 C27 76, 39 69, 55 69 C71 69, 83 76, 86 96"
        fill="#FFFFFF"
        stroke="#111111"
        strokeWidth="2.1"
      />
      {/* Dupatta / scarf accent */}
      <path d="M36 72 Q55 86 74 72" stroke="#C85A3A" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* Face */}
      <circle cx="55" cy="47" r="18" fill="#FFFFFF" stroke="#111111" strokeWidth="2.1" />
      {/* Small bindi */}
      <circle cx="55" cy="41" r="1.8" fill="#C85A3A" />
      {/* Warm eyes & smile */}
      <circle cx="48" cy="46" r="2" fill="#111111" />
      <circle cx="62" cy="46" r="2" fill="#111111" />
      <path d="M49 55 Q55 60 61 55" stroke="#111111" strokeWidth="2" strokeLinecap="round" />
      {/* Holding smartphone */}
      <rect x="74" y="68" width="18" height="26" rx="2" fill="#FFFFFF" stroke="#111111" strokeWidth="1.8" />
      <rect x="77" y="72" width="12" height="14" fill="#EBDCC8" stroke="#111111" strokeWidth="1" />
      <line x1="79" y1="77" x2="87" y2="77" stroke="#C85A3A" strokeWidth="1.5" />
      <line x1="79" y1="81" x2="85" y2="81" stroke="#111111" strokeWidth="1.2" />
    </svg>
  );
}

export function StakeholderDoodle({ role = 'arjun' }) {
  if (role === 'arjun') {
    return (
      <svg viewBox="0 0 80 80" width="60" height="60" fill="none" aria-hidden="true">
        <circle cx="40" cy="42" r="30" fill="#EBDCC8" />
        <path d="M18 72 C20 58, 28 53, 40 53 C52 53, 60 58, 62 72" fill="#FFFFFF" stroke="#111111" strokeWidth="1.8" />
        {/* Tie */}
        <path d="M40 54 L37 64 L40 69 L43 64 Z" fill="#C85A3A" stroke="#111111" strokeWidth="1.2" />
        <circle cx="40" cy="34" r="13.5" fill="#FFFFFF" stroke="#111111" strokeWidth="1.8" />
        <path d="M27 31 C28 19, 52 19, 53 31 C46 26, 34 26, 27 31 Z" fill="#111111" />
        <circle cx="35" cy="34" r="1.6" fill="#111111" />
        <circle cx="45" cy="34" r="1.6" fill="#111111" />
        <path d="M36 41 L44 41" stroke="#111111" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  // PM (Riya) doodle icon
  return (
    <svg viewBox="0 0 80 80" width="60" height="60" fill="none" aria-hidden="true">
      <circle cx="40" cy="42" r="30" fill="#FCE588" />
      <path d="M22 50 C20 26, 30 18, 40 18 C50 18, 60 26, 58 50 Z" fill="#111111" />
      <path d="M18 72 C20 58, 28 53, 40 53 C52 53, 60 58, 62 72" fill="#FFFFFF" stroke="#111111" strokeWidth="1.8" />
      <circle cx="40" cy="35" r="13.5" fill="#FFFFFF" stroke="#111111" strokeWidth="1.8" />
      {/* Round glasses */}
      <circle cx="35" cy="35" r="4" stroke="#111111" strokeWidth="1.4" />
      <circle cx="45" cy="35" r="4" stroke="#111111" strokeWidth="1.4" />
      <line x1="39" y1="35" x2="41" y2="35" stroke="#111111" strokeWidth="1.3" />
      <path d="M36 42 Q40 46 44 42" stroke="#111111" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function HandArrow({ direction = 'right' }) {
  if (direction === 'down') {
    return (
      <svg width="24" height="28" viewBox="0 0 24 28" fill="none" aria-hidden="true">
        <path
          d="M12 2 C11 10, 13 18, 12 24 M6 19 L12 25 L18 19"
          stroke="#C85A3A"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="28" height="18" viewBox="0 0 28 18" fill="none" aria-hidden="true">
      <path
        d="M2 9 C10 8, 18 10, 25 9 M19 4 L26 9 L19 14"
        stroke="#C85A3A"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Hand-drawn listener persona doodles for Aura by Spotify.
 */
export function ListenerDoodle({ persona, active = false }) {
  const halo = active ? '#FCE588' : '#F6EFE5';

  if (persona === 'focus') {
    // Focus Seeker — headphones + laptop + glasses
    return (
      <svg viewBox="0 0 96 96" width="76" height="76" fill="none" aria-hidden="true">
        <circle cx="48" cy="50" r="36" fill={halo} />
        {/* Headphone band */}
        <path d="M27 42 C27 22, 69 22, 69 42" stroke="#C85A3A" strokeWidth="3" strokeLinecap="round" />
        {/* Shoulders */}
        <path d="M22 86 C25 69, 34 63, 48 63 C62 63, 71 69, 74 86" fill="#FFFFFF" stroke="#111111" strokeWidth="2" />
        {/* Head */}
        <circle cx="48" cy="43" r="16" fill="#FFFFFF" stroke="#111111" strokeWidth="2" />
        {/* Hair */}
        <path d="M32 39 C33 26, 62 25, 64 39 C57 32, 39 32, 32 39 Z" fill="#111111" />
        {/* Ear cups */}
        <rect x="25" y="38" width="6" height="12" rx="3" fill="#C85A3A" stroke="#111111" strokeWidth="1.5" />
        <rect x="65" y="38" width="6" height="12" rx="3" fill="#C85A3A" stroke="#111111" strokeWidth="1.5" />
        {/* Glasses */}
        <circle cx="42" cy="43" r="4.5" stroke="#111111" strokeWidth="1.5" />
        <circle cx="54" cy="43" r="4.5" stroke="#111111" strokeWidth="1.5" />
        <line x1="46.5" y1="43" x2="49.5" y2="43" stroke="#111111" strokeWidth="1.4" />
        {/* Focused expression */}
        <path d="M44 52 L52 52" stroke="#111111" strokeWidth="1.8" strokeLinecap="round" />
        {/* Tiny laptop corner */}
        <polygon points="32,86 64,86 60,74 36,74" fill="#EBDCC8" stroke="#111111" strokeWidth="1.6" />
      </svg>
    );
  }

  if (persona === 'emotional') {
    // Emotional Listener — musical notes + wavy hair + warm expression
    return (
      <svg viewBox="0 0 96 96" width="76" height="76" fill="none" aria-hidden="true">
        <circle cx="48" cy="50" r="36" fill={halo} />
        {/* Flowing hair */}
        <path d="M27 56 C25 31, 35 22, 48 22 C61 22, 71 31, 69 56 Z" fill="#111111" />
        {/* Shoulders */}
        <path d="M22 86 C25 69, 34 63, 48 63 C62 63, 71 69, 74 86" fill="#FFFFFF" stroke="#111111" strokeWidth="2" />
        {/* Face */}
        <circle cx="48" cy="43" r="15.5" fill="#FFFFFF" stroke="#111111" strokeWidth="2" />
        {/* Closed peaceful eyes */}
        <path d="M39 42 Q42 45 45 42 M51 42 Q54 45 57 42" stroke="#111111" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M43 51 Q48 55 53 51" stroke="#111111" strokeWidth="1.8" strokeLinecap="round" />
        {/* Earbud wire */}
        <circle cx="33" cy="46" r="2.5" fill="#C85A3A" />
        <circle cx="63" cy="46" r="2.5" fill="#C85A3A" />
        {/* Floating music note doodle */}
        <path d="M74 28 L74 17 L83 15 L83 25" stroke="#C85A3A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="71.5" cy="28" r="2.5" fill="#C85A3A" />
        <circle cx="80.5" cy="25" r="2.5" fill="#C85A3A" />
      </svg>
    );
  }

  // Recovery User — tired / late-night decompression + crescent moon doodle
  return (
    <svg viewBox="0 0 96 96" width="76" height="76" fill="none" aria-hidden="true">
      <circle cx="48" cy="50" r="36" fill={halo} />
      {/* Cozy sweater shoulders */}
      <path d="M22 86 C25 69, 34 63, 48 63 C62 63, 71 69, 74 86" fill="#FFFFFF" stroke="#111111" strokeWidth="2" />
      <path d="M36 65 Q48 73 60 65" stroke="#C85A3A" strokeWidth="2.2" fill="none" />
      {/* Head */}
      <circle cx="48" cy="43" r="16" fill="#FFFFFF" stroke="#111111" strokeWidth="2" />
      {/* Messy relaxed hair */}
      <path d="M31 41 C31 24, 46 21, 58 26 C64 29, 65 36, 64 42 C56 33, 38 33, 31 41 Z" fill="#111111" />
      {/* Gentle sigh / calm eyes */}
      <path d="M39 42 Q42 40 45 42 M51 42 Q54 40 57 42" stroke="#111111" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M44 51 Q48 49 52 51" stroke="#111111" strokeWidth="1.7" strokeLinecap="round" />
      {/* Little late-night crescent moon */}
      <path
        d="M74 18 C69 20, 69 29, 76 30 C71 32, 65 28, 66 22 C67 17, 71 16, 74 18 Z"
        fill="#C85A3A"
      />
    </svg>
  );
}
