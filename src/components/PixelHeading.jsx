import { useEffect, useRef } from 'react';

const SAMPLE_SCALE = 2;
const GRID_STEP = 1.25;
const PAD_X = 28;
const PAD_Y = 22;
const REPEL_RADIUS = 68;
const INK_COLOR = '#141413';
const TERRA_COLOR = '#C85A3A';
const BUTTER_COLOR = '#FCE588';

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function seededRand(i) {
  const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function measureTrackedText(ctx, text, tracking) {
  let cursorX = 0;
  let minLeft = Infinity;
  let maxRight = -Infinity;
  let maxAscent = 0;
  let maxDescent = 0;
  const glyphs = [];

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const m = ctx.measureText(ch);
    const left = cursorX - (m.actualBoundingBoxLeft ?? 0);
    const right = cursorX + (m.actualBoundingBoxRight ?? m.width);
    const ascent = m.actualBoundingBoxAscent ?? 0;
    const descent = m.actualBoundingBoxDescent ?? 0;

    if (left < minLeft) minLeft = left;
    if (right > maxRight) maxRight = right;
    if (ascent > maxAscent) maxAscent = ascent;
    if (descent > maxDescent) maxDescent = descent;

    glyphs.push({ ch, x: cursorX });
    cursorX += m.width + (i < text.length - 1 ? tracking : 0);
  }

  if (!Number.isFinite(minLeft)) {
    minLeft = 0;
    maxRight = 1;
  }

  return {
    glyphs,
    minLeft,
    maxRight,
    maxAscent,
    maxDescent,
    width: Math.max(1, maxRight - minLeft),
    height: Math.max(1, maxAscent + maxDescent),
  };
}

/**
 * Interactive movable micro-pixel page heading matching the Hero particle craft.
 * Renders a screen-reader `<h1>` alongside a Canvas2D particle field sampled in
 * Cabinet Grotesk 700 (#141413) with pointer-repel spring physics and subtle
 * terracotta/butter ember glints on displacement.
 */
