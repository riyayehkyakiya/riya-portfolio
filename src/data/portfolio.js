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
    footerNote: 'fueled by coffee & good playlists :)',
    socials: [
      { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/riyanigam27/' },
      { id: 'github', label: 'GitHub', href: 'https://github.com/riyayehkyakiya' },
      { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/riyanigam_/' },
      { id: 'email', label: 'Email', href: 'mailto:riya.nigam.2705@gmail.com' },
    ],
  },

  hero: {
    statusPill: 'open to: pm · ai-pm · product analyst · growth',
    wipNote: 'p.s. portfolio still in the making :)',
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
    photos: [
      { src: asset('/riya-cutout.png'), caption: "that's me!", alt: 'Riya Nigam smiling portrait' },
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
      'obsessed with the "why" behind user behavior, bridging analytics, experimentation, and thoughtful product craft.',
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
      duration: 'may – jun 2026',
      basis: 'ideation',
      title: 'Spotify Aura - a GenAI integration',
      displayTitle: 'Spotify Aura - a GenAI integration',
      listTitle: 'Spotify Aura',
      cardRole: 'ai-pm · live prototype',
      /**
       * Card visual theme — stays strictly inside the white + terracotta + warm sand + pastel yellow palette:
       * 'terracotta' | 'sand' | 'yellow'
       */
      theme: 'terracotta',
      accentHex: '#1DB954',
      /**
       * Static cover image in `public/`.
       */
      cardImage: asset('/cover-aura.png'),
      cardVisualType: 'image',
      directCaseStudy: true,
      bannerRole: 'AI-PM Case Study + Interactive Prototype',
      readTime: '~4 min read',
      pmFocus: 'GenAI · Adaptive Listening',
      deckHeadline: 'Spotify Aura: A GenAI Integration',
      deckSubtitle:
        'A GenAI product integration for Spotify that turns natural-language mood prompts into adaptive 4-phase listening arcs, sensing skip and dwell signals without biometrics to lift Premium conversion, session depth, and retention.',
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
        url: 'https://riyayehkyakiya.github.io/spotify-aura/',
        ctaLabel: 'VIEW PROTOTYPE ↗',
        placeholderNote:
          'Interactive prototype live at https://riyayehkyakiya.github.io/spotify-aura/.',
      },
      listHoverIntro: 'Say how you feel. Spotify shapes and adapts the arc as you listen.',
      listHoverMockups: [
        {
          src: asset('/aura/mockup-compose.png'),
          alt: 'Spotify Aura natural-language mood composer screen',
          caption: '01 MOOD COMPOSER',
        },
        {
          src: asset('/aura/mockup-playing.png'),
          alt: 'Spotify Aura Deep Focus Recovery Arc live playing screen',
          caption: '02 LIVE ADAPTIVE ARC',
        },
      ],
      introParagraph:
        'Aura is a concept AI layer for Spotify that translates subtle listener mood, time-of-day context, and natural-language intent into adaptive playlists, solving decision fatigue without breaking listener trust.',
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
      slides: [
        {
          index: '01',
          label: 'Problem & Market',
          caption: 'Cognitive state mismatch, competitive gaps across streaming and wellness apps, and Spotify scale',
          src: asset('/aura/01_Problem_Market.png'),
        },
        {
          index: '02',
          label: 'Why GenAI',
          caption: 'Why backward-looking ML fails emotional regulation and what present-moment GenAI unlocks',
          src: asset('/aura/02_Why_GenAI.png'),
        },
        {
          index: '03',
          label: 'Users & Trade-offs',
          caption: 'Core personas across focus, emotional processing, and recovery plus deliberate product cuts',
          src: asset('/aura/03_Users_Tradeoffs.png'),
        },
        {
          index: '04',
          label: 'Aura Flow',
          caption: 'End-to-end 4-screen mobile journey from mood expression to silent recalibration and reflection',
          src: asset('/aura/04_Aura_Flow.png'),
        },
        {
          index: '05',
          label: 'Solution Deep Dive',
          caption: 'Five-layer GenAI architecture and key differentiators without intrusive biometrics',
          src: asset('/aura/05_Solution_Deep_Dive.png'),
        },
        {
          index: '06',
          label: 'AI System & MVP',
          caption: 'Safety-first JSON arc pipeline, golden eval targets, phased v0-v2 rollout, and guardrails',
          src: asset('/aura/06_AI_System_MVP.png'),
        },
        {
          index: '07',
          label: 'Impact',
          caption: 'Modeled business impact across Premium conversion, churn reduction, and session depth',
          src: asset('/aura/07_Impact.png'),
        },
        {
          index: '08',
          label: 'Risks',
          caption: 'Risk analysis and mitigations across safety, privacy, latency, user trust, scalability, and adoption',
          src: asset('/aura/08_Risks.png'),
        },
      ],
      sections: [
        {
          id: 'problem',
          heading: 'Problem & User Signal',
          body: [
            'Listeners often open Spotify knowing the feeling they want (late-night deep focus, rainy commute reset, post-workout wind-down), yet existing algorithmic mixes either feel repetitive or require too many manual skips to calibrate.',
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
      duration: 'oct – dec 2026',
      basis: 'pm capstone',
      title: 'pixelpay growth',
      cardRole: 'core pm · experimentation',
      theme: 'sand',
      accentHex: '#C85A3A',
      cardImage: asset('/cover-pixelpay.jpg'),
      cardVisualType: 'pixelpay',
      bannerRole: 'Core PM · Experimentation & Monetization',
      metadata: [
        { label: 'ROLE', value: 'Product Manager' },
        { label: 'FOCUS', value: 'Activation · Experimentation · Monetization' },
        { label: 'DELIVERABLE', value: 'Growth Strategy + Experiment Roadmap' },
        { label: 'METHODS', value: 'A/B Testing · Paywall & Funnel Design' },
      ],
      introParagraph:
        'A core PM growth and monetization case study for PixelPay, diagnosing funnel drop-off, designing structured A/B experiments, and aligning value-moment paywalls to lift conversion without hurting retention.',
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
            'PixelPay saw strong top-of-funnel acquisition, yet a steep drop between first wallet setup and repeat high-intent transactions, limiting both paid tier upgrades and organic referrals.',
            'Draft placeholder: Swap in your exact PixelPay funnel conversion numbers, user segments, and root-cause breakdown here.',
          ],
          callout: {
            label: 'KEY BOTTLENECK',
            text: 'Users hit monetization prompts before experiencing their first "aha" payout moment, creating friction too early in the lifecycle.',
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
      slug: 'mkt-leakage',
      orderLabel: '03',
      duration: 'dec 2026',
      basis: 'product analytics',
      title: 'marketplace leakage',
      cardRole: 'sql · python · excel · power bi',
      theme: 'yellow',
      accentHex: '#B87A14',
      cardImage: asset('/cover-analytics.jpg'),
      cardVisualType: 'analytics',
      bannerRole: 'Product & Marketplace Analytics · MySQL 8.0 + Python + Excel + Power BI',
      metadata: [
        { label: 'ROLE', value: 'Product & Data Analyst' },
        { label: 'STACK', value: 'MySQL 8.0 · Python · Excel · Power BI' },
        { label: 'DATASET', value: '99,441 Olist Orders · 20 Full Months' },
        { label: 'IMPACT', value: 'R$70.1K/yr Line A · Late 6.79% → 5.66%' },
      ],
      introParagraph:
        'An end-to-end marketplace leakage investigation across 99,441 Olist orders, engineering a zero-explosion MySQL 8.0 Star Schema, isolating a 6.73× Day +1 SLA cliff and 135 chronic bad sellers, and sizing R$70.1K/yr in Base-Case GMV protected (Line A, cutting late rate 6.79% → 5.66%) via a deduplicated live Excel & Power BI simulator.',
      highlightedPhrases: [
        'MySQL 8.0 Star Schema',
        '6.73× Day +1 SLA cliff',
        'R$70.1K/yr in Base-Case GMV protected',
      ],
      methods: [
        'MySQL 8.0 Star Schema',
        'Python Root-Cause EDA',
        'Deduplicated Impact Sizing',
        'Power BI DAX + What-If',
        'Unit-Matched Experiments',
      ],
      highlights: [
        { value: '99,441', label: 'Orders Audited (R$0.00 QA Variance)' },
        { value: 'R$70.1K/yr', label: 'Base Line A GMV Protected' },
        { value: '6.79% → 5.66%', label: 'Modeled Late Rate (-1.13 pp)' },
      ],
      sections: [
        {
          id: 'problem-hygiene',
          tabLabel: 'Problem & Hygiene',
          heading: 'Problem Framing & Data Hygiene',
          body: [
            'Audited all 9 raw Olist CSVs (99,441 orders, 96,096 unique buyers) and built a strict MySQL 8.0 Star Schema across 5 marts with 25 automated SQL QA assertions reconciling to R$0.00 GMV variance.',
          ],
        },
        {
          id: 'root-causes',
          tabLabel: 'Root Causes',
          heading: 'Root-Cause EDA Across 6 Hypotheses',
          body: [
            'Quantified the Day +1 SLA cliff (12.42% → 19.63% DSAT, peaking at 80.15%), 77.6% Carrier-Only vs. 22.4% Seller-involved blame split, SP → RJ bottleneck (17.63% of all late orders), Simpson’s Paradox freight friction, 135 Chronic Bad Sellers (20.37% of all 1–2★), and -25.7% 90-day repeat drop.',
          ],
        },
        {
          id: 'impact-pbi',
          tabLabel: 'Impact & Power BI',
          heading: 'Deduplicated Impact Sizing & Power BI Simulator',
          body: [
            'Modeled a strictly deduplicated 4-pool waterfall (9,391 targeted orders, 0 overlap) annualized from 20 full months: Base Case protects R$70,112/yr (Line A), cuts Late Rate 6.79% → 5.66% and DSAT 12.80% → 12.07%, with Line B repeat GMV (R$252/yr 90d) strictly separated.',
          ],
        },
        {
          id: 'action-plan',
          tabLabel: 'Action Plan & Tests',
          heading: 'ROI-Ranked Resolution & 6-Week Unit-Matched Experiments',
          body: [
            'Prioritized P1 Seller Dispatch SLA (60.4% of Line A, Seller Stratified 50/50 RCT), P2 Top-10 Interstate 3PL Rerouting (37.3%, Lane-Level DiD on SP→RJ/BA vs SP→ES/CE), and P3 High-Freight Checkout Guardrail (2.3%, Buyer 50/50 A/B) with 7-day hard stop-loss guardrails.',
          ],
        },
      ],
    },
    {
      slug: 'splitwise-retention',
      orderLabel: '04',
      duration: '2026',
      basis: 'product teardown',
      title: 'splitwise D30 retention',
      cardRole: 'product teardown · retention',
      theme: 'terracotta',
      accentHex: '#1CC29F',
      cardImage: asset('/cover-splitwise.png'),
      cardVisualType: 'image',
      directCaseStudy: true,
      bannerRole: 'Product Teardown · Retention & Engagement Deck',
      readTime: '~4 min read',
      pmFocus: 'Retention & Habit Loops',
      deckHeadline: 'Splitwise: Solving Post-Settlement Retention',
      deckSubtitle:
        'A product teardown diagnosing why young adults in shared urban housing churn after settling a trip or month-end ledger, complete with product solutions, wireframes, and a roadmap to rebuild D30 retention.',
      liveDemo: {
        url: 'https://www.figma.com/proto/MJqMmLIfXsopkKKK4nV3do/splitwise?page-id=0%3A1&node-id=39-15388&p=f&viewport=-687%2C-29%2C0.07&t=aXXqvolSK5Til2wy-1&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=39%3A15050',
        ctaLabel: 'VIEW PROTOTYPE ↗',
      },
      listHoverIntro: 'Fixing post-settlement churn with 1-tap UPI handoff and a monthly flat pulse.',
      listHoverMockups: [
        {
          src: asset('/splitwise/mockup-settle.png'),
          alt: 'Splitwise Settle Balance UPI handoff screen',
          caption: '01 SETTLE HANDOFF',
        },
        {
          src: asset('/splitwise/mockup-pulse.png'),
          alt: 'Splitwise Monthly Flat Pulse retention screen',
          caption: '02 MONTHLY FLAT PULSE',
        },
      ],
      metadata: [
        { label: 'ROLE', value: 'Product Manager' },
        { label: 'FOCUS', value: 'Retention · Habit Loops · India Market' },
        { label: 'DELIVERABLE', value: 'Product Teardown + Solutions + Roadmap' },
        { label: 'FORMAT', value: 'Interactive 3D Slide Deck' },
      ],
      introParagraph:
        'Despite strong adoption for short-term group expense tracking, Splitwise loses users the moment a trip or shared-living ledger settles. This product teardown sizes India’s 40.6M co-living wedge, unpacks Play Store pain themes, and proposes product solutions, wireframes, prioritization, and guardrail metrics.',
      highlights: [
        { metric: '40.6M', label: 'India co-living TAM' },
        { metric: '75%', label: 'Informal shared spend' },
        { metric: 'End-to-End', label: 'Teardown & solutions' },
      ],
      methods: [
        'Market Sizing',
        'Competitive Teardown',
        'User Personas',
        'Problem Breakdown',
        'Wireframing',
        'Prioritization & Roadmap',
        'North Star & Guardrails',
      ],
      slides: [
        {
          index: '01',
          label: 'Overview',
          caption: 'India snapshot, shared expense market & post-settlement user journey',
          src: asset('/splitwise/01_Overview.png'),
        },
        {
          index: '02',
          label: 'Research',
          caption: 'Market sizing (40.65M), competitive matrix, qualitative pain themes & SWOT',
          src: asset('/splitwise/02_Research.png'),
        },
        {
          index: '03',
          label: 'User Personas',
          caption: 'Core roommate & group-traveler personas, motivations and friction points',
          src: asset('/splitwise/03_User_Personas.png'),
        },
        {
          index: '04',
          label: 'Problem Breakdown',
          caption: 'Root-cause decomposition of paywall friction, scribe burnout & ghost balances',
          src: asset('/splitwise/04_Problem_Breakdown.png'),
        },
        {
          index: '05',
          label: 'Solutions',
          caption: 'Targeted product interventions across logging, settlement & monthly closure',
          src: asset('/splitwise/05_Solutions.png'),
        },
        {
          index: '06',
          label: 'Teardown & Wireframes',
          caption: 'Annotated UX teardown and proposed mobile wireframe flows',
          src: asset('/splitwise/06_Teardown_Wireframes.png'),
        },
        {
          index: '07',
          label: 'Prioritization & Roadmap',
          caption: 'Impact-effort prioritization matrix and phased rollout roadmap',
          src: asset('/splitwise/07_Prioritization_Roadmap.png'),
        },
        {
          index: '08',
          label: 'Metrics & Risks',
          caption: 'North Star metric, D30 retention guardrails and risk mitigation plan',
          src: asset('/splitwise/08_Metrics_Risks.png'),
        },
      ],
      sections: [
        {
          id: 'overview',
          tabLabel: 'Overview',
          heading: 'Post-Settlement Retention Teardown',
          body: [
            'Splitwise owns the split step but loses users at settlement when groups switch to external UPI apps and never return, collapsing D30 retention.',
          ],
        },
      ],
    },
  ],

  skillsSection: {
    title: 'skills',
    subtitle: 'skills & stack',
    groups: [
      {
        category: 'Discovery & Strategy',
        items: [
          'User Discovery',
          'User Research',
          'Surveys',
          'Funnel & Cohort Analysis',
          'Product Strategy',
          'RICE Prioritization',
          'Monetization & Pricing',
          'PRD & Roadmapping',
          'Data Modeling',
        ],
      },
      {
        category: 'Design & Prototyping',
        items: [
          'UI/UX Design',
          'Graphic Design',
          'LLM Prototyping',
          'Prompt Engineering',
          'Vibe Coding',
        ],
      },
      {
        category: 'Experimentation & AI',
        items: [
          'A/B Experimentation',
          'Statistical Testing',
          'AI Product & Evals',
          'KPI & North Star Design',
        ],
      },
    ],
    techStack: [
      { id: 'figma', name: 'Figma' },
      { id: 'canva', name: 'Canva' },
      { id: 'html', name: 'HTML5' },
      { id: 'css', name: 'CSS3' },
      { id: 'sql', name: 'SQL' },
      { id: 'python', name: 'Python' },
      { id: 'powerbi', name: 'Power BI' },
      { id: 'excel', name: 'Excel' },
      { id: 'ga', name: 'Google Analytics' },
      { id: 'notion', name: 'Notion' },
    ],
  },

  aboutSection: {
    title: 'about',
    subtitle: 'a little bit more about me :)',
    paragraphs: [
      "i've lived in a few different cities growing up and somehow picked up a little habit, favorite food spot, or memory from each one. right now i'm wrapping up my final semester of mechanical engineering at iit roorkee, soaking in my last months on campus and figuring out what's next.",
      "outside of work, you'll usually find me curating playlists for oddly specific moods, doodling in the margins, experimenting in the kitchen, or hunting down good coffee and new places to eat. i keep a running digital diary of places, people, and small moments, and have a habit of turning an ordinary day into a photo dump.",
      "i'm the person who takes ownership very seriously and still overthinks a movie ending three days later. still learning, building things, and making the most of it all :)",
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
        caption: 'freezing, still smiling',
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
        caption: 'quiet afternoon in the pines',
        tag: '04 · pines',
        tilt: '2deg',
        tapeColor: 'yellow',
        image: asset('/polaroid-pines.jpg'),
      },
      {
        caption: 'naini lake (yes, i took this)',
        tag: '05 · lake',
        tilt: '-1.8deg',
        tapeColor: 'sand',
        image: asset('/polaroid-naini.jpg'),
      },
      {
        caption: 'overdressed for a tuesday',
        tag: '06 · dress up',
        tilt: '1.5deg',
        tapeColor: 'terracotta',
        image: asset('/polaroid-dressup.jpg'),
      },
    ],
    highlights: [
      {
        heading: 'how i landed here',
        text: 'started in graphic and ui/ux design, got curious about the data and decisions behind the pixels, and found my way into product.',
      },
      {
        heading: 'how i work',
        text: 'start with the user signal, size the opportunity with data, test small and fast, iterate with honesty.',
      },
    ],
    sayHiNote: {
      heading: 'say hi about',
      text: 'pm / ai-pm / product analyst roles, product teardowns, growth experiments, or your favorite playlist.',
    },
  },
};
