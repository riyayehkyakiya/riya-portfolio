import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import { portfolioData } from '../data/portfolio';
import PixelHeading from './PixelHeading';
import VikiLink from './VikiLink';
import '../styles/volumetric.css';

/* ============================================================================
   0. GLSL ES1 ROOM SHADER — Gradients + Linear Fog + 3D Surface-Anchored Pixels
   (Separate 3D fields for curved walls, floor, and ceiling; behind exhibits)
   ============================================================================ */
const ROOM_VERT = `
varying vec2 vUv;
varying vec3 vWorldPos;
varying float vFogDepth;

void main() {
  vUv = uv;
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vWorldPos = worldPos.xyz;
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  vFogDepth = -mvPos.z;
  gl_Position = projectionMatrix * mvPos;
}
`;

const ROOM_FRAG = `
precision highp float;

varying vec2 vUv;
varying vec3 vWorldPos;
varying float vFogDepth;

uniform float uSurfaceType;
uniform float uTime;
uniform float uDpr;
uniform vec2 uViewport;
uniform vec2 uPointer;
uniform float uPointerActive;
uniform float uWalkPhase;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 evalOuterWall(float t) {
  vec3 c0 = vec3(0.9255, 0.9059, 0.8706); // #ECE7DE
  vec3 c1 = vec3(0.9529, 0.9373, 0.9059); // #F3EFE7
  vec3 c2 = vec3(0.9373, 0.9176, 0.8824); // #EFEAE1
  vec3 c3 = vec3(0.9059, 0.8824, 0.8431); // #E7E1D7
  vec3 col;
  if (t < 0.20) col = mix(c0, c1, t / 0.20);
  else if (t < 0.65) col = c1;
  else if (t < 0.88) col = mix(c1, c2, (t - 0.65) / 0.23);
  else col = mix(c2, c3, clamp((t - 0.88) / 0.12, 0.0, 1.0));

  float coveAo = 1.0 - smoothstep(0.0, 0.11, t);
  float corniceLine = 1.0 - smoothstep(0.0, 0.018, t);
  col = mix(col, vec3(0.8706, 0.8471, 0.8078), coveAo * 0.18 + corniceLine * 0.18);

  float baseAo = smoothstep(0.86, 1.0, t);
  float baseboard = smoothstep(0.972, 0.996, t);
  col = mix(col, vec3(0.8510, 0.8235, 0.7843), baseAo * 0.24);
  col = mix(col, vec3(0.7529, 0.7216, 0.6745), baseboard * 0.28);
  return col;
}

vec3 evalInnerWall(float t) {
  vec3 c0 = vec3(0.9333, 0.9137, 0.8824); // #EEE9E1
  vec3 c1 = vec3(0.9608, 0.9451, 0.9176); // #F5F1EA
  vec3 c2 = vec3(0.9451, 0.9294, 0.8941); // #F1EDE4
  vec3 c3 = vec3(0.9137, 0.8902, 0.8549); // #E9E3DA
  vec3 col;
  if (t < 0.30) col = mix(c0, c1, t / 0.30);
  else if (t < 0.80) col = mix(c1, c2, (t - 0.30) / 0.50);
  else col = mix(c2, c3, clamp((t - 0.80) / 0.20, 0.0, 1.0));

  float coveAo = 1.0 - smoothstep(0.0, 0.11, t);
  float corniceLine = 1.0 - smoothstep(0.0, 0.018, t);
  col = mix(col, vec3(0.8745, 0.8510, 0.8118), coveAo * 0.16 + corniceLine * 0.16);

  float baseAo = smoothstep(0.86, 1.0, t);
  float baseboard = smoothstep(0.972, 0.996, t);
  col = mix(col, vec3(0.8549, 0.8275, 0.7882), baseAo * 0.22);
  col = mix(col, vec3(0.7569, 0.7255, 0.6784), baseboard * 0.26);
  return col;
}

vec3 evalFloor(float rt, float angle, float fogFactor) {
  vec3 apron = vec3(0.9294, 0.9137, 0.8824);      // #EDE9E1
  vec3 pathOuter = vec3(0.9176, 0.8980, 0.8627);  // #EAE5DC
  vec3 pathCenter = vec3(0.9020, 0.8784, 0.8392); // #E6E0D6

  float inPath = smoothstep(0.075, 0.115, rt) * (1.0 - smoothstep(0.885, 0.925, rt));
  float centerWeight = 1.0 - clamp(abs(rt - 0.5) * 2.3, 0.0, 1.0);
  vec3 pathCol = mix(pathOuter, pathCenter, centerWeight * 0.65);
  vec3 col = mix(apron, pathCol, inPath);

  float detailFade = pow(1.0 - fogFactor, 1.35);

  float innerBorder = 1.0 - smoothstep(0.0, 0.007, abs(rt - 0.082));
  float outerBorder = 1.0 - smoothstep(0.0, 0.007, abs(rt - 0.918));
  float borderMask = clamp(innerBorder + outerBorder, 0.0, 1.0);
  vec3 inlayCol = vec3(0.7412, 0.7098, 0.6627);
  col = mix(col, inlayCol, borderMask * 0.42 * detailFade);

  float jointPhase = fract((angle + 3.14159265) * (72.0 / 6.2831853));
  float jointDist = min(jointPhase, 1.0 - jointPhase);
  float jointLine = 1.0 - smoothstep(0.0, 0.018, jointDist);
  float jointSpan = smoothstep(0.03, 0.085, rt) * (1.0 - smoothstep(0.915, 0.97, rt));
  col = mix(col, vec3(0.8039, 0.7765, 0.7333), jointLine * jointSpan * 0.28 * detailFade);

  float innerAo = 1.0 - smoothstep(0.0, 0.13, rt);
  float outerAo = smoothstep(0.87, 1.0, rt);
  float edgeAo = clamp(innerAo + outerAo, 0.0, 1.0);
  float edgeCrease = clamp((1.0 - smoothstep(0.0, 0.022, rt)) + smoothstep(0.978, 1.0, rt), 0.0, 1.0);
  col = mix(col, vec3(0.8431, 0.8157, 0.7725), edgeAo * 0.28);
  col = mix(col, vec3(0.7294, 0.6980, 0.6510), edgeCrease * 0.30);

  return col;
}

void main() {
  float fogFactor = smoothstep(10.0, 46.0, vFogDepth);
  float angle = atan(vWorldPos.z, vWorldPos.x);
  float rt = clamp((length(vWorldPos.xz) - 12.2) / 5.8, 0.0, 1.0);

  vec3 surfaceCol;
  if (uSurfaceType < 0.5) {
    surfaceCol = evalOuterWall(clamp(1.0 - vUv.y, 0.0, 1.0));
  } else if (uSurfaceType < 1.5) {
    surfaceCol = evalInnerWall(clamp(1.0 - vUv.y, 0.0, 1.0));
  } else if (uSurfaceType < 2.5) {
    surfaceCol = evalFloor(rt, angle, fogFactor);
  } else {
    float ceilEdge = clamp((1.0 - smoothstep(0.0, 0.12, rt)) + smoothstep(0.88, 1.0, rt), 0.0, 1.0);
    surfaceCol = mix(vec3(0.9529, 0.9373, 0.9059), vec3(0.9176, 0.8980, 0.8627), ceilEdge * 0.28);
  }

  // Soft Warm Studio cloud waves + delicate terracotta mist along architectural surfaces
  vec3 warmTerraMist = vec3(0.9255, 0.8706, 0.8392); // #ECDFD6
  float cloud = 0.5 + 0.28 * sin(angle * 5.0 - uTime * 0.14 + vWorldPos.y * 0.32)
              + 0.22 * cos(angle * 3.0 + uTime * 0.10 - rt * 2.4);
  surfaceCol = mix(surfaceCol, vec3(0.8980, 0.8745, 0.8314), smoothstep(0.45, 0.95, cloud) * 0.34);
  surfaceCol = mix(surfaceCol, warmTerraMist, smoothstep(0.66, 0.98, cloud) * 0.16);

  vec3 fogCol = vec3(0.9608, 0.9490, 0.9216); // #F5F2EB
  vec3 col = mix(surfaceCol, fogCol, fogFactor);

  // 3D World-Space Warm Studio Viki 3:5 Micro-Squares (distinct per wall, floor, ceiling)
  float depthFade = mix(1.0, 0.08, fogFactor);

  // Thin screen-space cursor dispersal wake (aspect-corrected radius 0.034)
  vec2 screenUv = gl_FragCoord.xy / max(uViewport * uDpr, vec2(1.0));
  float aspect = uViewport.x / max(uViewport.y, 1.0);
  vec2 pUv = vec2(uPointer.x + 0.5, 0.5 - uPointer.y);
  vec2 diff = (screenUv - pUv) * vec2(aspect, 1.0);
  float cursorWake = (1.0 - smoothstep(0.010, 0.034, length(diff))) * uPointerActive;

  vec2 cellIdx = vec2(0.0);
  float sqMask = 0.0;
  float surfaceAtten = 1.0;

  if (uSurfaceType < 1.5) {
    // Exact integer wrap around ring circumference 2*PI*R for zero seam at +/-PI
    float cellsAround = uSurfaceType < 0.5 ? 3132.0 : 2124.0;
    float wallCircum = uSurfaceType < 0.5 ? (6.2831853 * 18.0) : (6.2831853 * 12.2);
    float tileY = wallCircum / cellsAround;
    float uNorm = (angle + 3.14159265) / 6.2831853;
    float driftCells = (uTime * 0.16 + uWalkPhase * 0.65) / tileY;
    vec2 cellPos = vec2(uNorm * cellsAround - driftCells, vWorldPos.y / tileY);
    cellIdx = floor(cellPos);
    vec2 cellUv = fract(cellPos);
    vec2 dSq = abs(cellUv - 0.5);
    float sq = max(dSq.x, dSq.y);
    float aa = clamp(0.035 + vFogDepth * 0.010, 0.035, 0.16);
    sqMask = 1.0 - smoothstep(0.30 - aa * 0.5, 0.30 + aa * 0.5, sq);
    float hy = clamp(vWorldPos.y / 6.2, 0.0, 1.0);
    surfaceAtten = smoothstep(0.025, 0.09, hy) * (1.0 - smoothstep(0.91, 0.975, hy));
  } else if (uSurfaceType < 2.5) {
    float floorSpin = uTime * 0.008 + uWalkPhase * 0.05;
    float cs = cos(floorSpin);
    float sn = sin(floorSpin);
    vec2 floorCoord = vec2(
      vWorldPos.x * cs - vWorldPos.z * sn,
      vWorldPos.x * sn + vWorldPos.z * cs
    );
    vec2 cellPos = floorCoord / 0.044;
    cellIdx = floor(cellPos);
    vec2 cellUv = fract(cellPos);
    vec2 dSq = abs(cellUv - 0.5);
    float sq = max(dSq.x, dSq.y);
    float aa = clamp(0.040 + vFogDepth * 0.012, 0.040, 0.18);
    sqMask = 1.0 - smoothstep(0.29 - aa * 0.5, 0.29 + aa * 0.5, sq);
    surfaceAtten = smoothstep(0.03, 0.10, rt) * (1.0 - smoothstep(0.90, 0.97, rt)) * 0.92;
  } else {
    float ceilSpin = -uTime * 0.006 - uWalkPhase * 0.03;
    float cs = cos(ceilSpin);
    float sn = sin(ceilSpin);
    vec2 ceilCoord = vec2(
      vWorldPos.x * cs - vWorldPos.z * sn,
      vWorldPos.x * sn + vWorldPos.z * cs
    ) + vec2(-uTime * 0.05, uTime * 0.07);
    vec2 cellPos = ceilCoord / 0.056;
    cellIdx = floor(cellPos);
    vec2 cellUv = fract(cellPos);
    vec2 dSq = abs(cellUv - 0.5);
    float sq = max(dSq.x, dSq.y);
    float aa = clamp(0.040 + vFogDepth * 0.012, 0.040, 0.18);
    sqMask = 1.0 - smoothstep(0.27 - aa * 0.5, 0.27 + aa * 0.5, sq);
    surfaceAtten = smoothstep(0.04, 0.12, rt) * (1.0 - smoothstep(0.88, 0.96, rt)) * 0.85;
  }

  float h = hash12(cellIdx);
  float thresh = mix(0.18, 0.88, h);
  float cellPresent = 1.0 - smoothstep(thresh - 0.06, thresh + 0.06, cursorWake);

  float localLift = 0.044 * depthFade * surfaceAtten;
  vec3 squareCol = clamp(col + vec3(localLift, localLift * 0.985, localLift * 0.95), 0.0, 0.996);
  vec3 wakeCol = col - vec3(0.028, 0.026, 0.022) * cursorWake * depthFade;
  col = mix(wakeCol, squareCol, sqMask * cellPresent);

  gl_FragColor = vec4(col, 1.0);
}
`;

