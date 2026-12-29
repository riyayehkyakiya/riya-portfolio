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
const HAWK_UP = [
  [1, 0, 2, 1, 0],
  [0, 1, 3, 1, 2],
  [1, 1, 1, 1, 2],
  [0, 1, 1, 0, 0],
  [1, 0, 1, 0, 0],
];
const HAWK_DOWN = [
  [0, 0, 2, 1, 0],
  [0, 1, 3, 1, 2],
  [1, 1, 1, 1, 2],
  [1, 1, 1, 0, 0],
  [0, 1, 0, 1, 0],
];
const SNARE_GRID = [
  [2, 0, 0, 0, 2],
  [0, 1, 3, 1, 0],
  [0, 3, 2, 3, 0],
  [0, 1, 3, 1, 0],
  [2, 0, 0, 0, 2],
];

const GOOD_PAL = { 1: '#141413', 2: '#C85A3A', 3: '#FDFBF7' };
const BAD_PAL = { 1: '#C85A3A', 2: '#141413', 3: '#FCE588' };
const SNARE_PAL = { 1: '#141413', 2: '#C85A3A', 3: '#FCE588' };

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
 * PixelBirdGame — Act 1 landing-screen mini-game.
 * Starts dormant with a tiny 5x5 pixel bird perched near the headline and
 * "press space to play pixel bird" on the bottom-left. Automatically fades
 * away when the user scrolls past Act 1.
 */
