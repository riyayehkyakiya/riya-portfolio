/**
 * ============================================================================
 * RIYA NIGAM — PORTFOLIO CONFIGURATION
 * ============================================================================
 * Edit almost everything on your site from this single file:
 *   - Personal info, role pill, bio, email, socials, resume PDF link
 *   - Hero cutout photo + outline color ("yellow" or "terracotta")
 *   - Your 3 featured case studies (landing card + full case study page)
 *   - Skills grouped by Methods / Tools / Technical
 *   - About section bio, Polaroid snapshots, and "currently" notes
 *
 * TIP: Put any real images or your resume PDF inside the `public/` folder
 * (for example `public/riya-cutout.png` or `public/resume.pdf`) and reference
 * them with a leading slash like `"/riya-cutout.png"` or `"/resume.pdf"`.
 * ============================================================================
 */

const asset = (file) => `${import.meta.env.BASE_URL}${file.replace(/^\//, '')}`;

export const portfolioData = {
  site: {
    name: 'riya nigam',
    email: 'riya.nigam.2705@gmail.com',
    /**
     * When your resume PDF is ready, place it at `public/resume.pdf`
     * and change this value to `'/resume.pdf'`.
     */
    resumeUrl: '',
    copyrightYear: '2026',
    footerNote: 'built from scratch :)',
    socials: [
      { label: 'linkedin', url: 'https://linkedin.com', placeholder: true },
      { label: 'github', url: 'https://github.com/riyayehkyakiya', placeholder: false },
    ],
  },

  hero: {
    statusPill: 'open to: pm · ai-pm · product analyst · growth',
    greeting: "Hi, I'm Riya!",
    /**
     * PHOTO CUTOUT INSTRUCTIONS:
     * 1. Remove the background from your photo (e.g. remove.bg or Canva) and export a PNG.
     * 2. Save it to `public/riya-cutout.png`.
     * 3. Set `photoUrl: '/riya-cutout.png'` below.
     * The site automatically converts it to crisp B&W and wraps it in your
     * chosen organic sticker outline (`yellow` or `terracotta`)!
     */
    photoUrl: asset('/riya-cutout.png'),
    photoAlt: 'Riya Nigam cutout portrait',
    photoOutline: 'yellow', // 'yellow' (#FCE588) or 'terracotta' (#C85A3A)
    photoCaption: "that's me!",
    /**
     * Interactive Hero Flipbook photos — hover to gently cycle through them,
     * or click/tap to flip immediately. Edit, reorder, or remove any entry here!
     */
    photos: [
      { src: asset('/riya-cutout.png'), caption: "that's me!", alt: 'Riya Nigam smiling portrait' },
      { src: asset('/riya-cutout-3.png'), caption: 'always curious', alt: 'Riya Nigam holding phone' },
      { src: asset('/riya-cutout-4.png'), caption: 'in pm mode', alt: 'Riya Nigam thoughtful pose' },
      { src: asset('/riya-cutout-5.png'), caption: 'hi there :)', alt: 'Riya Nigam warm close-up smile' },
    ],
    /**
     * Highlighted hero intro — `accent` can be 'yellow', 'terracotta', or null.
     */
    taglineParts: [
      { text: 'i turn messy data and user behavior into ', accent: null },
      { text: 'product strategy', accent: 'terracotta' },
      { text: ', ', accent: null },
      { text: 'growth experiments', accent: 'yellow' },
      { text: ', and ', accent: null },
      { text: 'ai experiences', accent: 'terracotta' },
      { text: '.', accent: null },
    ],
    secondaryLine:
      'obsessed with the "why" behind user behavior—bridging analytics, experimentation, and thoughtful product craft.',
  },

  workSection: {
    title: 'work',
    subtitle: 'ai-pm / experimentation / product analytics',
  },

  /**
   * EXACTLY 3 FEATURED PROJECTS
   * Each object powers both its landing page card AND its dedicated `/work/:slug` case study page.
   */
  projects: [
    {
      slug: 'aura-spotify',
      orderLabel: '01',
      duration: '2026 · ai-pm',
      title: 'aura — spotify',
      cardRole: 'ai-pm · live interactive demo',
      /**
       * Card visual theme — stays strictly inside the white + terracotta + warm sand + pastel yellow palette:
       * 'terracotta' | 'sand' | 'yellow'
       */
      theme: 'terracotta',
      accentHex: '#C85A3A',
      /**
       * Optional: replace the built-in wireframe graphic with your own screenshot
       * by placing an image in `public/` and setting e.g. `cardImage: '/aura-preview.png'`.
       */
      cardImage: '',
      cardVisualType: 'aura',
      bannerRole: 'AI-PM Case Study + Interactive Prototype',
      metadata: [
        { label: 'ROLE', value: 'AI Product Manager' },
        { label: 'FOCUS', value: 'AI-PM · Discovery · Personalization' },
        { label: 'DELIVERABLE', value: 'PRD + Live Interactive Demo' },
        { label: 'STATUS', value: 'Case Study + Prototype' },
      ],
      /**
       * Add your live deployed Aura demo URL here when ready (e.g. 'https://aura-demo.vercel.app').
       */
      liveDemo: {
        url: 'https://vibe-adapt.vercel.app/',
        ctaLabel: 'launch live interactive demo ↗',
        placeholderNote:
          'Interactive demo live at https://vibe-adapt.vercel.app/.',
      },
      introParagraph:
        'Aura is a concept AI layer for Spotify that translates subtle listener mood, time-of-day context, and natural-language intent into adaptive playlists—solving decision fatigue without breaking listener trust.',
      highlightedPhrases: ['adaptive playlists', 'decision fatigue'],
      methods: [
        'AI Product Strategy',
        'User Discovery',
        'Prompt & Eval Design',
        'Rapid Prototyping',
        'Guardrail Metrics',
      ],
      highlights: [
        { value: '0→1', label: 'AI Feature Concept & PRD' },
        { value: 'Live', label: 'Interactive Prototype Flow' },
        { value: '3 Pillars', label: 'Intent · Context · Control' },
      ],
      sections: [
        {
          id: 'problem',
          heading: 'Problem & User Signal',
          body: [
            'Listeners often open Spotify knowing the feeling they want—late-night deep focus, rainy commute reset, post-workout wind-down—but existing algorithmic mixes either feel repetitive or require too many manual skips to calibrate.',
            'Draft placeholder: Replace this paragraph with your exact user interview quotes, behavioral drop-off observations, or survey insights that motivated Aura.',
          ],
          callout: {
            label: 'CORE HYPOTHESIS',
            text: 'Giving listeners lightweight conversational steering plus transparent mood sliders increases session completion rate while reducing early skip-rate within the first 5 tracks.',
          },
        },
        {
          id: 'strategy',
          heading: 'AI Product Strategy & Experience',
          body: [
            'Rather than hiding recommendations behind a black-box chat window, Aura blends natural-language mood prompts with tactile controls (energy, familiarity vs. discovery, tempo) so users stay in the driver’s seat.',
            'Key AI product decisions include fast cold-start fallbacks, explainable track tags ("why this fits your vibe"), and strict latency budgets so generation feels instantaneous.',
          ],
          bullets: [
            'Input Layer: Natural-language vibe prompt + 1-tap contextual mood presets.',
            'Control Layer: Real-time familiarity slider (comfort favorites ↔ fresh discovery).',
            'Trust Layer: Inline track rationale + instant "less like this" feedback loop.',
          ],
        },
        {
          id: 'demo',
          heading: 'Live Interactive Demo & Core Flow',
          body: [
            'Walk recruiters through the end-to-end interactive flow: Mood Prompt → Adaptive Queue Generation → Live Tuning → Save to Library. Embed screenshots or link straight to your interactive prototype below.',
          ],
          isDemoSlot: true,
        },
        {
          id: 'metrics',
          heading: 'Evals, Success Metrics & Tradeoffs',
          body: [
            'Defining success for an AI feature requires pairing product engagement metrics with model quality evaluations and latency/cost guardrails.',
          ],
          table: {
            headers: ['Category', 'Metric', 'Target / Guardrail'],
            rows: [
              ['North Star', '30-min Adaptive Session Completion', 'Lift vs. standard Radio baseline'],
              ['Engagement', 'Early Skip Rate (first 5 tracks)', 'Decrease by 15–20%'],
              ['AI Quality Eval', 'Mood-to-Track Relevance Score', '>= 4.2 / 5 on golden eval set'],
              ['Guardrail', 'P95 Playlist Generation Latency', '< 1.8s with graceful cached fallback'],
            ],
          },
        },
      ],
    },

    {
      slug: 'pixelpay-growth',
      orderLabel: '02',
      duration: '9-week capstone · core pm',
      title: 'pixelpay growth',
      cardRole: 'core pm · experimentation · monetization',
      theme: 'sand',
      accentHex: '#C85A3A',
      cardImage: '',
      cardVisualType: 'pixelpay',
      bannerRole: 'Core PM · Experimentation & Monetization',
      metadata: [
        { label: 'ROLE', value: 'Product Manager' },
        { label: 'FOCUS', value: 'Activation · Experimentation · Monetization' },
        { label: 'DELIVERABLE', value: 'Growth Strategy + Experiment Roadmap' },
        { label: 'METHODS', value: 'A/B Testing · Paywall & Funnel Design' },
      ],
      introParagraph:
        'A core PM growth and monetization case study for PixelPay—diagnosing funnel drop-off, designing structured A/B experiments, and aligning value-moment paywalls to lift conversion without hurting retention.',
      highlightedPhrases: ['funnel drop-off', 'structured A/B experiments', 'value-moment paywalls'],
      methods: [
        'Funnel Diagnosis',
        'A/B Experimentation',
        'Monetization & Pricing',
        'RICE Prioritization',
        'PRD & Specs',
      ],
      highlights: [
        { value: 'Funnel', label: 'Activation-to-Paid Diagnosis' },
        { value: 'A/B Tests', label: 'Hypothesis-Driven Roadmap' },
        { value: 'ARPU', label: 'Retention-Safe Monetization' },
      ],
      sections: [
        {
          id: 'diagnosis',
          heading: 'Context & Funnel Diagnosis',
          body: [
            'PixelPay saw strong top-of-funnel acquisition, yet a steep drop between first wallet setup and repeat high-intent transactions—limiting both paid tier upgrades and organic referrals.',
            'Draft placeholder: Swap in your exact PixelPay funnel conversion numbers, user segments, and root-cause breakdown here.',
          ],
          callout: {
            label: 'KEY BOTTLENECK',
            text: 'Users hit monetization prompts before experiencing their first "aha" payout moment—creating friction too early in the lifecycle.',
          },
        },
        {
          id: 'experiments',
          heading: 'Experimentation Roadmap',
          body: [
            'Prioritized growth bets using an impact-vs-effort & confidence framework, sequencing low-risk activation fixes ahead of pricing and packaging experiments.',
          ],
          table: {
            headers: ['Experiment', 'Hypothesis', 'Primary Metric', 'Guardrail'],
            rows: [
              [
                'E1: Guided First Transfer',
                'Checklist + instant fee preview reduces onboarding hesitation',
                'D1 Activation Rate',
                'KYC Drop-off Rate',
              ],
              [
                'E2: Value-Moment Paywall',
                'Triggering Pro upsell right after 2nd successful payout lifts intent',
                'Free-to-Paid Conversion',
                'D14 Retention',
              ],
              [
                'E3: Tiered Cashback Bundles',
                'Reframing Pro around predictable savings improves perceived ROI',
                'Net ARPU & Trial Start',
                'Support Ticket Volume',
              ],
            ],
          },
        },
        {
          id: 'monetization',
          heading: 'Monetization Strategy & Tradeoffs',
          body: [
            'Balanced short-term revenue capture with long-term habit formation by keeping core everyday transfers frictionless while packaging power-user automation, instant settlements, and analytics into PixelPay Pro.',
          ],
          bullets: [
            'Anchored pricing around clear monthly break-even savings for active users.',
            'Introduced annual billing nudge only after users demonstrated 30-day repeat usage.',
            'Defined kill-criteria upfront for any experiment that increased churn > 1.5%.',
          ],
        },
        {
          id: 'learnings',
          heading: 'Expected Impact & Key Takeaways',
          body: [
            'Draft placeholder: Add your modeled lift range, sensitivity analysis, and what you would test next in v2 once you finalize your numbers.',
          ],
        },
      ],
    },

    {
      slug: 'analytics-project',
      orderLabel: '03',
      duration: '2026 · analytics',
      title: 'growth analytics',
      cardRole: 'product analytics · sql · python · power bi',
      theme: 'yellow',
      accentHex: '#B87A14',
      cardImage: '',
      cardVisualType: 'analytics',
      bannerRole: 'Product Analytics & Growth · SQL + Python + Power BI',
      metadata: [
        { label: 'ROLE', value: 'Product Analyst' },
        { label: 'STACK', value: 'SQL · Python · Power BI' },
        { label: 'FOCUS', value: 'Cohorts · Retention · Growth Levers' },
        { label: 'DELIVERABLE', value: 'Interactive Dashboard + Growth Memo' },
      ],
      introParagraph:
        'An end-to-end product analytics and growth investigation combining SQL cohort modeling, Python exploratory analysis, and an executive Power BI dashboard to uncover retention drivers and actionable revenue levers.',
      highlightedPhrases: ['SQL cohort modeling', 'Python exploratory analysis', 'Power BI dashboard'],
      methods: [
        'SQL Cohort Modeling',
        'Python (Pandas / EDA)',
        'Power BI Dashboards',
        'Retention & Churn Analysis',
        'Executive Storytelling',
      ],
      highlights: [
        { value: 'SQL', label: 'Funnel & Cohort Queries' },
        { value: 'Python', label: 'Segmentation & Statistical Tests' },
        { value: 'Power BI', label: 'Decision-Ready KPI Views' },
      ],
      sections: [
        {
          id: 'question',
          heading: 'Business Question & Dataset',
          body: [
            'Draft placeholder: Update the project title (`title` in src/data/portfolio.js) and describe your exact dataset, row volume, time window, and the core business question you investigated.',
            'Structured the analysis around three stakeholder questions: Where are users churning fastest? Which early behaviors predict 30-day retention? Which customer segments drive disproportionate LTV?',
          ],
        },
        {
          id: 'sql-python',
          heading: 'SQL & Python Investigation',
          body: [
            'Built modular SQL CTEs to compute weekly signup cohorts, activation milestones, and rolling retention curves—then used Python to validate behavioral correlations and run significance checks across segments.',
          ],
          codeSnippet: {
            label: 'SAMPLE SQL PATTERN (REPLACE WITH YOUR QUERY)',
            code: `WITH first_action AS (
  SELECT user_id, DATE_TRUNC('week', MIN(event_time)) AS cohort_week
  FROM user_events
  WHERE event_name = 'signup_completed'
  GROUP BY 1
)
SELECT
  f.cohort_week,
  COUNT(DISTINCT f.user_id) AS cohort_size,
  ROUND(100.0 * COUNT(DISTINCT r.user_id) / COUNT(DISTINCT f.user_id), 1) AS d30_retention_pct
FROM first_action f
LEFT JOIN user_events r
  ON f.user_id = r.user_id
 AND r.event_time >= f.cohort_week + INTERVAL '30 days'
GROUP BY 1
ORDER BY 1;`,
          },
        },
        {
          id: 'dashboard',
          heading: 'Power BI Dashboard & Visual Insights',
          body: [
            'Designed a clean, stakeholder-ready Power BI report separating executive KPI health (top band), funnel & cohort diagnostics (middle), and sliceable segment filters (channel, device, plan).',
            'Draft placeholder: Drop a crisp screenshot of your Power BI dashboard into `public/` and link it here so hiring managers can inspect your visual clarity.',
          ],
          callout: {
            label: 'ACTIONABLE FINDING',
            text: 'Replace this box with your #1 sharpest data-backed insight—e.g., users who complete [key action] within 48 hours retain at 2.4x the average cohort rate.',
          },
        },
        {
          id: 'recommendations',
          heading: 'Prioritized Growth Recommendations',
          body: [
            'Translated analytical findings into three concrete product & lifecycle experiments ranked by expected retention lift and engineering effort.',
          ],
          bullets: [
            'Recommendation 1: Redesign onboarding around the highest-leverage activation milestone.',
            'Recommendation 2: Trigger targeted re-engagement nudges for at-risk Day-7 cohorts.',
            'Recommendation 3: Double down acquisition spend on channels with the highest 60-day LTV/CAC.',
          ],
        },
      ],
    },
  ],

  skillsSection: {
    title: 'skills',
    subtitle: 'methods / tools / technical',
    groups: [
      {
        category: 'Methods',
        items: [
          'Product Strategy',
          'A/B Experimentation',
          'Funnel & Cohort Analysis',
          'Monetization & Pricing',
          'PRD & Roadmapping',
          'User Discovery',
          'AI Product & Evals',
          'KPI & North Star Design',
          'RICE Prioritization',
        ],
      },
      {
        category: 'Tools',
        items: [
          'Power BI',
          'Figma',
          'Amplitude / Mixpanel',
          'Notion',
          'Jira & Linear',
          'Excel / Sheets',
          'Miro',
          'Google Analytics',
        ],
      },
      {
        category: 'Technical',
        items: [
          'SQL',
          'Python (Pandas / NumPy)',
          'Prompt Engineering',
          'LLM Prototyping',
          'Statistical Testing',
          'Data Modeling',
          'APIs & JSON',
          'HTML / CSS / JS',
        ],
      },
    ],
  },

  aboutSection: {
    title: 'about',
    subtitle: 'a little bit more about me :)',
    paragraphs: [
      "i've lived in a few different cities growing up—currently based in delhi ncr—and somehow picked up a little habit, favorite food spot, or memory from each one. right now i'm wrapping up my final semester of mechanical engineering at iit roorkee, soaking in my last months on campus and figuring out what's next.",
      "outside of work, you'll usually find me curating playlists for oddly specific moods, doodling in the margins, experimenting in the kitchen, or hunting down good coffee and new places to eat. i keep a running digital diary of places, people, and small moments—and have a habit of turning an ordinary day into a photo dump.",
      "i'm the person who takes ownership very seriously, dresses up for any excuse (and occasionally invents one), and still overthinks a movie ending three days later. still learning, building things, and making the most of it all :)",
    ],
    polaroids: [
      {
        caption: 'coffee + playlists',
        tag: '01 · coffee',
        tilt: '-2deg',
        tapeColor: 'yellow',
        image: asset('/polaroid-coffee.jpg'),
      },
      {
        caption: 'manali snow',
        tag: '02 · travel',
        tilt: '1.8deg',
        tapeColor: 'terracotta',
        image: asset('/polaroid-manali.jpg'),
      },
      {
        caption: "baker's spirit",
        tag: '03 · kitchen',
        tilt: '-1.5deg',
        tapeColor: 'sand',
        image: asset('/polaroid-baking.jpg'),
      },
      {
        caption: 'pine trees of manali',
        tag: '04 · pines',
        tilt: '2deg',
        tapeColor: 'yellow',
        image: asset('/polaroid-pines.jpg'),
      },
      {
        caption: 'invented an occasion',
        tag: '05 · dress up',
        tilt: '-1.8deg',
        tapeColor: 'terracotta',
        image: asset('/polaroid-dressup.jpg'),
      },
      {
        caption: 'lovely naini lake',
        tag: '06 · lake',
        tilt: '1.5deg',
        tapeColor: 'sand',
        image: asset('/polaroid-naini.jpg'),
      },
    ],
    highlights: [
      {
        heading: 'currently exploring',
        text: 'consumer ai interfaces, evaluation rubrics for llm features, and retention-first growth loops.',
      },
      {
        heading: 'how i work',
        text: 'start with the user signal, size the opportunity with data, test small and fast, iterate with honesty.',
      },
      {
        heading: 'say hi about',
        text: 'pm / ai-pm / product analyst roles, product teardowns, growth experiments, or your favorite playlist.',
      },
    ],
  },
};
