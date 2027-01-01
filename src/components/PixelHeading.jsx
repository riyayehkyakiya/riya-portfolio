import { useEffect, useRef } from 'react';

const SAMPLE_SCALE = 2;
const GRID_STEP = 1.25;
const PAD_X = 28;
const PAD_Y = 22;
const REPEL_RADIUS = 68;
const INK_COLOR = '#141413';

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

function wrapTrackedLines(ctx, text, tracking, maxW) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= 1) return [text];
  if (measureTrackedText(ctx, text, tracking).width <= maxW) return [text];

  const lines = [];
  let current = words[0];
  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (measureTrackedText(ctx, candidate, tracking).width <= maxW) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

/**
 * Interactive movable micro-pixel page heading matching the Hero particle craft.
 * Renders a screen-reader `<h1>` alongside a Canvas2D particle field sampled in
 * Cabinet Grotesk 700 (#141413) with pointer-repel spring physics.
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
    let currentAvailW = 0;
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

    const getFontSize = () => {
      const vw = window.innerWidth;
      if (vw < 640) return Math.round(clamp(vw * 0.072, 26, 36));
      if (vw < 1024) return Math.round(clamp(vw * 0.044, 34, 44));
      return Math.round(clamp(vw * 0.036, 38, 52));
    };

    const getAvailW = () => {
      const vw = window.innerWidth;
      const parentW =
        canvas.parentElement?.parentElement?.clientWidth ||
        canvas.parentElement?.clientWidth ||
        vw;
      return Math.max(200, Math.min(parentW, vw - 36));
    };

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
      const vw = window.innerWidth;
      const padX = vw < 640 ? 12 : PAD_X;
      const padY = vw < 640 ? 14 : PAD_Y;
      const availW = getAvailW();
      let fontSize = getFontSize();
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      const measureCanvas = document.createElement('canvas');
      const mCtx = measureCanvas.getContext('2d');
      if (!mCtx) return;

      let tracking = -0.028 * fontSize;
      let fontSpec = `700 ${fontSize}px "Cabinet Grotesk", -apple-system, BlinkMacSystemFont, sans-serif`;
      mCtx.font = fontSpec;
      mCtx.textBaseline = 'alphabetic';

      let lines = wrapTrackedLines(mCtx, text, tracking, availW);
      let lineMetrics = lines.map((line) => measureTrackedText(mCtx, line, tracking));
      let widest = Math.max(...lineMetrics.map((m) => m.width));

      if (widest > availW && fontSize > 20) {
        fontSize = Math.max(20, Math.floor(fontSize * (availW / widest)));
        tracking = -0.028 * fontSize;
        fontSpec = `700 ${fontSize}px "Cabinet Grotesk", -apple-system, BlinkMacSystemFont, sans-serif`;
        mCtx.font = fontSpec;
        lines = wrapTrackedLines(mCtx, text, tracking, availW);
        lineMetrics = lines.map((line) => measureTrackedText(mCtx, line, tracking));
        widest = Math.max(...lineMetrics.map((m) => m.width));
      }

      currentFontSize = fontSize;
      currentAvailW = availW;

      const firstMetrics = lineMetrics[0];
      const lastMetrics = lineMetrics[lineMetrics.length - 1];
      const safeAscent = Math.max(firstMetrics.maxAscent, Math.round(fontSize * 0.72));
      const safeDescent = Math.max(lastMetrics.maxDescent, Math.round(fontSize * 0.22));
      const lineHeight = Math.round(fontSize * 1.14);
      const textW = Math.ceil(widest) + 2;
      const textH =
        Math.ceil(safeAscent + (lines.length - 1) * lineHeight + safeDescent) + 2;

      canvasW = textW + padX * 2;
      canvasH = textH + padY * 2;

      canvas.width = Math.floor(canvasW * dpr);
      canvas.height = Math.floor(canvasH * dpr);
      canvas.style.width = `${canvasW}px`;
      canvas.style.height = `${canvasH}px`;
      canvas.style.margin = `${-padY}px ${-padX}px`;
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

      for (let l = 0; l < lines.length; l += 1) {
        const m = lineMetrics[l];
        const lineOffsetX = align === 'center' ? (textW - 2 - m.width) / 2 : 0;
        const originX = lineOffsetX - m.minLeft + 1;
        const baselineY = safeAscent + 1 + l * lineHeight;
        for (let i = 0; i < m.glyphs.length; i += 1) {
          const g = m.glyphs[i];
          oCtx.fillText(g.ch, originX + g.x, baselineY);
        }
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
          if (alpha > 40) {
            const hx = PAD_X + x;
            const hy = PAD_Y + y;
            const r1 = seededRand(seedIdx * 3.17 + 1);
            seedIdx += 1;
            nextParticles.push({
              hx,
              hy,
              x: hx,
              y: hy,
              vx: 0,
              vy: 0,
              phase: r1 * Math.PI * 2,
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
        }
      }
    };

    const onResize = () => {
      const nextFontSize = getFontSize();
      const nextAvailW = getAvailW();
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (
        nextFontSize !== currentFontSize ||
        Math.abs(nextAvailW - currentAvailW) > 12 ||
        nextDpr !== dpr
      ) {
        sampleHeading();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    let lastTs = 0;
    const radSq = REPEL_RADIUS * REPEL_RADIUS;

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
      ctx.clearRect(0, 0, canvasW, canvasH);
      ctx.fillStyle = INK_COLOR;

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
          }
        }

        pt.vx += (pt.hx + bx - pt.x) * 0.095 * dt;
        pt.vy += (pt.hy + by - pt.y) * 0.095 * dt;
        pt.vx *= damp;
        pt.vy *= damp;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;

        ctx.fillRect(pt.x, pt.y, GRID_STEP, GRID_STEP);
      }

      if (!isMoving) {
        pointer.vx *= 0.8;
        pointer.vy *= 0.8;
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
