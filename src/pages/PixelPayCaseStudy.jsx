import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { portfolioData } from '../data/portfolio';
import { MerchantDoodle, StakeholderDoodle } from '../components/CaseDoodles';
import CaseStudyRating from '../components/CaseStudyRating';

const CHAPTERS = [
  { id: 'ch-1', label: '01 · Discovery & Strategy (Wks 1–3)' },
  { id: 'ch-2', label: '02 · Prioritise & Define (Wks 4–5)' },
  { id: 'ch-3', label: '03 · Craft & Validate (Wks 6–7)' },
  { id: 'ch-4', label: '04 · Ship & Grow (Wks 8–9)' },
];

const MERCHANTS = [
  {
    id: 'deepak',
    name: 'Deepak',
    context: 'Kirana Store · Pune',
    quote:
      '“Even when it worked, the settlement took three days. My cash flow... I need money fast.”',
    jtbd: 'When a customer wants to pay digitally at my shop, I want the transaction to complete instantly, so I can look competent and not lose the sale to cash.',
    implication:
      'Speed and reliability at the counter protect merchant reputation—and slow settlement directly threatens daily inventory cash flow.',
  },
  {
    id: 'rashida',
    name: 'Rashida',
    context: 'Salon Owner · Mumbai',
    quote:
      '“That money didn’t hit my account for five days. I had to dip into my personal savings.”',
    jtbd: 'When I complete a large service, I want the payment to settle in my account the same day, so I can pay my suppliers the next morning without touching my personal savings.',
    implication:
      'Unpredictable settlement windows turn a payment app into personal financial stress. Settlement confidence is a core trust promise.',
  },
  {
    id: 'vikram',
    name: 'Vikram',
    context: 'Restaurant · Bengaluru',
    quote:
      '“The device was idle 40% of the time but I was still paying the monthly fee.”',
    jtbd: 'When I review my monthly expenses, I want clear reports showing which payment tool is actually earning its cost, so I can make confident decisions about what to keep paying for.',
    implication:
      'Without clear, readable reporting on what the platform earned them, merchants question ROI and churn from paid tools.',
  },
];

const SUMMARY_STATES = [
  {
    id: 'normal',
    label: 'Normal Day',
    dateLabel: '14 Aug · Ready at 6:52 AM',
    banner: null,
    gross: '₹14,850',
    txCount: '42 successful payments',
    rows: [
      { label: 'Refunds processed (1)', value: '-₹350', tone: 'muted' },
      { label: 'Net payment activity', value: '₹14,500', tone: 'strong' },
      { label: 'Settled to bank', value: '₹11,200', tone: 'strong' },
      { label: 'Pending settlement', value: '₹3,300', tone: 'accent' },
      { label: 'Failed payments (excluded)', value: '2 txns', tone: 'muted' },
    ],
    ruleTitle: 'Standard Daily Batch (Happy Path)',
    ruleText:
      'Overnight scheduled batch groups eligible transactions by Merchant ID + business date. Failed and pending payments are strictly excluded from gross collections, and refunds are separated cleanly so Asha can reconcile in 10 seconds.',
    techNote: 'Idempotent txn IDs · Standard API fetch on open · Available by 7:00 AM',
  },
  {
    id: 'empty',
    label: 'No Transactions (₹0)',
    dateLabel: '15 Aug · Shop Closed / Quiet Day',
    banner: {
      type: 'warn',
      text: 'No digital transactions were recorded on 15 Aug. Your account is active and ready.',
    },
    gross: '₹0',
    txCount: '0 successful payments',
    rows: [
      { label: 'Refunds processed', value: '₹0', tone: 'muted' },
      { label: 'Net payment activity', value: '₹0', tone: 'strong' },
      { label: 'Settled to bank', value: '₹0', tone: 'muted' },
      { label: 'Pending settlement', value: '₹0', tone: 'muted' },
    ],
    ruleTitle: 'Empty-Day Edge Case',
    ruleText:
      'Instead of showing a blank screen or a confusing error when a shop is closed, the summary explicitly shows ₹0 with a reassuring empty-state message—building daily habit trust.',
    techNote: 'Must still generate a valid 0-value record for audit continuity',
  },
  {
    id: 'delayed',
    label: 'Delayed Settlement',
    dateLabel: '16 Aug · Bank Processing Delay',
    banner: {
      type: 'warn',
      text: 'Bank settlement is taking longer than usual. Your ₹14,500 is safe and marked Pending.',
    },
    gross: '₹14,500',
    txCount: '39 successful payments',
    rows: [
      { label: 'Refunds processed', value: '₹0', tone: 'muted' },
      { label: 'Settled to bank', value: '₹0', tone: 'muted' },
      { label: 'Pending settlement', value: '₹14,500', tone: 'accent' },
      { label: 'Expected credit', value: 'Next bank window', tone: 'muted' },
    ],
    ruleTitle: 'Settlement Transparency Edge Case',
    ruleText:
      'Directly solves Rashida & Deepak’s anxiety: unsettled funds are never blurred into "Settled." Clear pending visibility prevents panic support calls while keeping expectations honest.',
    techNote: 'Late settlement updates automatically reconcile the stored summary',
  },
  {
    id: 'offline',
    label: 'Offline / Outdated',
    dateLabel: 'Last synced: 14 Aug, 7:05 AM',
    banner: {
      type: 'offline',
      text: 'No internet connection — showing your last saved summary. Totals may be outdated. Tap to retry.',
    },
    gross: '₹14,850',
    txCount: 'Cached snapshot (14 Aug)',
    rows: [
      { label: 'Net payment activity', value: '₹14,500', tone: 'muted' },
      { label: 'Settled to bank', value: '₹11,200', tone: 'muted' },
      { label: 'Pending settlement', value: '₹3,300', tone: 'muted' },
    ],
    ruleTitle: 'Poor Connectivity Edge Case (Tier-2 Reality)',
    ruleText:
      'Kirana shops often have patchy indoor connectivity. Rather than blocking the screen with a spinner, PixelPay displays the last cached summary with an explicit "outdated" banner and 1-tap retry.',
    techNote: 'Local cache fallback · WCAG 4.5:1 alert banner + icon (not color-only)',
  },
];

