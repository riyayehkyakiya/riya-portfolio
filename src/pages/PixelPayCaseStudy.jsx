import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { portfolioData } from '../data/portfolio';
import { MerchantDoodle, StakeholderDoodle } from '../components/CaseDoodles';
import CaseStudyRating from '../components/CaseStudyRating';
import '../styles/dossier.css';

const TABS = [
  { id: 'discovery', num: '01', label: 'Discovery', time: '~1.5 min' },
  { id: 'prd', num: '02', label: 'Prioritise & PRD', time: '~1.5 min' },
  { id: 'validate', num: '03', label: 'Craft & A/B Test', time: '~1.5 min' },
  { id: 'ship', num: '04', label: 'Ship & Grow', time: '~1.5 min' },
];

const METHODS = [
  'Ownership Audit',
  'Merchant Interviews & JTBD',
  'North Star Strategy',
  'RICE Prioritisation',
  'PRD & Edge Cases',
  'WCAG & Heuristics',
  'A/B Experimentation',
  'Crisis Playbook',
  'Pricing & Unit Economics',
];

const MERCHANTS = [
  {
    id: 'deepak',
    name: 'Deepak',
    role: 'Kirana Store',
    city: 'Pune',
    quote:
      '“Even when it worked, the settlement took three days. My cash flow... I need money fast.”',
    jtbd: 'When a customer wants to pay digitally at my shop, I want the transaction to complete instantly, so I can look competent and not lose the sale to cash.',
    implication:
      'Speed and reliability at the counter protect merchant reputation, and slow settlement directly threatens daily inventory cash flow.',
  },
  {
    id: 'rashida',
    name: 'Rashida',
    role: 'Salon Owner',
    city: 'Mumbai',
    quote:
      '“That money didn’t hit my account for five days. I had to dip into my personal savings.”',
    jtbd: 'When I complete a large service, I want the payment to settle in my account the same day, so I can pay my suppliers the next morning without touching my personal savings.',
    implication:
      'Unpredictable settlement windows turn a payment app into personal financial stress. Settlement confidence is a core trust promise.',
  },
  {
    id: 'vikram',
    name: 'Vikram',
    role: 'Restaurant Owner',
    city: 'Bengaluru',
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
    banner:
      'No digital transactions were recorded on 15 Aug. Your account is active and ready.',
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
      'Instead of showing a blank screen or a confusing error when a shop is closed, the summary explicitly shows ₹0 with a reassuring empty-state message, building daily habit trust.',
    techNote: 'Must still generate a valid 0-value record for audit continuity',
  },
  {
    id: 'delayed',
    label: 'Delayed Settlement',
    dateLabel: '16 Aug · Bank Processing Delay',
    banner:
      'Bank settlement is taking longer than usual. Your ₹14,500 is safe and marked Pending.',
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
    banner:
      'No internet connection: showing your last saved summary. Totals may be outdated. Tap to retry.',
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
    subtitle: 'Stop exposure immediately; never wait for full RCA.',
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
      'Principle: Financial trust is fragile; diagnosing while bad totals stay live compounds damage.',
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
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [slideDir, setSlideDir] = useState('next');
  const [activeMerchantId, setActiveMerchantId] = useState('deepak');
  const [activeProtoId, setActiveProtoId] = useState('normal');
  const [activeCrisisIdx, setActiveCrisisIdx] = useState(0);
  const [evidenceOpen, setEvidenceOpen] = useState(false);
  const activeTabRef = useRef(0);
  const dossierRef = useRef(null);

  const nextProject = portfolioData.projects[2] || portfolioData.projects[0]; // splitwise D30 retention
  const activeTab = TABS[activeTabIdx];
  const activeMerchant = MERCHANTS.find((m) => m.id === activeMerchantId) || MERCHANTS[0];
  const activeProto = SUMMARY_STATES.find((s) => s.id === activeProtoId) || SUMMARY_STATES[0];
  const activeCrisis = CRISIS_STEPS[activeCrisisIdx];

  useEffect(() => {
    activeTabRef.current = activeTabIdx;
  }, [activeTabIdx]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, []);

  const selectTab = (nextIdx, shouldScroll = true) => {
    const currentIdx = activeTabRef.current;
    if (nextIdx < 0 || nextIdx >= TABS.length || nextIdx === currentIdx) return;
    setSlideDir(nextIdx > currentIdx ? 'next' : 'prev');
    activeTabRef.current = nextIdx;
    setActiveTabIdx(nextIdx);
    if (shouldScroll && dossierRef.current) {
      const top = dossierRef.current.getBoundingClientRect().top + window.scrollY - 84;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const cur = activeTabRef.current;
      if (e.key === 'ArrowRight' && cur < TABS.length - 1) {
        selectTab(cur + 1, true);
      } else if (e.key === 'ArrowLeft' && cur > 0) {
        selectTab(cur - 1, true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <main className="dossier-page">
      {/* Medium-Inspired Minimalist Header */}
      <header className="dossier-cover">
        <div className="dossier-header-row">
          <Link
            to="/work"
            className="dossier-back-btn"
            aria-label="Back to all work"
            title="Back to all work"
          >
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true">
              <path
                d="M15.5 4.5L8 12L15.5 19.5"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>

          <div className="dossier-header-main">
            <div className="dossier-methods-top" aria-label="Methods">
              {METHODS.map((method) => (
                <span key={method} className="dossier-mono-chip">
                  {method}
                </span>
              ))}
            </div>

            <h1 className="dossier-title">PixelPay: Merchant Growth</h1>

            <div className="dossier-meta-line">
              <span>~6 min read</span>
              <span className="dossier-meta-dot" aria-hidden="true">·</span>
              <span>4 chapters</span>
              <span className="dossier-meta-dot" aria-hidden="true">·</span>
              <span>9-week PM capstone</span>
            </div>
          </div>
        </div>
      </header>

      {/* THE TABBED EDITORIAL DOSSIER */}
      <section
        ref={dossierRef}
        className="dossier-shell"
        aria-label="PixelPay Merchant Growth interactive dossier"
      >
        {/* Top Protruding Binder Tabs */}
        <div className="dossier-tabs-row">
          <div className="dossier-tabs" role="tablist" aria-label="Case study chapters">
            {TABS.map((tab, idx) => {
              const isActive = activeTabIdx === idx;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`dossier-tab ${isActive ? 'is-active' : ''}`}
                  onClick={() => selectTab(idx, true)}
                >
                  <span className="dossier-tab-num">{tab.num}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="dossier-progress-readout">
            tab {activeTabIdx + 1} of {TABS.length} · {activeTab.time}
          </div>
        </div>

        {/* Warm Cream-Paper Dossier Sheet */}
        <article className="dossier-sheet" role="tabpanel">
          {/* Full-Height Soothing Clickable Left & Right Sheet Edges */}
          {activeTabIdx > 0 && (
            <button
              type="button"
              data-no-cta-cursor=""
              className="dossier-edge-zone dossier-edge-zone--left"
              aria-label={`Previous chapter: ${TABS[activeTabIdx - 1].label}`}
              title={`← Previous: ${TABS[activeTabIdx - 1].num} ${TABS[activeTabIdx - 1].label}`}
              onClick={() => selectTab(activeTabIdx - 1, true)}
            />
          )}
          {activeTabIdx < TABS.length - 1 && (
            <button
              type="button"
              data-no-cta-cursor=""
              className="dossier-edge-zone dossier-edge-zone--right"
              aria-label={`Next chapter: ${TABS[activeTabIdx + 1].label}`}
              title={`Next: ${TABS[activeTabIdx + 1].num} ${TABS[activeTabIdx + 1].label} →`}
              onClick={() => selectTab(activeTabIdx + 1, true)}
            />
          )}

          <div
            key={activeTab.id}
            className={`dossier-slide-panel ${
              slideDir === 'prev' ? 'dossier-slide-panel--prev' : ''
            }`}
          >
            {/* ===============================================================
                TAB 01 · DISCOVERY & STRATEGY (WEEKS 1–3)
                =============================================================== */}
            {activeTabIdx === 0 && (
              <>
                <div className="dossier-ch-head">
                  <h2 className="dossier-ch-title">
                    Finding the real churn driver &amp; setting direction
                  </h2>
                </div>

                <aside className="dossier-thesis-note" aria-label="Through-line">
                  <div className="dossier-thesis-label">THE THROUGH-LINE · WEEKS 1–3</div>
                  <p className="dossier-thesis-text">
                    Merchant trust isn&apos;t created by sign-up alone. It is earned when
                    payments work reliably, money is visible and accessible, and the product
                    helps small merchants make{' '}
                    <span className="dossier-hl">calmer day-to-day cash-flow decisions</span>.
                  </p>
                </aside>

                <p className="dossier-body">
                  In Weeks 1 to 3, I resisted jumping straight into feature ideas. First, I
                  drew a clear <strong>ownership boundary</strong>, owning the merchant
                  journey strictly up to their <em>first successful payment</em>, separating
                  direct PM ownership from cross-functional influence. Next, I went behind
                  the funnel numbers to hear merchants in their own words and translated
                  that into a focused North Star strategy.
                </p>

                <h3 className="dossier-section-label">
                  <span>Week 1: Drawing the Ownership Boundary</span>
                  <span className="dossier-tag">Proposed Targets</span>
                </h3>

                <div className="dossier-stat-row">
                  <div className="dossier-stat-cell">
                    <div className="dossier-stat-top">
                      <span>01 · Bank Linking</span>
                      <span className="dossier-tag">Eng + Design</span>
                    </div>
                    <div className="dossier-stat-val">40% → 25%</div>
                    <div className="dossier-stat-desc">
                      Drop-off reduction target in the pre-first-payment funnel.
                    </div>
                  </div>
                  <div className="dossier-stat-cell">
                    <div className="dossier-stat-top">
                      <span>02 · W1 Activation</span>
                      <span className="dossier-tag">Sales Loop</span>
                    </div>
                    <div className="dossier-stat-val">38% → 55%</div>
                    <div className="dossier-stat-desc">
                      First-week merchant activation target via tight sales feedback.
                    </div>
                  </div>
                  <div className="dossier-stat-cell">
                    <div className="dossier-stat-top">
                      <span>03 · Time to Pay</span>
                      <span className="dossier-tag">Speed</span>
                    </div>
                    <div className="dossier-stat-val">11m → 7m</div>
                    <div className="dossier-stat-desc">
                      Journey compression target to first live customer collection.
                    </div>
                  </div>
                </div>

                <h3 className="dossier-section-label">
                  <span>Week 2: Listening to Merchants</span>
                  <span className="dossier-tag">Research Signal · n=3</span>
                </h3>

                <p className="dossier-body">
                  Using an open-ended interview prompt (<em>&ldquo;Walk me through the last
                  time you tried to collect a payment using PixelPay, from setup to when you
                  stopped&rdquo;</em>), I interviewed three small business owners. Click any
                  merchant below to hear what surfaced:
                </p>

                <div className="dossier-interactive-box">
                  <div
                    className="dossier-persona-grid"
                    role="tablist"
                    aria-label="Merchant interviews"
                  >
                    {MERCHANTS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        role="tab"
                        aria-selected={activeMerchantId === m.id}
                        className={`dossier-persona-btn ${
                          activeMerchantId === m.id ? 'is-active' : ''
                        }`}
                        onClick={() => setActiveMerchantId(m.id)}
                      >
                        <MerchantDoodle person={m.id} active={activeMerchantId === m.id} />
                        <span className="dossier-persona-name">{m.name}</span>
                        <span className="dossier-persona-who">{m.role}</span>
                        <span className="dossier-persona-age">{m.city}</span>
                      </button>
                    ))}
                  </div>

                  <div className="dossier-quote-strip">
                    <div>{activeMerchant.quote}</div>
                    <div className="dossier-quote-meta">
                      {activeMerchant.name}, {activeMerchant.role} · {activeMerchant.city}
                    </div>
                  </div>

                  <div className="dossier-two-col" style={{ margin: 0 }}>
                    <div className="dossier-card">
                      <div className="dossier-card-kicker">Job to Be Done</div>
                      <p style={{ color: 'var(--ink)' }}>{activeMerchant.jtbd}</p>
                    </div>
                    <div className="dossier-card dossier-card--focus">
                      <div
                        className="dossier-card-kicker"
                        style={{ color: 'var(--terracotta)' }}
                      >
                        Product Signal
                      </div>
                      <p style={{ color: 'var(--ink)' }}>{activeMerchant.implication}</p>
                    </div>
                  </div>
                </div>

                <aside className="dossier-thesis-note">
                  <div className="dossier-thesis-label">CORE DISCOVERY PIVOT</div>
                  <p className="dossier-thesis-text">
                    Merchants weren&apos;t leaving only because of app bugs.{' '}
                    <strong>Delayed settlement &amp; invisible cash flow</strong> forced them
                    into personal savings, making <em>settlement confidence</em> and clear
                    value reporting the real retention unlock.
                  </p>
                </aside>

                <h3 className="dossier-section-label">
                  <span>Week 3: North Star &amp; Three Strategic Bets</span>
                </h3>

                <div className="dossier-card dossier-card--focus" style={{ marginBottom: 16 }}>
                  <div
                    className="dossier-card-kicker"
                    style={{ color: 'var(--terracotta)' }}
                  >
                    North Star Metric
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: 26,
                      lineHeight: 1.18,
                      color: 'var(--ink)',
                      marginBottom: 8,
                    }}
                  >
                    New merchants routing <span className="dossier-hl">≥80% of weekly
                    digital volume</span> through PixelPay for at least 3 weeks/month.
                  </div>
                  <p style={{ fontSize: 12.5 }}>
                    <strong style={{ color: 'var(--ink)', fontWeight: 500 }}>
                      Input metrics:
                    </strong>{' '}
                    (1) Median capture-to-settlement time · (2) Same-day settlement success
                    rate · (3) First-week repeat collection rate.
                  </p>
                </div>

                <div className="dossier-three-col" style={{ marginBottom: 0 }}>
                  <div className="dossier-card">
                    <div className="dossier-card-kicker">Bet 01</div>
                    <h4 className="dossier-card-title">Settlement Speed</h4>
                    <p>
                      Reliable same-day settlement removes cash-flow panic and earns primary
                      volume routing.
                    </p>
                  </div>
                  <div className="dossier-card">
                    <div className="dossier-card-kicker">Bet 02</div>
                    <h4 className="dossier-card-title">Transparency</h4>
                    <p>
                      Clear visibility into settled vs. pending funds and daily totals builds
                      spending confidence.
                    </p>
                  </div>
                  <div className="dossier-card">
                    <div className="dossier-card-kicker">Bet 03</div>
                    <h4 className="dossier-card-title">Win Week One</h4>
                    <p>
                      Lowering onboarding friction gets merchants to their first live
                      collection faster.
                    </p>
                  </div>
                </div>
              </>
            )}

            {/* ===============================================================
                TAB 02 · PRIORITISE & DEFINE (WEEKS 4–5)
                =============================================================== */}
            {activeTabIdx === 1 && (
              <>
                <div className="dossier-ch-head">
                  <h2 className="dossier-ch-title">
                    Choosing the right bet &amp; writing the PRD
                  </h2>
                </div>

                <p className="dossier-body">
                  In Weeks 4 and 5, strategy met real engineering constraints. I scored six
                  candidate initiatives using RICE, defended SMB focus against a loud
                  single-client enterprise ask, and translated the winning bet (
                  <span className="dossier-hl">Day-End Summary</span>) into an
                  edge-case-complete PRD built around our target kirana persona,{' '}
                  <strong>Asha Sharma</strong>.
                </p>

                <h3 className="dossier-section-label">
                  <span>Week 4: RICE Prioritisation &amp; Saying No to Arjun</span>
                  <span className="dossier-tag">Planning Estimates</span>
                </h3>

                <div className="dossier-table-wrap">
                  <table className="dossier-table">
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
                      <tr style={{ backgroundColor: '#fffdf2' }}>
                        <td><strong>Day-End Summary ★</strong></td>
                        <td><strong>18,000</strong></td>
                        <td><strong>3</strong></td>
                        <td><strong>80%</strong></td>
                        <td><strong>4 wks</strong></td>
                        <td><strong>10,800</strong></td>
                        <td><strong>NOW</strong></td>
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
                      <tr>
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

                <div className="dossier-dialogue-grid">
                  <div className="dossier-dialogue-turn">
                    <StakeholderDoodle role="arjun" />
                    <div>
                      <div className="dossier-card-kicker">
                        Arjun · Enterprise Stakeholder
                      </div>
                      <p>
                        &ldquo;We have a ₹40 lakh enterprise deal waiting, can we pause the
                        SMB roadmap and build custom invoicing right now?&rdquo;
                      </p>
                    </div>
                  </div>
                  <div className="dossier-dialogue-turn dossier-dialogue-turn--pm">
                    <StakeholderDoodle role="pm" />
                    <div>
                      <div
                        className="dossier-card-kicker"
                        style={{ color: 'var(--terracotta)' }}
                      >
                        My PM Pushback + Alternative
                      </div>
                      <p>
                        &ldquo;I see the commercial upside, but Custom Invoicing scores{' '}
                        <strong>0.3</strong> vs. <strong>10,800</strong> for Day-End
                        Summary across 18,000 SMBs. Let&apos;s protect core engineering and
                        explore a <strong>lightweight self-configurable template</strong> to
                        unblock this client.&rdquo;
                      </p>
                    </div>
                  </div>
                </div>

                <h3 className="dossier-section-label">
                  <span>Week 5: Defining Day-End Summary for Asha</span>
                  <span className="dossier-tag">PRD + Edge Cases</span>
                </h3>

                <div className="dossier-asha-box">
                  <div style={{ textAlign: 'center' }}>
                    <MerchantDoodle person="asha" />
                    <div
                      style={{
                        fontFamily: 'var(--font-hand)',
                        fontSize: 19,
                        color: 'var(--terracotta)',
                        marginTop: 2,
                      }}
                    >
                      Asha · Kirana
                    </div>
                  </div>
                  <div className="dossier-story-list">
                    <div className="dossier-card-kicker" style={{ marginBottom: 2 }}>
                      Core User Stories · Tier-2 Kirana (50–500 orders/week)
                    </div>
                    <div className="dossier-story-item">
                      &ldquo;I want to see <strong>total successful collections</strong> so
                      I understand my daily earnings.&rdquo;
                    </div>
                    <div className="dossier-story-item">
                      &ldquo;I want <strong>failed &amp; refunded transactions</strong>{' '}
                      separated, and <strong>settled vs. pending amounts</strong> clearly
                      split.&rdquo;
                    </div>
                    <div className="dossier-story-item">
                      &ldquo;I want <strong>past summaries</strong> and a{' '}
                      <strong>7:00 AM notification</strong> so I don&apos;t have to check
                      manually.&rdquo;
                    </div>
                  </div>
                </div>

                <div className="dossier-stat-row">
                  <div className="dossier-stat-cell">
                    <div className="dossier-stat-top">
                      <span>Reliability</span>
                    </div>
                    <div className="dossier-stat-val">≥99%</div>
                    <div className="dossier-stat-desc">
                      Batch generation success (≥99%) &amp; source data accuracy (≥99.5%).
                    </div>
                  </div>
                  <div className="dossier-stat-cell">
                    <div className="dossier-stat-top">
                      <span>Availability SLA</span>
                    </div>
                    <div className="dossier-stat-val">7:00 AM</div>
                    <div className="dossier-stat-desc">
                      Overnight batch ready before shop opens (zero real-time overhead).
                    </div>
                  </div>
                  <div className="dossier-stat-cell">
                    <div className="dossier-stat-top">
                      <span>Explicit Non-Goals</span>
                    </div>
                    <div className="dossier-stat-val" style={{ fontSize: 26 }}>
                      No Bloat
                    </div>
                    <div className="dossier-stat-desc">
                      Excluded GST filing, full P&amp;L bookkeeping, &amp; multi-store BI
                      from v1.
                    </div>
                  </div>
                </div>

                <div className="dossier-interactive-box" style={{ marginBottom: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 8,
                      marginBottom: 12,
                    }}
                  >
                    <span className="dossier-card-kicker" style={{ marginBottom: 0 }}>
                      Interactive Spec · Toggle Merchant Edge Cases
                    </span>
                    <span className="dossier-tag">4 UX States</span>
                  </div>

                  <div
                    className="dossier-pill-tabs"
                    role="tablist"
                    aria-label="Day-End Summary states"
                  >
                    {SUMMARY_STATES.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        role="tab"
                        aria-selected={activeProtoId === st.id}
                        className={`dossier-pill-tab ${
                          activeProtoId === st.id ? 'is-active' : ''
                        }`}
                        onClick={() => setActiveProtoId(st.id)}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>

                  <div className="dossier-phone-grid">
                    <div className="dossier-phone-frame">
                      <div className="dossier-phone-bar">
                        <strong style={{ color: 'var(--ink)', fontWeight: 500 }}>
                          PIXELPAY
                        </strong>
                        <span>{activeProto.dateLabel}</span>
                      </div>
                      <div className="dossier-phone-body">
                        {activeProto.banner && (
                          <div className="dossier-phone-alert">{activeProto.banner}</div>
                        )}

                        <div className="dossier-phone-total">
                          <div className="dossier-card-kicker" style={{ marginBottom: 2 }}>
                            Day-End Summary · Gross Collections
                          </div>
                          <div className="dossier-phone-amount">{activeProto.gross}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--ink-muted)' }}>
                            {activeProto.txCount}
                          </div>
                        </div>

                        <div>
                          {activeProto.rows.map((r) => (
                            <div key={r.label} className="dossier-phone-row">
                              <span style={{ color: 'var(--ink-muted)' }}>{r.label}</span>
                              <span
                                style={{
                                  fontWeight:
                                    r.tone === 'strong' || r.tone === 'accent' ? 500 : 400,
                                  color:
                                    r.tone === 'accent'
                                      ? 'var(--terracotta)'
                                      : 'var(--ink)',
                                }}
                              >
                                {r.value}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="dossier-card dossier-card--focus">
                      <div
                        className="dossier-card-kicker"
                        style={{ color: 'var(--terracotta)' }}
                      >
                        PRD Behaviour &amp; Acceptance Rule
                      </div>
                      <h4 className="dossier-card-title" style={{ fontSize: 26 }}>
                        {activeProto.ruleTitle}
                      </h4>
                      <p style={{ color: 'var(--ink)', marginBottom: 14 }}>
                        {activeProto.ruleText}
                      </p>
                      <div
                        style={{
                          borderTop: '1px solid rgba(17,17,17,0.12)',
                          paddingTop: 10,
                          fontSize: 12,
                          color: 'var(--ink-muted)',
                        }}
                      >
                        <strong style={{ color: 'var(--ink)', fontWeight: 500 }}>
                          Technical guard:
                        </strong>{' '}
                        {activeProto.techNote}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* ===============================================================
                TAB 03 · CRAFT & VALIDATE (WEEKS 6–7)
                =============================================================== */}
            {activeTabIdx === 2 && (
              <>
                <div className="dossier-ch-head">
                  <h2 className="dossier-ch-title">
                    Designing for 40+ SMB clarity &amp; proving retention
                  </h2>
                </div>

                <p className="dossier-body">
                  In Weeks 6 and 7, I shifted from <em>what</em> we were building to{' '}
                  <em>how it feels</em> in a bustling kirana shop, and how we would know
                  objectively if it worked. Good payment UX never leaves a merchant
                  guessing; and good experimentation pre-registers success and rollback
                  rules <em>before</em> shipping.
                </p>

                <h3 className="dossier-section-label">
                  <span>Week 6: UX Heuristics &amp; 40+ SMB Accessibility</span>
                </h3>

                <div className="dossier-three-col">
                  <div className="dossier-card">
                    <div className="dossier-card-kicker">Contrast</div>
                    <h4 className="dossier-card-title">≥ 4.5 : 1 WCAG</h4>
                    <p>
                      High-contrast legibility on budget phones in bright shop light + icons
                      paired with every status.
                    </p>
                  </div>
                  <div className="dossier-card">
                    <div className="dossier-card-kicker">Touch Targets</div>
                    <h4 className="dossier-card-title">44 × 44 px</h4>
                    <p>
                      Generous tap areas + 18–20 px readable visual hierarchy for money
                      figures.
                    </p>
                  </div>
                  <div className="dossier-card">
                    <div className="dossier-card-kicker">Language</div>
                    <h4 className="dossier-card-title">Plain Terms</h4>
                    <p>
                      &ldquo;Collections / Pending&rdquo; + Hindi/regional copy instead of
                      intimidating banking jargon.
                    </p>
                  </div>
                </div>

                <aside className="dossier-thesis-note">
                  <div className="dossier-thesis-label">PM ↔ DESIGN COLLABORATION</div>
                  <p className="dossier-thesis-text">
                    Instead of saying &ldquo;make this screen cleaner,&rdquo; I framed
                    feedback around merchant impact:{' '}
                    <em>
                      &ldquo;The payment status needs more visible feedback. Merchants
                      should immediately know whether a transaction is processing,
                      successful, or failed. Could we explore clearer status indicators and
                      actionable recovery copy?&rdquo;
                    </em>
                  </p>
                </aside>

                <h3 className="dossier-section-label">
                  <span>Week 7: The 14-Day A/B Experiment Blueprint</span>
                  <span className="dossier-tag">Experiment Plan</span>
                </h3>

                <p className="dossier-body">
                  Rather than judging Day-End Summary by vanity views, I designed a
                  merchant-level randomised A/B test anchored on repeat behaviour: lifting{' '}
                  <span className="dossier-hl">D7 merchant retention from 35% → 40%</span>{' '}
                  (+5 pp lift) over a strict 14-day minimum (zero peeking; allowing final D7
                  cohorts to mature).
                </p>

                <div className="dossier-stat-row">
                  <div className="dossier-stat-cell">
                    <div className="dossier-stat-top">
                      <span>Primary Metric</span>
                    </div>
                    <div className="dossier-stat-val">35% → 40%</div>
                    <div className="dossier-stat-desc">
                      D7 merchant retention · 95% confidence (α=5%) · 80% statistical power.
                    </div>
                  </div>
                  <div className="dossier-stat-cell">
                    <div className="dossier-stat-top">
                      <span>Sample Plan</span>
                    </div>
                    <div className="dossier-stat-val">3,300 / arm</div>
                    <div className="dossier-stat-desc">
                      1,468 raw × 2.2× safety multiplier = 6,600 total merchants.
                    </div>
                  </div>
                  <div className="dossier-stat-cell">
                    <div className="dossier-stat-top">
                      <span>Run Window</span>
                    </div>
                    <div className="dossier-stat-val">14 Days</div>
                    <div className="dossier-stat-desc">
                      Full weekly seasonality + D7 maturity (strictly no early stopping).
                    </div>
                  </div>
                </div>

                <h3 className="dossier-section-label">
                  <span>Pre-Registered Guardrails &amp; Rollback Thresholds</span>
                </h3>

                <div className="dossier-table-wrap" style={{ marginBottom: 0 }}>
                  <table className="dossier-table">
                    <thead>
                      <tr>
                        <th>Guardrail Metric</th>
                        <th>Baseline</th>
                        <th>Warn Threshold</th>
                        <th>Stop / Rollback</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ['Support tickets / 1K merchants / wk', '38', '60', '75'],
                        ['App crash rate', '0.4%', '0.6%', '0.8%'],
                        ['Push notification opt-out rate', '4%', '8%', '10%'],
                        ['Median time-to-action', '1.5s', '3s', '4s'],
                        ['Manual settlement requests / 1K / wk', '12', '30', '50'],
                      ].map(([metric, base, warn, stop]) => (
                        <tr key={metric}>
                          <td><strong>{metric}</strong></td>
                          <td>{base}</td>
                          <td>{warn}</td>
                          <td style={{ color: 'var(--terracotta)', fontWeight: 500 }}>
                            {stop}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {/* ===============================================================
                TAB 04 · SHIP, PROTECT & GROW (WEEKS 8–9)
                =============================================================== */}
            {activeTabIdx === 3 && (
              <>
                <div className="dossier-ch-head">
                  <h2 className="dossier-ch-title">
                    Rolling out safely, containing crisis &amp; pricing Pro
                  </h2>
                </div>

                <p className="dossier-body">
                  In Weeks 8 and 9, the simulator returned a{' '}
                  <span className="dossier-hl">+6 pp D7 retention lift</span>, greenlighting
                  a five-phase rollout (<em>QA → 5–10% Soft Launch → 100% Rollout →
                  Monitoring → Retro</em>). Then came the ultimate PM stress test: a live
                  calculation crisis, followed by designing sustainable monetisation with{' '}
                  <strong>PixelPay Pro</strong>.
                </p>

                <h3 className="dossier-section-label">
                  <span>Week 8: Crisis Playbook · 200 Wrong-Total Reports</span>
                  <span className="dossier-tag">Simulator Scenario</span>
                </h3>

                <div className="dossier-interactive-box">
                  <div
                    className="dossier-persona-grid"
                    role="tablist"
                    aria-label="Crisis response steps"
                  >
                    {CRISIS_STEPS.map((st, idx) => (
                      <button
                        key={st.num}
                        type="button"
                        role="tab"
                        aria-selected={activeCrisisIdx === idx}
                        className={`dossier-layer-btn ${
                          activeCrisisIdx === idx ? 'is-active' : ''
                        }`}
                        onClick={() => setActiveCrisisIdx(idx)}
                      >
                        <div className="dossier-layer-num">{st.num}</div>
                        <div className="dossier-layer-name">{st.title}</div>
                      </button>
                    ))}
                  </div>

                  <div className="dossier-card dossier-card--focus">
                    <div
                      className="dossier-card-kicker"
                      style={{ color: 'var(--terracotta)' }}
                    >
                      {activeCrisis.owner}
                    </div>
                    <h4 className="dossier-card-title" style={{ fontSize: 23 }}>
                      {activeCrisis.subtitle}
                    </h4>
                    <div className="dossier-quote-strip" style={{ marginBottom: 14 }}>
                      {activeCrisis.trigger}
                    </div>

                    {activeCrisis.actions && (
                      <ul className="dossier-bullets">
                        {activeCrisis.actions.map((act) => (
                          <li key={act}>{act}</li>
                        ))}
                      </ul>
                    )}

                    {activeCrisis.comms && (
                      <div className="dossier-three-col" style={{ margin: 0 }}>
                        {activeCrisis.comms.map((c) => (
                          <div key={c.audience} className="dossier-card">
                            <div className="dossier-card-kicker">{c.audience}</div>
                            <p style={{ color: 'var(--ink)', fontSize: 12.5 }}>{c.text}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <h3 className="dossier-section-label">
                  <span>Week 9: PixelPay Pro &amp; Referral-Led Growth</span>
                  <span className="dossier-tag">Working Assumptions</span>
                </h3>

                <p className="dossier-body">
                  Anchored between <strong>Khatabook (₹0)</strong> and{' '}
                  <strong>Vyapar (₹199/mo)</strong>, I positioned{' '}
                  <strong>PixelPay Pro at ₹149/month</strong> (~25% below Vyapar, or
                  ₹1,499/year) without ever paywalling core daily collections:
                </p>

                <div className="dossier-two-col">
                  <div className="dossier-card">
                    <div className="dossier-card-kicker">Habit &amp; Acquisition Layer</div>
                    <h4 className="dossier-card-title">Free · ₹0</h4>
                    <ul className="dossier-bullets" style={{ marginTop: 8 }}>
                      <li>Basic transaction recording &amp; history</li>
                      <li>Customer ledger management</li>
                      <li>Payment reminders &amp; essential daily workflows</li>
                    </ul>
                  </div>
                  <div className="dossier-card dossier-card--focus">
                    <div
                      className="dossier-card-kicker"
                      style={{ color: 'var(--terracotta)' }}
                    >
                      Control &amp; Scale Layer
                    </div>
                    <h4 className="dossier-card-title">Pro · ₹149/mo</h4>
                    <ul className="dossier-bullets" style={{ marginTop: 8 }}>
                      <li>Advanced sales &amp; business performance insights</li>
                      <li>Multi-user access for shop staff</li>
                      <li>Priority customer support &amp; advanced reports</li>
                    </ul>
                  </div>
                </div>

                <div className="dossier-stat-row">
                  <div className="dossier-stat-cell">
                    <div className="dossier-stat-top">
                      <span>Estimated LTV</span>
                    </div>
                    <div className="dossier-stat-val">₹1,987</div>
                    <div className="dossier-stat-desc">
                      ₹149 ARPU × 80% margin (₹119.20/mo) ÷ 6% monthly churn.
                    </div>
                  </div>
                  <div className="dossier-stat-cell">
                    <div className="dossier-stat-top">
                      <span>CAC Payback</span>
                    </div>
                    <div className="dossier-stat-val">5.03 mo</div>
                    <div className="dossier-stat-desc">
                      ₹600 assumed blended CAC ÷ ₹119.20 monthly gross profit.
                    </div>
                  </div>
                  <div className="dossier-stat-cell">
                    <div className="dossier-stat-top">
                      <span>LTV : CAC</span>
                    </div>
                    <div className="dossier-stat-val">
                      <span className="dossier-hl">3.31 : 1</span>
                    </div>
                    <div className="dossier-stat-desc">
                      Above 3:1 viability benchmark, pending live WTP validation.
                    </div>
                  </div>
                </div>

                <div className="dossier-card-kicker" style={{ marginTop: 22 }}>
                  5-Step Organic Referral-Led Growth Loop
                </div>
                <div className="dossier-loop-grid">
                  {[
                    { n: '1', t: 'Activate Free', d: 'Signs up & logs daily txns on ₹0 tier.' },
                    { n: '2', t: 'Build Habit', d: 'Ledger & reminders become daily routine.' },
                    { n: '3', t: 'Share Output', d: 'Shares statements & links with buyers.' },
                    { n: '4', t: 'Prompt Referral', d: 'Satisfied owners invite fellow merchants.' },
                    { n: '5', t: 'Loop Compounds', d: 'Referred shops activate & lower CAC.' },
                  ].map((step) => (
                    <div key={step.n} className="dossier-loop-card">
                      <span className="dossier-loop-num">{step.n}</span>
                      <div style={{ fontWeight: 500, color: 'var(--ink)', marginBottom: 4 }}>
                        {step.t}
                      </div>
                      <div style={{ color: 'var(--ink-muted)' }}>{step.d}</div>
                    </div>
                  ))}
                </div>

                {/* Collapsible Evidence Boundaries Drawer */}
                <details
                  className="dossier-details"
                  open={evidenceOpen}
                  onToggle={(e) => setEvidenceOpen(e.currentTarget.open)}
                >
                  <summary>
                    <span>Evidence Boundaries &amp; What I&apos;d Validate Next</span>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 12,
                        color: 'var(--ink-muted)',
                      }}
                    >
                      {evidenceOpen ? 'collapse −' : 'expand +'}
                    </span>
                  </summary>
                  <div className="dossier-details-body">
                    <p className="dossier-body" style={{ fontSize: 13.5, marginBottom: 12 }}>
                      Before shipping this roadmap on a live product team, here is what I
                      would validate first:
                    </p>
                    <ul className="dossier-bullets">
                      <li>
                        Expand merchant discovery beyond 3 interviews across regions,
                        tenures, and settlement patterns; triangulate with support logs.
                      </li>
                      <li>
                        Confirm A/B cohort allocation (10% eligible split vs. 50:50) and
                        instrument live daily guardrail dashboards pre-launch.
                      </li>
                      <li>
                        Re-estimate RICE inputs using observed telemetry and engineering
                        sizing rather than planning estimates.
                      </li>
                      <li>
                        Run a willingness-to-pay study with active free merchants before
                        locking PixelPay Pro at ₹149/month.
                      </li>
                    </ul>
                  </div>
                </details>

                {/* Seamless Inline 5-Star Doodle Review at End of Final Tab */}
                <CaseStudyRating
                  slug="pixelpay-growth"
                  title="PixelPay: Merchant Growth"
                  variant="inline"
                />
              </>
            )}
          </div>

          {/* Minimal Centered Chapter Dots Footer */}
          <div className="dossier-pager dossier-pager--dots-only">
            <div className="dossier-dots" aria-label="Jump to chapter">
              {TABS.map((tab, idx) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`dossier-dot ${activeTabIdx === idx ? 'is-active' : ''}`}
                  aria-label={`Chapter ${tab.num}: ${tab.label}`}
                  onClick={() => selectTab(idx, true)}
                />
              ))}
            </div>
          </div>
        </article>
      </section>

      {/* MINIMAL EDITORIAL UP NEXT */}
      <section className="dossier-up-next-wrap" aria-label="Next case study">
        <Link to={`/work/${nextProject.slug}`} className="dossier-up-next">
          <div className="dossier-up-next-left">
            <span className="dossier-up-next-eyebrow">up next</span>
            <h3 className="dossier-up-next-title">{nextProject.title}</h3>
            <span className="dossier-up-next-role">{nextProject.cardRole}</span>
          </div>
          <span className="dossier-up-next-arrow" aria-hidden="true">
            →
          </span>
        </Link>
      </section>
    </main>
  );
}
