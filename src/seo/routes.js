export const SITE_ORIGIN = 'https://riyanigam.in';
export const SITE_NAME = 'Riya Nigam';
export const DEFAULT_IMAGE = `${SITE_ORIGIN}/apple-touch-icon.png`;

export const SEO_ROUTES = [
  {
    path: '/',
    canonical: `${SITE_ORIGIN}/`,
    title: 'riya nigam · product · ai-pm · growth',
    description:
      'Portfolio of Riya Nigam, turning messy data and user behavior into product strategy, growth experiments, and AI experiences.',
    ogImage: DEFAULT_IMAGE,
    twitterCard: 'summary',
    ogType: 'website',
  },
  {
    path: '/work/',
    canonical: `${SITE_ORIGIN}/work/`,
    title: 'Work Gallery · Riya Nigam',
    description:
      'Selected product management, AI-PM, and growth case studies by Riya Nigam: Spotify Aura, PixelPay Growth, and Splitwise D30 Retention.',
    ogImage: DEFAULT_IMAGE,
    twitterCard: 'summary',
    ogType: 'website',
  },
  {
    path: '/process/',
    canonical: `${SITE_ORIGIN}/process/`,
    title: 'Process & Toolkit · Riya Nigam',
    description:
      'How Riya Nigam approaches product problems from user discovery and impact sizing to experimentation, AI evals, and launch guardrails.',
    ogImage: DEFAULT_IMAGE,
    twitterCard: 'summary',
    ogType: 'website',
  },
  {
    path: '/about/',
    canonical: `${SITE_ORIGIN}/about/`,
    title: 'About · Riya Nigam',
    description:
      'About Riya Nigam: IIT Roorkee final-year engineering student blending product rigor with a designer eye across PM, AI-PM, and UX.',
    ogImage: DEFAULT_IMAGE,
    twitterCard: 'summary',
    ogType: 'website',
  },
  {
    path: '/work/aura-spotify/',
    canonical: `${SITE_ORIGIN}/work/aura-spotify/`,
    title: 'Spotify Aura: A GenAI Integration · Riya Nigam',
    description:
      'AI-PM case study and interactive prototype for Spotify Aura, turning natural-language mood prompts into adaptive 4-phase listening arcs.',
    ogImage: `${SITE_ORIGIN}/cover-aura.png`,
    twitterCard: 'summary_large_image',
    ogType: 'article',
  },
  {
    path: '/work/pixelpay-growth/',
    canonical: `${SITE_ORIGIN}/work/pixelpay-growth/`,
    title: 'PixelPay Growth & Monetization · Riya Nigam',
    description:
      'Core PM growth and monetization case study for PixelPay, diagnosing funnel drop-off and designing retention-safe A/B experiments.',
    ogImage: `${SITE_ORIGIN}/cover-pixelpay.jpg`,
    twitterCard: 'summary_large_image',
    ogType: 'article',
  },
  {
    path: '/work/splitwise-retention/',
    canonical: `${SITE_ORIGIN}/work/splitwise-retention/`,
    title: 'Splitwise D30 Retention Teardown · Riya Nigam',
    description:
      'Product teardown diagnosing post-settlement churn on Splitwise with 1-tap UPI handoff, Monthly Flat Pulse, wireframes, and roadmap.',
    ogImage: `${SITE_ORIGIN}/cover-splitwise.png`,
    twitterCard: 'summary_large_image',
    ogType: 'article',
  },
];

export const NOT_FOUND_META = {
  title: 'Page Not Found · Riya Nigam',
  description: 'The requested page could not be found on riyanigam.in.',
  canonical: null,
  robots: 'noindex',
  ogImage: DEFAULT_IMAGE,
  twitterCard: 'summary',
  ogType: 'website',
};

const ROUTE_ALIASES = {
  '/practice/': '/process/',
};

function normalizePath(pathname) {
  if (!pathname || typeof pathname !== 'string') return '/';
  const collapsed = pathname.toLowerCase().replace(/\/+/g, '/');
  if (collapsed === '/') return '/';
  const withLeading = collapsed.startsWith('/') ? collapsed : `/${collapsed}`;
  const withTrailing = withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
  return ROUTE_ALIASES[withTrailing] || withTrailing;
}

export function resolveRouteSeo(pathname) {
  const normalized = normalizePath(pathname);
  const match = SEO_ROUTES.find((route) => route.path === normalized);
  if (!match) {
    return { ...NOT_FOUND_META };
  }
  return { ...match, robots: 'index, follow' };
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const HOME_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_ORIGIN}/#website`,
      url: `${SITE_ORIGIN}/`,
      name: SITE_NAME,
      description: SEO_ROUTES[0].description,
      inLanguage: 'en',
    },
    {
      '@type': 'Person',
      '@id': `${SITE_ORIGIN}/#person`,
      name: SITE_NAME,
      url: `${SITE_ORIGIN}/`,
      jobTitle: 'Product Manager & AI Product Manager',
      alumniOf: {
        '@type': 'CollegeOrUniversity',
        name: 'Indian Institute of Technology Roorkee',
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Delhi NCR',
        addressCountry: 'IN',
      },
      sameAs: [
        'https://www.linkedin.com/in/riyanigam27/',
        'https://github.com/riyayehkyakiya',
        'https://www.instagram.com/riyanigam_/',
      ],
    },
  ],
};

export function renderSeoHead(meta, { includeJsonLd = false, robotsOverride = null } = {}) {
  const robots = robotsOverride || meta.robots || 'index, follow';
  const lines = [
    `    <title>${escapeHtml(meta.title)}</title>`,
    `    <meta name="description" content="${escapeHtml(meta.description)}" />`,
    `    <meta name="robots" content="${escapeHtml(robots)}" />`,
  ];

  if (meta.canonical) {
    lines.push(`    <link rel="canonical" href="${escapeHtml(meta.canonical)}" />`);
  }

  lines.push(
    `    <meta property="og:type" content="${escapeHtml(meta.ogType || 'website')}" />`,
    `    <meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" />`,
    `    <meta property="og:locale" content="en_IN" />`,
    `    <meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `    <meta property="og:description" content="${escapeHtml(meta.description)}" />`,
  );

  if (meta.canonical) {
    lines.push(`    <meta property="og:url" content="${escapeHtml(meta.canonical)}" />`);
  }

  lines.push(
    `    <meta property="og:image" content="${escapeHtml(meta.ogImage || DEFAULT_IMAGE)}" />`,
    `    <meta name="twitter:card" content="${escapeHtml(meta.twitterCard || 'summary')}" />`,
    `    <meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `    <meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `    <meta name="twitter:image" content="${escapeHtml(meta.ogImage || DEFAULT_IMAGE)}" />`,
  );

  if (includeJsonLd) {
    lines.push(
      `    <script type="application/ld+json">${JSON.stringify(HOME_JSON_LD)}</script>`,
    );
  }

  return lines.join('\n');
}