const CRISIS_STEPS = [
  {
    num: 'STEP 01',
    title: 'Rollback First',
    subtitle: 'Stop exposure immediately — never wait for full RCA.',
    trigger:
      'Trigger threshold: ≥10 verified incorrect-total reports within 15 minutes, OR affected transaction rate exceeds 0.5%.',
    owner: 'Engineering Lead owns rollback execution · PM coordinates containment.',
    actions: [
      'Disable Day-End Summary via feature flag and halt the 100% rollout immediately.',
      'Revert to the last known-good version so no additional merchants see wrong cash-flow figures.',
      'Notify Engineering, QA, and Support leads that containment is active.',
    ],
  },
  {
    num: 'STEP 02',
    title: 'Diagnose Safely',
    subtitle: 'Find the root cause after user harm is contained.',
    trigger:
      'Principle: Financial trust is fragile—diagnosing while bad totals stay live compounds damage.',
    owner: 'Engineering + QA + PM audit calculation & sync pipelines.',
    actions: [
      'Inspect overnight batch logs, compare recent releases, and isolate affected merchant segments.',
      'Reproduce edge-case scenarios (refunds, duplicate events, late settlement updates, timezone cutoffs).',
      'Reconcile every impacted summary against source payment records to confirm underlying money is intact.',
    ],
  },
  {
    num: 'STEP 03',
    title: 'Communicate Clearly',
    subtitle: 'Tailored, honest updates for every audience + relaunch gate.',
    trigger:
      'Relaunch gate: Only re-enable after Engineering + QA sign-off, source record verification, and alerting safeguards.',
    owner: 'PM drafts external & internal updates with Support and Leadership.',
    comms: [
      {
        audience: 'To Merchants',
        text: 'Acknowledge the display issue, confirm Day-End Summary is temporarily paused, reassure them that underlying transaction records are being verified, and apologise.',
      },
      {
        audience: 'To Support & Internal',
        text: 'Confirm rollback is complete, share FAQ talking points, and route all related merchant complaints directly to the incident channel.',
      },
      {
        audience: 'To Leadership',
        text: 'Summarise blast radius (200 reports), containment timestamp, investigation owner, next update ETA, and strict relaunch criteria.',
      },
    ],
  },
];

