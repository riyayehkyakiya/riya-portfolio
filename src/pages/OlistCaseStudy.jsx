import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { portfolioData } from '../data/portfolio';
import CaseStudyRating from '../components/CaseStudyRating';
import '../styles/dossier.css';
import '../styles/olist.css';

const asset = (file) => `${import.meta.env.BASE_URL}${file.replace(/^\//, '')}`;

const TABS = [
  { id: 'hygiene', num: '01', label: 'Problem & Hygiene', time: '~1.5 min' },
  { id: 'root-causes', num: '02', label: 'Root Causes', time: '~2 min' },
  { id: 'impact', num: '03', label: 'Impact & Power BI', time: '~1.5 min' },
  { id: 'action-plan', num: '04', label: 'Action Plan & Tests', time: '~1.5 min' },
];

const METHODS = [
  'MySQL 8.0 Star Schema',
  'Data Hygiene & QA',
  'Cohort & RFM',
  'Pareto & Stratification',
  'Impact Sizing (Excel)',
  'Power BI (DAX)',
  'Marketplace Experiments',
];

const HYGIENE_TRAPS = [
  {
    id: 'buyer-key',
    num: 'TRAP 01',
    label: 'customer_unique_id',
    badge: '99,441 → 96,096 buyers',
    problem:
      'Olist mints a brand-new customer_id on every single checkout (99,441 rows = 99,441 distinct IDs). If you group by customer_id without checking grain first, the data looks straight at you and reports a completely fake 0.00% repeat buyer rate.',
    fix:
      'Collapsed buyer identity strictly onto customer_unique_id (96,096 real people) over valid orders (status NOT IN canceled/unavailable) and excluded 6,209 right-censored <30-day buyers from August 2018.',
    result:
      'True mature repeat rate = 3.21% (n = 88,781, ≤2018-07-31) with 1.88× repeat LTV (R$254.82 vs. R$135.87).',
  },
  {
    id: 'geo-explosion',
    num: 'TRAP 02',
    label: '151.7× Geo & Grain',
    badge: '15.08M → 99,441 rows',
    problem:
      'Raw geolocation stores 1,000,163 coordinate pings across just 19,015 zip prefixes; joining it raw explodes customers to 15.08M rows (151.7× inflation). Worse, order_items (9,803 multi-item / 1,278 multi-seller), order_payments (2,961 multi-pay), and order_reviews (547 multi-review / 789 shared review_ids) are all 1-to-many against order_id.',
    fix:
      'Deduplicated dim_geolocation to exact 19,015 zip prefixes (AVG lat/lng + deterministic ROW_NUMBER() canonical city/state), pre-aggregated items, payments, and reviews to order_id in CTEs before joining orders_mart, and kept order_items_mart (112,650 rows) separate for distortion-free Seller/Category Paretos.',
    result:
      'Zero row explosion across all 5 Star Schema tables (orders_mart = exact 99,441 rows; $0.00 GMV variance).',
  },
  {
    id: 'midnight-sla',
    num: 'TRAP 03',
    label: '00:00:00 Midnight Trap',
    badge: '1,292 false lates fixed',
    problem:
      '100% of Olist order_estimated_delivery_date timestamps sit at 00:00:00 midnight. A raw timestamp comparison (delivered_ts > estimated_ts) falsely penalizes 1,292 same-day deliveries, inflating the Late Rate from 6.77% (6,534 / 96,470) to 8.11% (7,826).',
    fix:
      'Enforced strict calendar-day SLA grain in MySQL: DATEDIFF(DATE(order_delivered_customer_date), DATE(order_estimated_delivery_date)) >= 1, separating genuine misses from afternoon same-day arrivals.',
    result:
      'Exact calendar-day Late Rate = 6.77% full-dataset (6.79% across the 20 full operating months).',
  },
  {
    id: 'ingestion-leakage',
    num: 'TRAP 04',
    label: 'Ingestion & Hidden Leakage',
    badge: 'R$154.4K/yr recovered',
    problem:
      'A raw byte audit of order_reviews caught 3,852 embedded CRLF newlines, 298 emojis, and 7 literal backslashes, including :\\" on row 77,918 that breaks MySQL default escaping. Separately, 603 of 609 unavailable orders had NO order_items rows yet carried R$126.5K in payments, while 2 Portuguese categories lacked English translations.',
    fix:
      "Loaded all 9 CSVs via utf8mb4 + ESCAPED BY '' (99,224/99,224 reviews intact), added a payment_value fallback for pre-delivery leakage, flagged partial boundary months (is_full_month = 1 for 2017-01..2018-08), and mapped pc_gamer, portable_kitchen_appliances, and NULL → unknown_category.",
    result:
      '25/25 automated QA assertions PASS ($0.00 variance) + recovered R$269.7K full-dataset (R$154.4K/yr full-month) pre-delivery leakage.',
  },
];

const SQL_SNIPPET = `-- sql/03_build_marts.sql (MySQL 8.0 · ONLY_FULL_GROUP_BY safe · 25/25 QA PASS)
WITH items_agg AS (
    SELECT order_id,
           COUNT(*)                   AS item_count,
           COUNT(DISTINCT seller_id)  AS distinct_seller_count,
           SUM(price)                 AS item_gmv,
           SUM(freight_value)         AS freight_revenue,
           SUM(price + freight_value) AS total_checkout_value,
           MAX(shipping_limit_date)   AS max_shipping_limit_date
    FROM raw_order_items
    GROUP BY order_id
),
payments_agg AS (
    SELECT order_id, SUM(payment_value) AS payment_value
    FROM raw_order_payments
    GROUP BY order_id
)
-- Calendar-Day SLA (fixes 00:00:00 midnight trap), 4-Way Blame Split & Pre-Delivery Fallback
SELECT o.order_id,
       DATEDIFF(DATE(o.order_delivered_customer_date),
                DATE(o.order_estimated_delivery_date)) AS delay_days,
       CASE
         WHEN o.order_status IN ('canceled', 'unavailable')
              THEN COALESCE(NULLIF(ia.total_checkout_value, 0), pa.payment_value, 0)
         ELSE 0
       END AS pre_delivery_lost_value,
       CASE
         WHEN o.order_status <> 'delivered' OR o.order_delivered_customer_date IS NULL
              THEN 'Not Delivered'
         WHEN DATEDIFF(DATE(o.order_delivered_customer_date),
                       DATE(o.order_estimated_delivery_date)) <= 0 THEN 'On-Time'
         WHEN o.order_delivered_carrier_date IS NULL THEN 'Edge: Null Carrier Date'
         WHEN DATEDIFF(DATE(o.order_delivered_carrier_date), DATE(ia.max_shipping_limit_date)) >= 1
          AND DATEDIFF(DATE(o.order_delivered_customer_date), DATE(o.order_delivered_carrier_date))
              > DATEDIFF(DATE(o.order_estimated_delivery_date), DATE(ia.max_shipping_limit_date))
              THEN 'Both Delayed'
         WHEN DATEDIFF(DATE(o.order_delivered_carrier_date), DATE(ia.max_shipping_limit_date)) >= 1
              THEN 'Seller-Only Delay'
         ELSE 'Carrier-Only Delay'
       END AS blame_bucket
FROM raw_orders o
LEFT JOIN items_agg ia    ON o.order_id = ia.order_id
LEFT JOIN payments_agg pa ON o.order_id = pa.order_id;`;