export default function PixelHeading({ text, id, align = 'left', className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let disposed = false;
    let rafId = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let currentFontSize = 0;
    let canvasW = 1;
    let canvasH = 1;
    let particles = [];

    const pointer = {
      clientX: -9999,
      clientY: -9999,
      prevClientX: -9999,
      prevClientY: -9999,
      vx: 0,
      vy: 0,
      active: false,
      lastMoveTs: 0,
    };

    const getFontSize = () => Math.round(clamp(window.innerWidth * 0.036, 38, 52));

    const drawStatic = () => {
      ctx.clearRect(0, 0, canvasW, canvasH);
      ctx.fillStyle = INK_COLOR;
      for (let i = 0; i < particles.length; i += 1) {
        const pt = particles[i];
        ctx.fillRect(pt.hx, pt.hy, GRID_STEP, GRID_STEP);
      }
    };

    const sampleHeading = () => {
      if (disposed) return;
      const fontSize = getFontSize();
      currentFontSize = fontSize;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      const fontSpec = `700 ${fontSize}px "Cabinet Grotesk", -apple-system, BlinkMacSystemFont, sans-serif`;
      const tracking = -0.028 * fontSize;

      const measureCanvas = document.createElement('canvas');
      const mCtx = measureCanvas.getContext('2d');
      if (!mCtx) return;
      mCtx.font = fontSpec;
      mCtx.textBaseline = 'alphabetic';

      const metrics = measureTrackedText(mCtx, text, tracking);
      const safeAscent = Math.max(metrics.maxAscent, Math.round(fontSize * 0.72));
      const safeDescent = Math.max(metrics.maxDescent, Math.round(fontSize * 0.22));
      const textW = Math.ceil(metrics.width) + 2;
      const textH = Math.ceil(safeAscent + safeDescent) + 2;

      canvasW = textW + PAD_X * 2;
      canvasH = textH + PAD_Y * 2;

      canvas.width = Math.floor(canvasW * dpr);
      canvas.height = Math.floor(canvasH * dpr);
      canvas.style.width = `${canvasW}px`;
      canvas.style.height = `${canvasH}px`;
      canvas.style.margin = `${-PAD_Y}px ${-PAD_X}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const ow = Math.ceil(textW * SAMPLE_SCALE);
      const oh = Math.ceil(textH * SAMPLE_SCALE);
      const off = document.createElement('canvas');
      off.width = ow;
      off.height = oh;
      const oCtx = off.getContext('2d');
      if (!oCtx) return;

      oCtx.scale(SAMPLE_SCALE, SAMPLE_SCALE);
      oCtx.font = fontSpec;
      oCtx.textBaseline = 'alphabetic';
      oCtx.fillStyle = INK_COLOR;

      const originX = -metrics.minLeft + 1;
      const baselineY = safeAscent + 1;
      for (let i = 0; i < metrics.glyphs.length; i += 1) {
        const g = metrics.glyphs[i];
        oCtx.fillText(g.ch, originX + g.x, baselineY);
      }

      const scan = oCtx.getImageData(0, 0, ow, oh).data;
      const nextParticles = [];
      let seedIdx = 1;

      for (let y = 0; y < textH; y += GRID_STEP) {
        const sy = Math.min(oh - 1, Math.round(y * SAMPLE_SCALE));
        const rowOffset = sy * ow;
        for (let x = 0; x < textW; x += GRID_STEP) {
          const sx = Math.min(ow - 1, Math.round(x * SAMPLE_SCALE));
          const alpha = scan[(rowOffset + sx) * 4 + 3];
          if (alpha > 64) {
            const hx = PAD_X + x;
            const hy = PAD_Y + y;
            const r1 = seededRand(seedIdx * 3.17 + 1);
            const r2 = seededRand(seedIdx * 7.13 + 2);
            seedIdx += 1;
            nextParticles.push({
              hx,
              hy,
              x: hx,
              y: hy,
              vx: 0,
              vy: 0,
              hot: 0,
              phase: r1 * Math.PI * 2,
              isTerra: r2 > 0.42,
            });
          }
        }
      }

      particles = nextParticles;
      if (prefersReduced) {
        drawStatic();
      }
    };

    sampleHeading();

    const refreshWithFonts = () => {
      if (disposed) return;
      const fontSize = getFontSize();
      const loadSpec = `700 ${fontSize}px "Cabinet Grotesk"`;
      if (document.fonts?.load) {
        document.fonts
          .load(loadSpec)
          .then(() => {
            if (!disposed) sampleHeading();
          })
          .catch(() => {});
      }
      if (document.fonts?.ready) {
        document.fonts.ready.then(() => {
          if (!disposed) sampleHeading();
        });
      }
    };
    refreshWithFonts();

    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      if (!pointer.active) {
        pointer.prevClientX = e.clientX;
        pointer.prevClientY = e.clientY;
        pointer.vx = 0;
        pointer.vy = 0;
      } else {
        pointer.vx = clamp(e.clientX - pointer.prevClientX, -28, 28);
        pointer.vy = clamp(e.clientY - pointer.prevClientY, -28, 28);
        pointer.prevClientX = e.clientX;
        pointer.prevClientY = e.clientY;
      }
      pointer.clientX = e.clientX;
      pointer.clientY = e.clientY;
      pointer.active = true;
      pointer.lastMoveTs = performance.now();
    };

    const onPointerLeave = () => {
      pointer.active = false;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    const onPointerDown = (e) => {
      if (prefersReduced) return;
      const rect = canvas.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      if (lx < 0 || lx > canvasW || ly < 0 || ly > canvasH) return;

      const blastR = REPEL_RADIUS * 1.35;
      const blastRSq = blastR * blastR;
      for (let i = 0; i < particles.length; i += 1) {
        const pt = particles[i];
        const dx = pt.x - lx;
        const dy = pt.y - ly;
        const dSq = dx * dx + dy * dy;
        if (dSq < blastRSq && dSq > 0.04) {
          const d = Math.sqrt(dSq);
          const u = d / blastR;
          const imp = (1 - u) * (1 - u) * 7.8;
          pt.vx += (dx / d) * imp;
          pt.vy += (dy / d) * imp;
          pt.hot = Math.min(1, pt.hot + (1 - u) * 0.92);
        }
      }
    };

    const onResize = () => {
      const nextFontSize = getFontSize();
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (nextFontSize !== currentFontSize || nextDpr !== dpr) {
        sampleHeading();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    let lastTs = 0;
    const radSq = REPEL_RADIUS * REPEL_RADIUS;
    const inkBatch = [];
    const terraBatch = [];
    const butterBatch = [];

    const render = (ts) => {
      if (disposed) return;
      rafId = requestAnimationFrame(render);

      const dt = lastTs ? clamp((ts - lastTs) / 16.667, 0.25, 2.0) : 1;
      lastTs = ts;

      const rect = canvas.getBoundingClientRect();
      const isMoving = pointer.active && ts - pointer.lastMoveTs < 140;
      const localX = pointer.clientX - rect.left;
      const localY = pointer.clientY - rect.top;
      const nearHeading =
        pointer.active &&
        localX > -REPEL_RADIUS &&
        localX < canvasW + REPEL_RADIUS &&
        localY > -REPEL_RADIUS &&
        localY < canvasH + REPEL_RADIUS;

      const damp = Math.pow(0.8, dt);
      inkBatch.length = 0;
      terraBatch.length = 0;
      butterBatch.length = 0;

      for (let i = 0; i < particles.length; i += 1) {
        const pt = particles[i];
        const bx = Math.sin(ts * 0.0014 + pt.phase) * 0.22;
        const by = Math.cos(ts * 0.0011 + pt.phase * 1.3) * 0.22;

        if (nearHeading) {
          const dx = pt.x - localX;
          const dy = pt.y - localY;
          const dSq = dx * dx + dy * dy;
          if (dSq < radSq && dSq > 0.04) {
            const d = Math.sqrt(dSq);
            const u = 1 - d / REPEL_RADIUS;
            const force = u * u * 1.65 * dt;
            pt.vx += (dx / d) * force;
            pt.vy += (dy / d) * force;
            if (isMoving) {
              pt.vx += pointer.vx * u * 0.065 * dt;
              pt.vy += pointer.vy * u * 0.065 * dt;
            }
            pt.hot = Math.min(1, pt.hot + u * 0.32 * dt);
          }
        }

        pt.vx += (pt.hx + bx - pt.x) * 0.095 * dt;
        pt.vy += (pt.hy + by - pt.y) * 0.095 * dt;
        pt.vx *= damp;
        pt.vy *= damp;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.hot = Math.max(0, pt.hot - 0.042 * dt);

        if (pt.hot >= 0.22) {
          if (pt.isTerra) terraBatch.push(pt.x, pt.y);
          else butterBatch.push(pt.x, pt.y);
        } else {
          inkBatch.push(pt.x, pt.y);
        }
      }

      if (!isMoving) {
        pointer.vx *= 0.8;
        pointer.vy *= 0.8;
      }

      ctx.clearRect(0, 0, canvasW, canvasH);

      ctx.fillStyle = INK_COLOR;
      for (let i = 0; i < inkBatch.length; i += 2) {
        ctx.fillRect(inkBatch[i], inkBatch[i + 1], GRID_STEP, GRID_STEP);
      }

      if (terraBatch.length) {
        ctx.fillStyle = TERRA_COLOR;
        for (let i = 0; i < terraBatch.length; i += 2) {
          ctx.fillRect(terraBatch[i], terraBatch[i + 1], GRID_STEP, GRID_STEP);
        }
      }

      if (butterBatch.length) {
        ctx.fillStyle = BUTTER_COLOR;
        for (let i = 0; i < butterBatch.length; i += 2) {
          ctx.fillRect(butterBatch[i], butterBatch[i + 1], GRID_STEP, GRID_STEP);
        }
      }
    };

    if (!prefersReduced) {
      rafId = requestAnimationFrame(render);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
    };
  }, [text]);

  return (
    <div className={`px-heading px-heading--${align} ${className}`.trim()}>
      <h1 id={id} className="sr-only">
        {text}
      </h1>
      <canvas ref={canvasRef} className="px-heading-canvas" aria-hidden="true" />
    </div>
  );
}
