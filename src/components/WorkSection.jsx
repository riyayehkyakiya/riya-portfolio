import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import { portfolioData } from '../data/portfolio';
import AmbientPixelCanvas from './AmbientPixelCanvas';
import '../styles/volumetric.css';

/* ============================================================================
   1. PROCEDURAL SPOTIFY AURA COVER (1134 x 1526, 567 : 763 portrait aspect)
   ============================================================================ */
function createAuraCoverCanvas() {
  const w = 1134;
  const h = 1526;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#FFFDF8');
  bg.addColorStop(0.55, '#FAF3E7');
  bg.addColorStop(1, '#F3E7D4');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(20, 20, 19, 0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, w - 84, h - 84);

  ctx.fillStyle = '#C85A3A';
  ctx.font = '600 24px "IBM Plex Mono", monospace';
  ctx.fillText('AURA SESSION', 76, 108);

  ctx.fillStyle = 'rgba(20, 20, 19, 0.58)';
  ctx.font = '400 22px "IBM Plex Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('Deep Focus Recovery Arc', w - 76, 108);
  ctx.textAlign = 'left';

  ctx.strokeStyle = 'rgba(20, 20, 19, 0.12)';
  ctx.beginPath();
  ctx.moveTo(76, 134);
  ctx.lineTo(w - 76, 134);
  ctx.stroke();

  const cx = w * 0.5;
  const cy = h * 0.44;
  const halo = ctx.createRadialGradient(cx, cy, 80, cx, cy, 410);
  halo.addColorStop(0, 'rgba(252, 229, 136, 0.72)');
  halo.addColorStop(0.42, 'rgba(200, 90, 58, 0.28)');
  halo.addColorStop(1, 'rgba(250, 243, 231, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, 410, 0, Math.PI * 2);
  ctx.fill();

  const orb = ctx.createRadialGradient(cx - 58, cy - 66, 26, cx, cy, 226);
  orb.addColorStop(0, '#FFF6CA');
  orb.addColorStop(0.32, '#FCE588');
  orb.addColorStop(0.76, '#D9724B');
  orb.addColorStop(1, '#B84A2C');
  ctx.fillStyle = orb;
  ctx.beginPath();
  ctx.arc(cx, cy, 224, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(200, 90, 58, 0.26)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 8]);
  ctx.beginPath();
  ctx.arc(cx, cy, 268, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#141413';
  ctx.font = '600 22px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('✳  PHASE 2 OF 4 · ACTIVATE · Kerala · Bonobo', cx, h * 0.675);

  const curveLeft = 110;
  const curveRight = w - 110;
  const curveBaseY = h * 0.825;

  ctx.strokeStyle = 'rgba(20, 20, 19, 0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(curveLeft, curveBaseY);
  ctx.lineTo(curveRight, curveBaseY);
  ctx.stroke();

  const arcGrad = ctx.createLinearGradient(curveLeft, 0, curveRight, 0);
  arcGrad.addColorStop(0, '#C85A3A');
  arcGrad.addColorStop(0.55, '#E29E48');
  arcGrad.addColorStop(1, '#D7A834');

  ctx.strokeStyle = arcGrad;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(curveLeft, curveBaseY - 22);
  ctx.bezierCurveTo(
    curveLeft + 180, curveBaseY - 125,
    curveLeft + 420, curveBaseY - 165,
    curveLeft + 610, curveBaseY - 115
  );
  ctx.bezierCurveTo(
    curveLeft + 740, curveBaseY - 82,
    curveRight - 110, curveBaseY - 140,
    curveRight, curveBaseY - 58
  );
  ctx.stroke();

  const nodeX = curveLeft + 318;
  const nodeY = curveBaseY - 134;
  ctx.fillStyle = '#FCE588';
  ctx.beginPath();
  ctx.arc(nodeX, nodeY, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#141413';
  ctx.lineWidth = 4;
  ctx.stroke();

  const phases = ['01 SETTLE', '02 ACTIVATE', '03 DEEP FLOW', '04 LAND'];
  ctx.font = '500 18px "IBM Plex Mono", monospace';
  phases.forEach((phase, idx) => {
    const px = curveLeft + (idx / 3) * (curveRight - curveLeft);
    ctx.fillStyle = idx === 1 ? '#C85A3A' : 'rgba(20, 20, 19, 0.52)';
    ctx.textAlign = idx === 0 ? 'left' : idx === 3 ? 'right' : 'center';
    ctx.fillText(phase, px, curveBaseY + 38);
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(20, 20, 19, 0.48)';
  ctx.font = '400 18px "IBM Plex Mono", monospace';
  ctx.fillText('01 · AI-PM CONCEPT', 76, h - 76);
  ctx.textAlign = 'right';
  ctx.fillText('40-MIN ADAPTIVE ARC', w - 76, h - 76);

  return c;
}

function makeVerticalGradientTexture(stops) {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  stops.forEach(([pos, col]) => g.addColorStop(pos, col));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');
  const rIn = (512 * 12.2) / 18;
  const g = ctx.createRadialGradient(512, 512, rIn, 512, 512, 512);
  g.addColorStop(0, '#E6D2B5');
  g.addColorStop(0.55, '#EFE0C9');
  g.addColorStop(1, '#EBDCC8');
  ctx.fillStyle = '#E6D2B5';
  ctx.fillRect(0, 0, 1024, 1024);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRadialMaskTexture(rgb, alpha, stopPct) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, `rgba(${rgb}, ${alpha})`);
  g.addColorStop(stopPct, `rgba(${rgb}, ${alpha})`);
  g.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function titleCase(str) {
  return str
    .split(' ')
    .map((w) => {
      if (!w) return w;
      if (w.toLowerCase() === 'pixelpay') return 'PixelPay';
      return w[0].toUpperCase() + w.slice(1);
    })
    .join(' ');
}

function drawPlaqueCanvas(canvas, project) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 640, 260);
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = '#141413';
  ctx.font = '600 50px "Hanken Grotesk", system-ui, sans-serif';
  ctx.fillText(titleCase(project.title), 30, 82);

  ctx.fillStyle = '#C85A3A';
  ctx.font = 'italic 400 32px "IBM Plex Mono", monospace';
  ctx.fillText(project.cardRole, 30, 144);

  ctx.fillStyle = 'rgba(20, 20, 19, 0.68)';
  ctx.font = '400 25px "IBM Plex Mono", monospace';
  const metaText = `${project.orderLabel} · ${project.duration.toUpperCase()} · ${project.basis.toUpperCase()}`;
  ctx.fillText(metaText, 30, 204);
}

/* Verified lens summaries & callouts per project slug (strictly aligned with portfolioData) */
const PROJECT_LENSES = {
  'aura-spotify': {
    highlights: [
      { value: '4-Phase', label: '40-Min Adaptive Audio Arc' },
      { value: '15–20%', label: 'Target Early Skip Drop' },
      { value: '≥ 4.2/5', label: 'Eval Bar · < 1.8s P95' },
    ],
    lenses: {
      Overview:
        'Blends natural-language mood prompts with tactile familiarity sliders and explainable track rationales so listeners stay in the driver’s seat across a 4-phase 40-min recovery arc.',
      'Problem & Signal':
        'Listeners open Spotify knowing the feeling they want—late-night deep focus, rainy commute reset—but existing algorithmic mixes feel repetitive or require 5+ manual skips to calibrate.',
      'Metrics & Impact':
        'Targets 15–20% early skip-rate reduction (first 5 tracks), ≥ 4.2/5 golden eval relevance score, and < 1.8s P95 playlist generation latency with graceful cached fallback.',
    },
    callout: {
      label: 'CORE HYPOTHESIS',
      text: 'Giving listeners lightweight conversational steering plus transparent mood sliders increases session completion rate while reducing early skip-rate within the first 5 tracks.',
    },
    deliverablesSummary:
      'Full 0→1 AI PRD, 4-phase 40-minute emotional arc architecture, golden eval rubric (≥ 4.2/5 relevance bar), latency guardrail spec (< 1.8s P95), and live interactive prototype.',
  },
  'pixelpay-growth': {
    highlights: [
      { value: '+6 pp', label: 'Target D7 Retention Lift' },
      { value: '₹149/mo', label: 'PixelPay Pro Packaging' },
      { value: '10,800', label: 'Top RICE Bet Score' },
    ],
    lenses: {
      Overview:
        'Sequenced low-risk onboarding activation fixes ahead of value-moment Pro paywalls (₹149/mo) so everyday transfers stay frictionless while power users upgrade.',
      'Problem & Signal':
        'Strong top-of-funnel acquisition paired with a steep D3–D7 drop between first wallet setup and repeat high-intent payouts—users hit monetization walls before their first "aha" payout.',
      'Metrics & Impact':
        'RICE-prioritized 3-experiment roadmap (top bet RICE 10,800) targeting +6 pp D7 retention lift and free-to-paid conversion with strict KYC drop-off and > 1.5% churn kill-criteria.',
    },
    callout: {
      label: 'KEY BOTTLENECK',
      text: 'Users hit monetization prompts before experiencing their first "aha" payout moment—creating friction too early in the lifecycle.',
    },
    deliverablesSummary:
      'End-to-end activation-to-paid funnel teardown, RICE-scored experiment backlog (E1 Guided First Transfer, E2 Value-Moment Paywall, E3 Tiered Cashback Bundles), and retention-safe pricing specs.',
  },
  'mkt-leakage': {
    highlights: [
      { value: '99,441', label: 'Orders Audited (R$0.00 Variance)' },
      { value: 'R$70.1K/yr', label: 'Base Line A GMV Protected' },
      { value: '6.79%→5.66%', label: 'Modeled Late Rate (-1.13 pp)' },
    ],
    lenses: {
      Overview:
        'Audited all 9 raw Olist CSVs into a 5-mart MySQL 8.0 Star Schema (25 QA assertions, R$0.00 variance) and built a strictly deduplicated 4-pool impact waterfall.',
      'Problem & Signal':
        'Isolated a 6.73× Day +1 SLA cliff (12.42% → 19.63% DSAT, peaking at 80.15%), 77.6% Carrier-Only vs. 22.4% Seller blame split, SP→RJ bottleneck (17.63% of late orders), and 135 chronic bad sellers.',
      'Metrics & Impact':
        'Base Case protects R$70,112/yr GMV from 1–2★ risk (Line A), cutting late rate 6.79% → 5.66% and DSAT 12.80% → 12.07%; Line B retained repeat GMV (R$252/yr 90d) kept strictly separate.',
    },
    callout: {
      label: 'KEY DIAGNOSTIC',
      text: 'Day +1 late delivery triggers an immediate 6.73× DSAT cliff (12.42% → 19.63%), while 135 chronic bad sellers account for 20.37% of all 1–2★ reviews across 99,441 orders.',
    },
    deliverablesSummary:
      'Zero-explosion MySQL 8.0 Star Schema (25 QA assertions), Python 6-hypothesis root-cause EDA, deduplicated 4-pool Excel & Power BI What-If simulator, and 6-week unit-matched RCT/DiD test plans.',
  },
};

export default function WorkSection() {
  const navigate = useNavigate();

  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const veilRef = useRef(null);
  const pillRef = useRef(null);
  const ovCoverBoxRef = useRef(null);
  const overlayScrollRef = useRef(null);

  const [entered, setEntered] = useState(false);
  const [isFocusHint, setIsFocusHint] = useState(false);
  const [overlayIdx, setOverlayIdx] = useState(null);
  const [overlayVisible, setOverlayVisible] = useState(false);
  const [overlayDetailsShown, setOverlayDetailsShown] = useState(false);
  const [coverHiddenDuringFly, setCoverHiddenDuringFly] = useState(false);
  const [activeLens, setActiveLens] = useState('Overview');
  const [activeMethods, setActiveMethods] = useState([]);
  const [openAcc, setOpenAcc] = useState(0);

  const [listOpen, setListOpen] = useState(false);
  const [listVisible, setListVisible] = useState(false);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [shortlist, setShortlist] = useState([]);
  const [enteringSlug, setEnteringSlug] = useState(null);
  const [enteringShown, setEnteringShown] = useState(false);

  // Refs bridging React UI state into the Three.js rAF & pointer handlers
  const uiStateRef = useRef({ overlayOpen: false, listOpen: false, drawerOpen: false });
  const galleryApiRef = useRef(null);
  const detailsTimerRef = useRef(null);

  const auraDataUrl = useMemo(() => {
    if (typeof document === 'undefined') return '';
    return createAuraCoverCanvas().toDataURL('image/png');
  }, []);

  const projects = useMemo(
    () =>
      portfolioData.projects.map((p) => {
        const extra = PROJECT_LENSES[p.slug] || {};
        return {
          ...p,
          displayTitle: titleCase(p.title),
          coverSrc: p.cardImage || auraDataUrl,
          highlights: extra.highlights || p.highlights || [],
          lenses: extra.lenses || { Overview: p.introParagraph },
          callout: extra.callout || { label: 'KEY INSIGHT', text: p.introParagraph },
          deliverablesSummary: extra.deliverablesSummary || (p.methods || []).join(' · '),
        };
      }),
    [auraDataUrl]
  );

  // Keep Lenis paused while in 3D gallery walk mode; resume when overlay/list is open or on unmount
  useEffect(() => {
    uiStateRef.current = {
      overlayOpen: overlayIdx !== null,
      listOpen,
      drawerOpen,
    };
    const lenis = window.__lenis;
    if (!lenis) return;
    if (overlayIdx !== null || listOpen) {
      lenis.start?.();
    } else {
      lenis.stop?.();
    }
  }, [overlayIdx, listOpen, drawerOpen]);

  useEffect(() => {
    return () => {
      window.__lenis?.start?.();
      clearTimeout(detailsTimerRef.current);
    };
  }, []);

  const openProjectOverlay = (idx, fromRect = null) => {
    const proj = projects[idx];
    if (!proj) return;
    clearTimeout(detailsTimerRef.current);

    setListOpen(false);
    setListVisible(false);
    setOverlayIdx(idx);
    setActiveLens(Object.keys(proj.lenses)[0] || 'Overview');
    setActiveMethods(proj.methods?.length ? [proj.methods[0]] : []);
    setOpenAcc(0);

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setOverlayVisible(true);
      setCoverHiddenDuringFly(false);
      setOverlayDetailsShown(true);
      return;
    }

    setOverlayDetailsShown(false);
    setCoverHiddenDuringFly(Boolean(fromRect));

    requestAnimationFrame(() => {
      setOverlayVisible(true);
      if (overlayScrollRef.current) overlayScrollRef.current.scrollTop = 0;

      if (fromRect && ovCoverBoxRef.current) {
        const destRect = ovCoverBoxRef.current.getBoundingClientRect();
        const flyer = document.createElement('div');
        flyer.className = 'wg-cover-flyer';
        flyer.style.left = `${fromRect.left}px`;
        flyer.style.top = `${fromRect.top}px`;
        flyer.style.width = `${fromRect.width}px`;
        flyer.style.height = `${fromRect.height}px`;
        flyer.style.backgroundImage = `url("${proj.coverSrc}")`;
        document.body.appendChild(flyer);

        const dx = destRect.left - fromRect.left;
        const dy = destRect.top - fromRect.top;
        const sx = destRect.width / Math.max(1, fromRect.width);
        const sy = destRect.height / Math.max(1, fromRect.height);

        const anim = flyer.animate(
          [
            { transform: 'translate(0px, 0px) scale(1, 1)' },
            { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
          ],
          { duration: 300, easing: 'cubic-bezier(.25, .75, .25, 1)', fill: 'forwards' }
        );
        anim.onfinish = () => {
          setCoverHiddenDuringFly(false);
          flyer.remove();
        };
      } else {
        setCoverHiddenDuringFly(false);
      }

      detailsTimerRef.current = setTimeout(() => {
        setOverlayDetailsShown(true);
      }, 1000);
    });
  };

  const closeProjectOverlay = (focusLast = true) => {
    clearTimeout(detailsTimerRef.current);
    setOverlayVisible(false);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => {
      setOverlayIdx(null);
      setOverlayDetailsShown(false);
    }, reduced ? 0 : 300);

    if (focusLast && galleryApiRef.current) {
      galleryApiRef.current.focusLastViewed();
    }
  };

  const openListView = () => {
    setOverlayVisible(false);
    setOverlayIdx(null);
    setListOpen(true);
    requestAnimationFrame(() => setListVisible(true));
  };

  const closeListView = (focusLast = true) => {
    setListVisible(false);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => setListOpen(false), reduced ? 0 : 300);
    if (focusLast && galleryApiRef.current) {
      galleryApiRef.current.focusLastViewed();
    }
  };

  const toggleSaveProject = (slug) => {
    setShortlist((prev) => {
      if (prev.includes(slug)) {
        return prev.filter((s) => s !== slug);
      }
      const next = [...prev, slug];
      setDrawerOpen(true);
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduced) {
        setEnteringSlug(slug);
        setEnteringShown(false);
        setTimeout(() => setEnteringShown(true), 750);
      }
      return next;
    });
  };

  const openProjectOverlayRef = useRef(openProjectOverlay);
  openProjectOverlayRef.current = openProjectOverlay;

  // Main Three.js Curved Ring Corridor Lifecycle
  useEffect(() => {
    const stageEl = stageRef.current;
    const canvasHost = canvasRef.current;
    const veilEl = veilRef.current;
    const pillEl = pillRef.current;
    if (!stageEl || !canvasHost || !projects.length) return undefined;

    window.__lenis?.stop?.();

    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const N = projects.length;

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasHost,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#FAF6EF');
    scene.fog = new THREE.Fog('#FAF6EF', 10, 46);

    const camera = new THREE.PerspectiveCamera(56, 16 / 9, 0.05, 100);

    const resize = () => {
      const w = stageEl.clientWidth || window.innerWidth;
      const h = stageEl.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.fov = w >= h ? 56 : 70;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };
    resize();

    const R = 18;
    const RIN = 12.2;
    const H = 6.2;

    const outerTex = makeVerticalGradientTexture([
      [0, '#F2E8D8'],
      [0.2, '#FAF5EB'],
      [0.6, '#FAF5EB'],
      [0.86, '#F5EBDC'],
      [1, '#EBDCC8'],
    ]);
    const innerTex = makeVerticalGradientTexture([
      [0, '#F4EBDD'],
      [0.3, '#FFFDF8'],
      [0.8, '#FBF4E7'],
      [1, '#EDE0CC'],
    ]);
    const floorTex = makeFloorTexture();

    const outerWallGeo = new THREE.CylinderGeometry(R, R, H, 160, 1, true);
    const outerWallMat = new THREE.MeshBasicMaterial({ map: outerTex, side: THREE.BackSide });
    const outerWall = new THREE.Mesh(outerWallGeo, outerWallMat);
    outerWall.position.y = H / 2;
    scene.add(outerWall);

    const innerWallGeo = new THREE.CylinderGeometry(RIN, RIN, H, 120, 1, true);
    const innerWallMat = new THREE.MeshBasicMaterial({ map: innerTex, side: THREE.FrontSide });
    const innerWall = new THREE.Mesh(innerWallGeo, innerWallMat);
    innerWall.position.y = H / 2;
    scene.add(innerWall);

    const floorGeo = new THREE.CircleGeometry(R, 160);
    const floorMat = new THREE.MeshBasicMaterial({ map: floorTex });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const ceilingGeo = new THREE.CircleGeometry(R, 160);
    const ceilingMat = new THREE.MeshBasicMaterial({ color: '#F9F2E5', side: THREE.BackSide });
    const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
    ceiling.rotation.x = -Math.PI / 2;
    ceiling.position.y = H;
    scene.add(ceiling);

    const TARGET_ASPECT = 567 / 763;
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const auraCanvas = createAuraCoverCanvas();
    const auraTex = new THREE.CanvasTexture(auraCanvas);
    auraTex.colorSpace = THREE.SRGBColorSpace;
    auraTex.anisotropy = maxAniso;

    const coverTextures = new Array(N);
    const loader = new THREE.TextureLoader();

    const loadCoverPromises = projects.map((proj, idx) => {
      if (!proj.cardImage) {
        coverTextures[idx] = auraTex;
        return Promise.resolve(auraTex);
      }
      return new Promise((resolve) => {
        loader.load(
          proj.cardImage,
          (tex) => {
            const img = tex.image;
            const imgAspect = img.width / Math.max(1, img.height);
            if (imgAspect > TARGET_ASPECT) {
              const rx = TARGET_ASPECT / imgAspect;
              tex.repeat.set(rx, 1);
              tex.offset.set((1 - rx) / 2, 0);
            } else {
              const ry = imgAspect / TARGET_ASPECT;
              tex.repeat.set(1, ry);
              tex.offset.set(0, (1 - ry) / 2);
            }
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.anisotropy = maxAniso;
            tex.needsUpdate = true;
            coverTextures[idx] = tex;
            resolve(tex);
          },
          undefined,
          () => resolve(null)
        );
      });
    });

    const PW = 1.36;
    const PH = (1.36 * 763) / 567;
    const PY = 1.95;

    const haloTex = makeRadialMaskTexture('255, 255, 255', 0.95, 0.35);
    const shadowTex = makeRadialMaskTexture('90, 68, 45', 0.26, 0.25);

    const haloGeo = new THREE.PlaneGeometry(2.1 * PW, 1.75 * PH);
    const haloMat = new THREE.MeshBasicMaterial({
      map: haloTex,
      transparent: true,
      depthWrite: false,
      fog: true,
    });
    const shadowGeo = new THREE.PlaneGeometry(1.25 * PW, 1.18 * PH);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      fog: true,
    });
    const frameGeo = new THREE.BoxGeometry(PW + 0.07, PH + 0.07, 0.06);
    const frameMat = new THREE.MeshBasicMaterial({ color: '#C99A63' });
    const planeGeo = new THREE.PlaneGeometry(PW, PH);
    const plaqueGeo = new THREE.PlaneGeometry(0.92, (0.92 * 260) / 640);

    const plaqueEntries = projects.map((proj) => {
      const c = document.createElement('canvas');
      c.width = 640;
      c.height = 260;
      drawPlaqueCanvas(c, proj);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      return { canvas: c, tex, project: proj };
    });

    const projectMaterials = projects.map((_, i) =>
      new THREE.MeshBasicMaterial({ map: coverTextures[i] || null })
    );
    const plaqueMaterials = plaqueEntries.map(
      (entry) =>
        new THREE.MeshBasicMaterial({
          map: entry.tex,
          transparent: true,
          depthWrite: false,
          fog: true,
        })
    );

    const exhibitPlanes = [];
    const createSlot = (wall, angle, projectIndex) => {
      const group = new THREE.Group();
      const radius = wall === 'outer' ? 17.98 : 12.22;
      const x = radius * Math.cos(angle);
      const z = radius * Math.sin(angle);
      group.position.set(x, 0, z);
      if (wall === 'outer') group.lookAt(0, 0, 0);
      else group.lookAt(x * 2, 0, z * 2);

      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.position.set(0, PY + 0.05, 0.005);
      group.add(halo);

      const shadow = new THREE.Mesh(shadowGeo, shadowMat);
      shadow.position.set(0.05, PY - 0.06, 0.01);
      group.add(shadow);

      const frame = new THREE.Mesh(frameGeo, frameMat);
      frame.position.set(0, PY, 0.045);
      group.add(frame);

      const plane = new THREE.Mesh(planeGeo, projectMaterials[projectIndex]);
      plane.position.set(0, PY, 0.077);
      plane.userData = { projectIndex, wall, angle, mesh: plane };
      group.add(plane);
      exhibitPlanes.push(plane);

      const plaque = new THREE.Mesh(plaqueGeo, plaqueMaterials[projectIndex]);
      plaque.position.set(-PW / 2 + 0.46, PY - PH / 2 - 0.42, 0.02);
      group.add(plaque);

      scene.add(group);
    };

    for (let s = 0; s < 36; s++) createSlot('outer', (s * Math.PI * 2) / 36, s % N);
    for (let k = 0; k < 24; k++) createSlot('inner', ((k + 0.5) * Math.PI * 2) / 24, (k + 1) % N);

    // Camera Pose Model
    const STEP = (Math.PI * 2) / 36;
    const D = 0.14;

    const getWalkPose = (th) => ({ th, r: 15.6, yaw: -0.3, y: 1.92, pitch: -0.12 });
    const getFocusPose = (angle, wall) =>
      wall === 'outer'
        ? { th: angle, r: R - 4.26, yaw: Math.PI / 2, y: PY - 0.52, pitch: 0 }
        : { th: angle, r: RIN + 4.26, yaw: -Math.PI / 2, y: PY - 0.52, pitch: 0 };

    const applyPose = (pose) => {
      const cos = Math.cos(pose.th);
      const sin = Math.sin(pose.th);
      const cx = pose.r * cos;
      const cz = pose.r * sin;
      camera.position.set(cx, pose.y, cz);

      const tx = sin;
      const tz = -cos;
      const nx = cos;
      const nz = sin;
      const dx = Math.cos(pose.yaw) * tx + Math.sin(pose.yaw) * nx;
      const dz = Math.cos(pose.yaw) * tz + Math.sin(pose.yaw) * nz;
      camera.lookAt(cx + dx, pose.y + pose.pitch, cz + dz);
    };

    const shortestAngle = (targetAngle, currentTh) => {
      const diff =
        (((targetAngle - currentTh + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) -
        Math.PI;
      return currentTh + diff;
    };

    let targetTh = D;
    let currentPose = getWalkPose(targetTh);
    let mode = 'walk';
    let focusedMesh = null;
    let lastViewedIdx = 0;
    let glide = null;
    let openingAnim = null;

    const hidePill = () => pillEl?.classList.remove('is-visible');
    const showPillAt = (x, y) => {
      if (!pillEl) return;
      pillEl.style.left = `${x}px`;
      pillEl.style.top = `${y}px`;
      pillEl.classList.add('is-visible');
    };

    const startFocusGlide = (mesh) => {
      const { angle, wall, projectIndex } = mesh.userData;
      lastViewedIdx = projectIndex;
      const nearAngle = shortestAngle(angle, currentPose.th);
      const toPose = getFocusPose(nearAngle, wall);
      focusedMesh = mesh;
      setIsFocusHint(true);

      if (reducedMotionMq.matches) {
        currentPose = { ...toPose };
        targetTh = toPose.th;
        mode = 'focus';
        return;
      }

      glide = {
        from: { ...currentPose },
        to: toPose,
        start: performance.now(),
        duration: 950,
        nextMode: 'focus',
      };
      mode = 'glide-to-focus';
    };

    const stepBackToWalk = () => {
      if (mode !== 'focus' && mode !== 'glide-to-focus') return;
      const walkTh = currentPose.th + D;
      const toPose = getWalkPose(walkTh);
      focusedMesh = null;
      hidePill();
      setIsFocusHint(false);

      if (reducedMotionMq.matches) {
        currentPose = { ...toPose };
        targetTh = walkTh;
        mode = 'walk';
        return;
      }

      glide = {
        from: { ...currentPose },
        to: toPose,
        start: performance.now(),
        duration: 950,
        nextMode: 'walk',
      };
      targetTh = walkTh;
      mode = 'glide-to-walk';
    };

    const stepSlot = (dir) => {
      const st = uiStateRef.current;
      if (st.overlayOpen || st.listOpen || st.drawerOpen) return;
      if (mode === 'focus' || mode === 'glide-to-focus') stepBackToWalk();
      targetTh = (Math.round((targetTh - D) / STEP) - dir) * STEP + D;
    };

    const focusLastViewed = () => {
      let bestMesh = null;
      let bestDist = Infinity;
      for (const m of exhibitPlanes) {
        if (m.userData.wall === 'outer' && m.userData.projectIndex === lastViewedIdx) {
          const a = shortestAngle(m.userData.angle, currentPose.th);
          const dist = Math.abs(a - currentPose.th);
          if (dist < bestDist) {
            bestDist = dist;
            bestMesh = m;
          }
        }
      }
      if (bestMesh) startFocusGlide(bestMesh);
    };

    galleryApiRef.current = { stepSlot, focusLastViewed, stepBackToWalk };

    // Raycasting & Projection
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const pickExhibit = (clientX, clientY) => {
      const rect = canvasHost.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(exhibitPlanes, false);
      return hits.length ? hits[0].object : null;
    };

    const projectExhibitScreenRect = (mesh) => {
      const halfW = PW / 2;
      const halfH = PH / 2;
      const corners = [
        new THREE.Vector3(-halfW, halfH, 0),
        new THREE.Vector3(halfW, halfH, 0),
        new THREE.Vector3(-halfW, -halfH, 0),
        new THREE.Vector3(halfW, -halfH, 0),
      ];
      mesh.updateWorldMatrix(true, false);
      const rect = canvasHost.getBoundingClientRect();
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const v of corners) {
        v.applyMatrix4(mesh.matrixWorld);
        v.project(camera);
        const sx = rect.left + (v.x * 0.5 + 0.5) * rect.width;
        const sy = rect.top + (-v.y * 0.5 + 0.5) * rect.height;
        minX = Math.min(minX, sx);
        maxX = Math.max(maxX, sx);
        minY = Math.min(minY, sy);
        maxY = Math.max(maxY, sy);
      }
      return {
        left: minX,
        top: minY,
        width: Math.max(20, maxX - minX),
        height: Math.max(20, maxY - minY),
      };
    };

    // Pointer & Wheel Handlers
    let pointerDown = false;
    let pointerMoved = false;
    let startX = 0;
    let startY = 0;
    let angleAtDown = 0;

    const onPointerDown = (e) => {
      const st = uiStateRef.current;
      if (st.overlayOpen || st.listOpen || st.drawerOpen) return;
      if (e.target.closest('.wg-gui button, .wg-gui a')) return;
      pointerDown = true;
      pointerMoved = false;
      startX = e.clientX;
      startY = e.clientY;
      angleAtDown = targetTh;
      stageEl.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e) => {
      const st = uiStateRef.current;
      if (st.overlayOpen || st.listOpen || st.drawerOpen) {
        hidePill();
        return;
      }
      if (pointerDown) {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (!pointerMoved && Math.hypot(dx, dy) > 6) {
          pointerMoved = true;
          stageEl.classList.add('is-dragging');
          if (mode === 'focus' || mode === 'glide-to-focus') {
            stepBackToWalk();
            angleAtDown = targetTh;
          }
        }
        if (pointerMoved) {
          const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
          targetTh = angleAtDown + delta * 0.0022;
          hidePill();
          return;
        }
      }

      const hit = pickExhibit(e.clientX, e.clientY);
      stageEl.classList.toggle('is-hovering', Boolean(hit));
      if (mode === 'focus' && hit && hit === focusedMesh) {
        showPillAt(e.clientX, e.clientY);
      } else {
        hidePill();
      }
    };

    const onPointerUp = (e) => {
      if (!pointerDown) return;
      pointerDown = false;
      stageEl.classList.remove('is-dragging');
      stageEl.releasePointerCapture?.(e.pointerId);

      const st = uiStateRef.current;
      if (!pointerMoved && !st.overlayOpen && !st.listOpen && !st.drawerOpen) {
        const hit = pickExhibit(e.clientX, e.clientY);
        if (hit) {
          if (mode === 'focus' && hit === focusedMesh) {
            lastViewedIdx = hit.userData.projectIndex;
            const fromRect = projectExhibitScreenRect(hit);
            openProjectOverlayRef.current(hit.userData.projectIndex, fromRect);
          } else {
            startFocusGlide(hit);
          }
        } else if (mode === 'focus' || mode === 'glide-to-focus') {
          stepBackToWalk();
        }
      }
    };

    const onPointerLeave = () => {
      stageEl.classList.remove('is-hovering');
      hidePill();
    };

    const onWheel = (e) => {
      const st = uiStateRef.current;
      if (st.overlayOpen || st.listOpen || st.drawerOpen) return;
      e.preventDefault();
      if (mode === 'focus' || mode === 'glide-to-focus') stepBackToWalk();
      const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
      targetTh += -dy * 0.0016;
    };

    const onKeyDown = (e) => {
      const st = uiStateRef.current;
      if (e.key === 'Escape') {
        if (st.drawerOpen) setDrawerOpen(false);
        else if (st.overlayOpen) closeProjectOverlay(true);
        else if (st.listOpen) closeListView(true);
        else if (mode === 'focus' || mode === 'glide-to-focus') stepBackToWalk();
        return;
      }
      if (st.overlayOpen || st.listOpen || st.drawerOpen) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        stepSlot(1);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        stepSlot(-1);
      }
    };

    stageEl.addEventListener('pointerdown', onPointerDown);
    stageEl.addEventListener('pointermove', onPointerMove);
    stageEl.addEventListener('pointerup', onPointerUp);
    stageEl.addEventListener('pointercancel', onPointerUp);
    stageEl.addEventListener('pointerleave', onPointerLeave);
    stageEl.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', resize);

    // Opening Animation
    let disposed = false;
    let openingStarted = false;
    const runOpening = () => {
      if (disposed || openingStarted) return;
      openingStarted = true;

      plaqueEntries.forEach((entry) => {
        drawPlaqueCanvas(entry.canvas, entry.project);
        entry.tex.needsUpdate = true;
      });

      const walkEnd = getWalkPose(targetTh);
      if (reducedMotionMq.matches) {
        veilEl?.classList.add('is-cleared');
        currentPose = { ...walkEnd };
        mode = 'walk';
        setEntered(true);
        return;
      }

      veilEl?.classList.add('is-cleared');
      const walkStart = { ...walkEnd, th: walkEnd.th + 0.16, r: walkEnd.r - 0.35 };
      currentPose = { ...walkStart };
      openingAnim = { from: walkStart, to: walkEnd, start: performance.now(), duration: 1400 };
      mode = 'opening';
      setEntered(true);
    };

    const failsafe = setTimeout(runOpening, 2200);
    Promise.all(loadCoverPromises).then(() => {
      if (disposed) return;
      clearTimeout(failsafe);
      projectMaterials.forEach((mat, i) => {
        if (coverTextures[i]) {
          mat.map = coverTextures[i];
          mat.needsUpdate = true;
        }
      });
      runOpening();
    });

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (disposed) return;
        plaqueEntries.forEach((entry) => {
          drawPlaqueCanvas(entry.canvas, entry.project);
          entry.tex.needsUpdate = true;
        });
      });
    }

    // Animation Loop
    let rafId = 0;
    let lastTime = performance.now();
    const animate = (now) => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (mode === 'opening' && openingAnim) {
        const t = Math.min(1, (now - openingAnim.start) / openingAnim.duration);
        const e = t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
        currentPose.th = openingAnim.from.th + (openingAnim.to.th - openingAnim.from.th) * e;
        currentPose.r = openingAnim.from.r + (openingAnim.to.r - openingAnim.from.r) * e;
        currentPose.yaw = openingAnim.to.yaw;
        currentPose.y = openingAnim.to.y;
        currentPose.pitch = openingAnim.to.pitch;
        if (t >= 1) {
          openingAnim = null;
          mode = 'walk';
        }
      } else if ((mode === 'glide-to-focus' || mode === 'glide-to-walk') && glide) {
        const t = Math.min(1, (now - glide.start) / glide.duration);
        const e4 = 1 - Math.pow(1 - t, 4);
        const e2 = 1 - Math.pow(1 - t, 2);
        const e3 = 1 - Math.pow(1 - t, 3);
        currentPose.th = glide.from.th + (glide.to.th - glide.from.th) * e4;
        currentPose.yaw = glide.from.yaw + (glide.to.yaw - glide.from.yaw) * e2;
        currentPose.r = glide.from.r + (glide.to.r - glide.from.r) * e3;
        currentPose.y = glide.from.y + (glide.to.y - glide.from.y) * e3;
        currentPose.pitch = glide.from.pitch + (glide.to.pitch - glide.from.pitch) * e3;
        if (t >= 1) {
          mode = glide.nextMode;
          targetTh = currentPose.th;
          glide = null;
        }
      } else if (mode === 'walk') {
        const walkTarget = getWalkPose(targetTh);
        if (reducedMotionMq.matches) {
          currentPose = { ...walkTarget };
        } else {
          const k = 1 - Math.exp(-dt / 0.36);
          currentPose.th += (targetTh - currentPose.th) * k;
          currentPose.r += (walkTarget.r - currentPose.r) * k;
          currentPose.yaw += (walkTarget.yaw - currentPose.yaw) * k;
          currentPose.y += (walkTarget.y - currentPose.y) * k;
          currentPose.pitch += (walkTarget.pitch - currentPose.pitch) * k;
        }
      }

      applyPose(currentPose);
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      clearTimeout(failsafe);
      cancelAnimationFrame(rafId);
      stageEl.removeEventListener('pointerdown', onPointerDown);
      stageEl.removeEventListener('pointermove', onPointerMove);
      stageEl.removeEventListener('pointerup', onPointerUp);
      stageEl.removeEventListener('pointercancel', onPointerUp);
      stageEl.removeEventListener('pointerleave', onPointerLeave);
      stageEl.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', resize);

      [outerWallGeo, innerWallGeo, floorGeo, ceilingGeo, haloGeo, shadowGeo, frameGeo, planeGeo, plaqueGeo].forEach(
        (g) => g.dispose()
      );
      [outerWallMat, innerWallMat, floorMat, ceilingMat, haloMat, shadowMat, frameMat, ...projectMaterials, ...plaqueMaterials].forEach(
        (m) => m.dispose()
      );
      [outerTex, innerTex, floorTex, haloTex, shadowTex, auraTex, ...coverTextures.filter((t) => t && t !== auraTex), ...plaqueEntries.map((e) => e.tex)].forEach(
        (t) => t.dispose()
      );
      renderer.dispose();
    };
  }, [projects]);

  const activeProject = overlayIdx !== null ? projects[overlayIdx] : null;
  const isSaved = activeProject ? shortlist.includes(activeProject.slug) : false;

  const shortlistMailto = useMemo(() => {
    if (!shortlist.length) return 'mailto:riya.nigam.2705@gmail.com?subject=Portfolio%20Inquiry';
    const titles = shortlist
      .map((slug) => projects.find((p) => p.slug === slug)?.displayTitle)
      .filter(Boolean)
      .join(', ');
    const subject = encodeURIComponent(`Hi Riya — Shortlisted: ${titles}`);
    const body = encodeURIComponent(
      `Hi Riya,\n\nI just walked through your portfolio gallery and shortlisted: ${titles}.\n\nWould love to connect!`
    );
    return `mailto:riya.nigam.2705@gmail.com?subject=${subject}&body=${body}`;
  }, [shortlist, projects]);

  const hudHidden = overlayIdx !== null || listOpen;

  return (
    <section id="work-section" ref={stageRef} aria-label="Selected Work 3D Gallery">
      <canvas ref={canvasRef} className="wg-canvas" />

      {/* Living halftone pixels floating softly across the sunlit gallery */}
      <div className="wg-pixels-veil" aria-hidden="true">
        <AmbientPixelCanvas subtle />
      </div>

      <div ref={veilRef} className="wg-veil" aria-hidden="true" />

      {/* Gallery HUD */}
      <div className={`wg-gui ${entered ? 'is-entered' : ''} ${hudHidden ? 'is-hidden' : ''}`}>
        <button
          type="button"
          className="wg-shortlist-btn wg-reveal-ctrl"
          style={{ animationDelay: '550ms' }}
          data-cta-cursor
          aria-label="Open shortlisted projects"
          onClick={() => setDrawerOpen(true)}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M6 4h12v16l-6-4-6 4V4z" />
          </svg>
          {shortlist.length > 0 && (
            <span className="wg-shortlist-badge">{shortlist.length}</span>
          )}
        </button>

        <div className="wg-arrows wg-reveal-ctrl" style={{ animationDelay: '610ms' }}>
          <button
            type="button"
            className="wg-arrow-btn"
            data-cta-cursor
            aria-label="Previous project"
            onClick={() => galleryApiRef.current?.stepSlot(-1)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
          </button>
          <button
            type="button"
            className="wg-arrow-btn"
            data-cta-cursor
            aria-label="Next project"
            onClick={() => galleryApiRef.current?.stepSlot(1)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </div>

        <div className="wg-hint" aria-live="polite">
          <span className="wg-mask">
            <span className="wg-reveal-line" style={{ animationDelay: '250ms' }}>
              {isFocusHint ? 'Click the project to inspect' : 'Scroll or drag to walk round'}
            </span>
          </span>
          <span className="wg-mask">
            <span className="wg-reveal-line" style={{ animationDelay: '310ms' }}>
              {isFocusHint ? 'Esc or click away to step back' : 'Click a project to look closer'}
            </span>
          </span>
        </div>

        <div className="wg-toggle wg-reveal-ctrl" style={{ animationDelay: '670ms' }} role="tablist">
          <button
            type="button"
            className={`wg-toggle-btn ${!listOpen ? 'is-active' : ''}`}
            data-cta-cursor
            role="tab"
            aria-selected={!listOpen}
            onClick={() => {
              if (listOpen) closeListView(true);
              else if (overlayIdx !== null) closeProjectOverlay(true);
            }}
          >
            GALLERY
          </button>
          <button
            type="button"
            className={`wg-toggle-btn ${listOpen ? 'is-active' : ''}`}
            data-cta-cursor
            role="tab"
            aria-selected={listOpen}
            onClick={openListView}
          >
            LIST
          </button>
        </div>

        <div className="wg-caption">
          <span className="wg-mask">
            <span className="wg-kicker wg-reveal-line" style={{ animationDelay: '370ms' }}>
              YOU ARE WALKING PAST
            </span>
          </span>
          <div className="wg-headline-row">
            <span className="wg-mask">
              <h1 className="wg-headline wg-reveal-line" style={{ animationDelay: '430ms' }}>
                SELECTED WORK
              </h1>
            </span>
            <span className="wg-mask">
              <button
                type="button"
                className="wg-view-all wg-reveal-line"
                style={{ animationDelay: '490ms' }}
                data-cta-cursor
                onClick={openListView}
              >
                VIEW ALL PROJECTS →
              </button>
            </span>
          </div>
        </div>
      </div>

      {/* Floating Cursor Pill */}
      <div ref={pillRef} className="wg-cursor-pill" aria-hidden="true">
        OPEN CASE STUDY
      </div>

      {/* Project Quick-View Overlay */}
      {activeProject && (
        <section
          ref={overlayScrollRef}
          className={`wg-overlay ${overlayVisible ? 'is-open' : ''}`}
          aria-label={`${activeProject.displayTitle} quick view`}
        >
          <div className="wg-ov-topbar">
            <button
              type="button"
              className="wg-ov-back"
              data-cta-cursor
              onClick={() => closeProjectOverlay(true)}
            >
              ← Back to Gallery
            </button>
            <span style={{ fontSize: '11px', letterSpacing: '0.12em', color: 'var(--wg-ink-60)' }}>
              QUICK VIEW
            </span>
          </div>

          <div className="wg-ov-wrap">
            <div className="wg-ov-left">
              <div
                ref={ovCoverBoxRef}
                className="wg-ov-cover"
                style={{ visibility: coverHiddenDuringFly ? 'hidden' : 'visible' }}
              >
                <img src={activeProject.coverSrc} alt={activeProject.displayTitle} />
              </div>

              <div className={`wg-ov-metarow wg-ov-delayed ${overlayDetailsShown ? 'is-shown' : ''}`}>
                <span>
                  {activeProject.orderLabel} / 0{projects.length}
                </span>
                <button
                  type="button"
                  className="wg-ov-metabtn"
                  data-cta-cursor
                  onClick={() => closeProjectOverlay(true)}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM12 12l8-4.5M12 12v9M12 12L4 7.5" />
                  </svg>
                  <span>Back to gallery</span>
                </button>
                <button
                  type="button"
                  className={`wg-ov-metabtn ${isSaved ? 'is-saved' : ''}`}
                  data-cta-cursor
                  aria-label="Save project to shortlist"
                  onClick={() => toggleSaveProject(activeProject.slug)}
                >
                  <svg viewBox="0 0 24 24" width="17" height="17" fill={isSaved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6">
                    <path d="M6 4h12v16l-6-4-6 4V4z" />
                  </svg>
                </button>
              </div>
            </div>

            <div className={`wg-ov-right wg-ov-delayed ${overlayDetailsShown ? 'is-shown' : ''}`}>
              <h2 className="wg-ov-title">{activeProject.displayTitle}</h2>
              <div className="wg-ov-role">{activeProject.bannerRole}</div>
              <p className="wg-ov-intro">{activeProject.introParagraph}</p>

              <div className="wg-ov-highlights">
                {activeProject.highlights.map((h) => (
                  <div key={h.label} className="wg-ov-stat">
                    <div className="wg-ov-stat-val">{h.value}</div>
                    <div className="wg-ov-stat-lbl">{h.label}</div>
                  </div>
                ))}
              </div>

              <div className="wg-ov-chip-group">
                <div className="wg-ov-chip-label">Focus Lens</div>
                <div className="wg-ov-chips">
                  {Object.keys(activeProject.lenses).map((lens) => (
                    <button
                      key={lens}
                      type="button"
                      className={`wg-ov-chip ${activeLens === lens ? 'is-on' : ''}`}
                      data-cta-cursor
                      onClick={() => setActiveLens(lens)}
                    >
                      {lens}
                    </button>
                  ))}
                </div>
                <div className="wg-ov-lens-copy">{activeProject.lenses[activeLens]}</div>
              </div>

              <div className="wg-ov-chip-group">
                <div className="wg-ov-chip-label">Methods Used</div>
                <div className="wg-ov-chips">
                  {(activeProject.methods || []).map((m) => {
                    const on = activeMethods.includes(m);
                    return (
                      <button
                        key={m}
                        type="button"
                        className={`wg-ov-chip ${on ? 'is-on' : ''}`}
                        data-cta-cursor
                        onClick={() =>
                          setActiveMethods((prev) =>
                            prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]
                          )
                        }
                      >
                        {m}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="wg-ov-actions">
                <button
                  type="button"
                  className="wg-primary-cta"
                  data-cta-cursor
                  onClick={() => {
                    window.__lenis?.start?.();
                    navigate(`/work/${activeProject.slug}`);
                  }}
                >
                  READ FULL CASE STUDY →
                </button>
                <button
                  type="button"
                  className={`wg-sec-btn ${isSaved ? 'is-saved' : ''}`}
                  data-cta-cursor
                  onClick={() => toggleSaveProject(activeProject.slug)}
                >
                  {isSaved ? 'SAVED ✓' : 'SAVE'}
                </button>
                {activeProject.liveDemo?.url && (
                  <a
                    href={activeProject.liveDemo.url}
                    target="_blank"
                    rel="noreferrer"
                    className="wg-sec-btn"
                    data-cta-cursor
                  >
                    LIVE DEMO ↗
                  </a>
                )}
              </div>

              <div className="wg-accordions">
                {[
                  {
                    title: 'Role & Scope',
                    content: (
                      <dl className="wg-acc-dl">
                        {(activeProject.metadata || []).map((m) => (
                          <div key={m.label}>
                            <dt>{m.label}</dt>
                            <dd>{m.value}</dd>
                          </div>
                        ))}
                      </dl>
                    ),
                  },
                  {
                    title:
                      activeProject.callout.label === 'CORE HYPOTHESIS'
                        ? 'Core Hypothesis'
                        : 'Key Insight',
                    content: (
                      <p style={{ margin: 0 }}>
                        <strong>{activeProject.callout.label}:</strong> {activeProject.callout.text}
                      </p>
                    ),
                  },
                  {
                    title: 'Deliverables & Methods',
                    content: <p style={{ margin: 0 }}>{activeProject.deliverablesSummary}</p>,
                  },
                ].map((row, idx) => {
                  const isOpen = openAcc === idx;
                  return (
                    <div key={row.title} className={`wg-acc-item ${isOpen ? 'is-open' : ''}`}>
                      <button
                        type="button"
                        className="wg-acc-head"
                        data-cta-cursor
                        aria-expanded={isOpen}
                        onClick={() => setOpenAcc(isOpen ? -1 : idx)}
                      >
                        <span>{row.title}</span>
                        <span className="wg-acc-plus">+</span>
                      </button>
                      <div
                        className="wg-acc-body"
                        style={{ maxHeight: isOpen ? '280px' : '0px' }}
                      >
                        <div className="wg-acc-inner">{row.content}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* More Case Studies Band */}
          <div className={`wg-more-band wg-ov-delayed ${overlayDetailsShown ? 'is-shown' : ''}`}>
            <div className="wg-more-inner">
              <h3 className="wg-more-heading">MORE CASE STUDIES</h3>
              <div className="wg-more-grid">
                {projects.map((other, idx) => {
                  if (idx === overlayIdx) return null;
                  return (
                    <button
                      key={other.slug}
                      type="button"
                      className="wg-more-card"
                      data-cta-cursor
                      onClick={(e) => {
                        const matRect = e.currentTarget
                          .querySelector('.wg-more-mat')
                          ?.getBoundingClientRect();
                        openProjectOverlay(idx, matRect || null);
                      }}
                    >
                      <div className="wg-more-mat">
                        <img src={other.coverSrc} alt={other.displayTitle} />
                      </div>
                      <div className="wg-more-title">{other.displayTitle}</div>
                      <div className="wg-more-role">{other.cardRole}</div>
                      <div className="wg-more-dur">{other.duration}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* List View */}
      {listOpen && (
        <section
          className={`wg-list-view ${listVisible ? 'is-open' : ''}`}
          aria-label="Selected Work List"
        >
          <div className="wg-list-inner">
            <div className="wg-list-head">
              <h2 className="wg-list-heading">SELECTED WORK — ALL PROJECTS</h2>
              <button
                type="button"
                className="wg-ov-back"
                data-cta-cursor
                onClick={() => closeListView(true)}
              >
                ← Return to 3D Gallery
              </button>
            </div>
            <div className="wg-list-grid">
              {projects.map((p, idx) => (
                <button
                  key={p.slug}
                  type="button"
                  className="wg-list-card"
                  data-cta-cursor
                  onClick={(e) => {
                    const matRect = e.currentTarget
                      .querySelector('.wg-list-mat')
                      ?.getBoundingClientRect();
                    openProjectOverlay(idx, matRect || null);
                  }}
                >
                  <div className="wg-list-mat">
                    <img src={p.coverSrc} alt={p.displayTitle} />
                  </div>
                  <div className="wg-list-meta">
                    {p.orderLabel} · {p.duration}
                  </div>
                  <div className="wg-list-title">{p.displayTitle}</div>
                  <div className="wg-list-role">{p.cardRole}</div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Shortlist Drawer */}
      <div
        className={`wg-drawer-backdrop ${drawerOpen ? 'is-open' : ''}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />
      <aside
        className={`wg-drawer ${drawerOpen ? 'is-open' : ''}`}
        aria-label="Saved Projects Shortlist"
      >
        <div className="wg-drawer-head">
          <h2 className="wg-drawer-title">SAVED PROJECTS</h2>
          <button
            type="button"
            className="wg-drawer-close"
            data-cta-cursor
            aria-label="Close shortlist"
            onClick={() => setDrawerOpen(false)}
          >
            ×
          </button>
        </div>

        <div className="wg-drawer-items">
          {shortlist.length === 0 ? (
            <div className="wg-drawer-empty">NO PROJECTS SAVED YET</div>
          ) : (
            shortlist.map((slug) => {
              const idx = projects.findIndex((p) => p.slug === slug);
              const p = projects[idx];
              if (!p) return null;
              const isNew = slug === enteringSlug;
              return (
                <div
                  key={slug}
                  className={`wg-drawer-row ${isNew ? 'is-entering' : ''} ${isNew && enteringShown ? 'is-shown' : ''}`}
                >
                  <img className="wg-drawer-thumb" src={p.coverSrc} alt={p.displayTitle} />
                  <div>
                    <div className="wg-drawer-item-title">{p.displayTitle}</div>
                    <div className="wg-drawer-item-role">{p.cardRole}</div>
                    <div className="wg-drawer-item-dur">{p.duration}</div>
                    <button
                      type="button"
                      className="wg-drawer-open-btn"
                      data-cta-cursor
                      onClick={() => {
                        setDrawerOpen(false);
                        openProjectOverlay(idx, null);
                      }}
                    >
                      Open ↗
                    </button>
                  </div>
                  <button
                    type="button"
                    className="wg-drawer-rm-btn"
                    data-cta-cursor
                    aria-label={`Remove ${p.displayTitle}`}
                    onClick={() => setShortlist((prev) => prev.filter((s) => s !== slug))}
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
                    </svg>
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="wg-drawer-foot">
          <div className="wg-drawer-count">
            {shortlist.length} case {shortlist.length === 1 ? 'study' : 'studies'} shortlisted
          </div>
          <a href={shortlistMailto} className="wg-drawer-cta" data-cta-cursor>
            SAY HI ABOUT THESE →
          </a>
        </div>
      </aside>
    </section>
  );
}