const ALL_CHARTS = [
  {
    id: 'c1',
    file: '/olist/01_sla_cliff_dsat.png',
    title: '01 · The Day +1 SLA Cliff & DSAT Escalation',
    caption:
      'DSAT snaps from 12.42% on Day 0 to 19.63% on Day +1 (+7.21 pp), climbing from 9.27% On-Time to 80.15% at 8–14d late.',
  },
  {
    id: 'c2',
    file: '/olist/02_blame_split_trend.png',
    title: '02 · 4-Way Blame Split, Feb–Mar 2018 Shock & Hidden Seller Tax',
    caption:
      'Carrier-Only drives 77.64% of late orders & the 18.96% Mar-2018 shock, while 4,110 hidden late dispatches still pay +5.58 pp DSAT.',
  },
  {
    id: 'c3',
    file: '/olist/03_route_2x2_matrix.png',
    title: '03 · Geographic Bottlenecks & Route 2×2 Matrix',
    caption:
      'Interstate orders are 1.78× more likely to be late; SP → RJ alone drives 17.63% of all marketplace late orders (R$240.8K at risk).',
  },
  {
    id: 'c4',
    file: '/olist/04_freight_friction_controlled.png',
    title: '04 · Simpson’s Paradox Inside On-Time Freight Friction',
    caption:
      'Holding SLA constant and stratifying by price tier proves >100% freight nearly triples mid-ticket (R$50–150) On-Time DSAT (7.82% → 22.30%).',
  },
  {
    id: 'c5',
    file: '/olist/05_seller_category_pareto_2x2.png',
    title: '05 · Seller & Category Pareto + 135 Chronic Bad Sellers',
    caption:
      '13.40% of sellers (398) drive 80% of late orders; 135 Chronic Bad Sellers cause 18.07% of late orders & 20.37% of all 1–2★ reviews.',
  },
  {
    id: 'c6',
    file: '/olist/06_retention_rfm_cohorts.png',
    title: '06 · Fixed 90-Day Cohorts & Rule-Based RFM',
    caption:
      'Late & 1–2★ cuts 90-day repeat by -25.7% (2.296% → 1.706%); 11,603 Warm One-Time (≤90d) buyers hold R$1.62M for CRM.',
  },
  {
    id: 'c7',
    file: '/olist/07_impact_sizing_waterfall.png',
    title: '07 · Deduplicated 4-Pool Impact Sizing Waterfall',
    caption:
      'Base Case protects R$70,112/yr Line A (L2 Seller 60.4% | L1 Carrier 37.3% | L3 Freight 2.3%); Line B R$252/yr kept strictly separate.',
  },
];

const HYPOTHESES = [
  {
    id: 'h1',
    tab: 'H1: Day +1 Cliff',
    kicker: 'PLOT TWIST 01 · THE DAY +1 SLA CLIFF (n = 95,824 REVIEWED)',
    headline: '6.66% late orders trigger 32.46% of all 1–2★ reviews, and trust breaks on Day +1',
    pills: [
      { label: 'Late DSAT: 62.42% (6.73× On-Time)', hl: true },
      { label: 'Day 0 → +1 Jump: 12.42% → 19.63%', hl: true },
      { label: '8–14d Peak: 80.15% DSAT', hl: false },
      { label: 'Late GMV at Risk: R$619.0K', hl: false },
    ],
    body:
      'I expected frustration to build slowly over a week. Instead, buyer patience fell off a literal cliff the morning after the promised date: DSAT jumped +7.21 pp on Day +1 alone (12.42% → 19.63%), then exploded from 9.27% (On-Time) → 32.13% (1–3d) → 67.68% (4–7d) → 80.15% (8–14d) → 78.35% (15+d). Overall, late deliveries suffer 62.42% DSAT (6.73× the On-Time baseline), putting R$619.0K of delivered GMV directly into 1–2★ territory.',
    defense:
      'Because satisfaction snaps right at Day +1, rescuing even short 1–3 day misses on high-volume corridors protects far more trust than chasing rare 30-day outliers.',
    chartIds: ['c1'],
  },
  {
    id: 'h2',
    tab: 'H2: Blame & Hidden Tax',
    kicker: 'PLOT TWIST 02 · 4-WAY BLAME SPLIT, CARRIER SHOCK & HIDDEN SELLER TAX',
    headline: 'Carriers cause 77.6% of late orders, yet padded ETAs hide 4,110 angry seller delays',
    pills: [
      { label: 'Carrier-Only: 77.64% (5,073)', hl: true },
      { label: 'Seller-Only: 12.63% (825) · Both: 9.72% (635)', hl: false },
      { label: 'Feb–Mar 2018 Peak: 18.96% Late', hl: true },
      { label: 'Hidden Seller Tax: +5.58 pp DSAT', hl: true },
    ],
    body:
      'Splitting all 6,534 late orders by seller handoff vs. transit allowance pointed straight at linehaul: Carrier-Only caused 77.64% (5,073), Seller-Only 12.63% (825), and Both Delayed 9.72% (635). The Feb–Mar 2018 logistics shock alone hit 18.96% peak late rate, driving 34.51% of all full-month late orders on just 14.09% of volume (87.18% Carrier-Only). Then came the twist: Olist pads delivery estimates by a median -12 days, which hides 4,110 late seller dispatches that still arrived On-Time, yet those buyers STILL leave 14.59% DSAT vs. 9.01% clean On-Time (+5.58 pp) after staring at days of dead tracking.',
    defense:
      'Ignoring On-Time orders with late seller handoffs misses a massive, silent pool of preventable 1–2★ reviews sitting right under Olist’s padded ETAs.',
    chartIds: ['c2'],
  },
  {
    id: 'h3',
    tab: 'H3: SP → RJ Lane',
    kicker: 'PLOT TWIST 03 · ONE LANE BREAKING THE MAP (70 LANES ≥100 ORDERS)',
    headline: 'Interstate shipping is 1.78× riskier, and SP → RJ alone drives 17.63% of all late orders',
    pills: [
      { label: 'Interstate Late: 8.05% vs 4.51% (1.78×)', hl: true },
      { label: 'SP → RJ: 1,152 Late (17.63% of Olist)', hl: true },
      { label: 'SP → RJ DSAT: 20.14% (84.6% Carrier)', hl: false },
      { label: 'SP → RJ Risk: R$240.8K GMV', hl: false },
    ],
    body:
      'Interstate orders make up 64.04% of Olist’s volume, take nearly twice as long (median 12.75d vs. 6.54d intrastate), and generate 76.08% of all late deliveries. Narrowing to the 70 qualifying lanes with ≥100 orders (covering 94.6% of volume) revealed extreme concentration: one single corridor, São Paulo to Rio de Janeiro (SP → RJ), accounts for 17.63% of every late order on the entire marketplace (1,152 late, 14.13% late rate, 20.14% DSAT, 84.6% Carrier-Only, R$240.8K GMV at risk).',
    defense:
      'Instead of renegotiating logistics across 410 routes, adding alternate 3PL capacity on just the Top 10 interstate lanes (anchored by SP → RJ and SP → BA) captures the bulk of carrier leakage.',
    chartIds: ['c3'],
  },
  {
    id: 'h4',
    tab: 'H4: Freight Paradox',
    kicker: 'PLOT TWIST 04 · SIMPSON’S PARADOX INSIDE ON-TIME FREIGHT (n = 89,443)',
    headline: 'Unstratified freight looked harmless; controlling by price tier exposed a ~3× DSAT jump',
    pills: [
      { label: 'Strict On-Time Control: n = 89,443', hl: false },
      { label: 'Mid-Ticket R$50–150: 7.82% → 22.30% (~3×)', hl: true },
      { label: 'High-Ticket >R$150 (50–100%): 21.65%', hl: true },
      { label: 'Simpson’s Paradox Resolved', hl: false },
    ],
    body:
      'To test whether steep shipping fees anger buyers even when delivery is On-Time, I filtered strictly to On-Time orders. At first, the aggregate curve looked weirdly flat (even dipping in the 50–100% freight band) because cheap <R$50 items (which carry lower baseline DSAT) flooded that bucket. Once I stratified by Item Price Tier, Simpson’s Paradox vanished: On-Time DSAT climbed strictly monotonically in every single tier. On mid-ticket orders (R$50–150), DSAT jumped nearly 3× (7.82% → 22.30%) when freight crossed 100%, and >R$150 orders hit 21.65% DSAT at 50–100% freight.',
    defense:
      'A naive marketplace-wide freight cap would waste subsidy on R$15 trinkets. Targeting only Clean On-Time orders with freight >50% AND item price ≥R$50 isolates real price-shock friction.',
    chartIds: ['c4'],
  },
  {
    id: 'h56',
    tab: 'H5–6: Pareto & Cohorts',
    kicker: 'PLOT TWIST 05 · SELLER PARETO & RIGHT-CENSORED 90-DAY RETENTION',
    headline: '135 Chronic Sellers cause 20.4% of DSAT; Late + 1–2★ cuts 90-day repeat by -25.7%',
    pills: [
      { label: '13.40% Sellers (398) = 80% Late', hl: false },
      { label: '135 Chronic Sellers = 20.37% DSAT (R$366.4K)', hl: true },
      { label: '90d Repeat: 2.296% → 1.706% (-25.7%)', hl: true },
      { label: 'Warm One-Time ≤90d: 11,603 (R$1.62M)', hl: false },
    ],
    body:
      'Bad supply is heavily concentrated: 13.40% of sellers (398) drive 80% of late orders, and just 135 Chronic Bad Sellers (≥20 delivered orders & ≥15% late OR ≥20% DSAT = 4.55% of active) generate 18.07% of late orders (1,181) and 20.37% of all 1–2★ reviews (2,500, R$366.4K at risk). Worst high-volume categories: office_furniture (21.95% DSAT), unknown_category (17.44%), and bed_bath_table (16.03%). On retention, excluding 6,209 <30d Aug-2018 buyers (n = 88,781, ≤2018-07-31) yields 3.21% mature repeat, 1.88× LTV (R$254.82 vs. R$135.87), and a 29.0-day median to 2nd order. On fixed 90-day mature cohorts (≤2018-05-31, n = 74,807), Late & 1–2★ cuts 90-day repeat by -25.7% (2.296% → 1.706%, whereas On-Time & 1–2★ sits at 2.698%, reflecting replacement reorders). Rule-based RFM flags 11,603 Warm One-Time (≤90d) buyers (R$1.62M) as the cleanest CRM pool.',
    defense:
      'Catching the On-Time & 1–2★ replacement-reorder bump (2.698%) and right-censoring bias kept me from drawing a sloppy causal claim, and proved SLA fixes must pair with CRM reactivation.',
    chartIds: ['c5', 'c6'],
  },
];