/* ============================================================================
   0b. EXHIBIT SHADER — Soft editorial monochrome at rest, blooms to color on hover/focus
   ============================================================================ */
const EXHIBIT_VERT = `
varying vec2 vUv;
varying float vFogDepth;
uniform vec2 uRepeat;
uniform vec2 uOffset;

void main() {
  vUv = uv * uRepeat + uOffset;
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  vFogDepth = -mvPos.z;
  gl_Position = projectionMatrix * mvPos;
}
`;

const EXHIBIT_FRAG = `
precision highp float;
varying vec2 vUv;
varying float vFogDepth;

uniform sampler2D uMap;
uniform float uColorMix;

vec3 linearToSrgb(vec3 c) {
  vec3 lo = c * 12.92;
  vec3 hi = pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) * 1.055 - 0.055;
  return mix(lo, hi, step(vec3(0.0031308), c));
}

void main() {
  vec4 tex = texture2D(uMap, vUv);
  vec3 texSrgb = linearToSrgb(tex.rgb);
  float luma = dot(texSrgb, vec3(0.299, 0.587, 0.114));
  // Soft warm-paper monochrome resting state
  vec3 mono = vec3(luma) * vec3(1.01, 0.995, 0.975);
  mono = mix(vec3(0.5), mono, 0.94);
  vec3 col = mix(mono, texSrgb, clamp(uColorMix, 0.0, 1.0));
  float fogFactor = smoothstep(10.0, 46.0, vFogDepth);
  col = mix(col, vec3(0.9608, 0.9490, 0.9216), fogFactor); // #F5F2EB
  gl_FragColor = vec4(col, 1.0);
}
`;

