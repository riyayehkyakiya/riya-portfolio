import { useEffect, useRef, useState } from 'react';
import VikiLink from './VikiLink';

const BIRD_UP = [
  [0, 1, 1, 0, 0],
  [1, 1, 3, 1, 2],
  [0, 1, 1, 1, 0],
  [0, 1, 1, 0, 0],
  [0, 1, 0, 1, 0],
];
const BIRD_DOWN = [
  [0, 0, 1, 1, 0],
  [0, 1, 1, 3, 2],
  [1, 1, 1, 1, 0],
  [0, 1, 1, 0, 0],
  [0, 1, 0, 1, 0],
];

const GOOD_PAL = { 1: '#141413', 2: '#C85A3A', 3: '#FDFBF7' };
const SPARK_COUNT = 6;
const BEST_SCORE_KEY = 'riya-pixel-bird-best';

function readBestScore() {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    const parsed = Number.parseInt(raw || '0', 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeBestScore(val) {
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(Math.max(0, Math.floor(val))));
  } catch {
    // Ignore storage failures in restricted browsing contexts
  }
}

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

function drawSprite(ctx, x, y, facing, grid, palette, px = 3) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(facing, 1);
  for (let r = 0; r < 5; r += 1) {
    for (let c = 0; c < 5; c += 1) {
      const v = grid[r][c];
      if (!v) continue;
      ctx.fillStyle = palette[v];
      ctx.fillRect((c - 2.5) * px, (r - 2.5) * px, px, px);
    }
  }
  ctx.restore();
}

/**
 * PixelBirdGame: Act 1 landing-screen mini-game.
 * Starts calm and minimal with a tiny 5x5 pixel bird perched near the headline
 * and "PRESS SPACE TO PLAY" on the bottom-left. Collect butter and terracotta
 * sparks endlessly with mouse/trackpad or keyboard; personal best persists in localStorage.
 */