// Exact full-precision constants from outputs/impact/impact_sizing_model.json (zero rounding drift)
const SIM_BASE = {
  annualFactor: 12 / 20, // 0.60
  slaOrders20m: 96203,
  lateOrders20m: 6531,
  revOrders20m: 95560,
  dsatOrders20m: 12228,
  repeatGap90d: 1305 / 56846 - 61 / 3576, // exact 0.005898594822024351
  repeatGapMature: 2159 / 66544 - 88 / 3717, // exact 0.008769691518916194
  avgRepeatGmv: 122.8873308152345,
  pools: {
    p1: {
      sla: 1925,
      rev: 1877,
      netDelta: 0.5758671050929987,
      avgDsatGmv: 134.32442546583852,
      firstShare: 0.967391304347826,
    },
    p2a: {
      sla: 1457,
      rev: 1420,
      netDelta: 0.5486659827077831,
      avgDsatGmv: 197.0980374862183,
      firstShare: 0.9757442116868799,
    },
    p2b: {
      sla: 3986,
      rev: 3956,
      netDelta: 0.05427130320508437,
      avgDsatGmv: 223.7918914185639,
      firstShare: 0,
    },
    p3: {
      sla: 2023,
      rev: 2008,
      netDelta: 0.05902341532217223,
      avgDsatGmv: 115.31128378378378,
      firstShare: 0,
    },
  },
};

const SIM_PRESETS = [
  { id: 'conservative', label: 'Conservative (15/20/10%)', l1: 15, l2: 20, l3: 10 },
  { id: 'base', label: 'Base Case (30/35/20%)', l1: 30, l2: 35, l3: 20 },
  { id: 'optimistic', label: 'Optimistic (45/50/30%)', l1: 45, l2: 50, l3: 30 },
];

const EXPERIMENTS = [
  {
    id: 'p1',
    tab: 'P1 · Seller SLA (60.4%)',
    title: 'Seller-Level Stratified 50/50 RCT',
    duration: '4 Weeks · Stratified by Order-Volume Tier & Seller State (incl. 135 Watchlist)',
    whyUnit:
      'Randomizing at the order level leaks immediately: once a seller gets T-24h breach alerts or ranking penalties, their warehouse workflow shifts across ALL their orders. Stratifying by seller volume tier and state keeps treatment and control clean.',
    mechanics:
      'Automated T-24h dispatch breach alerts, tiered Buy-Box ranking demotion for repeat handoff misses, and structured remediation plans for the 135 Chronic Bad Sellers watchlist.',
    tradeoff:
      'Push sellers too hard and they start pre-emptively canceling borderline orders, delisting slow-moving SKUs, or churning off Olist altogether.',
    guardrails: [
      'Seller cancellations ≤ +0.3 pp',
      'Active SKU availability ≥ 98%',
      'Watchlist 30d churn ≤ 5%',
      '7-Day Consecutive Hard Abort',
    ],
    goRule:
      'Scale to 100% if Seller Dispatch-Late Rate drops ≥20% relative AND 1–2★ DSAT falls ≥1.0 pp with zero guardrail breach.',
  },
  {
    id: 'p2',
    tab: 'P2 · Top-10 3PL (37.3%)',
    title: 'Lane-Level Difference-in-Differences (DiD) Pilot',
    duration: '6 Weeks · Treatment: SP → RJ & SP → BA vs. Matched Control: SP → ES & SP → CE',
    whyUnit:
      'You cannot run a naive 50/50 buyer A/B test on an interstate highway like SP → RJ; treatment and control parcels share the same origin hubs and linehaul trucks, creating hub spillover that violates SUTVA. Matched SP-origin control lanes isolate true 3PL lift.',
    mechanics:
      'Shift overflow volume on SP → RJ and SP → BA (64.7% of Pool 1 alone) off single-carrier dependency onto alternate regional 3PLs, paired with dynamic ETA buffers during congestion spikes.',
    tradeoff:
      'Private 3PL contracts raise per-parcel shipping cost, and longer dynamic ETAs during carrier crunches can pinch checkout conversion.',
    guardrails: [
      'Shipping cost/order ≤ +8%',
      'Lane checkout conversion ≤ -0.5 pp',
      '3PL pickup SLA ≥ 95%',
      '7-Day Consecutive Hard Abort',
    ],
    goRule:
      'Roll out to all Top 10 lanes if Treatment beats Control pre-vs-post trend by ≥25% relative late-order reduction within the +8% shipping cost ceiling.',
  },
  {
    id: 'p3',
    tab: 'P3 · Freight Guardrail (2.3%)',
    title: 'Buyer-Level 50/50 Search & Checkout A/B Test',
    duration: '4 Weeks · Eligible Sessions Hitting Freight/Price > 50% on ≥R$50 Items',
    whyUnit:
      'Unlike carrier hubs or seller warehouses, search re-ranking and checkout cart-bundling nudges run cleanly inside the buyer’s session, making a standard 50/50 buyer-level split interference-free.',
    mechanics:
      'Boost local / same-state sellers in search ranking and trigger lightweight bundle nudges whenever freight exceeds 50% of item price on ≥R$50 tickets.',
    tradeoff:
      'Elevating local sellers can shrink visible assortment breadth for remote buyers and hurt conversion if the cheaper-shipping alternative has fewer reviews or worse price.',
    guardrails: [
      'Search-to-Checkout conversion ≤ -0.3 pp',
      'GMV/session non-negative (≥ 0%)',
      '7-Day Consecutive Hard Abort',
    ],
    goRule:
      'Ship globally if On-Time 1–2★ DSAT drops ≥1.5 pp on targeted orders while Search-to-Checkout conversion and GMV/session stay non-inferior.',
  },
];