export default function PixelBirdGame() {
  const canvasRef = useRef(null);
  const hudRef = useRef(null);
  const apiRef = useRef(null);

  const [mode, setMode] = useState('perched'); // 'perched' | 'playing' | 'gameover'
  const [hudState, setHudState] = useState({
    score: 0,
    best: 0,
    activeHawks: 0,
    waveClearLeft: 0,
    nextWaveScore: 5,
  });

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
    let score = 0;
    let bestScore = 0;
    let nextWaveScore = 5;
    let waveActive = false;
    let waveClearLeft = 0;
    let lastSnareAt = 0;

    const pointer = { x: vw * 0.5, y: vh * 0.5, active: false };
    const keys = {};

    const getPerchPos = () => {
      const maxWidthRatio = vw < 640 ? 0.9 : 0.82;
      let sansSize = Math.round(clamp(vw * 0.052, 24, 72));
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

    const badBirds = [];
    const snares = [];
    const trail = [];
    const pickups = [];
    const bursts = [];
    const floats = [];

    const syncUI = () => {
      const activeHawks = badBirds.filter((b) => !b.fleeing).length;
      setHudState({
        score,
        best: bestScore,
        activeHawks,
        waveClearLeft,
        nextWaveScore,
      });
    };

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

    const spawnPickup = (forceType = null) => {
      const marginX = 64;
      const marginTop = 104;
      const marginBottom = 96;
      const cx = vw * 0.5;
      const cy = vh * 0.49;
      let px = 0;
      let py = 0;
      for (let tries = 0; tries < 20; tries += 1) {
        px = marginX + Math.random() * Math.max(40, vw - marginX * 2);
        py = marginTop + Math.random() * Math.max(40, vh - marginTop - marginBottom);
        if (Math.abs(px - cx) > vw * 0.24 || Math.abs(py - cy) > 95 || tries > 14) break;
      }
      const r = Math.random();
      const type = forceType || (r < 0.2 ? 'prism' : r < 0.52 ? 'ember' : 'spark');
      pickups.push({ x: px, y: py, type, phase: Math.random() * Math.PI * 2 });
    };

    const spawnHawkWave = (count) => {
      waveActive = true;
      waveClearLeft = 2;
      const corners = [
        { x: 24, y: 96 },
        { x: vw - 24, y: 96 },
        { x: 24, y: vh - 86 },
        { x: vw - 24, y: vh - 86 },
      ];
      corners.sort(
        (a, b) => Math.hypot(b.x - bird.x, b.y - bird.y) - Math.hypot(a.x - bird.x, a.y - bird.y)
      );
      for (let i = 0; i < count; i += 1) {
        const spot = corners[i % corners.length];
        badBirds.push({
          x: spot.x + (Math.random() - 0.5) * 24,
          y: spot.y + (Math.random() - 0.5) * 24,
          vx: 0,
          vy: 0,
          facing: spot.x < bird.x ? 1 : -1,
          wingPhase: Math.random() * 6,
          speed: 2.3 + Math.min(1.0, count * 0.16),
          fleeing: false,
        });
      }
      floats.push({
        x: bird.x,
        y: bird.y - 24,
        text: `! ${count} ${count === 1 ? 'hawk' : 'hawks'}`,
        col: '#C85A3A',
        life: 1.25,
      });
    };

    const clearActiveWave = (reasonText) => {
      waveActive = false;
      waveClearLeft = 0;
      for (const b of badBirds) b.fleeing = true;
      floats.push({ x: bird.x, y: bird.y - 24, text: reasonText, col: '#141413', life: 1.15 });
    };

    const triggerPrismBurst = (cx, cy, pushEnemies = true) => {
      window.dispatchEvent(new CustomEvent('riya-pixel-burst', { detail: { x: cx, y: cy } }));
      if (pushEnemies) {
        for (const b of badBirds) {
          const dx = b.x - cx;
          const dy = b.y - cy;
          const d = Math.hypot(dx, dy);
          if (d < 220 && d > 0.1) {
            const push = (1 - d / 220) * 9;
            b.vx += (dx / d) * push;
            b.vy += (dy / d) * push;
          }
        }
      }
      for (let k = 0; k < 18; k += 1) {
        const ang = (k / 18) * Math.PI * 2 + Math.random() * 0.25;
        const spd = 1.6 + Math.random() * 3.4;
        bursts.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 1,
          col: k % 2 === 0 ? '#C85A3A' : '#FCE588',
          size: k % 3 === 0 ? 3 : 2,
        });
      }
    };

    const dropSnare = () => {
      if (gameMode !== 'playing') return;
      const now = performance.now();
      if (now - lastSnareAt < 1200) return;
      lastSnareAt = now;
      if (snares.length >= 2) snares.shift();
      const sx = clamp(bird.x - bird.facing * 12, 24, vw - 24);
      const sy = clamp(bird.y, 92, vh - 80);
      snares.push({ x: sx, y: sy, born: now, ttl: 6500 });
      floats.push({ x: sx, y: sy - 10, text: 'snare', col: '#141413', life: 0.7 });
    };

    const startGame = () => {
      if (scrollAlpha < 0.3) return;
      gameMode = 'playing';
      score = 0;
      nextWaveScore = 5;
      waveActive = false;
      waveClearLeft = 0;
      lastSnareAt = 0;
      badBirds.length = 0;
      snares.length = 0;
      pickups.length = 0;
      trail.length = 0;
      bursts.length = 0;
      floats.length = 0;
      const p = getPerchPos();
      bird.x = p.x;
      bird.y = p.y;
      bird.vx = 0;
      bird.vy = 0;
      for (let i = 0; i < 6; i += 1) spawnPickup(i === 2 ? 'prism' : null);
      setMode('playing');
      syncUI();
    };

    const exitGame = () => {
      if (gameMode === 'perched') return;
      gameMode = 'perched';
      badBirds.length = 0;
      snares.length = 0;
      pickups.length = 0;
      trail.length = 0;
      bursts.length = 0;
      floats.length = 0;
      const p = getPerchPos();
      bird.x = p.x;
      bird.y = p.y;
      bird.vx = 0;
      bird.vy = 0;
      setMode('perched');
      syncUI();
    };

    const triggerGameOver = () => {
      gameMode = 'gameover';
      bestScore = Math.max(bestScore, score);
      triggerPrismBurst(bird.x, bird.y, false);
      setMode('gameover');
      syncUI();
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
      } else if (e.key === ' ' && scrollAlpha > 0.5 && (gameMode === 'perched' || gameMode === 'gameover')) {
        e.preventDefault();
        startGame();
      } else if ((e.key === 'k' || e.key === 'K') && gameMode === 'playing') {
        dropSnare();
      }
    };
    const onKeyUp = (e) => {
      keys[e.key] = false;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', updateScrollAlpha, { passive: true });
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
          bird.vx += (kx / len) * 1.05 * dt;
          bird.vy += (ky / len) * 1.05 * dt;
        } else if (pointer.active) {
          const dx = pointer.x - bird.x;
          const dy = pointer.y - bird.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 6) {
            const pull = Math.min(dist * 0.065, 6.4);
            bird.vx += ((dx / dist) * pull - bird.vx) * 0.18 * dt;
            bird.vy += ((dy / dist) * pull - bird.vy) * 0.18 * dt;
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
        ctx.fillStyle = `rgba(20, 20, 19, ${(tr.life * 0.26).toFixed(3)})`;
        ctx.fillRect(tr.x, tr.y, 1.5, 1.5);
      }

      for (let i = snares.length - 1; i >= 0; i -= 1) {
        const s = snares[i];
        const age = ts - s.born;
        if (age > s.ttl) {
          snares.splice(i, 1);
          continue;
        }
        const blink = age > s.ttl - 1200 ? (Math.floor(age / 120) % 2 === 0 ? 1 : 0.35) : 1;
        ctx.globalAlpha = blink;
        drawSprite(ctx, s.x, s.y, 1, SNARE_GRID, SNARE_PAL, 2.5);
        ctx.globalAlpha = 1;
      }

      for (let i = pickups.length - 1; i >= 0; i -= 1) {
        const p = pickups[i];
        const bob = Math.sin(ts * 0.004 + p.phase) * 2.5;
        const py = p.y + bob;

        if (p.type === 'prism') {
          const jx = Math.sin(ts * 0.02 + p.phase) * 1.4;
          ctx.fillStyle = '#FCE588';
          ctx.fillRect(p.x - 5 + jx, py - 5, 10, 10);
          ctx.fillStyle = '#141413';
          ctx.fillRect(p.x - 3, py - 3, 6, 6);
          ctx.fillStyle = '#C85A3A';
          ctx.fillRect(p.x + 2, py - 4, 2, 2);
        } else {
          ctx.fillStyle = p.type === 'ember' ? '#C85A3A' : '#FCE588';
          ctx.fillRect(p.x - 3.5, py - 3.5, 7, 7);
          if (p.type === 'spark') {
            ctx.strokeStyle = 'rgba(20, 20, 19, 0.35)';
            ctx.lineWidth = 1;
            ctx.strokeRect(p.x - 3.5, py - 3.5, 7, 7);
          }
        }

        if (gameMode === 'playing' && Math.hypot(bird.x - p.x, bird.y - py) < 18) {
          pickups.splice(i, 1);
          const ptsVal = p.type === 'prism' ? 3 : p.type === 'ember' ? 2 : 1;
          score += ptsVal;

          if (waveActive) {
            waveClearLeft = Math.max(0, waveClearLeft - ptsVal);
            if (waveClearLeft === 0) clearActiveWave('wave cleared!');
          }
          if (!waveActive && score >= nextWaveScore) {
            const waveCount = Math.floor(nextWaveScore / 5);
            nextWaveScore += 5;
            spawnHawkWave(waveCount);
          }
          syncUI();

          if (p.type === 'prism') {
            triggerPrismBurst(p.x, py, true);
            floats.push({ x: p.x, y: py - 8, text: 'prism +3!', col: '#C85A3A', life: 1 });
          } else {
            for (let k = 0; k < 6; k += 1) {
              const a = (k / 6) * Math.PI * 2;
              bursts.push({
                x: p.x,
                y: py,
                vx: Math.cos(a) * 1.6,
                vy: Math.sin(a) * 1.6,
                life: 0.8,
                col: p.type === 'ember' ? '#C85A3A' : '#FCE588',
                size: 2,
              });
            }
            floats.push({
              x: p.x,
              y: py - 8,
              text: p.type === 'ember' ? '+2' : '+1',
              col: p.type === 'ember' ? '#C85A3A' : '#141413',
              life: 0.9,
            });
          }
          if (pickups.length < 6) spawnPickup();
        }
      }

      for (let i = badBirds.length - 1; i >= 0; i -= 1) {
        const b = badBirds[i];
        if (b.fleeing) {
          const fx = b.x < vw * 0.5 ? -5.5 : 5.5;
          const fy = b.y < vh * 0.5 ? -3.5 : 3.5;
          b.vx += (fx - b.vx) * 0.1 * dt;
          b.vy += (fy - b.vy) * 0.1 * dt;
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.facing = b.vx >= 0 ? 1 : -1;
          b.wingPhase += 0.3 * dt;
          if (b.x < -30 || b.x > vw + 30 || b.y < -30 || b.y > vh + 30) {
            badBirds.splice(i, 1);
            continue;
          }
        } else if (gameMode === 'playing') {
          const dx = bird.x - b.x;
          const dy = bird.y - b.y;
          const dist = Math.hypot(dx, dy) || 1;
          let ax = (dx / dist) * b.speed;
          let ay = (dy / dist) * b.speed;

          for (let j = 0; j < badBirds.length; j += 1) {
            if (i === j || badBirds[j].fleeing) continue;
            const sx = b.x - badBirds[j].x;
            const sy = b.y - badBirds[j].y;
            const sd = Math.hypot(sx, sy);
            if (sd < 46 && sd > 0.1) {
              ax += (sx / sd) * 1.4;
              ay += (sy / sd) * 1.4;
            }
          }

          b.vx += (ax - b.vx) * 0.08 * dt;
          b.vy += (ay - b.vy) * 0.08 * dt;
          b.x = clamp(b.x + b.vx * dt, 16, vw - 16);
          b.y = clamp(b.y + b.vy * dt, 84, vh - 72);
          if (Math.abs(b.vx) > 0.2) b.facing = b.vx >= 0 ? 1 : -1;
          b.wingPhase += 0.22 * dt;

          let killed = false;
          for (let sIdx = snares.length - 1; sIdx >= 0; sIdx -= 1) {
            const s = snares[sIdx];
            if (Math.hypot(b.x - s.x, b.y - s.y) < 18) {
              snares.splice(sIdx, 1);
              badBirds.splice(i, 1);
              killed = true;
              for (let k = 0; k < 14; k += 1) {
                const ang = (k / 14) * Math.PI * 2;
                const spd = 1.8 + Math.random() * 2.8;
                bursts.push({
                  x: b.x,
                  y: b.y,
                  vx: Math.cos(ang) * spd,
                  vy: Math.sin(ang) * spd,
                  life: 0.95,
                  col: k % 2 === 0 ? '#C85A3A' : '#141413',
                  size: 2.5,
                });
              }
              floats.push({ x: b.x, y: b.y - 10, text: 'hawk ko!', col: '#C85A3A', life: 1 });
              if (badBirds.filter((x) => !x.fleeing).length === 0) {
                waveActive = false;
                waveClearLeft = 0;
              }
              syncUI();
              break;
            }
          }
          if (killed) continue;

          if (Math.hypot(bird.x - b.x, bird.y - b.y) < 14) {
            triggerGameOver();
          }
        }
        drawSprite(ctx, b.x, b.y, b.facing, Math.sin(b.wingPhase) > 0 ? HAWK_UP : HAWK_DOWN, BAD_PAL);
      }

      for (let i = bursts.length - 1; i >= 0; i -= 1) {
        const b = bursts[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vx *= Math.pow(0.92, dt);
        b.vy *= Math.pow(0.92, dt);
        b.life -= 0.03 * dt;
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
        drawSprite(ctx, bird.x, bird.y, bird.facing, Math.sin(bird.wingPhase) > 0 ? BIRD_UP : BIRD_DOWN, GOOD_PAL);
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', updateScrollAlpha);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="pb-game-canvas" aria-hidden="true" />

      {mode === 'gameover' && (
        <div className="pb-gameover" role="status">
          <span>
            <strong>caught!</strong> · score {String(hudState.score).padStart(2, '0')} · best{' '}
            {String(hudState.best).padStart(2, '0')}
          </span>
          <button
            type="button"
            className="pb-btn pb-btn--primary"
            data-cta-cursor=""
            onClick={() => apiRef.current?.startGame()}
          >
            space · play again
          </button>
        </div>
      )}

      <div ref={hudRef} className="pb-hud">
        {mode === 'perched' ? (
          <VikiLink
            label="PRESS SPACE TO PLAY PIXEL BIRD"
            srLabel="Press space to play Pixel Bird"
            onClick={() => apiRef.current?.startGame()}
          />
        ) : (
          <div className="pb-active-bar">
            <div className="pb-score-box">
              <span>
                SCORE <span className="pb-score-num">{String(hudState.score).padStart(2, '0')}</span>
              </span>
              <span className={`pb-enemy-badge ${hudState.activeHawks > 0 ? 'is-hot' : ''}`}>
                {hudState.activeHawks > 0
                  ? `${hudState.activeHawks} ${hudState.activeHawks === 1 ? 'hawk' : 'hawks'} · +${hudState.waveClearLeft} to clear`
                  : `next wave @ ${hudState.nextWaveScore}`}
              </span>
            </div>

            <span className="pb-legend">
              <span className="pb-legend-item">
                <span className="pb-sw pb-sw--spark" />
                spark +1
              </span>
              <span className="pb-legend-item">
                <span className="pb-sw pb-sw--ember" />
                ember +2
              </span>
              <span className="pb-legend-item">
                <span className="pb-sw pb-sw--prism" />
                prism +3
              </span>
              <span className="pb-legend-item">
                <span className="pb-kbd">K</span> snare
              </span>
            </span>

            <button
              type="button"
              className="pb-btn"
              data-cta-cursor=""
              onClick={() => apiRef.current?.exitGame()}
            >
              esc · exit
            </button>
          </div>
        )}
      </div>
    </>
  );
}