export default function PixelBirdGame() {
  const canvasRef = useRef(null);
  const hudRef = useRef(null);
  const apiRef = useRef(null);

  const [mode, setMode] = useState('perched'); // 'perched' | 'playing'
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(() => readBestScore());
  const [isTouch, setIsTouch] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(pointer: coarse)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(pointer: coarse)');
    const sync = (e) => setIsTouch(e.matches);
    setIsTouch(mq.matches);
    if (mq.addEventListener) {
      mq.addEventListener('change', sync);
      return () => mq.removeEventListener('change', sync);
    }
    return undefined;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let lastTs = 0;
    let scrollAlpha = 1;

    let gameMode = 'perched';
    let localScore = 0;
    let localBest = readBestScore();

    const pointer = { x: vw * 0.5, y: vh * 0.5, active: false };
    const keys = {};

    const getPerchPos = () => {
      const maxWidthRatio = vw < 640 ? 0.88 : 0.82;
      let sansSize = Math.round(clamp(vw * (vw < 640 ? 0.078 : 0.052), 24, 72));
      let serifSize = Math.round(sansSize * 0.98);
      const line1 = 'Where product rigor';
      const line2Pre = 'meets a ';
      const line2Acc = 'designer\u2019s eye.';

      const measure = (sSize, eSize) => {
        ctx.font = `700 ${sSize}px "Cabinet Grotesk", -apple-system, BlinkMacSystemFont, sans-serif`;
        const l1W = ctx.measureText(line1).width;
        const preW = ctx.measureText(line2Pre).width;
        ctx.font = `italic 400 ${eSize}px "Sentient", Georgia, serif`;
        const accW = ctx.measureText(line2Acc).width;
        return { l1W, l2W: preW + accW };
      };

      let m = measure(sansSize, serifSize);
      const maxAllowedW = vw * maxWidthRatio;
      const widest = Math.max(m.l1W, m.l2W);
      if (widest > maxAllowedW) {
        sansSize = Math.max(20, Math.floor(sansSize * (maxAllowedW / widest)));
        serifSize = Math.round(sansSize * 0.98);
        m = measure(sansSize, serifSize);
      }

      const lineGap = Math.round(sansSize * 1.2);
      const centerY = vh * 0.49;
      const line1Y = Math.round(centerY - lineGap * 0.5 + sansSize * 0.28);
      const line2Y = Math.round(line1Y + lineGap);
      const line2StartX = Math.round((vw - m.l2W) / 2);

      return {
        x: Math.round(line2StartX + m.l2W - 4),
        y: Math.round(line2Y - sansSize * 0.34 - 12),
      };
    };

    const initialPerch = getPerchPos();
    const bird = {
      x: initialPerch.x,
      y: initialPerch.y,
      vx: 0,
      vy: 0,
      facing: 1,
      wingPhase: 0,
      hopPhase: 0,
    };

    const trail = [];
    const pickups = [];
    const bursts = [];
    const floats = [];

    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (gameMode === 'perched') {
        const p = getPerchPos();
        bird.x = p.x;
        bird.y = p.y;
      }
    };
    resize();

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (gameMode === 'perched') {
          const p = getPerchPos();
          bird.x = p.x;
          bird.y = p.y;
        }
      });
    }

    const spawnSpark = (forceTone = null) => {
      const marginX = 64;
      const marginTop = 104;
      const marginBottom = 104;
      const cx = vw * 0.5;
      const cy = vh * 0.49;
      let px = 0;
      let py = 0;

      for (let tries = 0; tries < 24; tries += 1) {
        px = marginX + Math.random() * Math.max(40, vw - marginX * 2);
        py = marginTop + Math.random() * Math.max(40, vh - marginTop - marginBottom);

        const outsideHeadline = Math.abs(px - cx) > vw * 0.25 || Math.abs(py - cy) > 96;
        const farFromBird = Math.hypot(px - bird.x, py - bird.y) >= 56;
        const farFromOthers = pickups.every((other) => Math.hypot(px - other.x, py - other.y) >= 56);

        if ((outsideHeadline && farFromBird && farFromOthers) || tries > 18) break;
      }

      const tone = forceTone || (Math.random() < 0.65 ? 'butter' : 'terra');
      pickups.push({ x: px, y: py, tone, phase: Math.random() * Math.PI * 2 });
    };

    const startGame = () => {
      if (scrollAlpha < 0.3) return;
      gameMode = 'playing';
      localScore = 0;
      pointer.active = false;
      pickups.length = 0;
      trail.length = 0;
      bursts.length = 0;
      floats.length = 0;
      const p = getPerchPos();
      bird.x = p.x;
      bird.y = p.y;
      bird.vx = 0;
      bird.vy = -2.2;
      bird.facing = 1;
      for (let i = 0; i < SPARK_COUNT; i += 1) {
        spawnSpark(i < 4 ? 'butter' : 'terra');
      }
      setScore(0);
      setMode('playing');
    };

    const exitGame = () => {
      if (gameMode === 'perched') return;
      gameMode = 'perched';
      localScore = 0;
      pointer.active = false;
      pickups.length = 0;
      trail.length = 0;
      bursts.length = 0;
      floats.length = 0;
      const p = getPerchPos();
      bird.x = p.x;
      bird.y = p.y;
      bird.vx = 0;
      bird.vy = 0;
      bird.facing = 1;
      setScore(0);
      setMode('perched');
    };

    apiRef.current = { startGame, exitGame };

    const updateScrollAlpha = () => {
      const site = document.getElementById('siteRoot');
      if (site && site.classList.contains('is-locked')) return;
      const track = document.getElementById('scrollTrack');
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const p = clamp(-rect.top / scrollable, 0, 1);
      const t = clamp((p - 0.01) / 0.07, 0, 1);
      scrollAlpha = 1 - t * t * (3 - 2 * t);
      if (hudRef.current) {
        hudRef.current.style.opacity = scrollAlpha.toFixed(3);
        hudRef.current.style.pointerEvents = scrollAlpha > 0.25 ? 'auto' : 'none';
      }
      canvas.style.opacity = scrollAlpha.toFixed(3);
      if (scrollAlpha < 0.15 && gameMode !== 'perched') {
        exitGame();
      }
    };
    updateScrollAlpha();

    const tapStart = { x: 0, y: 0, valid: false };
    const onPointerDown = (e) => {
      if (gameMode === 'playing') {
        if (e.target?.closest?.('.pb-hud')) return;
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
        return;
      }
      if (
        gameMode === 'perched' &&
        scrollAlpha > 0.5 &&
        !document.querySelector('#siteRoot.is-shown') &&
        e.target?.closest?.('#heroSticky') &&
        !e.target?.closest?.('button, a, .rd-topbar, .pb-hud, .rd-footer, .rd-home-footer-wrap, .rd-panel, [data-cta-cursor]')
      ) {
        tapStart.x = e.clientX;
        tapStart.y = e.clientY;
        tapStart.valid = true;
      } else {
        tapStart.valid = false;
      }
    };
    const onPointerUp = (e) => {
      if (!tapStart.valid) return;
      const dx = e.clientX - tapStart.x;
      const dy = e.clientY - tapStart.y;
      tapStart.valid = false;
      if (
        gameMode === 'perched' &&
        scrollAlpha > 0.5 &&
        Math.hypot(dx, dy) < 10 &&
        !document.querySelector('#siteRoot.is-shown')
      ) {
        startGame();
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      }
    };
    const onPointerMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };
    const onKeyDown = (e) => {
      if (document.querySelector('#siteRoot.is-shown')) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      keys[e.key] = true;
      if (e.key === 'Escape' && gameMode !== 'perched') {
        exitGame();
      } else if (e.key === ' ' && scrollAlpha > 0.5 && gameMode === 'perched') {
        e.preventDefault();
        startGame();
      }
    };
    const onKeyUp = (e) => {
      keys[e.key] = false;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', updateScrollAlpha, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const frame = (ts) => {
      rafId = requestAnimationFrame(frame);
      if (scrollAlpha <= 0.01) {
        ctx.clearRect(0, 0, vw, vh);
        return;
      }
      const dt = lastTs ? clamp((ts - lastTs) / 16.667, 0.25, 2.0) : 1;
      lastTs = ts;

      ctx.clearRect(0, 0, vw, vh);

      if (gameMode === 'perched') {
        bird.hopPhase += 0.05 * dt;
        const bob = Math.abs(Math.sin(bird.hopPhase)) > 0.92 ? -3 : 0;
        drawSprite(ctx, bird.x, bird.y + bob, 1, bob < 0 ? BIRD_UP : BIRD_DOWN, GOOD_PAL);
        return;
      }

      if (gameMode === 'playing') {
        let kx = 0;
        let ky = 0;
        if (keys.ArrowLeft || keys.a || keys.A) kx -= 1;
        if (keys.ArrowRight || keys.d || keys.D) kx += 1;
        if (keys.ArrowUp || keys.w || keys.W) ky -= 1;
        if (keys.ArrowDown || keys.s || keys.S) ky += 1;

        if (kx !== 0 || ky !== 0) {
          const len = Math.hypot(kx, ky);
          bird.vx += (kx / len) * 1.1 * dt;
          bird.vy += (ky / len) * 1.1 * dt;
        } else if (pointer.active) {
          const dx = pointer.x - bird.x;
          const dy = pointer.y - bird.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 6) {
            const pull = Math.min(dist * 0.075, 7.2);
            bird.vx += ((dx / dist) * pull - bird.vx) * 0.2 * dt;
            bird.vy += ((dy / dist) * pull - bird.vy) * 0.2 * dt;
          }
        }

        bird.vx *= Math.pow(0.88, dt);
        bird.vy *= Math.pow(0.88, dt);
        bird.x = clamp(bird.x + bird.vx * dt, 16, vw - 16);
        bird.y = clamp(bird.y + bird.vy * dt, 84, vh - 72);

        if (Math.abs(bird.vx) > 0.25) bird.facing = bird.vx >= 0 ? 1 : -1;
        const speed = Math.hypot(bird.vx, bird.vy);
        bird.wingPhase += (0.12 + speed * 0.06) * dt;

        if (speed > 0.45 && Math.random() < 0.7) {
          trail.push({
            x: Math.round(bird.x - bird.facing * 6 + (Math.random() - 0.5) * 4),
            y: Math.round(bird.y + (Math.random() - 0.5) * 4),
            life: 1,
          });
        }
      }

      for (let i = trail.length - 1; i >= 0; i -= 1) {
        const tr = trail[i];
        tr.life -= 0.022 * dt;
        if (tr.life <= 0) {
          trail.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(20, 20, 19, ${(tr.life * 0.24).toFixed(3)})`;
        ctx.fillRect(tr.x, tr.y, 1.5, 1.5);
      }

      for (let i = pickups.length - 1; i >= 0; i -= 1) {
        const p = pickups[i];
        const bob = Math.sin(ts * 0.004 + p.phase) * 2.5;
        const py = p.y + bob;

        if (p.tone === 'terra') {
          ctx.fillStyle = '#C85A3A';
          ctx.fillRect(p.x - 3.5, py - 3.5, 7, 7);
          ctx.fillStyle = '#FDFBF7';
          ctx.fillRect(p.x - 2, py - 2, 2, 2);
        } else {
          ctx.fillStyle = '#FCE588';
          ctx.fillRect(p.x - 3.5, py - 3.5, 7, 7);
          ctx.strokeStyle = 'rgba(20, 20, 19, 0.34)';
          ctx.lineWidth = 1;
          ctx.strokeRect(p.x - 3.5, py - 3.5, 7, 7);
        }

        if (gameMode === 'playing' && Math.hypot(bird.x - p.x, bird.y - py) < 19) {
          pickups.splice(i, 1);
          localScore += 1;
          setScore(localScore);

          for (let k = 0; k < 8; k += 1) {
            const a = (k / 8) * Math.PI * 2 + Math.random() * 0.25;
            const spd = 1.4 + Math.random() * 1.4;
            bursts.push({
              x: p.x,
              y: py,
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd,
              life: 0.85,
              col: p.tone === 'terra' ? '#C85A3A' : '#FCE588',
              size: 2,
            });
          }

          floats.push({
            x: p.x,
            y: py - 8,
            text: '+1',
            col: p.tone === 'terra' ? '#C85A3A' : '#141413',
            life: 0.9,
          });

          if (localScore > localBest) {
            localBest = localScore;
            writeBestScore(localBest);
            setBestScore(localBest);
          }

          while (pickups.length < SPARK_COUNT) {
            spawnSpark();
          }
        }
      }

      for (let i = bursts.length - 1; i >= 0; i -= 1) {
        const b = bursts[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vx *= Math.pow(0.92, dt);
        b.vy *= Math.pow(0.92, dt);
        b.life -= 0.028 * dt;
        if (b.life <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = clamp(b.life, 0, 1);
        ctx.fillStyle = b.col;
        ctx.fillRect(b.x, b.y, b.size, b.size);
        ctx.globalAlpha = 1;
      }

      ctx.font = '700 10px "Space Mono", monospace';
      ctx.textAlign = 'center';
      for (let i = floats.length - 1; i >= 0; i -= 1) {
        const f = floats[i];
        f.y -= 0.65 * dt;
        f.life -= 0.024 * dt;
        if (f.life <= 0) {
          floats.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = clamp(f.life, 0, 1);
        ctx.fillStyle = f.col;
        ctx.fillText(f.text, f.x, f.y);
        ctx.globalAlpha = 1;
      }

      if (gameMode === 'playing') {
        drawSprite(
          ctx,
          bird.x,
          bird.y,
          bird.facing,
          Math.sin(bird.wingPhase) > 0 ? BIRD_UP : BIRD_DOWN,
          GOOD_PAL
        );
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', updateScrollAlpha);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className={`pb-game-canvas ${mode === 'playing' && isTouch ? 'pb-game-canvas--interactive' : ''}`.trim()}
        aria-hidden="true"
      />

      <div ref={hudRef} className="pb-hud">
        {mode === 'perched' ? (
          <div className="pb-perched-bar">
            <VikiLink
              label={isTouch ? 'TAP TO PLAY' : 'PRESS SPACE TO PLAY'}
              srLabel={isTouch ? 'Tap to play Pixel Bird' : 'Press space to play Pixel Bird'}
              onClick={() => apiRef.current?.startGame()}
            />
            {bestScore > 0 && (
              <span className="pb-best-inline" aria-label={`Personal best score ${bestScore}`}>
                <span className="pb-best-sep" aria-hidden="true">
                  ·
                </span>
                BEST <span className="pb-score-num">{String(bestScore).padStart(2, '0')}</span>
              </span>
            )}
          </div>
        ) : (
          <div className="pb-active-bar">
            <div className="pb-score-box">
              <span>
                SPARKS <span className="pb-score-num">{String(score).padStart(2, '0')}</span>
              </span>
              {bestScore > 0 && (
                <span className="pb-best-tag">
                  BEST <span className="pb-score-num">{String(bestScore).padStart(2, '0')}</span>
                </span>
              )}
              <span className="pb-controls-hint">{isTouch ? 'tap / drag' : 'mouse / wasd'}</span>
            </div>

            <button
              type="button"
              className="pb-btn"
              data-cta-cursor=""
              onClick={() => apiRef.current?.exitGame()}
            >
              {isTouch ? 'exit' : 'esc · exit'}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