export default function PixelPayCaseStudy() {
  const [activeChapter, setActiveChapter] = useState('ch-1');
  const [activeMerchantId, setActiveMerchantId] = useState('deepak');
  const [activeProtoId, setActiveProtoId] = useState('normal');
  const [activeCrisisIdx, setActiveCrisisIdx] = useState(0);
  const [evidenceOpen, setEvidenceOpen] = useState(false);

  const projects = portfolioData.projects;
  const nextProject = projects[2]; // growth analytics

  const activeMerchant =
    MERCHANTS.find((m) => m.id === activeMerchantId) || MERCHANTS[0];
  const activeProto =
    SUMMARY_STATES.find((s) => s.id === activeProtoId) || SUMMARY_STATES[0];
  const activeCrisis = CRISIS_STEPS[activeCrisisIdx];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const offset = 180;
      let current = CHAPTERS[0].id;
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (el && el.getBoundingClientRect().top <= offset) {
          current = ch.id;
        }
      }
      setActiveChapter(current);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const jumpTo = (id) => {
    setActiveChapter(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="case-page">
      {/* Breadcrumb bar */}
      <div className="case-back-bar">
        <Link to="/" className="case-back-link">
          ← back to all work
        </Link>
        <span>case study 02 / 03 · 9-week pm capstone</span>
      </div>

      {/* Hero Banner — Warm Sand & Terracotta Dot-Grid */}
      <header className="pp-hero-banner">
        <div className="pp-hero-left">
          <div className="pp-hero-kicker">
            FINLATICS PM SIMULATOR · 9-WEEK CAPSTONE STORY
          </div>
          <h1 className="pp-hero-title">PixelPay: Merchant Growth</h1>
          <p className="pp-hero-subtitle">
            How I took an SMB digital-payments problem end-to-end across nine weeks—from
            drawing a sharp onboarding boundary and interviewing merchants to writing a PRD,
            auditing accessibility, designing a 14-day A/B test, handling a launch crisis,
            and pricing PixelPay Pro.
          </p>
        </div>

        <div className="pp-hero-right pp-dot-bg">
          <div className="pp-throughline-card">
            <div className="pp-throughline-label">THE THROUGH-LINE</div>
            <p className="pp-throughline-text">
              Merchant trust isn&apos;t created by sign-up alone. It is earned when payments
              work reliably, money is visible and accessible, and the product helps small
              merchants make calmer day-to-day cash-flow decisions.
            </p>
          </div>
        </div>
      </header>

      {/* Sticky 4-Chapter Story Navigator */}
      <nav className="pp-chapter-nav" aria-label="Case study chapters">
        {CHAPTERS.map((ch) => (
          <button
            key={ch.id}
            type="button"
            className={`pp-chapter-pill ${activeChapter === ch.id ? 'is-active' : ''}`}
            onClick={() => jumpTo(ch.id)}
          >
            {ch.label}
          </button>
        ))}
      </nav>

      {/* Main Story Container */}
      <article className="case-container">
        {/* Metadata Chips */}
        <div className="case-meta-chips">
          <div className="meta-chip">
            <span className="meta-chip-label">ROLE</span>
            <span>Product Manager (Capstone)</span>
          </div>
          <div className="meta-chip">
            <span className="meta-chip-label">TIMELINE</span>
            <span>9 Weeks (4 Phases)</span>
          </div>
          <div className="meta-chip">
            <span className="meta-chip-label">SEGMENT</span>
            <span>Tier-1 &amp; Tier-2 SMB Merchants</span>
          </div>
          <div className="meta-chip">
            <span className="meta-chip-label">EVIDENCE KEY</span>
            <span>Inline badges label targets vs. signals</span>
          </div>
        </div>

        {/* Methods Row */}
        <div className="case-methods-row">
          <span className="case-methods-label">Methods</span>
          {[
            'Ownership Audit',
            'Merchant Interviews & JTBD',
            'North Star Strategy',
            'RICE Prioritisation',
            'PRD & Edge Cases',
            'WCAG & Heuristics',
            'A/B Experimentation',
            'Crisis Playbook',
            'Pricing & Unit Economics',
          ].map((method) => (
            <span key={method} className="skill-tag">
              {method}
            </span>
          ))}
        </div>

        {/* =================================================================
            CHAPTER 1 — WEEKS 1–3: DISCOVERY & STRATEGY
            ================================================================= */}
        <section id="ch-1" className="pp-chapter">
          <div className="pp-chapter-header pp-dot-bg--subtle">
            <div>
              <div className="pp-chapter-tag">Chapter 01 · Problem &amp; Direction</div>
              <h2 className="pp-chapter-title">
                Finding the real churn driver &amp; setting direction
              </h2>
            </div>
            <span className="pp-chapter-weeks">Weeks 1 – 3</span>
          </div>

          <p className="pp-narrative">
            In <strong>Weeks 1 to 3</strong>, I resisted jumping straight into feature
            ideas. First, I drew a clear <strong>ownership boundary</strong>: owning the
            merchant journey strictly up to their <em>first successful payment</em>,
            separating direct PM ownership from cross-functional influence. Next, I went
            behind the funnel numbers to hear merchants in their own words—and turned what
            they told me into a sharp strategy and North Star Metric.
          </p>

          <h3 className="pp-subhead">
            <span>Week 1: Drawing the Ownership Boundary</span>
            <span className="ev-pill ev-pill--target">Proposed Targets</span>
          </h3>
          <p className="pp-narrative" style={{ marginBottom: 12 }}>
            Instead of a vague goal like &ldquo;improve onboarding,&rdquo; my audit isolated
            three measurable bottlenecks in the pre-first-payment funnel and paired each
            with a concrete partner team (Engineering, Design, and Sales):
          </p>

          <div className="pp-stat-grid">
            <div className="pp-stat-cell">
              <div className="pp-micro-label">01 · Bank-Account Linking</div>
              <div className="pp-stat-num">
                40% <span>→ 25%</span>
              </div>
              <div className="pp-stat-desc">
                Drop-off reduction target (Aug 2026) · Partner: Engineering &amp; Design
              </div>
            </div>
            <div className="pp-stat-cell">
              <div className="pp-micro-label">02 · First-Week Activation</div>
              <div className="pp-stat-num">
                38% <span>→ 55%</span>
              </div>
              <div className="pp-stat-desc">
                Activation lift target (Sep 2026) · Partner: Sales feedback loop
              </div>
            </div>
            <div className="pp-stat-cell">
              <div className="pp-micro-label">03 · Time-to-First-Payment</div>
              <div className="pp-stat-num">
                11m <span>→ 7m</span>
              </div>
              <div className="pp-stat-desc">
                Journey compression target (Aug 2026) · Partner: Engineering bottlenecks
              </div>
            </div>
          </div>

          <h3 className="pp-subhead">
            <span>Week 2: Listening to Merchants</span>
            <span className="ev-pill ev-pill--research">Research Signal · n=3</span>
          </h3>
          <p className="pp-narrative" style={{ marginBottom: 16 }}>
            Using an open-ended interview prompt (<em>&ldquo;Walk me through the last time
            you tried to collect a payment using PixelPay—from setup to when you
            stopped&rdquo;</em>), I interviewed three small business owners. Click each
            merchant below to hear what surfaced and the Job to Be Done behind it:
          </p>

          {/* INTERACTIVE WIDGET 1: Merchant Voices & JTBD Switcher */}
          <div className="pp-offset-box">
            <div className="pp-offset-inner">
              <div className="pp-merchant-tabs" role="tablist" aria-label="Merchant interviews">
                {MERCHANTS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={activeMerchantId === m.id}
                    className={`pp-merchant-btn ${
                      activeMerchantId === m.id ? 'is-active' : ''
                    }`}
                    onClick={() => setActiveMerchantId(m.id)}
                  >
                    <MerchantDoodle person={m.id} active={activeMerchantId === m.id} />
                    <span className="pp-merchant-name">{m.name}</span>
                    <span className="pp-merchant-ctx">{m.context}</span>
                  </button>
                ))}
              </div>

              <div className="pp-speech-panel" role="tabpanel">
                <div className="pp-quote-bubble">
                  <div>{activeMerchant.quote}</div>
                  <div className="pp-quote-author">
                    — {activeMerchant.name}, {activeMerchant.context}
                  </div>
                </div>

                <div className="pp-jtbd-grid">
                  <div className="pp-jtbd-box">
                    <div className="pp-micro-label">Job to Be Done</div>
                    <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.65 }}>
                      {activeMerchant.jtbd}
                    </p>
                  </div>
                  <div className="pp-jtbd-box pp-jtbd-box--sand">
                    <div className="pp-micro-label">Product Signal</div>
                    <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6 }}>
                      {activeMerchant.implication}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="case-callout" style={{ marginTop: 22 }}>
            <div className="case-callout-label">CORE DISCOVERY PIVOT</div>
            <p>
              Merchants weren&apos;t leaving only because of app bugs.{' '}
              <strong>Delayed settlement &amp; invisible cash flow</strong> forced them into
              personal savings—making <em>settlement confidence</em> and clear value
              reporting the real retention unlock. (As a 3-interview directional study, I
              flagged larger cohort validation as a prerequisite before full commitment.)
            </p>
          </div>

          <h3 className="pp-subhead">
            <span>Week 3: Strategy, North Star &amp; Three Bets</span>
          </h3>
          <p className="pp-narrative" style={{ marginBottom: 14 }}>
            To earn a permanent spot as a Tier-1/Tier-2 merchant&apos;s{' '}
            <strong>primary</strong> digital payment tool (50–500 weekly orders), I anchored
            the strategy around sustained habit rather than one-off sign-ups:
          </p>

          <div className="pp-northstar pp-dot-bg--subtle">
            <div className="pp-micro-label">North Star Metric</div>
            <div className="pp-northstar-metric">
              New merchants routing ≥80% of weekly digital payment volume through PixelPay
              for at least 3 weeks per month.
            </div>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-muted)' }}>
              <strong>Input metrics:</strong> (1) Median time from payment capture to
              settlement credit · (2) Same-day settlement success rate · (3) First-week
              repeat collection rate.
            </p>
          </div>

          <div className="pp-bets-grid">
            <div className="pp-bet-card">
              <div className="pp-bet-num">BET 01</div>
              <div className="pp-bet-title">Win on Settlement Speed</div>
              <p>
                Reliable same-day settlement for eligible merchants removes cash-flow panic
                and encourages primary volume routing.
              </p>
            </div>
            <div className="pp-bet-card">
              <div className="pp-bet-num">BET 02</div>
              <div className="pp-bet-title">Win on Transparency</div>
              <p>
                Clear visibility into settled vs. pending funds and daily totals builds
                confidence in when money can be spent.
              </p>
            </div>
            <div className="pp-bet-card">
              <div className="pp-bet-num">BET 03</div>
              <div className="pp-bet-title">Win the First Week</div>
              <p>
                Lowering onboarding friction gets merchants to their first real collection
                faster—where trust actually begins.
              </p>
            </div>
          </div>
        </section>

        {/* =================================================================
            CHAPTER 2 — WEEKS 4–5: PRIORITISE & DEFINE
            ================================================================= */}
        <section id="ch-2" className="pp-chapter">
          <div className="pp-chapter-header pp-dot-bg--subtle">
            <div>
              <div className="pp-chapter-tag">Chapter 02 · Trade-offs &amp; Execution</div>
              <h2 className="pp-chapter-title">
                Choosing the right bet &amp; writing the PRD
              </h2>
            </div>
            <span className="pp-chapter-weeks">Weeks 4 – 5</span>
          </div>

          <p className="pp-narrative">
            In <strong>Weeks 4 and 5</strong>, strategy met real engineering constraints. I
            scored six candidate initiatives using RICE, defended SMB focus against a loud
            single-client enterprise ask, and translated the winning bet—
            <strong>Day-End Summary</strong>—into a crisp, edge-case-complete PRD built
            around our target kirana persona, <strong>Asha Sharma</strong>.
          </p>

          <h3 className="pp-subhead">
            <span>Week 4: RICE Prioritisation &amp; Saying No to Arjun</span>
            <span className="ev-pill ev-pill--estimate">Planning Estimates</span>
          </h3>

          <div className="case-table-wrap" style={{ marginTop: 12 }}>
            <table className="case-table">
              <thead>
                <tr>
                  <th>Candidate Feature</th>
                  <th>Reach / Qtr</th>
                  <th>Impact</th>
                  <th>Conf.</th>
                  <th>Effort</th>
                  <th>RICE</th>
                  <th>Horizon</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ backgroundColor: 'var(--yellow-soft)', fontWeight: 600 }}>
                  <td>Day-End Summary ★</td>
                  <td>18,000</td>
                  <td>3</td>
                  <td>80%</td>
                  <td>4 wks</td>
                  <td>10,800</td>
                  <td>NOW</td>
                </tr>
                <tr>
                  <td>Settlement Tracking Dashboard</td>
                  <td>18,000</td>
                  <td>2</td>
                  <td>80%</td>
                  <td>5 wks</td>
                  <td>5,760</td>
                  <td>NOW</td>
                </tr>
                <tr>
                  <td>Same-Day Settlement Improvements</td>
                  <td>12,000</td>
                  <td>3</td>
                  <td>70%</td>
                  <td>6 wks</td>
                  <td>4,200</td>
                  <td>NEXT</td>
                </tr>
                <tr>
                  <td>Onboarding Redesign</td>
                  <td>6,000</td>
                  <td>2</td>
                  <td>70%</td>
                  <td>3 wks</td>
                  <td>2,800</td>
                  <td>NEXT</td>
                </tr>
                <tr>
                  <td>First-Week Activation Nudges</td>
                  <td>6,000</td>
                  <td>2</td>
                  <td>60%</td>
                  <td>3 wks</td>
                  <td>2,400</td>
                  <td>LATER</td>
                </tr>
                <tr style={{ color: 'var(--ink-muted)' }}>
                  <td>Custom Invoicing (Enterprise Ask)</td>
                  <td>1</td>
                  <td>3</td>
                  <td>50%</td>
                  <td>5 wks</td>
                  <td>0.3</td>
                  <td>DEFERRED</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Stakeholder Pushback Doodle */}
          <div className="pp-dialogue-box">
            <div className="pp-dialogue-turn">
              <StakeholderDoodle role="arjun" />
              <div>
                <div className="pp-micro-label">Arjun · Enterprise Stakeholder</div>
                <p>
                  &ldquo;We have a ₹40 lakh enterprise deal waiting—can we pause the SMB
                  roadmap and build custom invoicing right now?&rdquo;
                </p>
              </div>
            </div>
            <div className="pp-dialogue-turn pp-dialogue-turn--pm">
              <StakeholderDoodle role="pm" />
              <div>
                <div className="pp-micro-label">My PM Pushback + Alternative</div>
                <p>
                  &ldquo;I see the commercial upside, but Custom Invoicing scores{' '}
                  <strong>0.3</strong> vs. <strong>10,800</strong> for Day-End Summary
                  across 18,000 SMBs. Let&apos;s protect core engineering and explore a{' '}
                  <strong>lightweight, self-configurable invoice template</strong> to
                  unblock this client.&rdquo;
                </p>
              </div>
            </div>
          </div>

          <h3 className="pp-subhead">
            <span>Week 5: Defining Day-End Summary for Asha</span>
            <span className="ev-pill ev-pill--target">30-Day Targets</span>
          </h3>

          {/* Asha Persona + User Stories Doodle */}
          <div className="pp-asha-block">
            <div style={{ textAlign: 'center' }}>
              <MerchantDoodle person="asha" />
              <div
                style={{
                  fontFamily: 'var(--font-hand)',
                  fontSize: 20,
                  color: 'var(--terracotta)',
                  marginTop: 2,
                }}
              >
                Asha · Kirana
              </div>
            </div>
            <div className="pp-story-bubbles">
              <div className="pp-micro-label" style={{ marginBottom: 2 }}>
                Core User Stories (Tier-2 Kirana · 50–500 orders/week)
              </div>
              <div className="pp-story-line">
                &ldquo;As a merchant, I want to see <strong>total successful collections</strong> so
                I understand my daily earnings.&rdquo;
              </div>
              <div className="pp-story-line">
                &ldquo;I want <strong>failed &amp; refunded transactions separated</strong>, and{' '}
                <strong>settled vs. pending amounts</strong> clearly split to manage cash flow.&rdquo;
              </div>
              <div className="pp-story-line">
                &ldquo;I want <strong>past summaries</strong> and a{' '}
                <strong>7:00 AM ready notification</strong> so I don&apos;t have to check
                manually.&rdquo;
              </div>
            </div>
          </div>

          {/* Scope Boundary & 30-day targets */}
          <div className="pp-stat-grid" style={{ marginBottom: 26 }}>
            <div className="pp-stat-cell">
              <div className="pp-micro-label">Reliability Target</div>
              <div className="pp-stat-num">
                ≥99% <span>/ 99.5%</span>
              </div>
              <div className="pp-stat-desc">
                Generation success (≥99%) &amp; source data accuracy (≥99.5%)
              </div>
            </div>
            <div className="pp-stat-cell">
              <div className="pp-micro-label">Availability SLA</div>
              <div className="pp-stat-num">7:00 AM</div>
              <div className="pp-stat-desc">
                Overnight batch ready before shop opens (no real-time WebSocket overhead)
              </div>
            </div>
            <div className="pp-stat-cell">
              <div className="pp-micro-label">Explicit Non-Goals</div>
              <div className="pp-stat-num" style={{ fontSize: 24 }}>
                No Accounting Bloat
              </div>
              <div className="pp-stat-desc">
                Excluded GST filing, full P&amp;L bookkeeping, &amp; multi-store BI from v1
              </div>
            </div>
          </div>

          {/* INTERACTIVE WIDGET 2: Asha's Interactive Day-End Summary Wireframe + Edge Cases */}
          <div className="pp-offset-box">
            <div className="pp-offset-inner">
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                  marginBottom: 14,
                }}
              >
                <div className="pp-micro-label" style={{ marginBottom: 0 }}>
                  Interactive Spec · Toggle Merchant States &amp; Edge Cases
                </div>
                <span className="ev-pill ev-pill--plan">PRD + UX States</span>
              </div>

              <div className="pp-proto-tabs" role="tablist" aria-label="Day-End Summary states">
                {SUMMARY_STATES.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    role="tab"
                    aria-selected={activeProtoId === st.id}
                    className={`pp-proto-tab ${activeProtoId === st.id ? 'is-active' : ''}`}
                    onClick={() => setActiveProtoId(st.id)}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <div className="pp-proto-grid">
                {/* Mobile Wireframe */}
                <div className="pp-phone-frame">
                  <div className="pp-phone-topbar">
                    <span>PIXELPAY</span>
                    <span>{activeProto.dateLabel}</span>
                  </div>
                  <div className="pp-phone-body">
                    {activeProto.banner && (
                      <div
                        className={`pp-phone-banner ${
                          activeProto.banner.type === 'offline'
                            ? 'pp-phone-banner--offline'
                            : 'pp-phone-banner--warn'
                        }`}
                      >
                        {activeProto.banner.text}
                      </div>
                    )}

                    <div className="pp-phone-total">
                      <div className="pp-micro-label" style={{ marginBottom: 2 }}>
                        Day-End Summary · Gross Collections
                      </div>
                      <div className="pp-phone-amount">{activeProto.gross}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                        {activeProto.txCount}
                      </div>
                    </div>

                    <div>
                      {activeProto.rows.map((r) => (
                        <div key={r.label} className="pp-phone-row">
                          <span style={{ color: 'var(--ink-muted)' }}>{r.label}</span>
                          <span
                            style={{
                              fontWeight: r.tone === 'strong' || r.tone === 'accent' ? 600 : 400,
                              color:
                                r.tone === 'accent' ? 'var(--terracotta)' : 'var(--ink)',
                            }}
                          >
                            {r.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Synced PRD Edge-Case Explanation */}
                <div className="pp-proto-spec">
                  <div className="pp-micro-label">PRD Behaviour &amp; Acceptance Rule</div>
                  <h4
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: 28,
                      fontWeight: 400,
                      margin: '0 0 10px',
                      lineHeight: 1.1,
                    }}
                  >
                    {activeProto.ruleTitle}
                  </h4>
                  <p style={{ margin: '0 0 16px', fontSize: 14, lineHeight: 1.7 }}>
                    {activeProto.ruleText}
                  </p>
                  <div
                    style={{
                      borderTop: '1px solid var(--border)',
                      paddingTop: 12,
                      fontSize: 12,
                      color: 'var(--terracotta)',
                    }}
                  >
                    <strong>Technical guard:</strong> {activeProto.techNote}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================================
            CHAPTER 3 — WEEKS 6–7: CRAFT & VALIDATE
            ================================================================= */}
        <section id="ch-3" className="pp-chapter">
          <div className="pp-chapter-header pp-dot-bg--subtle">
            <div>
              <div className="pp-chapter-tag">Chapter 03 · Craft &amp; Experimentation</div>
              <h2 className="pp-chapter-title">
                Designing for 40+ SMB clarity &amp; proving retention
              </h2>
            </div>
            <span className="pp-chapter-weeks">Weeks 6 – 7</span>
          </div>

          <p className="pp-narrative">
            In <strong>Weeks 6 and 7</strong>, I shifted from <em>what</em> we were building
            to <em>how it feels</em> in a bustling kirana shop—and how we would know
            objectively if it worked. Good payment UX should never make a merchant wonder
            whether a transaction succeeded; and good experimentation pre-registers success
            and rollback rules <em>before</em> shipping.
          </p>

          <h3 className="pp-subhead">
            <span>Week 6: UX Heuristics &amp; Accessibility Audit</span>
          </h3>
          <p className="pp-narrative" style={{ marginBottom: 10 }}>
            Audited the 7-step merchant payment flow through Nielsen&apos;s heuristics with a
            deliberate lens on <strong>merchants aged 40+</strong> using{' '}
            <strong>budget smartphones in bright shop lighting</strong>:
          </p>

          <div className="pp-a11y-grid">
            <div className="pp-a11y-card">
              <div className="pp-a11y-val">≥ 4.5 : 1</div>
              <p>Minimum WCAG contrast ratio + icons paired with every color status.</p>
            </div>
            <div className="pp-a11y-card">
              <div className="pp-a11y-val">44 × 44 px</div>
              <p>Minimum tap targets + 18–20 px readable hierarchy for money figures.</p>
            </div>
            <div className="pp-a11y-card">
              <div className="pp-a11y-val">Plain Terms</div>
              <p>
                &ldquo;Collections / Pending&rdquo; + Hindi/regional support instead of
                banking jargon.
              </p>
            </div>
          </div>

          <div className="case-callout" style={{ marginBottom: 28 }}>
            <div className="case-callout-label">PM ↔ DESIGN COLLABORATION EXAMPLE</div>
            <p>
              Instead of saying &ldquo;make this screen cleaner,&rdquo; I framed feedback
              around merchant impact:{' '}
              <em>
                &ldquo;The payment status needs more visible feedback. Merchants should
                immediately know whether a transaction is processing, successful, or failed.
                Could we explore clearer status indicators and actionable recovery
                copy?&rdquo;
              </em>
            </p>
          </div>

          <h3 className="pp-subhead">
            <span>Week 7: The 14-Day A/B Experiment Blueprint</span>
            <span className="ev-pill ev-pill--plan">Experiment Plan</span>
          </h3>
          <p className="pp-narrative" style={{ marginBottom: 14 }}>
            Rather than judging Day-End Summary by vanity views, I designed a merchant-level
            randomised A/B test anchored on observed repeat behaviour: lifting{' '}
            <strong>D7 merchant retention from 35% → 40%</strong> (+5 pp absolute lift)
            over a strict 14-day minimum (zero peeking; allowing final D7 cohorts to mature).
          </p>

          <div className="pp-stat-grid">
            <div className="pp-stat-cell">
              <div className="pp-micro-label">Primary Metric</div>
              <div className="pp-stat-num">
                35% <span>→ 40%</span>
              </div>
              <div className="pp-stat-desc">
                D7 merchant retention · 95% confidence (α=5%) · 80% statistical power
              </div>
            </div>
            <div className="pp-stat-cell">
              <div className="pp-micro-label">Conservative Sample Plan</div>
              <div className="pp-stat-num">3,300 / arm</div>
              <div className="pp-stat-desc">
                1,468 raw sample × 2.2× safety multiplier = 6,600 total (~1.03× coverage of
                10% eligible cohort)
              </div>
            </div>
            <div className="pp-stat-cell">
              <div className="pp-micro-label">Minimum Run Window</div>
              <div className="pp-stat-num">14 Days</div>
              <div className="pp-stat-desc">
                ~6-day math recruitment + full weekly seasonality &amp; D7 maturity (no early
                stopping)
              </div>
            </div>
          </div>

          <div className="pp-micro-label" style={{ marginTop: 22 }}>
            Pre-Registered Guardrails &amp; Rollback Thresholds
          </div>
          <div className="pp-guardrail-list">
            {[
              { name: 'Support tickets / 1K merchants / wk', base: '38', warn: 'Warn: 60', stop: 'Stop: 75' },
              { name: 'App crash rate', base: '0.4%', warn: 'Warn: 0.6%', stop: 'Stop: 0.8%' },
              { name: 'Push notification opt-out rate', base: '4%', warn: 'Warn: 8%', stop: 'Stop: 10%' },
              { name: 'Median time-to-action', base: '1.5s', warn: 'Warn: 3s', stop: 'Stop: 4s' },
              { name: 'Manual settlement requests / 1K / wk', base: '12', warn: 'Warn: 30', stop: 'Stop: 50' },
            ].map((g) => (
              <div key={g.name} className="pp-guardrail-row">
                <span>{g.name}</span>
                <span className="pp-guardrail-chip pp-guardrail-chip--base">
                  Base: {g.base}
                </span>
                <span className="pp-guardrail-chip pp-guardrail-chip--warn">{g.warn}</span>
                <span className="pp-guardrail-chip pp-guardrail-chip--stop">{g.stop}</span>
              </div>
            ))}
          </div>
        </section>

        {/* =================================================================
            CHAPTER 4 — WEEKS 8–9: SHIP, PROTECT & GROW
            ================================================================= */}
        <section id="ch-4" className="pp-chapter">
          <div className="pp-chapter-header pp-dot-bg--subtle">
            <div>
              <div className="pp-chapter-tag">Chapter 04 · Launch, Crisis &amp; Growth</div>
              <h2 className="pp-chapter-title">
                Rolling out safely, containing crisis &amp; pricing Pro
              </h2>
            </div>
            <span className="pp-chapter-weeks">Weeks 8 – 9</span>
          </div>

          <p className="pp-narrative">
            In the final two weeks (<strong>Weeks 8 and 9</strong>), the simulator returned a{' '}
            <strong>+6 pp D7 retention lift</strong>{' '}
            <span className="ev-pill ev-pill--simulator">Simulator Outcome</span>—greenlighting
            a five-phase rollout (<em>Pre-launch QA → 5–10% Soft Launch → 100% Rollout →
            Monitoring → Retrospective</em>). Then came the ultimate PM stress test: a live
            calculation crisis—followed by designing sustainable monetisation with{' '}
            <strong>PixelPay Pro</strong>.
          </p>

          <h3 className="pp-subhead">
            <span>Week 8: Crisis Playbook — 200 Merchants Report Wrong Totals</span>
            <span className="ev-pill ev-pill--simulator">Simulator Scenario</span>
          </h3>
          <p className="pp-narrative" style={{ marginBottom: 14 }}>
            Six hours after 100% rollout, <strong>200 merchants report incorrect totals</strong>.
            My incident principle is simple: <em>protect users first, diagnose second</em>.
            Step through the exact response sequence below:
          </p>

          {/* INTERACTIVE WIDGET 3: 3-Step Crisis Playbook Stepper */}
          <div className="pp-offset-box">
            <div className="pp-offset-inner">
              <div className="pp-crisis-steps" role="tablist" aria-label="Crisis response steps">
                {CRISIS_STEPS.map((st, idx) => (
                  <button
                    key={st.num}
                    type="button"
                    role="tab"
                    aria-selected={activeCrisisIdx === idx}
                    className={`pp-crisis-btn ${activeCrisisIdx === idx ? 'is-active' : ''}`}
                    onClick={() => setActiveCrisisIdx(idx)}
                  >
                    <div className="pp-crisis-step-num">{st.num}</div>
                    <div className="pp-crisis-step-title">{st.title}</div>
                  </button>
                ))}
              </div>

              <div className="pp-crisis-detail" role="tabpanel">
                <div className="pp-micro-label">{activeCrisis.owner}</div>
                <p style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 500 }}>
                  {activeCrisis.subtitle}
                </p>
                <div
                  style={{
                    border: '1px solid var(--border)',
                    backgroundColor: 'var(--yellow-soft)',
                    padding: '10px 14px',
                    fontSize: 13,
                    marginBottom: 14,
                  }}
                >
                  {activeCrisis.trigger}
                </div>

                {activeCrisis.actions && (
                  <ul className="case-bullets" style={{ marginTop: 0 }}>
                    {activeCrisis.actions.map((act) => (
                      <li key={act}>{act}</li>
                    ))}
                  </ul>
                )}

                {activeCrisis.comms && (
                  <div className="pp-comms-grid">
                    {activeCrisis.comms.map((c) => (
                      <div key={c.audience} className="pp-comms-card">
                        <div className="pp-micro-label">{c.audience}</div>
                        <div>{c.text}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <h3 className="pp-subhead" style={{ marginTop: 42 }}>
            <span>Week 9: PixelPay Pro &amp; Referral-Led Growth</span>
            <span className="ev-pill ev-pill--assumption">Working Assumptions</span>
          </h3>
          <p className="pp-narrative" style={{ marginBottom: 14 }}>
            Small merchants expect essential daily collections to stay free (anchored by{' '}
            <strong>Khatabook at ₹0</strong>), while growing shops pay for control and
            reporting (anchored by <strong>Vyapar at ₹199/mo</strong>). I positioned{' '}
            <strong>PixelPay Pro at ₹149/month</strong> (~25% below Vyapar, or{' '}
            <strong>₹1,499/year</strong>) without paywalling core daily workflows:
          </p>

          <div className="pp-pricing-grid">
            <div className="pp-tier-card">
              <div className="pp-micro-label">Habit &amp; Acquisition Layer</div>
              <div className="pp-tier-price">Free · ₹0</div>
              <ul className="case-bullets" style={{ marginTop: 0, fontSize: 13.5 }}>
                <li>Basic transaction recording &amp; history</li>
                <li>Customer ledger management</li>
                <li>Payment reminders &amp; essential daily workflows</li>
              </ul>
            </div>
            <div className="pp-tier-card pp-tier-card--pro">
              <div className="pp-micro-label">Control &amp; Scale Layer</div>
              <div className="pp-tier-price">Pro · ₹149/mo</div>
              <ul className="case-bullets" style={{ marginTop: 0, fontSize: 13.5 }}>
                <li>Advanced sales &amp; business performance insights</li>
                <li>Multi-user access for shop staff</li>
                <li>Priority customer support &amp; advanced reports</li>
              </ul>
            </div>
          </div>

          {/* Unit Economics Strip */}
          <div className="pp-stat-grid">
            <div className="pp-stat-cell">
              <div className="pp-micro-label">Estimated LTV</div>
              <div className="pp-stat-num">₹1,986.67</div>
              <div className="pp-stat-desc">
                ₹149 ARPU × 80% gross margin (₹119.20/mo) ÷ 6% monthly churn
              </div>
            </div>
            <div className="pp-stat-cell">
              <div className="pp-micro-label">CAC Payback</div>
              <div className="pp-stat-num">5.03 mo</div>
              <div className="pp-stat-desc">
                ₹600 assumed blended CAC ÷ ₹119.20 monthly gross profit
              </div>
            </div>
            <div className="pp-stat-cell">
              <div className="pp-micro-label">LTV : CAC Ratio</div>
              <div className="pp-stat-num">
                3.31 <span>: 1</span>
              </div>
              <div className="pp-stat-desc">
                Above 3:1 viability benchmark—subject to live WTP &amp; churn validation
              </div>
            </div>
          </div>

          {/* 5-Step Referral Loop */}
          <div className="pp-micro-label" style={{ marginTop: 26 }}>
            5-Step Organic Referral-Led Growth Loop
          </div>
          <div className="pp-loop-grid">
            {[
              { n: '1', t: 'Activate Free', d: 'Merchant signs up & logs daily transactions on ₹0 tier.' },
              { n: '2', t: 'Build Habit', d: 'Ledger updates & payment reminders become daily routine.' },
              { n: '3', t: 'Share Output', d: 'Merchant shares payment reminders & statements with buyers.' },
              { n: '4', t: 'Prompt Referral', d: 'Satisfied merchants get in-app prompt to invite fellow owners.' },
              { n: '5', t: 'Loop Compounds', d: 'Referred merchants activate free & lower blended CAC.' },
            ].map((step) => (
              <div key={step.n} className="pp-loop-step">
                <span className="pp-loop-step-num">{step.n}</span>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>{step.t}</div>
                <div style={{ color: 'var(--ink-muted)' }}>{step.d}</div>
              </div>
            ))}
          </div>
        </section>

        {/* =================================================================
            EPILOGUE — HONESTY & WHAT I'D VALIDATE NEXT (COLLAPSIBLE)
            ================================================================= */}
        <details
          className="pp-details"
          open={evidenceOpen}
          onToggle={(e) => setEvidenceOpen(e.currentTarget.open)}
        >
          <summary>
            <span>Evidence Boundaries &amp; What I&apos;d Validate Next in Production</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}>
              {evidenceOpen ? 'collapse −' : 'expand +'}
            </span>
          </summary>
          <div className="pp-details-body">
            <p style={{ marginTop: 0, fontSize: 14, lineHeight: 1.7 }}>
              Good PM work is transparent about what is <strong>observed</strong> versus{' '}
              <strong>planned or assumed</strong>. Before shipping this roadmap on a live
              product team, here is what I would validate first:
            </p>
            <ul className="case-bullets" style={{ marginBottom: 22 }}>
              <li>
                Expand merchant discovery beyond 3 interviews across regions, tenures, and
                settlement patterns; triangulate with churn &amp; support-ticket logs.
              </li>
              <li>
                Confirm the A/B test cohort allocation (10% combined A/B population vs.
                50:50 split) and instrument live daily guardrail dashboards before launch.
              </li>
              <li>
                Re-estimate RICE inputs using observed telemetry and engineering sizing
                rather than planning estimates.
              </li>
              <li>
                Run a willingness-to-pay study with active free merchants before locking
                PixelPay Pro at ₹149/month, and verify whether referred cohorts retain at
                comparable rates.
              </li>
            </ul>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <span className="ev-pill ev-pill--research">Research Signal: n=3 interviews</span>
              <span className="ev-pill ev-pill--target">Proposed Target: Capstone goal</span>
              <span className="ev-pill ev-pill--estimate">Estimate: RICE planning</span>
              <span className="ev-pill ev-pill--plan">Experiment Plan: Pre-launch spec</span>
              <span className="ev-pill ev-pill--simulator">Simulator: Scenario fact</span>
              <span className="ev-pill ev-pill--assumption">Assumption: Financial model</span>
            </div>
          </div>
        </details>
      </article>

      {/* 5-STAR DOODLE REVIEW */}
      <CaseStudyRating slug="pixelpay-growth" title="PixelPay: Merchant Growth" />

      {/* UP NEXT BANNER */}
      <section className="up-next-section" aria-label="Next case study">
        <Link to={`/work/${nextProject.slug}`} className="up-next-wrapper">
          <div
            className={`up-next-backing work-card-backing--${nextProject.theme}`}
            aria-hidden="true"
          />
          <div className="up-next-card">
            <div className="up-next-label">up next →</div>
            <div className="up-next-content">
              <h3 className="up-next-title">{nextProject.title}</h3>
              <div className="up-next-role">{nextProject.cardRole}</div>
            </div>
            <div className="up-next-arrow" aria-hidden="true">
              ↗
            </div>
          </div>
        </Link>
      </section>
    </main>
  );
}