/* ============================================================================
   1. PROCEDURAL SPOTIFY AURA COVER (1134 x 1526, 567 : 763 portrait aspect)
   ============================================================================ */
function drawAuraCoverCanvas(c) {
  const w = c.width;
  const h = c.height;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.setLineDash([]);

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
  ctx.font = '700 24px "Space Mono", monospace';
  ctx.fillText('AURA SESSION', 76, 108);

  ctx.fillStyle = 'rgba(20, 20, 19, 0.58)';
  ctx.font = '400 22px "Space Mono", monospace';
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
  ctx.font = '700 22px "Space Mono", monospace';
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
  ctx.font = '400 18px "Space Mono", monospace';
  phases.forEach((phase, idx) => {
    const px = curveLeft + (idx / 3) * (curveRight - curveLeft);
    ctx.fillStyle = idx === 1 ? '#C85A3A' : 'rgba(20, 20, 19, 0.52)';
    ctx.textAlign = idx === 0 ? 'left' : idx === 3 ? 'right' : 'center';
    ctx.fillText(phase, px, curveBaseY + 38);
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(20, 20, 19, 0.48)';
  ctx.font = '400 18px "Space Mono", monospace';
  ctx.fillText('01 · AI-PM CONCEPT', 76, h - 76);
  ctx.textAlign = 'right';
  ctx.fillText('40-MIN ADAPTIVE ARC', w - 76, h - 76);
}

function createAuraCoverCanvas() {
  const c = document.createElement('canvas');
  c.width = 1134;
  c.height = 1526;
  drawAuraCoverCanvas(c);
  return c;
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
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.textBaseline = 'alphabetic';

  const title = project.displayTitle || titleCase(project.title);
  const maxW = canvas.width - 60;
  let fontSize = 72;
  ctx.fillStyle = '#141413';
  ctx.font = `700 ${fontSize}px "Cabinet Grotesk", -apple-system, BlinkMacSystemFont, sans-serif`;
  const measured = ctx.measureText(title).width;
  if (measured > maxW) {
    fontSize = Math.floor((fontSize * maxW) / measured);
    ctx.font = `700 ${fontSize}px "Cabinet Grotesk", -apple-system, BlinkMacSystemFont, sans-serif`;
  }
  ctx.fillText(title, 30, 86);
}

/* Verified lens summaries & callouts per project slug (strictly aligned with portfolioData) */
const PROJECT_LENSES = {
  'aura-spotify': {
    domain: 'AI-PM · Music · Personalization',
    highlights: [
      { value: '4-Phase', label: '40-Min Adaptive Audio Arc' },
      { value: '15–20%', label: 'Target Early Skip Drop' },
      { value: '≥ 4.2/5', label: 'Eval Bar · < 1.8s P95' },
    ],
    lenses: {
      Overview:
        'Blends natural-language mood prompts with tactile familiarity sliders and explainable track rationales so listeners stay in the driver’s seat across a 4-phase 40-min recovery arc.',
      'Problem & Signal':
        'Listeners open Spotify knowing the feeling they want (late-night deep focus, rainy commute reset), yet existing algorithmic mixes feel repetitive or require 5+ manual skips to calibrate.',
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
    domain: 'Fintech · Growth · Monetization',
    highlights: [
      { value: '+6 pp', label: 'Target D7 Retention Lift' },
      { value: '₹149/mo', label: 'PixelPay Pro Packaging' },
      { value: '10,800', label: 'Top RICE Bet Score' },
    ],
    lenses: {
      Overview:
        'Sequenced low-risk onboarding activation fixes ahead of value-moment Pro paywalls (₹149/mo) so everyday transfers stay frictionless while power users upgrade.',
      'Problem & Signal':
        'Strong top-of-funnel acquisition paired with a steep D3–D7 drop between first wallet setup and repeat high-intent payouts, as users hit monetization walls before their first "aha" payout.',
      'Metrics & Impact':
        'RICE-prioritized 3-experiment roadmap (top bet RICE 10,800) targeting +6 pp D7 retention lift and free-to-paid conversion with strict KYC drop-off and > 1.5% churn kill-criteria.',
    },
    callout: {
      label: 'KEY BOTTLENECK',
      text: 'Users hit monetization prompts before experiencing their first "aha" payout moment, creating friction too early in the lifecycle.',
    },
    deliverablesSummary:
      'End-to-end activation-to-paid funnel teardown, RICE-scored experiment backlog (E1 Guided First Transfer, E2 Value-Moment Paywall, E3 Tiered Cashback Bundles), and retention-safe pricing specs.',
  },
};

const COMPACT_WORK_QUERY = '(max-width: 767px), (max-height: 500px)';

export default function WorkSection() {
  const navigate = useNavigate();

  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const veilRef = useRef(null);
  const pillRef = useRef(null);
  const hoverCardRef = useRef(null);
  const ovCoverBoxRef = useRef(null);
  const overlayScrollRef = useRef(null);

  const [isCompactWork, setIsCompactWork] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia(COMPACT_WORK_QUERY).matches;
  });
  const [entered, setEntered] = useState(false);
  const [isGalleryFocused, setIsGalleryFocused] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [overlayIdx, setOverlayIdx] = useState(null);
  const [overlayVisible, setOverlayVisible] = useState(false);
  const [overlayDetailsShown, setOverlayDetailsShown] = useState(false);
  const [coverHiddenDuringFly, setCoverHiddenDuringFly] = useState(false);
  const [activeLens, setActiveLens] = useState('Overview');
  const [activeMethods, setActiveMethods] = useState([]);
  const [openAcc, setOpenAcc] = useState(0);

  const [listOpen, setListOpen] = useState(false);
  const [listVisible, setListVisible] = useState(false);
  const [hoveredListSlug, setHoveredListSlug] = useState(null);

  // Refs bridging React UI state into the Three.js rAF & pointer handlers
  const uiStateRef = useRef({ overlayOpen: false, listOpen: false });
  const galleryApiRef = useRef(null);
  const detailsTimerRef = useRef(null);

  // Sync compact work breakpoint (phones and compressed viewports show the Work List directly)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia(COMPACT_WORK_QUERY);
    const handleChange = (e) => {
      setIsCompactWork(e.matches);
    };
    setIsCompactWork(mq.matches);
    if (mq.addEventListener) {
      mq.addEventListener('change', handleChange);
      return () => mq.removeEventListener('change', handleChange);
    }
    mq.addListener(handleChange);
    return () => mq.removeListener(handleChange);
  }, []);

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
          displayTitle: p.displayTitle || titleCase(p.title),
          listTitle: p.listTitle || p.displayTitle || titleCase(p.title),
          coverSrc: p.cardImage || auraDataUrl,
          domain: extra.domain || p.basis || '',
          highlights: extra.highlights || p.highlights || [],
          lenses: extra.lenses || { Overview: p.introParagraph },
          callout: extra.callout || { label: 'KEY INSIGHT', text: p.introParagraph },
          deliverablesSummary: extra.deliverablesSummary || (p.methods || []).join(' · '),
        };
      }),
    [auraDataUrl]
  );

  // Keep Lenis paused while in 3D gallery walk mode; resume in compact list mode, overlay/list, or unmount
  useEffect(() => {
    uiStateRef.current = {
      overlayOpen: overlayIdx !== null,
      listOpen: isCompactWork || listOpen,
    };
    if (isCompactWork || overlayIdx !== null || listOpen) {
      pillRef.current?.classList.remove('is-visible');
      hoverCardRef.current?.classList.remove('is-visible');
      setHoveredIdx(null);
    }
    const lenis = window.__lenis;
    if (!lenis) return;
    if (isCompactWork || overlayIdx !== null || listOpen) {
      lenis.start?.();
    } else {
      lenis.stop?.();
    }
  }, [isCompactWork, overlayIdx, listOpen]);

  useEffect(() => {
    return () => {
      window.__lenis?.start?.();
      clearTimeout(detailsTimerRef.current);
    };
  }, []);

  const openProjectOverlay = (idx, fromRect = null) => {
    const proj = projects[idx];
    if (!proj) return;
    if (proj.directCaseStudy) {
      clearTimeout(detailsTimerRef.current);
      setListOpen(false);
      setListVisible(false);
      navigate(`/work/${proj.slug}`);
      return;
    }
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

    if (isCompactWork) {
      setCoverHiddenDuringFly(false);
      setOverlayDetailsShown(true);
      requestAnimationFrame(() => {
        setOverlayVisible(true);
        if (overlayScrollRef.current) overlayScrollRef.current.scrollTop = 0;
      });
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

    if (focusLast && !isCompactWork && galleryApiRef.current) {
      galleryApiRef.current.focusLastViewed();
    }
  };

  useEffect(() => {
    if (!isCompactWork || overlayIdx === null) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeProjectOverlay(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCompactWork, overlayIdx]);

  const openListView = () => {
    setOverlayVisible(false);
    setOverlayIdx(null);
    setHoveredListSlug(null);
    setListOpen(true);
    requestAnimationFrame(() => setListVisible(true));
  };

  const closeListView = (focusLast = true) => {
    setListVisible(false);
    setHoveredListSlug(null);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => setListOpen(false), reduced ? 0 : 300);
    if (focusLast && galleryApiRef.current) {
      galleryApiRef.current.focusLastViewed();
    }
  };

  const openProjectOverlayRef = useRef(openProjectOverlay);
  openProjectOverlayRef.current = openProjectOverlay;

  // Main Three.js Curved Ring Corridor Lifecycle (disabled on compact / phone viewports)
  useEffect(() => {
    if (isCompactWork) {
      setIsGalleryFocused(false);
      setEntered(false);
      setHoveredIdx(null);
      galleryApiRef.current = null;
      window.__lenis?.start?.();
      return undefined;
    }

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
    scene.background = new THREE.Color('#F5F2EB');
    scene.fog = new THREE.Fog('#F5F2EB', 10, 46);

    const camera = new THREE.PerspectiveCamera(56, 16 / 9, 0.05, 100);

    const sharedUniforms = {
      uTime: { value: 0 },
      uDpr: { value: renderer.getPixelRatio() },
      uViewport: { value: new THREE.Vector2(stageEl.clientWidth || window.innerWidth, stageEl.clientHeight || window.innerHeight) },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPointerActive: { value: 0 },
      uWalkPhase: { value: 0 },
    };

    const resize = () => {
      const w = stageEl.clientWidth || window.innerWidth;
      const h = stageEl.clientHeight || window.innerHeight;
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h, false);
      sharedUniforms.uDpr.value = renderer.getPixelRatio();
      sharedUniforms.uViewport.value.set(w, h);
      camera.fov = w >= h ? 56 : 68;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };
    resize();

    const R = 18;
    const RIN = 12.2;
    const H = 6.2;
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const createRoomMaterial = (surfaceType, side) =>
      new THREE.ShaderMaterial({
        vertexShader: ROOM_VERT,
        fragmentShader: ROOM_FRAG,
        uniforms: {
          uSurfaceType: { value: surfaceType },
          uTime: sharedUniforms.uTime,
          uDpr: sharedUniforms.uDpr,
          uViewport: sharedUniforms.uViewport,
          uPointer: sharedUniforms.uPointer,
          uPointerActive: sharedUniforms.uPointerActive,
          uWalkPhase: sharedUniforms.uWalkPhase,
        },
        side,
        fog: false,
        toneMapped: false,
      });

    const outerWallGeo = new THREE.CylinderGeometry(R, R, H, 160, 1, true);
    const outerWallMat = createRoomMaterial(0.0, THREE.BackSide);
    const outerWall = new THREE.Mesh(outerWallGeo, outerWallMat);
    outerWall.position.y = H / 2;
    scene.add(outerWall);

    const innerWallGeo = new THREE.CylinderGeometry(RIN, RIN, H, 120, 1, true);
    const innerWallMat = createRoomMaterial(1.0, THREE.FrontSide);
    const innerWall = new THREE.Mesh(innerWallGeo, innerWallMat);
    innerWall.position.y = H / 2;
    scene.add(innerWall);

    const floorGeo = new THREE.CircleGeometry(R, 160);
    const floorMat = createRoomMaterial(2.0, THREE.FrontSide);
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const ceilingGeo = new THREE.CircleGeometry(R, 160);
    const ceilingMat = createRoomMaterial(3.0, THREE.BackSide);
    const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
    ceiling.rotation.x = -Math.PI / 2;
    ceiling.position.y = H;
    scene.add(ceiling);

    const TARGET_ASPECT = 567 / 763;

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
    const frameGeo = new THREE.BoxGeometry(PW + 0.044, PH + 0.044, 0.05);
    const frameMat = new THREE.MeshBasicMaterial({ color: '#141413' });
    const planeGeo = new THREE.PlaneGeometry(PW, PH);
    const plaqueGeo = new THREE.PlaneGeometry(PW, (PW * 260) / 946);

    const plaqueEntries = projects.map((proj) => {
      const c = document.createElement('canvas');
      c.width = 946;
      c.height = 260;
      drawPlaqueCanvas(c, proj);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = maxAniso;
      return { canvas: c, tex, project: proj };
    });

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
    const exhibitMaterials = [];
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
      frame.position.set(0, PY, 0.04);
      group.add(frame);

      const tex = coverTextures[projectIndex] || null;
      const mat = new THREE.ShaderMaterial({
        vertexShader: EXHIBIT_VERT,
        fragmentShader: EXHIBIT_FRAG,
        uniforms: {
          uMap: { value: tex },
          uRepeat: { value: tex ? tex.repeat : new THREE.Vector2(1, 1) },
          uOffset: { value: tex ? tex.offset : new THREE.Vector2(0, 0) },
          uColorMix: { value: 1.0 },
        },
        fog: false,
        toneMapped: false,
      });
      exhibitMaterials.push(mat);

      const plane = new THREE.Mesh(planeGeo, mat);
      plane.position.set(0, PY, 0.068);
      plane.userData = { projectIndex, wall, angle, mesh: plane, mat };
      group.add(plane);
      exhibitPlanes.push(plane);

      const plaque = new THREE.Mesh(plaqueGeo, plaqueMaterials[projectIndex]);
      plaque.position.set(0, PY - PH / 2 - 0.24, 0.02);
      group.add(plaque);

      scene.add(group);
    };

    for (let s = 0; s < 36; s++) createSlot('outer', (s * Math.PI * 2) / 36, s % N);
    for (let k = 0; k < 24; k++) createSlot('inner', ((k + 0.5) * Math.PI * 2) / 24, (k + 1) % N);

    // Camera Pose Model
    const STEP = (Math.PI * 2) / 36;
    const D = 0.14;

    const getWalkPose = (th) => {
      const w = stageEl.clientWidth || window.innerWidth;
      const h = stageEl.clientHeight || window.innerHeight;
      if (w < h) {
        return { th, r: 14.4, yaw: -0.28, y: 1.72, pitch: 0.04 };
      }
      return { th, r: 15.6, yaw: -0.3, y: 1.92, pitch: -0.12 };
    };
    const getFocusPose = (angle, wall) => {
      const w = stageEl.clientWidth || window.innerWidth;
      const h = stageEl.clientHeight || window.innerHeight;
      const isPortrait = w < h;
      const focusDist = isPortrait ? 3.55 : 4.26;
      const focusY = isPortrait ? PY - 0.12 : PY - 0.52;
      return wall === 'outer'
        ? { th: angle, r: R - focusDist, yaw: Math.PI / 2, y: focusY, pitch: 0 }
        : { th: angle, r: RIN + focusDist, yaw: -Math.PI / 2, y: focusY, pitch: 0 };
    };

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
    let hoveredMesh = null;
    let lastViewedIdx = 0;
    let glide = null;
    let openingAnim = null;

    let lastHoveredIdx = null;
    const hidePill = () => {
      pillEl?.classList.remove('is-visible');
      hoverCardRef.current?.classList.remove('is-visible');
      if (lastHoveredIdx !== null) {
        lastHoveredIdx = null;
        setHoveredIdx(null);
      }
    };
    const showPillAt = (x, y) => {
      if (!pillEl) return;
      pillEl.style.left = `${x}px`;
      pillEl.style.top = `${y}px`;
      pillEl.classList.add('is-visible');
    };
    const showHoverCardFor = (mesh) => {
      const cardEl = hoverCardRef.current;
      if (window.innerWidth <= 767) {
        cardEl?.classList.remove('is-visible');
        return;
      }
      const idx = mesh.userData.projectIndex;
      if (lastHoveredIdx !== idx) {
        lastHoveredIdx = idx;
        setHoveredIdx(idx);
      }
      if (!cardEl) return;
      const rect = projectExhibitScreenRect(mesh);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const navH = vw <= 767 ? 64 : 76;
      const clampedW = Math.min(rect.width, vw - 24);
      const clampedH = Math.min(rect.height, Math.max(120, vh - navH - 124));
      const clampedLeft = Math.max(12, Math.min(rect.left, vw - 12 - clampedW));
      const clampedTop = Math.max(navH + 8, Math.min(rect.top, vh - 116 - clampedH));
      cardEl.style.left = `${clampedLeft}px`;
      cardEl.style.top = `${clampedTop}px`;
      cardEl.style.width = `${clampedW}px`;
      cardEl.style.height = `${clampedH}px`;
      cardEl.classList.add('is-visible');
    };

    const lastPointer = { x: 0, y: 0, active: false };

    const syncFocusHoverAtPointer = () => {
      if (mode !== 'focus' || !focusedMesh) return;
      const st = uiStateRef.current;
      if (st.overlayOpen || st.listOpen) return;
      if (window.innerWidth <= 767) {
        hoverCardRef.current?.classList.remove('is-visible');
        return;
      }
      const isCoarse =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(hover: none), (pointer: coarse)').matches;
      if (isCoarse) {
        hoveredMesh = focusedMesh;
        showHoverCardFor(focusedMesh);
        return;
      }
      if (!lastPointer.active) return;
      const hit = pickExhibit(lastPointer.x, lastPointer.y);
      const rect = projectExhibitScreenRect(focusedMesh);
      const inRect =
        lastPointer.x >= rect.left &&
        lastPointer.x <= rect.left + rect.width &&
        lastPointer.y >= rect.top &&
        lastPointer.y <= rect.top + rect.height;
      if (hit === focusedMesh || inRect) {
        hoveredMesh = focusedMesh;
        stageEl.classList.add('is-hovering');
        stageEl.setAttribute('data-cta-cursor', '');
        showHoverCardFor(focusedMesh);
        showPillAt(lastPointer.x, lastPointer.y);
      }
    };

    const startFocusGlide = (mesh) => {
      const { angle, wall, projectIndex } = mesh.userData;
      lastViewedIdx = projectIndex;
      const nearAngle = shortestAngle(angle, currentPose.th);
      const toPose = getFocusPose(nearAngle, wall);
      focusedMesh = mesh;
      setIsGalleryFocused(true);

      if (reducedMotionMq.matches) {
        currentPose = { ...toPose };
        targetTh = toPose.th;
        mode = 'focus';
        applyPose(currentPose);
        camera.updateMatrixWorld(true);
        syncFocusHoverAtPointer();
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
      setIsGalleryFocused(false);
      hidePill();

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
      if (st.overlayOpen || st.listOpen) return;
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
      lastPointer.x = e.clientX;
      lastPointer.y = e.clientY;
      lastPointer.active = true;
      const st = uiStateRef.current;
      if (st.overlayOpen || st.listOpen) return;
      if (e.target.closest('.wg-gui button, .wg-gui a, .wg-caption')) return;
      pointerDown = true;
      pointerMoved = false;
      startX = e.clientX;
      startY = e.clientY;
      angleAtDown = targetTh;
      stageEl.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e) => {
      lastPointer.x = e.clientX;
      lastPointer.y = e.clientY;
      lastPointer.active = true;

      const rect = stageEl.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      sharedUniforms.uPointer.value.set(nx, ny);
      sharedUniforms.uPointerActive.value = 1;

      const st = uiStateRef.current;
      if (st.overlayOpen || st.listOpen) {
        stageEl.removeAttribute('data-cta-cursor');
        hidePill();
        return;
      }
      if (pointerDown) {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (!pointerMoved && Math.hypot(dx, dy) > 6) {
          pointerMoved = true;
          stageEl.classList.add('is-dragging');
          stageEl.removeAttribute('data-cta-cursor');
          if (mode === 'focus' || mode === 'glide-to-focus') {
            stepBackToWalk();
            angleAtDown = targetTh;
          }
        }
        if (pointerMoved) {
          const delta = Math.abs(dx) > Math.abs(dy) ? dx : dy;
          const dragGain = e.pointerType === 'touch' ? 0.0034 : 0.0022;
          targetTh = angleAtDown + delta * dragGain;
          stageEl.removeAttribute('data-cta-cursor');
          hidePill();
          return;
        }
      }

      const hit = pickExhibit(e.clientX, e.clientY);
      hoveredMesh = hit || null;
      stageEl.classList.toggle('is-hovering', Boolean(hit));
      if (hit) {
        stageEl.setAttribute('data-cta-cursor', '');
      } else {
        stageEl.removeAttribute('data-cta-cursor');
      }
      if (mode === 'focus' && hit && hit === focusedMesh) {
        showPillAt(e.clientX, e.clientY);
        showHoverCardFor(hit);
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
      if (!pointerMoved && !st.overlayOpen && !st.listOpen) {
        const hit = pickExhibit(e.clientX, e.clientY);
        if (hit) {
          if (mode === 'focus' && hit === focusedMesh) {
            lastViewedIdx = hit.userData.projectIndex;
            const fromRect = projectExhibitScreenRect(hit);
            hidePill();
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
      lastPointer.active = false;
      hoveredMesh = null;
      stageEl.classList.remove('is-hovering');
      stageEl.removeAttribute('data-cta-cursor');
      sharedUniforms.uPointer.value.set(0, 0);
      sharedUniforms.uPointerActive.value = 0;
      hidePill();
    };

    const onWheel = (e) => {
      const st = uiStateRef.current;
      if (st.overlayOpen || st.listOpen) return;
      e.preventDefault();
      hoveredMesh = null;
      stageEl.classList.remove('is-hovering');
      stageEl.removeAttribute('data-cta-cursor');
      if (mode === 'focus' || mode === 'glide-to-focus') stepBackToWalk();
      const dy = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY;
      targetTh += -dy * 0.0016;
    };

    const onKeyDown = (e) => {
      const st = uiStateRef.current;
      if (e.key === 'Escape') {
        if (st.overlayOpen) closeProjectOverlay(true);
        else if (st.listOpen) closeListView(true);
        else if (mode === 'focus' || mode === 'glide-to-focus') stepBackToWalk();
        return;
      }
      if (st.overlayOpen || st.listOpen) return;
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

    const failsafe = setTimeout(runOpening, 1200);
    Promise.all(loadCoverPromises).then(() => {
      if (disposed) return;
      clearTimeout(failsafe);
      try {
        exhibitPlanes.forEach((plane) => {
          const tex = coverTextures[plane.userData.projectIndex];
          const mat = plane.userData.mat;
          if (tex && mat) {
            mat.uniforms.uMap.value = tex;
            mat.uniforms.uRepeat.value = tex.repeat;
            mat.uniforms.uOffset.value = tex.offset;
            mat.needsUpdate = true;
          }
        });
      } finally {
        runOpening();
      }
    });

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (disposed) return;
        drawAuraCoverCanvas(auraCanvas);
        auraTex.needsUpdate = true;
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

      if (!reducedMotionMq.matches && !uiStateRef.current.overlayOpen && !uiStateRef.current.listOpen) {
        sharedUniforms.uTime.value = now * 0.001;
      }
      sharedUniforms.uWalkPhase.value = currentPose.th;

      let justReachedFocus = false;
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
          if (mode === 'focus') {
            justReachedFocus = true;
          }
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
      if (justReachedFocus) {
        camera.updateMatrixWorld(true);
        syncFocusHoverAtPointer();
      }
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      clearTimeout(failsafe);
      cancelAnimationFrame(rafId);
      stageEl.removeAttribute('data-cta-cursor');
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
      [outerWallMat, innerWallMat, floorMat, ceilingMat, haloMat, shadowMat, frameMat, ...exhibitMaterials, ...plaqueMaterials].forEach(
        (m) => m.dispose()
      );
      [haloTex, shadowTex, auraTex, ...coverTextures.filter((t) => t && t !== auraTex), ...plaqueEntries.map((e) => e.tex)].forEach(
        (t) => t.dispose()
      );
      renderer.dispose();
      galleryApiRef.current = null;
      setIsGalleryFocused(false);
    };
  }, [projects, isCompactWork]);

  const activeProject = overlayIdx !== null ? projects[overlayIdx] : null;
  const hoveredProject = hoveredIdx !== null ? projects[hoveredIdx] : null;
  const hudHidden = overlayIdx !== null || listOpen;
  const showList = isCompactWork ? !activeProject : listOpen;
  const sectionClassName = [
    isCompactWork ? 'is-compact-list' : '',
    !isCompactWork && hudHidden ? 'is-modal-open' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section
      id="work-section"
      ref={stageRef}
      className={sectionClassName}
      aria-label={isCompactWork ? 'Selected Work' : 'Selected Work 3D Gallery'}
    >
      {!isCompactWork && (
        <>
          <canvas ref={canvasRef} className="wg-canvas" />

          <div
            ref={veilRef}
            className={`wg-veil ${entered ? 'is-cleared' : ''}`}
            aria-hidden="true"
          />

          {/* Gallery HUD */}
          <div
            className={`wg-gui ${entered ? 'is-entered' : ''} ${hudHidden ? 'is-hidden' : ''} ${
              isGalleryFocused ? 'is-focused' : ''
            }`.trim()}
          >
            <div className="wg-caption">
              <div className="wg-headline-row wg-reveal-ctrl" style={{ animationDelay: '380ms' }}>
                <PixelHeading
                  id="work-heading"
                  text="work gallery"
                  align="left"
                  className="wg-pixel-heading"
                />
                <VikiLink
                  label="VIEW ALL PROJECTS →"
                  srLabel="View all projects"
                  className="wg-view-all"
                  onClick={openListView}
                />
              </div>
            </div>
          </div>

          {/* Price-Tag Floating Cursor CTA */}
          <div ref={pillRef} className="wg-cursor-pill" aria-hidden="true">
            VIEW CASE STUDY ↗
          </div>

          {/* Floating Hover Tag Card anchored over hovered 3D exhibit */}
          <div ref={hoverCardRef} className="wg-hover-card" aria-hidden="true">
            {hoveredProject && (
              <>
                <div className="wg-hc-pills">
                  <span className="wg-hc-pill wg-hc-pill-basis">{hoveredProject.basis}</span>
                  <span className="wg-hc-pill">{hoveredProject.duration}</span>
                </div>
                <dl className="wg-hc-rows">
                  <div className="wg-hc-row">
                    <dt>Role</dt>
                    <dd>{hoveredProject.cardRole}</dd>
                  </div>
                  <div className="wg-hc-row">
                    <dt>Domain</dt>
                    <dd>{hoveredProject.domain}</dd>
                  </div>
                  {hoveredProject.highlights?.[0] && (
                    <div className="wg-hc-row">
                      <dt>Impact</dt>
                      <dd className="wg-hc-impact">
                        <strong>{hoveredProject.highlights[0].value}</strong>{' '}
                        <span>{hoveredProject.highlights[0].label}</span>
                      </dd>
                    </div>
                  )}
                </dl>
                <div className="wg-hc-tap-cta">TAP EXHIBIT TO OPEN ↗</div>
              </>
            )}
          </div>
        </>
      )}

      {/* Project Quick-View Overlay */}
      {activeProject && (
        <section
          ref={overlayScrollRef}
          className={`wg-overlay ${overlayVisible ? 'is-open' : ''}`}
          aria-label={`${activeProject.displayTitle} quick view`}
        >
          <div className="wg-ov-wrap">
            <div className="wg-ov-back-row">
              <button
                type="button"
                className="wg-ov-back"
                data-cta-cursor
                onClick={() => closeProjectOverlay(!isCompactWork)}
              >
                {isCompactWork ? '← Back to Work' : '← Back to Gallery'}
              </button>
            </div>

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
                  onClick={() => closeProjectOverlay(!isCompactWork)}
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3zM12 12l8-4.5M12 12v9M12 12L4 7.5" />
                  </svg>
                  <span>{isCompactWork ? 'Back to work' : 'Back to gallery'}</span>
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

      {/* List View (Editorial Typographic Index) */}
      {showList && (
        <section
          className={`wg-list-view ${isCompactWork || listVisible ? 'is-open' : ''} ${
            isCompactWork ? 'is-compact-direct' : ''
          }`.trim()}
          aria-label="Selected Work Index"
        >
          <div className="wg-list-inner">
            {!isCompactWork && (
              <div className="wg-list-topbar">
                <button
                  type="button"
                  className="wg-list-back"
                  data-cta-cursor=""
                  aria-label="Back to gallery"
                  onClick={() => closeListView(true)}
                >
                  <svg
                    className="wg-list-back-chevron"
                    viewBox="0 0 10 16"
                    width="10"
                    height="16"
                    fill="none"
                    aria-hidden="true"
                  >
                    <polyline
                      points="8.5,1.5 2,8 8.5,14.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="square"
                      strokeLinejoin="miter"
                    />
                  </svg>
                  <span className="wg-list-back-label" aria-hidden="true">
                    back to gallery
                  </span>
                </button>
              </div>
            )}
            {isCompactWork && (
              <PixelHeading
                id="work-list-heading"
                text="work"
                align="left"
                className="wg-list-heading"
              />
            )}
            <div className="wg-list-body">
              <div className="wg-list" role="list">
                {projects.map((p, idx) => (
                  <button
                    key={p.slug}
                    type="button"
                    role="listitem"
                    className="wg-list-row"
                    data-cta-cursor=""
                    onMouseEnter={() => {
                      if (!isCompactWork) setHoveredListSlug(p.slug);
                    }}
                    onMouseLeave={() => {
                      if (!isCompactWork) {
                        setHoveredListSlug((prev) => (prev === p.slug ? null : prev));
                      }
                    }}
                    onFocus={() => {
                      if (!isCompactWork) setHoveredListSlug(p.slug);
                    }}
                    onBlur={() => {
                      if (!isCompactWork) {
                        setHoveredListSlug((prev) => (prev === p.slug ? null : prev));
                      }
                    }}
                    onClick={() => openProjectOverlay(idx)}
                  >
                    <span className="wg-list-glyph" aria-hidden="true">
                      <svg
                        className="wg-list-px"
                        viewBox="0 0 9 9"
                        width="18"
                        height="18"
                        shapeRendering="crispEdges"
                      >
                        <rect x="3" y="0" width="3" height="3" fill="#C85A3A" />
                        <rect x="0" y="3" width="3" height="3" fill="#C85A3A" />
                        <rect x="6" y="3" width="3" height="3" fill="#C85A3A" />
                        <rect x="3" y="6" width="3" height="3" fill="#C85A3A" />
                        <rect x="3" y="3" width="3" height="3" fill="#FCE588" />
                      </svg>
                    </span>
                    <span className="wg-list-copy">
                      <span className="wg-list-title">{p.listTitle}</span>
                      <span className="wg-list-mobile-meta">
                        {p.cardRole} · {p.duration}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
              {!isCompactWork && (
                <div className="wg-list-stage" aria-hidden="true">
                  {(() => {
                    const hoveredProject =
                      projects.find((item) => item.slug === hoveredListSlug) || null;
                    const hasActiveMockups = Boolean(hoveredProject?.listHoverMockups?.length);
                    return (
                      <div className={`wg-list-idle ${hasActiveMockups ? 'is-hidden' : ''}`}>
                        <div className="wg-list-perch">
                          <svg
                            className="wg-list-bird"
                            viewBox="0 0 5 5"
                            width="25"
                            height="25"
                            shapeRendering="crispEdges"
                            aria-hidden="true"
                          >
                            <rect x="1" y="0" width="2" height="1" fill="#141413" />
                            <rect x="0" y="1" width="2" height="1" fill="#141413" />
                            <rect className="wg-list-bird-eye" x="2" y="1" width="1" height="1" fill="#FDFBF7" />
                            <rect x="3" y="1" width="1" height="1" fill="#141413" />
                            <rect x="4" y="1" width="1" height="1" fill="#C85A3A" />
                            <rect x="1" y="2" width="3" height="1" fill="#141413" />
                            <rect x="1" y="3" width="2" height="1" fill="#141413" />
                            <rect x="1" y="4" width="1" height="1" fill="#141413" />
                            <rect x="3" y="4" width="1" height="1" fill="#141413" />
                          </svg>
                          <span className="wg-list-perch-line" />
                        </div>
                        <span className="wg-list-idle-hint">
                          {hoveredListSlug === null
                            ? 'hover a project to preview'
                            : 'click to open case study'}
                        </span>
                      </div>
                    );
                  })()}
                  {projects
                    .filter((p) => p.listHoverMockups?.length)
                    .map((p) => (
                      <div
                        key={p.slug}
                        className={`wg-list-mockups ${hoveredListSlug === p.slug ? 'is-visible' : ''}`}
                      >
                        <div className="wg-list-phones">
                          {p.listHoverMockups.slice(0, 2).map((mockup, mIdx) => (
                            <img
                              key={mockup.src}
                              src={mockup.src}
                              alt={mockup.alt || ''}
                              loading="eager"
                              decoding="async"
                              className={`wg-list-phone ${mIdx === 0 ? 'wg-list-phone--back' : 'wg-list-phone--front'}`}
                            />
                          ))}
                        </div>
                        <div className="wg-list-mockups-caption">
                          {p.listHoverIntro ||
                            p.listHoverMockups
                              .slice(0, 2)
                              .map((m) => m.caption)
                              .filter(Boolean)
                              .join(' · ')}
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </section>
  );
}