function computeSimulation(l1Pct, l2Pct, l3Pct) {
  const l1 = l1Pct / 100;
  const l2 = l2Pct / 100;
  const l3 = l3Pct / 100;
  const af = SIM_BASE.annualFactor;
  const { p1, p2a, p2b, p3 } = SIM_BASE.pools;

  const l1Late20m = p1.sla * l1;
  const l2Late20m = p2a.sla * l2;
  const totLate20m = l1Late20m + l2Late20m;

  const l1Dsat20m = p1.rev * l1 * p1.netDelta;
  const l2aDsat20m = p2a.rev * l2 * p2a.netDelta;
  const l2bDsat20m = p2b.rev * l2 * p2b.netDelta;
  const l2Dsat20m = l2aDsat20m + l2bDsat20m;
  const l3Dsat20m = p3.rev * l3 * p3.netDelta;
  const totDsat20m = l1Dsat20m + l2Dsat20m + l3Dsat20m;

  const l1Gmv20m = l1Dsat20m * p1.avgDsatGmv;
  const l2Gmv20m = l2aDsat20m * p2a.avgDsatGmv + l2bDsat20m * p2b.avgDsatGmv;
  const l3Gmv20m = l3Dsat20m * p3.avgDsatGmv;
  const totGmv20m = l1Gmv20m + l2Gmv20m + l3Gmv20m;

  const avoidedFirst20m = l1Dsat20m * p1.firstShare + l2aDsat20m * p2a.firstShare;
  const repOrders90dAnn = avoidedFirst20m * SIM_BASE.repeatGap90d * af;
  const repGmv90dAnn = repOrders90dAnn * SIM_BASE.avgRepeatGmv;
  const repGmvMatureAnn = avoidedFirst20m * SIM_BASE.repeatGapMature * SIM_BASE.avgRepeatGmv * af;

  const baseLateRate = (SIM_BASE.lateOrders20m / SIM_BASE.slaOrders20m) * 100;
  const newLateRate = ((SIM_BASE.lateOrders20m - totLate20m) / SIM_BASE.slaOrders20m) * 100;
  const baseDsatRate = (SIM_BASE.dsatOrders20m / SIM_BASE.revOrders20m) * 100;
  const newDsatRate = ((SIM_BASE.dsatOrders20m - totDsat20m) / SIM_BASE.revOrders20m) * 100;

  return {
    latePreventedAnn: totLate20m * af,
    newLateRate,
    lateDeltaPp: baseLateRate - newLateRate,
    dsatAvoidedAnn: totDsat20m * af,
    newDsatRate,
    dsatDeltaPp: baseDsatRate - newDsatRate,
    lineAGmvAnn: totGmv20m * af,
    l1GmvAnn: l1Gmv20m * af,
    l2GmvAnn: l2Gmv20m * af,
    l3GmvAnn: l3Gmv20m * af,
    repOrders90dAnn,
    lineB90dAnn: repGmv90dAnn,
    lineBMatureAnn: repGmvMatureAnn,
  };
}

