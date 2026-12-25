import { useEffect, useRef } from 'react';

const GRID = 1.5;
const PIX = 0.95;
const SAMPLE_SCALE = 2;
const SAMPLE_STEP = Math.round(GRID * SAMPLE_SCALE);
const BAYER4 = [
  [0 / 16, 8 / 16, 2 / 16, 10 / 16],
  [12 / 16, 4 / 16, 14 / 16, 6 / 16],
  [3 / 16, 11 / 16, 1 / 16, 9 / 16],
  [15 / 16, 7 / 16, 13 / 16, 5 / 16],
];

// 6 Fixed Palette Buckets for Zero-Overhead Batched Canvas Rendering
const PALETTE = ['#141413', '#3C3934', '#767066', '#B2A899', '#C85A3A', '#FCE588'];

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function seededRand(i) {
  const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Port of public/work-prototypes/hero-scroll-story.html:
 * - 340vh sticky micro-pixel scroll choreography over the shared AmbientPixelCanvas
 * - Act 1: Ultra-fine 0.95px micro-pixel two-line headline ("Where product rigor / meets a designer’s eye.")
 *   with smooth fluid cursor flow & click shockwave
 * - Act 2: Pixels arc smoothly into Riya's borderless floating portrait + [ RIYA · 01 ]
 *   B&W clarity viewfinder lens + left handwritten "that's me!" + right 5-line bio block
 */
export default function HeroStory() {
  const trackRef = useRef(null);
  const stickyRef = useRef(null);
  const canvasRef = useRef(null);
  const scrollCueRef = useRef(null);
  const leftNoteRef = useRef(null);
  const rightStoryRef = useRef(null);
  const mobileStoryRef = useRef(null);

  useEffect(() => {
    const trackEl = trackRef.current;
    const stickyEl = stickyRef.current;
    const canvas = canvasRef.current;
    if (!trackEl || !stickyEl || !canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const portraitSrc = `${import.meta.env.BASE_URL}riya-cutout.png`;

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const portraitRect = { x: 0, y: 0, w: 340, h: 404 };
    const bwCanvas = document.createElement('canvas');
    bwCanvas.width = 340 * SAMPLE_SCALE;
    bwCanvas.height = 404 * SAMPLE_SCALE;
    const bwCtx = bwCanvas.getContext('2d');

    const portraitImg = new Image();
    portraitImg.crossOrigin = 'anonymous';
    let portraitReady = false;
    let particles = [];
    let rafId = 0;
    let disposed = false;

    let rawP = prefersReduced ? 1 : 0;
    let smoothP = prefersReduced ? 1 : 0;

    const pointer = {
      targetX: -999,
      targetY: -999,
      sx: -999,
      sy: -999,
      svx: 0,
      svy: 0,
      presence: 0,
      active: false,
      inPortrait: false,
      lensX: 0,
      lensY: 0,
      lensAlpha: 0,
    };

    const computeLayout = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isCompact = vw <= 1040;
      portraitRect.w = isCompact
        ? Math.min(280, Math.round(vw * 0.56))
        : Math.min(340, Math.round(vw * 0.27));
      portraitRect.h = Math.round(portraitRect.w * (404 / 340));
      portraitRect.x = Math.round((vw - portraitRect.w) / 2 / GRID) * GRID;
      portraitRect.y = isCompact
        ? Math.round((vh - portraitRect.h) * 0.36 / GRID) * GRID
        : Math.round((vh - portraitRect.h) / 2 / GRID) * GRID - 18;

      const midY = portraitRect.y + Math.round(portraitRect.h * 0.47);
      const sideGap = Math.max(18, Math.min(30, vw * 0.022));

      if (leftNoteRef.current) {
        leftNoteRef.current.style.right = `${vw - portraitRect.x + sideGap}px`;
        leftNoteRef.current.style.top = `${midY}px`;
      }
      if (rightStoryRef.current) {
        rightStoryRef.current.style.left = `${portraitRect.x + portraitRect.w + sideGap}px`;
        rightStoryRef.current.style.top = `${midY}px`;
      }

      pointer.lensX = portraitRect.x + portraitRect.w * 0.5;
      pointer.lensY = portraitRect.y + portraitRect.h * 0.36;
    };

    const sampleTextSystem = () => {
      const ow = Math.round(vw * SAMPLE_SCALE);
      const oh = Math.round(vh * SAMPLE_SCALE);
      const off = document.createElement('canvas');
      off.width = ow;
      off.height = oh;
      const oCtx = off.getContext('2d');
      oCtx.clearRect(0, 0, ow, oh);
      oCtx.scale(SAMPLE_SCALE, SAMPLE_SCALE);

      const line1 = 'Where product rigor';
      const line2Prefix = 'meets a ';
      const line2Accent = 'designer\u2019s eye.';

      const maxWidthRatio = vw < 640 ? 0.9 : 0.84;
      let sansSize = Math.round(clamp(vw * 0.068, 26, 98));
      let serifSize = Math.round(sansSize * 1.12);

      const measureLines = (sSize, eSize) => {
        oCtx.font = `700 ${sSize}px "Hanken Grotesk", system-ui, sans-serif`;
        const l1W = oCtx.measureText(line1).width;
        const preW = oCtx.measureText(line2Prefix).width;
        oCtx.font = `italic 400 ${eSize}px "EB Garamond", Georgia, serif`;
        const accW = oCtx.measureText(line2Accent).width;
        return { l1W, preW, accW, l2W: preW + accW };
      };

      let m = measureLines(sansSize, serifSize);
      const maxAllowedW = vw * maxWidthRatio;
      const widest = Math.max(m.l1W, m.l2W);
      if (widest > maxAllowedW) {
        sansSize = Math.max(20, Math.floor(sansSize * (maxAllowedW / widest)));
        serifSize = Math.round(sansSize * 1.12);
        m = measureLines(sansSize, serifSize);
      }

      const lineGap = Math.round(sansSize * 1.18);
      const centerY = vh * 0.49;
      const line1Y = Math.round(centerY - lineGap * 0.5 + sansSize * 0.28);
      const line2Y = Math.round(line1Y + lineGap);

      oCtx.textBaseline = 'alphabetic';

      // Line 1: "Where product rigor"
      oCtx.fillStyle = '#141413';
      oCtx.font = `700 ${sansSize}px "Hanken Grotesk", system-ui, sans-serif`;
      oCtx.fillText(line1, Math.round((vw - m.l1W) / 2), line1Y);

      // Line 2: "meets a " + "designer’s eye."
      const line2StartX = Math.round((vw - m.l2W) / 2);
      oCtx.fillStyle = '#141413';
      oCtx.font = `700 ${sansSize}px "Hanken Grotesk", system-ui, sans-serif`;
      oCtx.fillText(line2Prefix, line2StartX, line2Y);

      oCtx.fillStyle = '#C85A3A';
      oCtx.font = `italic 400 ${serifSize}px "EB Garamond", Georgia, serif`;
      oCtx.fillText(line2Accent, line2StartX + m.preW, line2Y);

      const scanYMin = Math.max(SAMPLE_STEP, Math.floor((line1Y - serifSize * 1.25) * SAMPLE_SCALE));
      const scanYMax = Math.min(oh - SAMPLE_STEP, Math.ceil((line2Y + serifSize * 0.65) * SAMPLE_SCALE));
      const scanH = Math.max(1, scanYMax - scanYMin);
      const scan = oCtx.getImageData(0, scanYMin, ow, scanH).data;
      const mainPts = [];

      for (let gy = scanYMin; gy < scanYMax; gy += SAMPLE_STEP) {
        const rowOffset = (gy - scanYMin) * ow;
        for (let gx = SAMPLE_STEP; gx < ow - SAMPLE_STEP; gx += SAMPLE_STEP) {
          const idx = (rowOffset + gx) * 4;
          const a = scan[idx + 3];
          if (a > 72) {
            const isTerra = scan[idx] > 110;
            mainPts.push({
              x: gx / SAMPLE_SCALE,
              y: gy / SAMPLE_SCALE,
              cIdx: isTerra ? 4 : 0,
            });
          }
        }
      }

      return mainPts;
    };

    const samplePortraitPoints = () => {
      const pw = portraitRect.w;
      const ph = portraitRect.h;
      const spw = Math.round(pw * SAMPLE_SCALE);
      const sph = Math.round(ph * SAMPLE_SCALE);
      bwCanvas.width = spw;
      bwCanvas.height = sph;

      const off = document.createElement('canvas');
      off.width = spw;
      off.height = sph;
      const oCtx = off.getContext('2d');

      const scale = Math.min(
        (spw * 0.96) / portraitImg.naturalWidth,
        (sph * 0.96) / portraitImg.naturalHeight
      );
      const dw = portraitImg.naturalWidth * scale;
      const dh = portraitImg.naturalHeight * scale;
      const dx = (spw - dw) / 2;
      const dy = sph - dh + 2 * SAMPLE_SCALE;
      oCtx.drawImage(portraitImg, dx, dy, dw, dh);

      const imgData = oCtx.getImageData(0, 0, spw, sph);
      const data = imgData.data;

      // Crisp transparent-background B&W clarity cutout for [ RIYA · 01 ] viewfinder lens
      const bwData = oCtx.createImageData(spw, sph);
      for (let i = 0; i < data.length; i += 4) {
        const a = data[i + 3];
        if (a < 24) {
          bwData.data[i + 3] = 0;
        } else {
          const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
          const c = clamp((lum - 128) * 1.18 + 132, 16, 248);
          bwData.data[i] = c;
          bwData.data[i + 1] = c;
          bwData.data[i + 2] = Math.max(0, c - 3);
          bwData.data[i + 3] = a;
        }
      }
      bwCtx.putImageData(bwData, 0, 0);

      const pts = [];
      for (let gy = SAMPLE_STEP; gy < sph - SAMPLE_STEP; gy += SAMPLE_STEP) {
        const by = Math.floor(gy / SAMPLE_STEP) & 3;
        for (let gx = SAMPLE_STEP; gx < spw - SAMPLE_STEP; gx += SAMPLE_STEP) {
          const bx = Math.floor(gx / SAMPLE_STEP) & 3;
          const idx = (gy * spw + gx) * 4;
          const a = data[idx + 3];
          if (a > 48) {
            const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
            const darkness = clamp(1 - lum / 250, 0, 1);
            const bayer = BAYER4[by][bx];

            if (darkness > bayer * 0.88 + 0.04) {
              let cIdx = 0;
              if (darkness > 0.62) cIdx = 0;
              else if (darkness > 0.42) cIdx = 1;
              else if (darkness > 0.25) cIdx = 2;
              else cIdx = 3;
              pts.push({
                x: portraitRect.x + gx / SAMPLE_SCALE,
                y: portraitRect.y + gy / SAMPLE_SCALE,
                cIdx,
              });
            }
          }
        }
      }
      return pts;
    };

    const rebuildSystem = () => {
      if (disposed) return;
      computeLayout();
      const textPts = sampleTextSystem();
      const portPts = portraitReady ? samplePortraitPoints() : [];

      for (let i = textPts.length - 1; i > 0; i--) {
        const j = Math.floor(seededRand(i + 173) * (i + 1));
        const tmp = textPts[i];
        textPts[i] = textPts[j];
        textPts[j] = tmp;
      }

      const total = Math.max(textPts.length, portPts.length);
      const nextParticles = [];

      for (let i = 0; i < total; i++) {
        const r1 = seededRand(i * 3 + 1);
        const r2 = seededRand(i * 3 + 2);
        const r3 = seededRand(i * 3 + 3);

        const hasText = i < textPts.length;
        const hasPort = i < portPts.length;

        const tp = hasText
          ? textPts[i]
          : {
              x: Math.round((r1 * vw) / GRID) * GRID,
              y: Math.round((r2 * vh) / GRID) * GRID,
              cIdx: 3,
            };

        const pp = hasPort
          ? portPts[i]
          : {
              x: Math.round((r1 * vw) / GRID) * GRID,
              y: Math.round((r2 * vh) / GRID) * GRID,
              cIdx: 3,
            };

        const midX = (tp.x + pp.x) * 0.5;
        const midY = (tp.y + pp.y) * 0.5;
        const dx = pp.x - tp.x;
        const dy = pp.y - tp.y;
        const len = Math.hypot(dx, dy) || 1;
        const arcAmp = (34 + r1 * 105) * (r3 > 0.5 ? 1 : -1);

        nextParticles.push({
          ax: tp.x,
          ay: tp.y,
          aCIdx: tp.cIdx,
          aAlpha: hasText ? 1 : 0,
          bx: pp.x,
          by: pp.y,
          bCIdx: pp.cIdx,
          bAlpha: hasPort ? 1 : 0,
          cx: midX + (-dy / len) * arcAmp,
          cy: midY + (dx / len) * arcAmp,
          delay: r2 * 0.22,
          phase: r1 * Math.PI * 2,
          sparkIdx: r3 > 0.56 ? 4 : r3 > 0.28 ? 5 : 0,
          ox: 0,
          oy: 0,
          vx: 0,
          vy: 0,
          hot: 0,
          _x: tp.x,
          _y: tp.y,
        });
      }
      particles = nextParticles;
    };

    portraitImg.onload = () => {
      portraitReady = true;
      rebuildSystem();
    };
    portraitImg.src = portraitSrc;

    rebuildSystem();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => rebuildSystem());
    }

    let resizeTimer = 0;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(rebuildSystem, 80);
    };
    window.addEventListener('resize', onResize, { passive: true });

    const readScrollProgress = () => {
      if (prefersReduced) {
        rawP = 1;
        return;
      }
      const site = document.getElementById('siteRoot');
      if (site && site.classList.contains('is-locked')) return;
      const rect = trackEl.getBoundingClientRect();
      const scrollable = Math.max(1, trackEl.offsetHeight - window.innerHeight);
      rawP = clamp(-rect.top / scrollable, 0, 1);
    };

    readScrollProgress();
    window.addEventListener('scroll', readScrollProgress, { passive: true });

    const onMouseMove = (e) => {
      const rect = stickyEl.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (!pointer.active) {
        pointer.sx = nx;
        pointer.sy = ny;
        pointer.svx = 0;
        pointer.svy = 0;
      }
      pointer.targetX = nx;
      pointer.targetY = ny;
      pointer.active = true;

      pointer.inPortrait =
        nx >= portraitRect.x &&
        nx <= portraitRect.x + portraitRect.w &&
        ny >= portraitRect.y &&
        ny <= portraitRect.y + portraitRect.h;
    };

    const onMouseLeave = () => {
      pointer.active = false;
      pointer.inPortrait = false;
    };

    const onClick = (e) => {
      if (e.target.closest('button, a')) return;
      const rect = stickyEl.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      if (smoothP >= 0.35) return;

      const clickRadius = 120;
      const clickRadSq = clickRadius * clickRadius;
      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        const dx = pt._x - cx;
        const dy = pt._y - cy;
        const distSq = dx * dx + dy * dy;
        if (distSq < clickRadSq && distSq > 0.04) {
          const dist = Math.sqrt(distSq);
          const u = dist / clickRadius;
          const env = Math.exp(-2.8 * u * u) * (1 - u * u);
          const imp = env * 7.6;
          pt.vx += (dx / dist) * imp;
          pt.vy += (dy / dist) * imp;
          pt.hot = Math.min(1, pt.hot + env * 0.95);
        }
      }
    };

    stickyEl.addEventListener('mousemove', onMouseMove);
    stickyEl.addEventListener('mouseleave', onMouseLeave);
    stickyEl.addEventListener('click', onClick);

    const drawViewfinderLens = (alpha) => {
      if (alpha <= 0.02 || !portraitReady) return;
      const LENS = 134;
      const half = LENS / 2;
      const lx = clamp(
        pointer.lensX - half,
        portraitRect.x + 4,
        portraitRect.x + portraitRect.w - LENS - 4
      );
      const ly = clamp(
        pointer.lensY - half,
        portraitRect.y + 18,
        portraitRect.y + portraitRect.h - LENS - 4
      );

      ctx.save();
      ctx.globalAlpha = alpha;

      ctx.save();
      ctx.beginPath();
      ctx.rect(lx, ly, LENS, LENS);
      ctx.clip();
      ctx.drawImage(bwCanvas, portraitRect.x, portraitRect.y, portraitRect.w, portraitRect.h);
      ctx.restore();

      ctx.strokeStyle = '#141413';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(lx, ly, LENS, LENS);

      const b = 10;
      ctx.strokeStyle = '#C85A3A';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(lx, ly + b);
      ctx.lineTo(lx, ly);
      ctx.lineTo(lx + b, ly);
      ctx.moveTo(lx + LENS - b, ly);
      ctx.lineTo(lx + LENS, ly);
      ctx.lineTo(lx + LENS, ly + b);
      ctx.moveTo(lx, ly + LENS - b);
      ctx.lineTo(lx, ly + LENS);
      ctx.lineTo(lx + b, ly + LENS);
      ctx.moveTo(lx + LENS - b, ly + LENS);
      ctx.lineTo(lx + LENS, ly + LENS);
      ctx.lineTo(lx + LENS, ly + LENS - b);
      ctx.stroke();

      ctx.fillStyle = '#141413';
      ctx.fillRect(lx, ly - 17, 78, 17);
      ctx.fillStyle = '#FAF5ED';
      ctx.font = '500 9px "IBM Plex Mono", monospace';
      ctx.fillText('[ RIYA · 01 ]', lx + 6, ly - 5);

      ctx.restore();
    };

    const updateDOMChoreography = (p) => {
      if (scrollCueRef.current) {
        const cueAlpha = 1 - smoothstep(0.02, 0.14, p);
        scrollCueRef.current.style.opacity = cueAlpha.toFixed(3);
      }

      const act2AT = smoothstep(0.48, 0.58, p);
      if (leftNoteRef.current) {
        leftNoteRef.current.style.opacity = act2AT.toFixed(3);
        leftNoteRef.current.style.transform = `translate(${((1 - act2AT) * -22).toFixed(2)}px, -50%)`;
      }

      const act2BT = smoothstep(0.7, 0.84, p);
      if (rightStoryRef.current) {
        rightStoryRef.current.style.opacity = act2BT.toFixed(3);
        rightStoryRef.current.style.transform = `translate(${((1 - act2BT) * 24).toFixed(2)}px, -50%)`;
        rightStoryRef.current.style.pointerEvents = act2BT > 0.5 ? 'auto' : 'none';
      }

      if (mobileStoryRef.current) {
        mobileStoryRef.current.style.opacity = act2BT.toFixed(3);
        mobileStoryRef.current.style.transform = `translateY(${((1 - act2BT) * 16).toFixed(2)}px)`;
      }
    };

    const buckets = PALETTE.map(() => []);
    let lastTs = 0;

    const render = (ts) => {
      const dt = lastTs ? clamp((ts - lastTs) / 16.667, 0.25, 2.0) : 1;
      lastTs = ts;

      const diff = rawP - smoothP;
      if (Math.abs(diff) < 0.0006) smoothP = rawP;
      else smoothP += diff * (Math.abs(diff) > 0.12 ? 0.36 : 0.22);

      updateDOMChoreography(smoothP);

      // Clear transparent so the shared AmbientPixelCanvas flows directly underneath
      ctx.clearRect(0, 0, vw, vh);

      // Smoothly interpolate pointer position, velocity vector, and active presence
      const presenceLerp = 1 - Math.pow(1 - (pointer.active ? 0.22 : 0.14), dt);
      pointer.presence += ((pointer.active ? 1 : 0) - pointer.presence) * presenceLerp;

      if (pointer.active) {
        const prevSx = pointer.sx;
        const prevSy = pointer.sy;
        const posLerp = 1 - Math.pow(1 - 0.24, dt);
        pointer.sx += (pointer.targetX - pointer.sx) * posLerp;
        pointer.sy += (pointer.targetY - pointer.sy) * posLerp;

        const instVx = clamp((pointer.sx - prevSx) / dt, -24, 24);
        const instVy = clamp((pointer.sy - prevSy) / dt, -24, 24);
        const velLerp = 1 - Math.pow(1 - 0.26, dt);
        pointer.svx += (instVx - pointer.svx) * velLerp;
        pointer.svy += (instVy - pointer.svy) * velLerp;
      } else {
        const velDecay = Math.pow(0.84, dt);
        pointer.svx *= velDecay;
        pointer.svy *= velDecay;
      }

      const morphGlobal = clamp((smoothP - 0.16) / 0.34, 0, 1);
      const canRipple = !prefersReduced && pointer.presence > 0.01 && smoothP < 0.38;
      const rippleRadius = 76;
      const rippleRadSq = rippleRadius * rippleRadius;
      const pointerSpeed = Math.min(Math.hypot(pointer.svx, pointer.svy), 20);
      const swirlScale = (0.18 + pointerSpeed * 0.045) * pointer.presence;
      const radialScale = 1.45 * pointer.presence;
      const wakeScale = 0.21 * pointer.presence;

      const springK = 0.052 * dt;
      const damp = Math.pow(0.84, dt);
      const hotDecay = Math.pow(0.92, dt);

      const showLens = smoothP >= 0.48 && pointer.inPortrait;
      pointer.lensAlpha += ((showLens ? 1 : 0) - pointer.lensAlpha) * (1 - Math.pow(1 - 0.22, dt));
      if (pointer.inPortrait) {
        const lensLerp = 1 - Math.pow(1 - 0.24, dt);
        pointer.lensX += (pointer.targetX - pointer.lensX) * lensLerp;
        pointer.lensY += (pointer.targetY - pointer.lensY) * lensLerp;
      }

      const LENS = 134;
      const lx = clamp(
        pointer.lensX - LENS / 2,
        portraitRect.x + 4,
        portraitRect.x + portraitRect.w - LENS - 4
      );
      const ly = clamp(
        pointer.lensY - LENS / 2,
        portraitRect.y + 18,
        portraitRect.y + portraitRect.h - LENS - 4
      );
      const maskLens = pointer.lensAlpha > 0.5;

      for (let b = 0; b < buckets.length; b++) buckets[b].length = 0;

      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        const localT = smoothstep(pt.delay, 0.78 + pt.delay, morphGlobal);
        const inv = 1 - localT;

        let bx = inv * inv * pt.ax + 2 * inv * localT * pt.cx + localT * localT * pt.bx;
        let by = inv * inv * pt.ay + 2 * inv * localT * pt.cy + localT * localT * pt.by;

        if (!prefersReduced && morphGlobal < 0.18) {
          const breath = (1 - morphGlobal * 5.5) * 0.28;
          bx += Math.sin(ts * 0.0017 + pt.phase) * breath;
          by += Math.cos(ts * 0.0014 + pt.phase) * breath;
        }

        if (canRipple) {
          const dx = bx + pt.ox - pointer.sx;
          const dy = by + pt.oy - pointer.sy;
          const distSq = dx * dx + dy * dy;
          if (distSq < rippleRadSq && distSq > 0.04) {
            const dist = Math.sqrt(distSq);
            const u = dist / rippleRadius;
            // Smooth Gaussian-tapered falloff (C1-continuous, zero harsh cutoff)
            const falloff = Math.exp(-3.4 * u * u) * (1 - u * u);
            const invDist = 1 / dist;
            const nx = dx * invDist;
            const ny = dy * invDist;
            // Laminar fluid swirl perpendicular to radial vector driven by pointer curl
            const curl = (nx * pointer.svy - ny * pointer.svx) / (pointerSpeed + 1.5);
            const swirlF = falloff * swirlScale * curl;
            const radialF = falloff * radialScale;
            const wakeF = falloff * wakeScale;

            pt.vx += (nx * radialF - ny * swirlF + pointer.svx * wakeF) * dt;
            pt.vy += (ny * radialF + nx * swirlF + pointer.svy * wakeF) * dt;
            pt.hot = Math.min(1, pt.hot + falloff * 0.34 * pointer.presence * dt);
          }
        }

        pt.vx += -pt.ox * springK;
        pt.vy += -pt.oy * springK;
        pt.vx *= damp;
        pt.vy *= damp;
        pt.ox += pt.vx * dt;
        pt.oy += pt.vy * dt;
        pt.hot *= hotDecay;

        const drawX = bx + pt.ox;
        const drawY = by + pt.oy;
        pt._x = drawX;
        pt._y = drawY;

        const alpha = pt.aAlpha * inv + pt.bAlpha * localT;
        if (alpha <= 0.08) continue;

        if (
          maskLens &&
          drawX >= lx &&
          drawX <= lx + LENS &&
          drawY >= ly &&
          drawY <= ly + LENS
        ) {
          continue;
        }

        let cIdx = localT < 0.5 ? pt.aCIdx : pt.bCIdx;
        if (pt.hot > 0.22) {
          cIdx = pt.hot > 0.42 ? pt.sparkIdx : 4;
        } else if (localT > 0.14 && localT < 0.86 && pt.phase > 4.95) {
          cIdx = 4;
        }

        buckets[cIdx].push(drawX, drawY);
      }

      for (let b = 0; b < buckets.length; b++) {
        const arr = buckets[b];
        if (!arr.length) continue;
        ctx.fillStyle = PALETTE[b];
        for (let j = 0; j < arr.length; j += 2) {
          ctx.fillRect(arr[j], arr[j + 1], PIX, PIX);
        }
      }

      drawViewfinderLens(pointer.lensAlpha);

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', readScrollProgress);
      stickyEl.removeEventListener('mousemove', onMouseMove);
      stickyEl.removeEventListener('mouseleave', onMouseLeave);
      stickyEl.removeEventListener('click', onClick);
    };
  }, []);

  return (
    <section
      className="rd-hero-track"
      id="scrollTrack"
      ref={trackRef}
      aria-label="Interactive pixel hero story"
    >
      <h1 className="sr-only">RIYA NIGAM — Where product rigor meets a designer&rsquo;s eye.</h1>

      <div className="rd-hero-sticky" id="heroSticky" ref={stickyRef}>
        <canvas ref={canvasRef} className="rd-story-canvas" />

        {/* Act 1 Whisper-Quiet Bottom Scroll Cue */}
        <div className="rd-scroll-cue" ref={scrollCueRef}>
          <span>(scroll ↓)</span>
        </div>

        {/* Act 2A: Left Handwritten "that's me!" + Delicate Curved SVG Arrow */}
        <div className="rd-left-annotation" ref={leftNoteRef} aria-hidden="true">
          <span className="rd-hand-note">that&apos;s me!</span>
          <svg className="rd-hand-arrow" viewBox="0 0 116 52" fill="none">
            <path
              d="M8 10 C 30 34, 66 40, 104 20"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M93 15 L 106 19.5 L 98 30.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Act 2B: Right Single Refined Sentence */}
        <div className="rd-right-story" ref={rightStoryRef}>
          <p className="rd-right-lead">
            i <span className="try-to">(try to)</span> turn{' '}
            <span className="hl-butter">messy data</span>
            <br />
            and user behavior into
            <br />
            <strong>product strategy</strong>,
            <br />
            <strong>growth experiments</strong>,
            <br />
            and <span className="hl-terra">ai experiences</span>.
          </p>
        </div>

        {/* Responsive Compact Caption for Tablet & Phone Viewports */}
        <div className="rd-mobile-story" ref={mobileStoryRef}>
          <span className="rd-mobile-hand">that&apos;s me!</span>
          <p className="rd-right-lead">
            i <span className="try-to">(try to)</span> turn{' '}
            <span className="hl-butter">messy data</span> and user behavior into{' '}
            <strong>product strategy</strong>, <strong>growth experiments</strong>, and{' '}
            <span className="hl-terra">ai experiences</span>.
          </p>
        </div>
      </div>
    </section>
  );
}
