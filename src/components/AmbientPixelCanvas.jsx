import { useEffect, useRef } from 'react';

const BAYER4 = [
  [0 / 16, 8 / 16, 2 / 16, 10 / 16],
  [12 / 16, 4 / 16, 14 / 16, 6 / 16],
  [3 / 16, 11 / 16, 1 / 16, 9 / 16],
  [15 / 16, 7 / 16, 13 / 16, 5 / 16],
];

/**
 * Full-viewport living Propagande-style micro-dot halftone wave canvas.
 * Runs behind ALL sections (Hero, Work, Practice, About, Footer) on warm paper (#FDFBF7)
 * so the moving pixel field flows seamlessly down the entire portfolio.
 */
export default function AmbientPixelCanvas({ subtle = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;

    const pointer = { x: vw * 0.5, y: vh * 0.5, active: false };
    let smoothScrollNorm = window.scrollY / Math.max(1, vh);

    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const onMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseleave', onLeave, { passive: true });

    const stoneColor = subtle ? 'rgba(166, 156, 140, 0.18)' : 'rgba(166, 156, 140, 0.28)';
    const terraColor = subtle ? 'rgba(200, 90, 58, 0.11)' : 'rgba(200, 90, 58, 0.17)';

    const drawFrame = (ts) => {
      const targetScroll = window.scrollY / Math.max(1, vh);
      smoothScrollNorm += (targetScroll - smoothScrollNorm) * 0.12;

      ctx.fillStyle = '#FDFBF7';
      ctx.fillRect(0, 0, vw, vh);

      // Gentle time + scroll phase so moving pixels respond fluidly across Hero, Work, Process & About
      const t = ts * 0.00048 + smoothScrollNorm * 0.85;
      const cell = vw < 640 ? 8 : 7;
      const cols = Math.ceil(vw / cell);
      const rows = Math.ceil(vh / cell);
      const mx = pointer.active ? pointer.x / Math.max(1, vw) - 0.5 : 0;
      const my = pointer.active ? pointer.y / Math.max(1, vh) - 0.5 : 0;

      const curve1X = new Float32Array(cols);
      for (let gx = 0; gx < cols; gx++) {
        const nx = gx / cols;
        curve1X[gx] = 0.54 + 0.18 * Math.sin(nx * 3.1 - t + mx * 1.4) + (nx - 0.5) * 0.22;
      }

      const curve2Y = new Float32Array(rows);
      for (let gy = 0; gy < rows; gy++) {
        const ny = gy / rows;
        curve2Y[gy] = 0.48 + 0.15 * Math.cos(ny * 2.9 + t * 0.8 + my * 1.4) - (ny - 0.5) * 0.36;
      }

      const stoneXY = [];
      const terraXY = [];

      for (let gy = 0; gy < rows; gy++) {
        const ny = gy / rows;
        const c2 = curve2Y[gy];
        const bRow = BAYER4[gy & 3];
        for (let gx = 0; gx < cols; gx++) {
          const d1 = ny - curve1X[gx];
          const band1 = d1 * d1 < 0.062 ? Math.exp(-(d1 * d1) / 0.019) : 0;
          const d2 = gx / cols - c2;
          const band2 = d2 * d2 < 0.052 ? Math.exp(-(d2 * d2) / 0.016) * 0.72 : 0;
          const intensity = band1 + band2 * 0.64;
          if (intensity < 0.14) continue;
          if (intensity > bRow[gx & 3] * 0.94) {
            if (intensity > 0.78) {
              terraXY.push(gx * cell, gy * cell);
            } else {
              stoneXY.push(gx * cell, gy * cell);
            }
          }
        }
      }

      ctx.fillStyle = stoneColor;
      for (let i = 0; i < stoneXY.length; i += 2) {
        ctx.fillRect(Math.round(stoneXY[i]), Math.round(stoneXY[i + 1]), 1, 1);
      }

      ctx.fillStyle = terraColor;
      for (let i = 0; i < terraXY.length; i += 2) {
        ctx.fillRect(Math.round(terraXY[i]), Math.round(terraXY[i + 1]), 1, 1);
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, [subtle]);

  return (
    <div className="rd-ambient-bg" aria-hidden="true">
      <canvas ref={canvasRef} className="rd-ambient-canvas" />
    </div>
  );
}