function fmtBrl(val, decimals = 0) {
  const factor = 10 ** decimals;
  const rounded = Math.round((val + 1e-9) * factor) / factor;
  return `R$${rounded.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

function fmtDec(val, decimals = 1) {
  const twoDp = Math.round((val + 1e-9) * 100) / 100;
  const factor = 10 ** decimals;
  return (Math.round((twoDp + 1e-9) * factor) / factor).toFixed(decimals);
}

export default function OlistCaseStudy() {
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const [slideDir, setSlideDir] = useState('next');
  const [activeTrapId, setActiveTrapId] = useState('buyer-key');
  const [sqlOpen, setSqlOpen] = useState(false);
  const [activeHypId, setActiveHypId] = useState('h1');
  const [showAllCharts, setShowAllCharts] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(null);
  const [l1Lift, setL1Lift] = useState(30);
  const [l2Lift, setL2Lift] = useState(35);
  const [l3Lift, setL3Lift] = useState(20);
  const [activeExpId, setActiveExpId] = useState('p1');

  const activeTabRef = useRef(0);
  const lightboxRef = useRef(null);
  const dossierRef = useRef(null);

  const nextProject = portfolioData.projects[0]; // cycles cleanly back to spotify aura
  const activeTab = TABS[activeTabIdx];
  const activeTrap = HYGIENE_TRAPS.find((t) => t.id === activeTrapId) || HYGIENE_TRAPS[0];
  const activeHyp = HYPOTHESES.find((h) => h.id === activeHypId) || HYPOTHESES[0];
  const activeExp = EXPERIMENTS.find((e) => e.id === activeExpId) || EXPERIMENTS[0];
  const sim = computeSimulation(l1Lift, l2Lift, l3Lift);

  const activePresetId =
    SIM_PRESETS.find((p) => p.l1 === l1Lift && p.l2 === l2Lift && p.l3 === l3Lift)?.id || null;

  useEffect(() => {
    activeTabRef.current = activeTabIdx;
  }, [activeTabIdx]);

  useEffect(() => {
    lightboxRef.current = lightboxIdx;
  }, [lightboxIdx]);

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
      if (lightboxRef.current !== null) {
        if (e.key === 'Escape') {
          e.preventDefault();
          setLightboxIdx(null);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % ALL_CHARTS.length));
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setLightboxIdx((prev) =>
            prev === null ? null : (prev - 1 + ALL_CHARTS.length) % ALL_CHARTS.length
          );
        }
        return;
      }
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

  const openChartById = (chartId) => {
    const idx = ALL_CHARTS.findIndex((c) => c.id === chartId);
    if (idx !== -1) setLightboxIdx(idx);
  };

  const l1Share = sim.lineAGmvAnn > 0 ? (sim.l1GmvAnn / sim.lineAGmvAnn) * 100 : 0;
  const l2Share = sim.lineAGmvAnn > 0 ? (sim.l2GmvAnn / sim.lineAGmvAnn) * 100 : 0;
  const l3Share = sim.lineAGmvAnn > 0 ? (sim.l3GmvAnn / sim.lineAGmvAnn) * 100 : 0;

  return (
    <main className="dossier-page">
      {/* Minimalist Editorial Header matching Aura & PixelPay */}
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

            <h1 className="dossier-title">Olist: Marketplace Leakage &amp; SLA</h1>

            <div className="dossier-meta-line">
              <span>~6 min read</span>
              <span className="dossier-meta-dot" aria-hidden="true">·</span>
              <span>4 chapters</span>
              <span className="dossier-meta-dot" aria-hidden="true">·</span>
              <span>github repo · link coming soon</span>
            </div>
          </div>
        </div>
      </header>

      {/* THE TABBED EDITORIAL DOSSIER */}
      <section
        ref={dossierRef}
        className="dossier-shell"
        aria-label="Olist Marketplace Leakage interactive dossier"
      >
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
                  className={`dossier-tab olist-tab-single ${isActive ? 'is-active' : ''}`}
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

        <article className="dossier-sheet" role="tabpanel">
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
                TAB 01 · ACT 1: PROBLEM & DATA HYGIENE
                =============================================================== */}
            {activeTabIdx === 0 && (
              <>
                <div className="dossier-ch-head">
                  <h2 className="dossier-ch-title">
                    First, I Had to Stop the Data From Lying to Me
                  </h2>
                </div>

                <aside className="dossier-thesis-note" aria-label="Core mystery">
                  <div className="dossier-thesis-label">
                    ACT 01 · THE CORE MYSTERY (99,441 ORDERS · 9 MESSY CSVS)
                  </div>
                  <p className="dossier-thesis-text">
                    On the surface, Olist looks like a healthy marketplace:{' '}
                    <strong>97% of orders get delivered</strong>. Yet{' '}
                    <span className="dossier-hl">12.8% of delivered orders end in 1–2★</span>{' '}
                    (exposing <strong>R$1.96M</strong> in GMV to dissatisfaction risk) and buyer
                    repeat stalls at <strong>3.2%</strong>. Why are buyers walking away when the
                    package still shows up?
                  </p>
                </aside>

                <div className="dossier-two-col">
                  <div className="dossier-card">
                    <div className="dossier-card-kicker">Why I Picked This Problem</div>
                    <h4 className="dossier-card-title">Completing the triad</h4>
                    <p>
                      My first two case studies cover AI-PM ideation (<strong>Spotify Aura</strong>)
                      and Core PM experimentation &amp; monetization (<strong>PixelPay Growth</strong>
                      ). I chose E-Commerce Marketplace Leakage, SLA &amp; Retention here to prove
                      end-to-end Product &amp; Data Analytics depth for{' '}
                      <strong style={{ color: 'var(--ink)' }}>
                        ₹13–15 LPA Indian marketplace roles
                      </strong>{' '}
                      (Flipkart, Swiggy, Zepto, Meesho, Amazon).
                    </p>
                  </div>
                  <div className="dossier-card dossier-card--focus">
                    <div className="dossier-card-kicker" style={{ color: 'var(--terracotta)' }}>
                      Deliberate Constraint
                    </div>
                    <h4 className="dossier-card-title">Business logic first, zero black-box ML</h4>
                    <p>
                      Instead of throwing an unexplainable XGBoost classifier at 1–2★ reviews, I
                      committed to <strong style={{ color: 'var(--ink)' }}>whiteboard-defensible
                      analytics</strong>: governed SQL, cohorts, Pareto concentration, confounder
                      stratification, and mutually exclusive impact math an ops lead can challenge
                      and ship.
                    </p>
                  </div>
                </div>

                <p className="dossier-body">
                  Before pulling a single chart, I modeled all 9 raw relational CSVs into a
                  governed <strong>MySQL 8.0 Star Schema</strong> (<code>orders_mart</code> (99,441
                  rows), <code>order_items_mart</code> (112,650 rows), <code>dim_customers</code>{' '}
                  (96,096 buyers), <code>dim_sellers</code> (3,095 sellers), and{' '}
                  <code>dim_geolocation</code> (19,015 zips)), passing{' '}
                  <span className="dossier-hl">25/25 automated QA assertions</span> with{' '}
                  <strong>$0.00 GMV variance</strong>.
                </p>

                <div className="olist-kpi-grid" aria-label="Baseline marketplace KPIs">
                  <div className="olist-kpi-cell">
                    <div className="olist-kpi-kicker">01 · Scale</div>
                    <div className="olist-kpi-val">99,441</div>
                    <div className="olist-kpi-sub">
                      Orders across <strong>96,096</strong> unique buyers (96,203 full-month SLA
                      orders).
                    </div>
                  </div>
                  <div className="olist-kpi-cell">
                    <div className="olist-kpi-kicker">02 · 20m Late Rate</div>
                    <div className="olist-kpi-val olist-kpi-val--accent">6.79%</div>
                    <div className="olist-kpi-sub">
                      <strong>6,531</strong> calendar-day late deliveries (3,919/yr run-rate).
                    </div>
                  </div>
                  <div className="olist-kpi-cell">
                    <div className="olist-kpi-kicker">03 · DSAT / Risk</div>
                    <div className="olist-kpi-val olist-kpi-val--accent">12.80%</div>
                    <div className="olist-kpi-sub">
                      <strong>12,228</strong> 1–2★ reviews exposing <strong>R$1.96M</strong> GMV
                      (R$1.17M/yr).
                    </div>
                  </div>
                  <div className="olist-kpi-cell">
                    <div className="olist-kpi-kicker">04 · Mature Repeat</div>
                    <div className="olist-kpi-val">3.21%</div>
                    <div className="olist-kpi-sub">
                      <strong>1.88× LTV</strong> (R$254.82 vs. R$135.87); 6,209 &lt;30d buyers
                      excluded.
                    </div>
                  </div>
                </div>

                <div className="olist-footnote-strip">
                  <span>
                    <strong>Quiet Footnote · Separate Pre-Delivery Leakage:</strong> Outside the
                    delivered SLA scope, <strong>canceled + unavailable</strong> orders leak an
                    additional <strong>R$154.4K/yr</strong> across the 20 full operating months
                    (1,182 orders; R$269.7K across 1,234 full-dataset orders), tracked separately as
                    an inventory-sync track.
                  </span>
                </div>

                <h3 className="dossier-section-label">
                  <span>4 Data Traps That Would Have Wrecked My Analysis</span>
                  <span className="dossier-tag">25/25 SQL QA Pass · $0.00 Variance</span>
                </h3>

                <p className="dossier-body">
                  Most Kaggle notebooks jump straight to <code>pd.merge()</code> and silently
                  report fake repeat rates, exploded row counts, and inflated late deliveries.
                  Click any of the four traps I caught in raw-byte and SQL audits:
                </p>

                <div className="dossier-interactive-box">
                  <div className="olist-trap-tabs" role="tablist" aria-label="Data hygiene traps">
                    {HYGIENE_TRAPS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        role="tab"
                        aria-selected={activeTrapId === t.id}
                        className={`olist-trap-btn ${activeTrapId === t.id ? 'is-active' : ''}`}
                        onClick={() => setActiveTrapId(t.id)}
                      >
                        <div className="olist-trap-num">{t.num}</div>
                        <div className="olist-trap-label">{t.label}</div>
                        <span className="olist-trap-badge">{t.badge}</span>
                      </button>
                    ))}
                  </div>

                  <div className="dossier-two-col" style={{ margin: '0 0 12px 0' }}>
                    <div className="dossier-card">
                      <div className="dossier-card-kicker">How the Data Tried to Lie</div>
                      <p style={{ color: 'var(--ink)' }}>{activeTrap.problem}</p>
                    </div>
                    <div className="dossier-card dossier-card--focus">
                      <div
                        className="dossier-card-kicker"
                        style={{ color: 'var(--terracotta)' }}
                      >
                        MySQL 8.0 Engineering Fix
                      </div>
                      <p style={{ color: 'var(--ink)' }}>{activeTrap.fix}</p>
                    </div>
                  </div>

                  <div className="olist-defense-note">
                    <strong>Verified Outcome:</strong> {activeTrap.result}
                  </div>
                </div>

                <details
                  className="dossier-details"
                  style={{ marginTop: 18 }}
                  open={sqlOpen}
                  onToggle={(e) => setSqlOpen(e.currentTarget.open)}
                >
                  <summary>
                    <span>Inspect Real MySQL 8.0 CTE (Pre-Aggregated Grain &amp; 4-Way Blame)</span>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 12,
                        color: 'var(--ink-muted)',
                      }}
                    >
                      {sqlOpen ? 'hide sql −' : 'view sql +'}
                    </span>
                  </summary>
                  <div className="dossier-details-body" style={{ padding: 0 }}>
                    <div className="dossier-code-box" style={{ marginTop: 0, border: 'none' }}>
                      <div className="dossier-code-head">
                        sql/03_build_marts.sql · Pre-aggregated order_id CTE + Calendar-Day SLA &amp;
                        Pre-Delivery Fallback
                      </div>
                      <pre>
                        <code>{SQL_SNIPPET}</code>
                      </pre>
                    </div>
                  </div>
                </details>
              </>
            )}

            {/* ===============================================================
                TAB 02 · ACT 2: ROOT CAUSES (5 PLOT TWISTS + LIGHTBOX)
                =============================================================== */}
            {activeTabIdx === 1 && (
              <>
                <div className="dossier-ch-head">
                  <h2 className="dossier-ch-title">Following the Cracks: 5 Plot Twists</h2>
                </div>

                <p className="dossier-body">
                  Once the Star Schema stopped lying, I tested six operational hypotheses in Python
                  directly on the verified marts, and ran into five genuinely surprising plot twists
                  along the way. Click through each hypothesis below, or toggle{' '}
                  <strong>view all 7 charts</strong> to scan the full visual evidence board:
                </p>

                <div className="dossier-interactive-box">
                  <div className="olist-explorer-bar">
                    <div
                      className="dossier-pill-tabs"
                      style={{ marginBottom: 0 }}
                      role="tablist"
                      aria-label="Root cause hypotheses"
                    >
                      {HYPOTHESES.map((h) => (
                        <button
                          key={h.id}
                          type="button"
                          role="tab"
                          aria-selected={!showAllCharts && activeHypId === h.id}
                          className={`dossier-pill-tab ${
                            !showAllCharts && activeHypId === h.id ? 'is-active' : ''
                          }`}
                          onClick={() => {
                            setShowAllCharts(false);
                            setActiveHypId(h.id);
                          }}
                        >
                          {h.tab}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      className={`olist-toggle-btn ${showAllCharts ? 'is-active' : ''}`}
                      onClick={() => setShowAllCharts((v) => !v)}
                    >
                      {showAllCharts ? '← back to hypothesis view' : 'view all 7 charts'}
                    </button>
                  </div>

                  {!showAllCharts ? (
                    <>
                      <div className="dossier-card-kicker" style={{ color: 'var(--terracotta)' }}>
                        {activeHyp.kicker}
                      </div>
                      <h3 className="olist-hyp-headline">{activeHyp.headline}</h3>

                      <div className="olist-metric-pills">
                        {activeHyp.pills.map((pill) => (
                          <span
                            key={pill.label}
                            className={`olist-metric-pill ${
                              pill.hl ? 'olist-metric-pill--hl' : ''
                            }`}
                          >
                            {pill.label}
                          </span>
                        ))}
                      </div>

                      <p className="dossier-body" style={{ fontSize: 13.5, marginBottom: 14 }}>
                        {activeHyp.body}
                      </p>

                      <div className="olist-chart-stack">
                        {activeHyp.chartIds.map((cid) => {
                          const chart = ALL_CHARTS.find((c) => c.id === cid);
                          if (!chart) return null;
                          return (
                            <button
                              key={chart.id}
                              type="button"
                              className="olist-chart-frame"
                              onClick={() => openChartById(chart.id)}
                              aria-label={`Expand ${chart.title}`}
                            >
                              <img src={asset(chart.file)} alt={chart.title} loading="lazy" />
                              <span className="olist-chart-caption">
                                <span>
                                  <strong>{chart.title}:</strong> {chart.caption}
                                </span>
                                <span className="olist-chart-zoom-hint">click to zoom ↗</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="olist-defense-note">
                        <strong>Why This Matters:</strong> {activeHyp.defense}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="dossier-card-kicker" style={{ marginBottom: 4 }}>
                        Complete 7-Chart Evidence Gallery · Click any chart for full-screen view
                      </div>
                      <div className="olist-all-charts-grid">
                        {ALL_CHARTS.map((chart) => (
                          <button
                            key={chart.id}
                            type="button"
                            className="olist-chart-frame"
                            onClick={() => openChartById(chart.id)}
                            aria-label={`Expand ${chart.title}`}
                          >
                            <img src={asset(chart.file)} alt={chart.title} loading="lazy" />
                            <span className="olist-chart-caption">
                              <span>{chart.title}</span>
                              <span className="olist-chart-zoom-hint">zoom ↗</span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </>
            )}

            {/* ===============================================================
                TAB 03 · ACT 3: IMPACT SIZING, LIVE SIMULATOR & POWER BI
                =============================================================== */}
            {activeTabIdx === 2 && (
              <>
                <div className="dossier-ch-head">
                  <h2 className="dossier-ch-title">
                    The Plot Twist That Flipped My Recommendation (And Why I Refused to Inflate
                    Repeat Revenue)
                  </h2>
                </div>

                <aside className="dossier-thesis-note" aria-label="Recommendation flip">
                  <div className="dossier-thesis-label">
                    ACT 03 · WEIGHTING BY TICKET SIZE FLIPPED MY #1 LEVER
                  </div>
                  <p className="dossier-thesis-text">
                    After seeing carriers cause <strong>77.6%</strong> of late orders, I fully
                    expected Carrier Rerouting to be the #1 dollar lever. Weighting by ticket size
                    flipped the story: seller-delayed orders carry{' '}
                    <span className="dossier-hl">1.5–1.7× higher GMV</span> (R$197–R$224 vs. R$134
                    on Top-10 carrier lanes), making{' '}
                    <strong>Seller Dispatch SLA 60.4% of annualized GMV protected</strong>{' '}
                    (R$42.3K/yr) vs. Carriers at <strong>37.3%</strong> (R$26.1K/yr).
                  </p>
                </aside>

                <p className="dossier-body">
                  To kill double-counting, I built a strictly deduplicated{' '}
                  <strong>4-pool waterfall</strong> covering <strong>9,391 unique orders</strong>{' '}
                  (<strong>0 overlap</strong> across all 6 pairwise checks) over the{' '}
                  <strong>20 full months</strong> (<code>2017-01..2018-08</code>, annualized ×
                  12/20). Equally important: I refused to inflate repeat revenue. On a durable-goods
                  marketplace with 3.2% baseline repeat, honest 90-day cohort math yields{' '}
                  <strong>R$252/yr</strong> in incremental retained repeat GMV, kept{' '}
                  <span className="dossier-hl">strictly separate from Line A</span> and{' '}
                  <strong>never summed together</strong>.
                </p>

                <div className="dossier-interactive-box">
                  <div className="olist-sim-header">
                    <span className="dossier-card-kicker" style={{ marginBottom: 0 }}>
                      Live 3-Slider What-If SLA Recovery Simulator · Reconciled to Excel &amp; Power
                      BI
                    </span>
                    <div className="olist-preset-row" role="group" aria-label="Scenario presets">
                      {SIM_PRESETS.map((pr) => (
                        <button
                          key={pr.id}
                          type="button"
                          className={`olist-preset-btn ${
                            activePresetId === pr.id ? 'is-active' : ''
                          }`}
                          onClick={() => {
                            setL1Lift(pr.l1);
                            setL2Lift(pr.l2);
                            setL3Lift(pr.l3);
                          }}
                        >
                          {pr.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 3 Smooth Range Sliders */}
                  <div className="olist-sliders-grid">
                    <div className="olist-slider-card">
                      <div className="olist-slider-top">
                        <label htmlFor="olist-l1-slider" className="olist-slider-name">
                          L1 · Carrier Lanes (0–60%)
                        </label>
                        <span className="olist-slider-pct">{l1Lift}%</span>
                      </div>
                      <div className="olist-slider-meta">
                        Pool 1 · 1,925 Carrier-Only late orders
                      </div>
                      <input
                        id="olist-l1-slider"
                        type="range"
                        min={0}
                        max={60}
                        step={1}
                        value={l1Lift}
                        onChange={(e) => setL1Lift(Number(e.target.value))}
                        className="olist-range"
                      />
                    </div>

                    <div className="olist-slider-card">
                      <div className="olist-slider-top">
                        <label htmlFor="olist-l2-slider" className="olist-slider-name">
                          L2 · Seller SLA (0–60%)
                        </label>
                        <span className="olist-slider-pct">{l2Lift}%</span>
                      </div>
                      <div className="olist-slider-meta">
                        Pools 2A (1,457 late) + 2B (3,986 On-Time)
                      </div>
                      <input
                        id="olist-l2-slider"
                        type="range"
                        min={0}
                        max={60}
                        step={1}
                        value={l2Lift}
                        onChange={(e) => setL2Lift(Number(e.target.value))}
                        className="olist-range"
                      />
                    </div>

                    <div className="olist-slider-card">
                      <div className="olist-slider-top">
                        <label htmlFor="olist-l3-slider" className="olist-slider-name">
                          L3 · Freight Guard (0–50%)
                        </label>
                        <span className="olist-slider-pct">{l3Lift}%</span>
                      </div>
                      <div className="olist-slider-meta">
                        Pool 3 · 2,023 On-Time &gt;50% freight, ≥R$50
                      </div>
                      <input
                        id="olist-l3-slider"
                        type="range"
                        min={0}
                        max={50}
                        step={1}
                        value={l3Lift}
                        onChange={(e) => setL3Lift(Number(e.target.value))}
                        className="olist-range"
                      />
                    </div>
                  </div>

                  {/* Operational KPI Readouts */}
                  <div className="olist-sim-ops-row">
                    <div className="olist-sim-card">
                      <div className="dossier-card-kicker">Late Orders Prevented / Yr</div>
                      <div className="olist-sim-big">{fmtDec(sim.latePreventedAnn, 1)}</div>
                      <div className="olist-sim-sub">
                        New Marketplace Late Rate: <strong>{fmtDec(sim.newLateRate, 2)}%</strong>{' '}
                        (from 6.79%, <strong>-{fmtDec(sim.lateDeltaPp, 2)} pp</strong>)
                      </div>
                    </div>
                    <div className="olist-sim-card">
                      <div className="dossier-card-kicker">1–2★ DSAT Reviews Avoided / Yr</div>
                      <div className="olist-sim-big">{fmtDec(sim.dsatAvoidedAnn, 1)}</div>
                      <div className="olist-sim-sub">
                        New Marketplace DSAT Rate: <strong>{fmtDec(sim.newDsatRate, 2)}%</strong>{' '}
                        (from 12.80%, <strong>-{fmtDec(sim.dsatDeltaPp, 2)} pp</strong>)
                      </div>
                    </div>
                  </div>

                  {/* Strictly Separated Financial Lines A & B */}
                  <div className="olist-sim-fin-row">
                    <div className="olist-sim-card olist-sim-card--line-a">
                      <div className="olist-line-head">
                        <span
                          className="dossier-card-kicker"
                          style={{ color: 'var(--terracotta)', fontWeight: 600, marginBottom: 0 }}
                        >
                          Line A · GMV Protected from 1–2★ Risk
                        </span>
                        <span className="olist-never-sum-badge">Never Summed w/ B</span>
                      </div>
                      <div className="olist-sim-big olist-sim-big--accent">
                        {fmtBrl(sim.lineAGmvAnn, 0)}
                        <span style={{ fontSize: 18, color: 'var(--ink-muted)' }}>/yr</span>
                      </div>
                      <div className="olist-sim-sub">
                        Exact: <strong>{fmtBrl(sim.lineAGmvAnn, 2)}/yr</strong> direct order value
                        protected from 1–2★ experience risk.
                      </div>
                    </div>

                    <div className="olist-sim-card olist-sim-card--line-b">
                      <div className="olist-line-head">
                        <span className="dossier-card-kicker" style={{ marginBottom: 0 }}>
                          Line B · Incremental Retained Repeat GMV
                        </span>
                        <span className="olist-never-sum-badge">Strictly Separate</span>
                      </div>
                      <div className="olist-sim-big" style={{ fontSize: 28 }}>
                        {fmtBrl(sim.lineB90dAnn, 0)}
                        <span style={{ fontSize: 16, color: 'var(--ink-muted)' }}>/yr</span>
                      </div>
                      <div className="olist-sim-sub">
                        90d cohort floor (<strong>{fmtBrl(sim.lineB90dAnn, 2)}</strong>,{' '}
                        {sim.repOrders90dAnn.toFixed(2)} repeat ord/yr) · Mature sensitivity:{' '}
                        <strong>{fmtBrl(sim.lineBMatureAnn, 0)}/yr</strong>. Never added to Line A.
                      </div>
                    </div>
                  </div>

                  {/* Live Lever Share Breakdown Bars */}
                  <div className="olist-bars-box">
                    <div className="dossier-card-kicker" style={{ marginBottom: 10 }}>
                      Line A GMV Protected · Live Lever Breakdown
                    </div>
                    <div className="olist-bar-row">
                      <span>P1 · Seller Dispatch SLA (L2)</span>
                      <div className="olist-bar-track">
                        <div
                          className="olist-bar-fill olist-bar-fill--seller"
                          style={{ width: `${Math.min(100, l2Share)}%` }}
                        />
                      </div>
                      <span className="olist-bar-val">
                        {fmtBrl(sim.l2GmvAnn, 0)} ({l2Share.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="olist-bar-row">
                      <span>P2 · Top-10 Carrier Lanes (L1)</span>
                      <div className="olist-bar-track">
                        <div
                          className="olist-bar-fill olist-bar-fill--carrier"
                          style={{ width: `${Math.min(100, l1Share)}%` }}
                        />
                      </div>
                      <span className="olist-bar-val">
                        {fmtBrl(sim.l1GmvAnn, 0)} ({l1Share.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="olist-bar-row">
                      <span>P3 · Freight Guardrail (L3)</span>
                      <div className="olist-bar-track">
                        <div
                          className="olist-bar-fill olist-bar-fill--freight"
                          style={{ width: `${Math.min(100, l3Share)}%` }}
                        />
                      </div>
                      <span className="olist-bar-val">
                        {fmtBrl(sim.l3GmvAnn, 0)} ({l3Share.toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Waterfall Chart + Live Excel Download */}
                <button
                  type="button"
                  className="olist-chart-frame"
                  onClick={() => openChartById('c7')}
                  aria-label="Expand Chart 07 Impact Sizing Waterfall"
                >
                  <img
                    src={asset('/olist/07_impact_sizing_waterfall.png')}
                    alt="Impact Sizing Waterfall across Conservative, Base, and Optimistic scenarios"
                    loading="lazy"
                  />
                  <span className="olist-chart-caption">
                    <span>
                      <strong>07 · Deduplicated 4-Pool Waterfall:</strong> Conservative R$38,080/yr
                      · Base R$70,112/yr · Optimistic R$102,144/yr Line A (Line B never summed).
                    </span>
                    <span className="olist-chart-zoom-hint">click to zoom ↗</span>
                  </span>
                </button>

                <div className="olist-artifact-bar">
                  <div>
                    <div className="dossier-card-kicker" style={{ marginBottom: 2 }}>
                      Auditable Excel Impact Model · 4 Tabs · 354 Live Formulas
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>
                      Zero hardcoded outputs: blue editable lift inputs, 4-pool overlap proof, and
                      5×5 Carrier × Seller sensitivity matrices.
                    </div>
                  </div>
                  <a
                    href={asset('/olist/olist_impact_sizing_model.xlsx')}
                    download="olist_impact_sizing_model.xlsx"
                    className="olist-download-btn"
                  >
                    Download Excel Workbook (.xlsx) ↓
                  </a>
                </div>

                {/* Power BI 3-Page Star Schema Card */}
                <h3 className="dossier-section-label">
                  <span>Power BI 3-Page Star Schema Model</span>
                  <span className="dossier-tag">8 Single-Dir 1:* · 76 DAX Measures</span>
                </h3>

                <div className="dossier-card dossier-card--focus">
                  <div className="dossier-two-col" style={{ margin: '0 0 8px 0' }}>
                    <div>
                      <div className="dossier-card-kicker">Star Schema Hygiene</div>
                      <p style={{ color: 'var(--ink)', fontSize: 13 }}>
                        <strong>8 single-direction 1:* relationships</strong> with{' '}
                        <strong>zero bi-directional filters</strong>. Fact tables (
                        <code>orders_mart</code> &amp; <code>order_items_mart</code>) never join
                        directly; conformed dimensions filter cleanly downward while{' '}
                        <code>DISTINCTCOUNT</code> blocks multi-item inflation.
                      </p>
                    </div>
                    <div>
                      <div className="dossier-card-kicker">3-Page Executive Flow &amp; DAX</div>
                      <p style={{ color: 'var(--ink)', fontSize: 13 }}>
                        <strong>76 DAX measures</strong> powering Page 1 (Executive Leakage &amp;
                        SLA Cliff), Page 2 (Route 2×2, 135 Chronic Sellers &amp; Freight Friction),
                        and Page 3 (Live 3-Slider What-If Simulator using native{' '}
                        <code>TREATAS</code>, matching Excel cent-for-cent).
                      </p>
                    </div>
                  </div>

                  <div className="olist-pbi-dropzone">
                    <div className="olist-pbi-dropzone-hand">power bi screenshots coming soon →</div>
                    The full Star Schema model, JSON theme, and 76 verified DAX measures are
                    complete; exported 3-page <code>.pbix</code> canvas screenshots will drop right
                    into this slot once exported.
                  </div>
                </div>
              </>
            )}

            {/* ===============================================================
                TAB 04 · ACT 4: ACTION PLAN, EXPERIMENTS & GUARDRAILS
                =============================================================== */}
            {activeTabIdx === 3 && (
              <>
                <div className="dossier-ch-head">
                  <h2 className="dossier-ch-title">
                    Shipping 3 Bets Without Breaking the Marketplace
                  </h2>
                </div>

                <aside className="dossier-thesis-note" aria-label="Marketplace trade-offs">
                  <div className="dossier-thesis-label">
                    ACT 04 · MARKETPLACE TRADE-OFFS &amp; EXPERIMENT UNIT MATCHING
                  </div>
                  <p className="dossier-thesis-text">
                    Diagnosis is only half the job; shipping ops changes inside a live two-sided
                    marketplace can easily backfire. You can&apos;t run a naive 50/50 buyer A/B test
                    on an interstate highway like <strong>SP → RJ</strong> without hub spillover,
                    and you can&apos;t squeeze sellers on dispatch SLA without watching cancellations
                    and SKU availability like a hawk.
                  </p>
                </aside>

                <h3 className="dossier-section-label">
                  <span>ROI-Ranked McKinsey SCR Resolution Table (Base Case)</span>
                  <span className="dossier-tag">Line A &amp; Line B Never Summed</span>
                </h3>

                <div className="dossier-table-wrap">
                  <table className="dossier-table">
                    <thead>
                      <tr>
                        <th>Priority &amp; Operational Bet</th>
                        <th>Late / Yr</th>
                        <th>DSAT / Yr</th>
                        <th>Line A: GMV Protected</th>
                        <th>Share</th>
                        <th>Line B (90d)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr style={{ backgroundColor: '#fffdf2' }}>
                        <td>
                          <strong>P1: Seller Dispatch SLA &amp; 135 Chronic Bad Seller Program</strong>
                          <div className="olist-table-sub">
                            T-24h alerts + tiered Buy-Box demotion + watchlist remediation.
                          </div>
                        </td>
                        <td>
                          <strong>306.0</strong>
                        </td>
                        <td>
                          <strong>208.7</strong>
                        </td>
                        <td>
                          <strong>R$42,338/yr</strong>
                        </td>
                        <td>
                          <strong>60.4%</strong>
                        </td>
                        <td>R$116/yr</td>
                      </tr>
                      <tr>
                        <td>
                          <strong>P2: Alternate 3PL Rerouting on Top 10 Interstate Lanes</strong>
                          <div className="olist-table-sub">
                            Shift SP→RJ + SP→BA (64.7% of Pool 1) off single-carrier dependency.
                          </div>
                        </td>
                        <td>346.5</td>
                        <td>194.6</td>
                        <td>
                          <strong>R$26,134/yr</strong>
                        </td>
                        <td>37.3%</td>
                        <td>R$136/yr</td>
                      </tr>
                      <tr>
                        <td>
                          <strong>P3: Checkout Freight-Ratio Guardrail &amp; Regional Boost</strong>
                          <div className="olist-table-sub">
                            Boost local sellers + bundle nudges when freight/price &gt;50% on ≥R$50.
                          </div>
                        </td>
                        <td>0.0</td>
                        <td>14.2</td>
                        <td>
                          <strong>R$1,640/yr</strong>
                        </td>
                        <td>2.3%</td>
                        <td>R$0/yr</td>
                      </tr>
                      <tr style={{ backgroundColor: '#faf5ed' }}>
                        <td>
                          <strong>Total Base Case (Strictly Separated)</strong>
                        </td>
                        <td>
                          <strong>652.5</strong>
                        </td>
                        <td>
                          <strong>417.5</strong>
                        </td>
                        <td>
                          <strong>R$70,112/yr</strong>
                        </td>
                        <td>
                          <strong>100.0%</strong>
                        </td>
                        <td>
                          <strong>R$252/yr</strong>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <h3 className="dossier-section-label">
                  <span>Unit-Matched Experiment &amp; 7-Day Guardrail Switcher</span>
                  <span className="dossier-tag">Zero-Spillover Design</span>
                </h3>

                <p className="dossier-body">
                  Every lever gets an experiment unit matched to its true interference boundary, and
                  pre-registered 7-day stop-loss guardrails so we abort before hurting supply or
                  conversion. Switch between P1, P2, and P3 below:
                </p>

                <div className="dossier-interactive-box">
                  <div
                    className="dossier-pill-tabs"
                    role="tablist"
                    aria-label="Experiment designs by lever"
                  >
                    {EXPERIMENTS.map((ex) => (
                      <button
                        key={ex.id}
                        type="button"
                        role="tab"
                        aria-selected={activeExpId === ex.id}
                        className={`dossier-pill-tab ${activeExpId === ex.id ? 'is-active' : ''}`}
                        onClick={() => setActiveExpId(ex.id)}
                      >
                        {ex.tab}
                      </button>
                    ))}
                  </div>

                  <div className="dossier-card-kicker" style={{ color: 'var(--terracotta)' }}>
                    {activeExp.duration}
                  </div>
                  <h4 className="olist-hyp-headline" style={{ marginBottom: 12 }}>
                    {activeExp.title}
                  </h4>

                  <div className="dossier-two-col" style={{ margin: '0 0 12px 0' }}>
                    <div className="dossier-card">
                      <div className="dossier-card-kicker">Why This Randomization Unit</div>
                      <p style={{ color: 'var(--ink)' }}>{activeExp.whyUnit}</p>
                    </div>
                    <div className="dossier-card dossier-card--focus">
                      <div className="dossier-card-kicker" style={{ color: 'var(--terracotta)' }}>
                        Execution Mechanics &amp; Trade-Off
                      </div>
                      <p style={{ color: 'var(--ink)', marginBottom: 8 }}>{activeExp.mechanics}</p>
                      <p style={{ fontSize: 12 }}>
                        <strong style={{ color: 'var(--ink)' }}>Trade-off:</strong>{' '}
                        {activeExp.tradeoff}
                      </p>
                    </div>
                  </div>

                  <div className="dossier-card-kicker" style={{ marginTop: 10 }}>
                    7-Day Stop-Loss Guardrails (Auto-Pause if Breached)
                  </div>
                  <div className="olist-guardrail-chips">
                    {activeExp.guardrails.map((g, idx) => (
                      <span
                        key={g}
                        className={`olist-guardrail-chip ${
                          idx === activeExp.guardrails.length - 1
                            ? 'olist-guardrail-chip--stop'
                            : ''
                        }`}
                      >
                        {g}
                      </span>
                    ))}
                  </div>

                  <div className="olist-go-box">
                    <strong>Go / No-Go Decision Rule:</strong> {activeExp.goRule}
                  </div>
                </div>

                <aside className="dossier-thesis-note" style={{ marginBottom: 8 }}>
                  <div className="dossier-thesis-label">
                    PARALLEL ADJACENT TRACK · OUTSIDE DELIVERED SLA SCOPE
                  </div>
                  <p className="dossier-thesis-text">
                    Pair the three SLA bets with two non-overlapping growth tracks I surfaced during
                    the audit: (1) a real-time seller inventory-sync audit tackling{' '}
                    <strong>R$154.4K/yr</strong> in pre-delivery canceled/unavailable leakage, and
                    (2) targeted CRM reactivation for the{' '}
                    <strong>11,603 Warm One-Time (≤90d) buyers</strong> (<strong>R$1.62M</strong>{' '}
                    GMV) timed right around Olist&apos;s 29.0-day median repeat window.
                  </p>
                </aside>

                <CaseStudyRating
                  slug="mkt-leakage"
                  title="Olist: Marketplace Leakage & SLA"
                  variant="inline"
                />
              </>
            )}
          </div>

          {/* Minimal Centered 4-Dot Chapter Pager */}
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

      {/* MINIMAL EDITORIAL UP NEXT (Cycles cleanly back to Spotify Aura) */}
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

      {/* FULL-SCREEN WARM-PAPER CHART LIGHTBOX */}
      {lightboxIdx !== null && (
        <div
          className="olist-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={ALL_CHARTS[lightboxIdx].title}
          onClick={() => setLightboxIdx(null)}
        >
          <div className="olist-lightbox-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="olist-lightbox-top">
              <span>
                {ALL_CHARTS[lightboxIdx].title} ({lightboxIdx + 1} / {ALL_CHARTS.length})
              </span>
              <div className="olist-lightbox-controls">
                <button
                  type="button"
                  className="olist-lightbox-btn"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx - 1 + ALL_CHARTS.length) % ALL_CHARTS.length)
                  }
                >
                  ← prev
                </button>
                <button
                  type="button"
                  className="olist-lightbox-btn"
                  onClick={() => setLightboxIdx((lightboxIdx + 1) % ALL_CHARTS.length)}
                >
                  next →
                </button>
                <button
                  type="button"
                  className="olist-lightbox-btn"
                  onClick={() => setLightboxIdx(null)}
                >
                  close (esc) ×
                </button>
              </div>
            </div>
            <div className="olist-lightbox-body">
              <img
                src={asset(ALL_CHARTS[lightboxIdx].file)}
                alt={ALL_CHARTS[lightboxIdx].title}
              />
            </div>
            <div className="olist-lightbox-foot">{ALL_CHARTS[lightboxIdx].caption}</div>
          </div>
        </div>
      )}
    </main>
  );
}
