import { useEffect, useRef } from 'react';
import PixelBirdGame from './PixelBirdGame';
import VikiLink from './VikiLink';

const GL_GRID = 1.0;
const C2D_GRID = 1.25;
const SAMPLE_SCALE = 2;
const BAYER4 = [
  [0 / 16, 8 / 16, 2 / 16, 10 / 16],
  [12 / 16, 4 / 16, 14 / 16, 6 / 16],
  [3 / 16, 11 / 16, 1 / 16, 9 / 16],
  [15 / 16, 7 / 16, 13 / 16, 5 / 16],
];

// 6 Fixed Editorial Palette Buckets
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

function shuffleDeterministic(arr, seedOffset) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(seededRand(i + seedOffset) * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
}

/* ============================================================================
   WEBGL2 SHADERS — propagande.studio-inspired 2-FBO Ping-Pong Fluid Bleed
   + Ultra-Fine 3-Act Living Micro-Pixel Renderer
   ============================================================================ */

const FULLSCREEN_VERT = `#version 300 es
out vec2 vUv;
void main() {
  vec2 pos = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
  vUv = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

const SIMPLEX_3D_GLSL = `
vec4 permute(vec4 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod(i, 289.0);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 1.0 / 7.0;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

vec2 curlNoise(vec2 p, float t) {
  float e = 0.03;
  float n1 = snoise(vec3(p.x, p.y + e, t));
  float n2 = snoise(vec3(p.x, p.y - e, t));
  float n3 = snoise(vec3(p.x + e, p.y, t));
  float n4 = snoise(vec3(p.x - e, p.y, t));
  return vec2(n1 - n2, -(n3 - n4)) / (2.0 * e);
}
`;

const TRAIL_FRAG = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uPrevTrail;
uniform vec2 uTexel;
uniform float uAspect;
uniform float uTime;
uniform float uDt;
uniform vec2 uPrevMouse;
uniform vec2 uCurrMouse;
uniform vec2 uMouseVel;
uniform float uMouseActive;
uniform float uMouseSpeed;
uniform vec2 uPrevGhost;
uniform vec2 uCurrGhost;
uniform vec2 uGhostVel;
uniform float uGhostActive;
uniform vec2 uClickPos;
uniform float uClickPulse;
uniform float uReducedMotion;

${SIMPLEX_3D_GLSL}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float sdSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h);
}

void main() {
  if (uReducedMotion > 0.5) {
    fragColor = vec4(0.0, 0.5, 0.5, 0.0);
    return;
  }

  vec2 aspectVec = vec2(uAspect, 1.0);
  vec4 prevCenter = texture(uPrevTrail, vUv);
  vec2 prevVel = (prevCenter.gb - 0.5) * 2.0;

  // Multi-octave 3D simplex curl advection (propagande.studio fluid bleed)
  vec2 curl = curlNoise(vUv * aspectVec * 3.1, uTime * 0.11) * 0.65
            + curlNoise(vUv * aspectVec * 6.4 + 4.1, uTime * 0.17) * 0.35;

  // Convert CSS-space velocity (+Y down) into UV-space (+Y up) for advection
  vec2 uvVel = vec2(prevVel.x, -prevVel.y);
  vec2 advOffset = (curl * 0.65 + uvVel * 0.55) * uTexel * (1.25 * uDt);
  vec2 advUv = clamp(vUv - advOffset, vec2(0.002), vec2(0.998));

  vec4 c = texture(uPrevTrail, advUv);
  vec4 nL = texture(uPrevTrail, advUv + vec2(-uTexel.x, 0.0) * 1.15);
  vec4 nR = texture(uPrevTrail, advUv + vec2(uTexel.x, 0.0) * 1.15);
  vec4 nU = texture(uPrevTrail, advUv + vec2(0.0, uTexel.y) * 1.15);
  vec4 nD = texture(uPrevTrail, advUv + vec2(0.0, -uTexel.y) * 1.15);

  // 4-neighbor dilation so trails bloom softly like ink in water
  float maxDensity = max(c.r, max(max(nL.r, nR.r), max(nU.r, nD.r)));
  float density = mix(c.r, maxDensity, 0.18);

  // Average neighbor velocity weighted by density
  vec2 avgVel = (c.gb * 2.0 + nL.gb + nR.gb + nU.gb + nD.gb) / 6.0;
  vec2 vel = (avgVel - 0.5) * 2.0;
  float heat = mix(c.a, max(c.a, max(max(nL.a, nR.a), max(nU.a, nD.a))), 0.22);

  // Slow silky decay (~0.988/frame) with per-pixel stochastic hash jitter
  float jitter = mix(0.955, 1.012, hash12(gl_FragCoord.xy + fract(uTime * 19.37) * 113.0));
  float decay = pow(0.987, uDt) * jitter;
  density = clamp(density * decay, 0.0, 1.0);
  vel *= pow(0.955, uDt);
  heat = clamp(heat * pow(0.968, uDt) * jitter, 0.0, 1.0);

  vec2 p = vUv * aspectVec;

  // 1. Velocity-scaled cursor capsule splat (prevMouse -> currMouse)
  if (uMouseActive > 0.01) {
    vec2 a = uPrevMouse * aspectVec;
    vec2 b = uCurrMouse * aspectVec;
    float d = sdSegment(p, a, b);
    float radius = mix(0.020, 0.044, clamp(uMouseSpeed * 0.07, 0.0, 1.0));
    float stamp = smoothstep(radius, radius * 0.12, d) * uMouseActive;
    if (stamp > 0.001) {
      density = max(density, stamp * 0.96);
      vec2 targetVel = clamp(uMouseVel, vec2(-1.0), vec2(1.0));
      vel = mix(vel, targetVel, clamp(stamp * 0.72, 0.0, 0.9));
      heat = max(heat, stamp * clamp(0.35 + uMouseSpeed * 0.07, 0.35, 1.0));
    }
  }

  // 2. Subtle ambient Bezier ghost-flow stroke (propagande.studio pf auto-flow)
  if (uGhostActive > 0.01) {
    vec2 ga = uPrevGhost * aspectVec;
    vec2 gb = uCurrGhost * aspectVec;
    float gd = sdSegment(p, ga, gb);
    float gRadius = 0.036;
    float gStamp = smoothstep(gRadius, gRadius * 0.15, gd) * uGhostActive * 0.32;
    if (gStamp > 0.001) {
      density = max(density, gStamp);
      vel = mix(vel, clamp(uGhostVel, vec2(-0.55), vec2(0.55)), gStamp * 0.6);
      heat = max(heat, gStamp * 0.38);
    }
  }

  // 3. Click shockwave ring
  if (uClickPulse > 0.01) {
    vec2 cp = uClickPos * aspectVec;
    vec2 diff = p - cp;
    float dist = length(diff);
    float ringR = (1.0 - uClickPulse) * 0.22 + 0.015;
    float ring = exp(-pow((dist - ringR) / 0.028, 2.0)) * uClickPulse;
    if (ring > 0.002 && dist > 1e-4) {
      vec2 dir = diff / dist;
      // Convert radial UV dir (+Y up) to CSS vel (+Y down)
      vec2 radialCss = vec2(dir.x, -dir.y);
      density = max(density, ring * 0.95);
      vel = mix(vel, radialCss, clamp(ring * 0.85, 0.0, 0.95));
      heat = max(heat, ring);
    }
  }

  // Encode velocity into [0, 1]
  vec2 encVel = clamp(vel * 0.5 + 0.5, 0.0, 1.0);
  fragColor = vec4(density, encVel.x, encVel.y, heat);
}
`;

const PARTICLE_VERT = `#version 300 es
precision highp float;

layout(location = 0) in vec4 aAct1; // x, y, cIdx, alpha
layout(location = 1) in vec4 aAct2; // x, y, cIdx, alpha
layout(location = 2) in vec4 aAct3; // x, y, cIdx, alpha
layout(location = 3) in vec4 aMeta; // delay, phase, arcSign, sparkRand

uniform sampler2D uTrailTex;
uniform vec2 uResolution;
uniform float uDpr;
uniform float uPointSize;
uniform float uTime;
uniform float uMorph12;
uniform float uMorph23;
uniform float uReducedMotion;
uniform vec4 uLensRect; // lx, ly, size, size
uniform float uLensMask;
uniform vec4 uPortraitRect; // px, py, pw, ph

out vec3 vColor;
out float vAlpha;

${SIMPLEX_3D_GLSL}

vec3 paletteColor(float idx) {
  int i = int(idx + 0.5);
  if (i == 0) return vec3(0.0784, 0.0784, 0.0745); // #141413
  if (i == 1) return vec3(0.2353, 0.2235, 0.2039); // #3C3934
  if (i == 2) return vec3(0.4627, 0.4392, 0.4000); // #767066
  if (i == 3) return vec3(0.6980, 0.6588, 0.6000); // #B2A899
  if (i == 4) return vec3(0.7843, 0.3529, 0.2275); // #C85A3A
  return vec3(0.9882, 0.8980, 0.5333);             // #FCE588
}

vec2 quadBezier(vec2 p0, vec2 p1, vec2 p2, float t) {
  float inv = 1.0 - t;
  return inv * inv * p0 + 2.0 * inv * t * p1 + t * t * p2;
}

void main() {
  float delay = aMeta.x;
  float phase = aMeta.y;
  float arcSign = aMeta.z;
  float sparkRand = aMeta.w;

  float t12 = smoothstep(delay * 0.26, 0.74 + delay * 0.26, uMorph12);
  float t23 = smoothstep(delay * 0.26, 0.74 + delay * 0.26, uMorph23);

  // Act 1 -> Act 2 organic arc + curl swirl
  vec2 d12 = aAct2.xy - aAct1.xy;
  float l12 = max(length(d12), 1.0);
  vec2 perp12 = vec2(-d12.y, d12.x) / l12;
  float amp12 = (36.0 + sparkRand * 96.0) * arcSign;
  vec2 ctrl12 = (aAct1.xy + aAct2.xy) * 0.5 + perp12 * amp12;
  vec2 pos12 = quadBezier(aAct1.xy, ctrl12, aAct2.xy, t12);

  float swirl12 = sin(t12 * 3.14159265);
  if (swirl12 > 0.001 && uReducedMotion < 0.5) {
    vec2 cSwirl = curlNoise(pos12 * 0.0045 + vec2(phase * 0.15), uTime * 0.22 + 1.3);
    pos12 += cSwirl * (34.0 * swirl12);
  }

  // Act 2 -> Act 3 organic arc + curl swirl
  vec2 d23 = aAct3.xy - aAct2.xy;
  float l23 = max(length(d23), 1.0);
  vec2 perp23 = vec2(-d23.y, d23.x) / l23;
  float amp23 = (38.0 + (1.0 - sparkRand) * 102.0) * (-arcSign);
  vec2 ctrl23 = (aAct2.xy + aAct3.xy) * 0.5 + perp23 * amp23;
  vec2 pos = quadBezier(pos12, ctrl23, aAct3.xy, t23);

  float swirl23 = sin(t23 * 3.14159265);
  if (swirl23 > 0.001 && uReducedMotion < 0.5) {
    vec2 cSwirl2 = curlNoise(pos * 0.0048 + vec2(phase * 0.18), uTime * 0.24 + 5.7);
    pos += cSwirl2 * (38.0 * swirl23);
  }

  float alpha12 = mix(aAct1.w, aAct2.w, t12);
  float alpha = mix(alpha12, aAct3.w, t23);

  vec3 col1 = paletteColor(aAct1.z);
  vec3 col2 = paletteColor(aAct2.z);
  vec3 col3 = paletteColor(aAct3.z);
  vec3 color = mix(mix(col1, col2, t12), col3, t23);

  float midFlight = max(swirl12, swirl23);

  if (uReducedMotion < 0.5 && alpha > 0.02) {
    // Whisper-subtle ambient breathing (keeps text 100% razor-sharp & legible)
    float settleWeight = 1.0 - midFlight;
    pos.x += sin(uTime * 1.15 + phase) * 0.26 * settleWeight;
    pos.y += cos(uTime * 0.95 + phase * 1.2) * 0.26 * settleWeight;

    // Sample 2-FBO fluid bleed trail in WebGL UV space
    vec2 screenUv = vec2(pos.x / uResolution.x, 1.0 - pos.y / uResolution.y);
    vec4 trail = texture(uTrailTex, clamp(screenUv, 0.0, 1.0));
    float density = trail.r;
    vec2 vel = (trail.gb - 0.5) * 2.0;
    float heat = trail.a;

    // Dampen fluid displacement gently over portrait in Act 3 so likeness stays crisp
    float inPortrait = step(uPortraitRect.x, pos.x) * step(pos.x, uPortraitRect.x + uPortraitRect.z)
                     * step(uPortraitRect.y, pos.y) * step(pos.y, uPortraitRect.y + uPortraitRect.w);
    float portDamp = mix(1.0, 0.28, smoothstep(0.65, 0.98, t23) * inPortrait);

    if (density > 0.004) {
      vec2 localCurl = curlNoise(pos * 0.0075, uTime * 0.32 + phase * 0.04);
      vec2 disp = (vel * 24.0 * density + localCurl * 15.0 * density * density) * portDamp;
      pos += disp;
    }

    // Subtle warm terracotta / butter ember glint on active fluid wake or mid-flight
    vec3 emberCol = (sparkRand > 0.52) ? paletteColor(4.0) : paletteColor(5.0);
    float heatMix = smoothstep(0.24, 0.78, heat) * 0.68 * portDamp;
    color = mix(color, emberCol, heatMix);
  }

  // Mid-flight terracotta accent shimmer
  if (midFlight > 0.22 && sparkRand > 0.76) {
    color = mix(color, paletteColor(4.0), smoothstep(0.22, 0.72, midFlight) * 0.75);
  }

  // Mask out micro-pixels cleanly underneath the [ RIYA · 01 ] B&W viewfinder lens
  if (uLensMask > 0.04) {
    float insideLens = step(uLensRect.x, pos.x) * step(pos.x, uLensRect.x + uLensRect.z)
                     * step(uLensRect.y, pos.y) * step(pos.y, uLensRect.y + uLensRect.w);
    alpha *= (1.0 - insideLens * smoothstep(0.18, 0.72, uLensMask));
  }

  vec2 ndc = vec2((pos.x / uResolution.x) * 2.0 - 1.0, 1.0 - (pos.y / uResolution.y) * 2.0);
  gl_Position = vec4(ndc, 0.0, 1.0);
  gl_PointSize = max(1.0, uPointSize * uDpr);

  vColor = color;
  vAlpha = alpha;
}
`;

const PARTICLE_FRAG = `#version 300 es
precision highp float;

in vec3 vColor;
in float vAlpha;
out vec4 fragColor;

void main() {
  if (vAlpha <= 0.04) discard;
  // Crisp micro-pixel square with premultiplied alpha for clean transparent compositing
  fragColor = vec4(vColor * vAlpha, vAlpha);
}
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(gl, vertSrc, fragSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  if (!prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  return prog;
}

function createTrailFBO(gl, width, height) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);

  // Initialize to zero density, neutral (0.5, 0.5) velocity, zero heat
  gl.viewport(0, 0, width, height);
  gl.clearColor(0.0, 0.5, 0.5, 0.0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  if (status !== gl.FRAMEBUFFER_COMPLETE) {
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(tex);
    return null;
  }
  return { fbo, tex, width, height };
}

/**
 * 3-Act Living Micro-Pixel Hero Choreography:
 * - Outer track: 330vh sticky choreography (100vh when prefers-reduced-motion: reduce)
 * - Act 1 (~0%–8%): "Where product rigor / meets a designer’s eye."
 * - Act 2 (~28%–44%): Fluid swirl scatter -> "hi, im riya"
 * - Act 3 (~68%–100%): Fluid swirl scatter -> Riya's portrait + "that's me!" + 5-line bio + [ RIYA · 01 ] B&W viewfinder lens
 * - Engine: Pure WebGL2 with 2-FBO 0.25x ping-pong fluid bleed trail (curl advection, 4-neighbor dilation,
 *   stochastic hash decay, velocity-scaled capsule splats, ambient Bezier ghost flow) + automatic Canvas 2D fallback.
 */
export default function HeroStory({ footerRef }) {
  const trackRef = useRef(null);
  const stickyRef = useRef(null);
  const glCanvasRef = useRef(null);
  const overlayCanvasRef = useRef(null);
  const scrollCueRef = useRef(null);
  const leftNoteRef = useRef(null);
  const rightStoryRef = useRef(null);
  const mobileStoryRef = useRef(null);
  const phoneNoteRef = useRef(null);

  useEffect(() => {
    const trackEl = trackRef.current;
    const stickyEl = stickyRef.current;
    const glCanvas = glCanvasRef.current;
    const overlayCanvas = overlayCanvasRef.current;
    if (!trackEl || !stickyEl || !glCanvas || !overlayCanvas) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    trackEl.style.height = prefersReduced ? '100vh' : '330vh';

    const overlayCtx = overlayCanvas.getContext('2d');
    if (!overlayCtx) return undefined;

    // Attempt WebGL2 initialization; gracefully fall back to Canvas 2D if unavailable
    let gl = null;
    let glState = null;
    let fallbackCtx = null;

    const tryInitWebGL2 = () => {
      const ctx = glCanvas.getContext('webgl2', {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: true,
        powerPreference: 'high-performance',
      });
      if (!ctx) return null;

      const trailProg = createProgram(ctx, FULLSCREEN_VERT, TRAIL_FRAG);
      const particleProg = createProgram(ctx, PARTICLE_VERT, PARTICLE_FRAG);
      if (!trailProg || !particleProg) return null;

      const quadVao = ctx.createVertexArray();
      const particleVao = ctx.createVertexArray();
      const act1Buf = ctx.createBuffer();
      const act2Buf = ctx.createBuffer();
      const act3Buf = ctx.createBuffer();
      const metaBuf = ctx.createBuffer();

      ctx.bindVertexArray(particleVao);

      ctx.bindBuffer(ctx.ARRAY_BUFFER, act1Buf);
      ctx.enableVertexAttribArray(0);
      ctx.vertexAttribPointer(0, 4, ctx.FLOAT, false, 0, 0);

      ctx.bindBuffer(ctx.ARRAY_BUFFER, act2Buf);
      ctx.enableVertexAttribArray(1);
      ctx.vertexAttribPointer(1, 4, ctx.FLOAT, false, 0, 0);

      ctx.bindBuffer(ctx.ARRAY_BUFFER, act3Buf);
      ctx.enableVertexAttribArray(2);
      ctx.vertexAttribPointer(2, 4, ctx.FLOAT, false, 0, 0);

      ctx.bindBuffer(ctx.ARRAY_BUFFER, metaBuf);
      ctx.enableVertexAttribArray(3);
      ctx.vertexAttribPointer(3, 4, ctx.FLOAT, false, 0, 0);

      ctx.bindVertexArray(null);

      const trailLocs = {
        uPrevTrail: ctx.getUniformLocation(trailProg, 'uPrevTrail'),
        uTexel: ctx.getUniformLocation(trailProg, 'uTexel'),
        uAspect: ctx.getUniformLocation(trailProg, 'uAspect'),
        uTime: ctx.getUniformLocation(trailProg, 'uTime'),
        uDt: ctx.getUniformLocation(trailProg, 'uDt'),
        uPrevMouse: ctx.getUniformLocation(trailProg, 'uPrevMouse'),
        uCurrMouse: ctx.getUniformLocation(trailProg, 'uCurrMouse'),
        uMouseVel: ctx.getUniformLocation(trailProg, 'uMouseVel'),
        uMouseActive: ctx.getUniformLocation(trailProg, 'uMouseActive'),
        uMouseSpeed: ctx.getUniformLocation(trailProg, 'uMouseSpeed'),
        uPrevGhost: ctx.getUniformLocation(trailProg, 'uPrevGhost'),
        uCurrGhost: ctx.getUniformLocation(trailProg, 'uCurrGhost'),
        uGhostVel: ctx.getUniformLocation(trailProg, 'uGhostVel'),
        uGhostActive: ctx.getUniformLocation(trailProg, 'uGhostActive'),
        uClickPos: ctx.getUniformLocation(trailProg, 'uClickPos'),
        uClickPulse: ctx.getUniformLocation(trailProg, 'uClickPulse'),
        uReducedMotion: ctx.getUniformLocation(trailProg, 'uReducedMotion'),
      };

      const particleLocs = {
        uTrailTex: ctx.getUniformLocation(particleProg, 'uTrailTex'),
        uResolution: ctx.getUniformLocation(particleProg, 'uResolution'),
        uDpr: ctx.getUniformLocation(particleProg, 'uDpr'),
        uPointSize: ctx.getUniformLocation(particleProg, 'uPointSize'),
        uTime: ctx.getUniformLocation(particleProg, 'uTime'),
        uMorph12: ctx.getUniformLocation(particleProg, 'uMorph12'),
        uMorph23: ctx.getUniformLocation(particleProg, 'uMorph23'),
        uReducedMotion: ctx.getUniformLocation(particleProg, 'uReducedMotion'),
        uLensRect: ctx.getUniformLocation(particleProg, 'uLensRect'),
        uLensMask: ctx.getUniformLocation(particleProg, 'uLensMask'),
        uPortraitRect: ctx.getUniformLocation(particleProg, 'uPortraitRect'),
      };

      return {
        ctx,
        trailProg,
        particleProg,
        quadVao,
        particleVao,
        act1Buf,
        act2Buf,
        act3Buf,
        metaBuf,
        trailLocs,
        particleLocs,
        fbos: [null, null],
        readIdx: 0,
        count: 0,
      };
    };

    glState = tryInitWebGL2();
    if (glState) {
      gl = glState.ctx;
    } else {
      fallbackCtx = glCanvas.getContext('2d');
      if (!fallbackCtx) return undefined;
    }

    const activeGrid = gl ? GL_GRID : C2D_GRID;
    const sampleStep = Math.max(2, Math.round(activeGrid * SAMPLE_SCALE));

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
    let fallbackParticles = [];
    let rafId = 0;
    let disposed = false;

    let rawP = prefersReduced ? 1 : 0;
    let smoothP = prefersReduced ? 1 : 0;

    const pointer = {
      targetX: -999,
      targetY: -999,
      sx: -999,
      sy: -999,
      prevSx: -999,
      prevSy: -999,
      svx: 0,
      svy: 0,
      presence: 0,
      active: false,
      inPortrait: false,
      lensX: 0,
      lensY: 0,
      lensAlpha: 0,
      clickX: 0.5,
      clickY: 0.5,
      clickPulse: 0,
    };

    // Ambient Bezier ghost-stroke state (propagande.studio pf auto-flow)
    const ghost = {
      active: false,
      t: 0,
      duration: 1.8,
      cooldown: 1.4,
      p0x: 0.2,
      p0y: 0.5,
      p1x: 0.5,
      p1y: 0.4,
      p2x: 0.8,
      p2y: 0.5,
      prevX: 0.2,
      prevY: 0.5,
      currX: 0.2,
      currY: 0.5,
      vx: 0,
      vy: 0,
      seed: 1,
    };

    const spawnGhostStroke = () => {
      ghost.seed += 1;
      const r1 = seededRand(ghost.seed * 7 + 1);
      const r2 = seededRand(ghost.seed * 7 + 2);
      const r3 = seededRand(ghost.seed * 7 + 3);
      const r4 = seededRand(ghost.seed * 7 + 4);
      const leftToRight = r1 > 0.5;
      ghost.p0x = leftToRight ? 0.14 + r2 * 0.18 : 0.68 + r2 * 0.18;
      ghost.p2x = leftToRight ? 0.66 + r3 * 0.2 : 0.14 + r3 * 0.2;
      ghost.p0y = 0.36 + r4 * 0.28;
      ghost.p2y = 0.36 + seededRand(ghost.seed * 7 + 5) * 0.28;
      ghost.p1x = (ghost.p0x + ghost.p2x) * 0.5 + (r2 - 0.5) * 0.22;
      ghost.p1y = clamp((ghost.p0y + ghost.p2y) * 0.5 + (r3 - 0.5) * 0.26, 0.22, 0.78);
      ghost.prevX = ghost.p0x;
      ghost.prevY = ghost.p0y;
      ghost.currX = ghost.p0x;
      ghost.currY = ghost.p0y;
      ghost.vx = 0;
      ghost.vy = 0;
      ghost.t = 0;
      ghost.duration = 1.6 + r4 * 1.4;
      ghost.active = true;
    };

    const rebuildTrailFBOs = () => {
      if (!gl || !glState) return;
      for (let i = 0; i < 2; i++) {
        if (glState.fbos[i]) {
          gl.deleteFramebuffer(glState.fbos[i].fbo);
          gl.deleteTexture(glState.fbos[i].tex);
          glState.fbos[i] = null;
        }
      }
      const tw = Math.max(64, Math.round(vw * 0.25));
      const th = Math.max(64, Math.round(vh * 0.25));
      const f0 = createTrailFBO(gl, tw, th);
      const f1 = createTrailFBO(gl, tw, th);
      if (!f0 || !f1) {
        // Rare FBO failure -> fall back cleanly
        gl = null;
        glState = null;
        fallbackCtx = glCanvas.getContext('2d');
        return;
      }
      glState.fbos = [f0, f1];
      glState.readIdx = 0;
    };

    const computeLayout = () => {
      vw = window.innerWidth;
      vh = stickyEl.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      glCanvas.width = Math.floor(vw * dpr);
      glCanvas.height = Math.floor(vh * dpr);
      overlayCanvas.width = Math.floor(vw * dpr);
      overlayCanvas.height = Math.floor(vh * dpr);
      overlayCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (fallbackCtx) {
        fallbackCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      if (gl && glState) {
        rebuildTrailFBOs();
      }

      const isPhone = vw <= 767;
      const isTablet = vw > 767 && vw <= 1040;

      if (isPhone) {
        const navH = 64;
        const footerReserve = 112;
        const bioH = mobileStoryRef.current
          ? Math.max(64, mobileStoryRef.current.offsetHeight)
          : 78;
        const bioGap = clamp(Math.round(vh * 0.03), 18, 28);
        const topPad = clamp(Math.round(vh * 0.032), 14, 30);
        const maxPortraitH = Math.max(
          165,
          vh - navH - topPad - bioGap - bioH - footerReserve - 16
        );

        portraitRect.w = clamp(
          Math.min(286, Math.round(vw * 0.68), Math.round(maxPortraitH * (340 / 404))),
          168,
          286
        );
        portraitRect.h = Math.round(portraitRect.w * (404 / 340));
        const extraH = Math.max(0, maxPortraitH - portraitRect.h);
        portraitRect.x = Math.round(((vw - portraitRect.w) / 2) / activeGrid) * activeGrid;
        portraitRect.y =
          Math.round((navH + topPad + extraH * 0.18) / activeGrid) * activeGrid;

        if (mobileStoryRef.current) {
          mobileStoryRef.current.style.top = `${portraitRect.y + portraitRect.h + bioGap}px`;
          mobileStoryRef.current.style.bottom = '';
        }

        if (phoneNoteRef.current) {
          const noteLeft = clamp(
            portraitRect.x + Math.round(portraitRect.w * 0.62),
            Math.round(vw * 0.54),
            vw - 118
          );
          const noteTop = Math.max(navH + 2, portraitRect.y - 10);
          phoneNoteRef.current.style.left = `${noteLeft}px`;
          phoneNoteRef.current.style.top = `${noteTop}px`;
        }
      } else {
        if (mobileStoryRef.current) {
          mobileStoryRef.current.style.top = '';
          mobileStoryRef.current.style.bottom = '';
        }
        if (phoneNoteRef.current) {
          phoneNoteRef.current.style.left = '';
          phoneNoteRef.current.style.top = '';
        }

        if (isTablet) {
          portraitRect.w = clamp(Math.round(vw * 0.31), 236, 320);
          portraitRect.h = Math.round(portraitRect.w * (404 / 340));
          portraitRect.x = Math.round((vw - portraitRect.w) / 2 / activeGrid) * activeGrid;
          portraitRect.y = Math.round((vh - portraitRect.h) / 2 / activeGrid) * activeGrid - 14;
        } else {
          portraitRect.w = Math.min(340, Math.round(vw * 0.27));
          portraitRect.h = Math.round(portraitRect.w * (404 / 340));
          portraitRect.x = Math.round((vw - portraitRect.w) / 2 / activeGrid) * activeGrid;
          portraitRect.y = Math.round((vh - portraitRect.h) / 2 / activeGrid) * activeGrid - 18;
        }
      }

      const midY = portraitRect.y + Math.round(portraitRect.h * 0.47);
      const sideGap = isTablet
        ? Math.max(16, Math.min(26, vw * 0.02))
        : Math.max(18, Math.min(30, vw * 0.022));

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

    // Act 1: "Where product rigor / meets a designer’s eye."
    const sampleAct1Points = () => {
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

      const maxWidthRatio = vw < 640 ? 0.88 : 0.82;
      let sansSize = Math.round(clamp(vw * (vw < 640 ? 0.078 : 0.052), 24, 72));
      let serifSize = Math.round(sansSize * 0.98);

      const measureLines = (sSize, eSize) => {
        oCtx.font = `700 ${sSize}px "Cabinet Grotesk", -apple-system, BlinkMacSystemFont, sans-serif`;
        const l1W = oCtx.measureText(line1).width;
        const preW = oCtx.measureText(line2Prefix).width;
        oCtx.font = `italic 400 ${eSize}px "Sentient", Georgia, serif`;
        const accW = oCtx.measureText(line2Accent).width;
        return { l1W, preW, accW, l2W: preW + accW };
      };

      let m = measureLines(sansSize, serifSize);
      const maxAllowedW = vw * maxWidthRatio;
      const widest = Math.max(m.l1W, m.l2W);
      if (widest > maxAllowedW) {
        sansSize = Math.max(20, Math.floor(sansSize * (maxAllowedW / widest)));
        serifSize = Math.round(sansSize * 0.98);
        m = measureLines(sansSize, serifSize);
      }

      const lineGap = Math.round(sansSize * 1.2);
      const centerY = vh * 0.49;
      const line1Y = Math.round(centerY - lineGap * 0.5 + sansSize * 0.28);
      const line2Y = Math.round(line1Y + lineGap);

      oCtx.textBaseline = 'alphabetic';

      oCtx.fillStyle = '#141413';
      oCtx.font = `700 ${sansSize}px "Cabinet Grotesk", -apple-system, BlinkMacSystemFont, sans-serif`;
      oCtx.fillText(line1, Math.round((vw - m.l1W) / 2), line1Y);

      const line2StartX = Math.round((vw - m.l2W) / 2);
      oCtx.fillStyle = '#141413';
      oCtx.font = `700 ${sansSize}px "Cabinet Grotesk", -apple-system, BlinkMacSystemFont, sans-serif`;
      oCtx.fillText(line2Prefix, line2StartX, line2Y);

      oCtx.fillStyle = '#C85A3A';
      oCtx.font = `italic 400 ${serifSize}px "Sentient", Georgia, serif`;
      oCtx.fillText(line2Accent, line2StartX + m.preW, line2Y);

      const scanYMin = Math.max(sampleStep, Math.floor((line1Y - serifSize * 1.25) * SAMPLE_SCALE));
      const scanYMax = Math.min(oh - sampleStep, Math.ceil((line2Y + serifSize * 0.65) * SAMPLE_SCALE));
      const scanH = Math.max(1, scanYMax - scanYMin);
      const scan = oCtx.getImageData(0, scanYMin, ow, scanH).data;
      const pts = [];

      for (let gy = scanYMin; gy < scanYMax; gy += sampleStep) {
        const rowOffset = (gy - scanYMin) * ow;
        for (let gx = sampleStep; gx < ow - sampleStep; gx += sampleStep) {
          const idx = (rowOffset + gx) * 4;
          if (scan[idx + 3] > 34) {
            const isTerra = scan[idx] > 110;
            pts.push({
              x: gx / SAMPLE_SCALE,
              y: gy / SAMPLE_SCALE,
              cIdx: isTerra ? 4 : 0,
            });
          }
        }
      }
      return pts;
    };

    // Act 2: "hi, im riya" (crisp charcoal Cabinet Grotesk + terracotta italic Sentient)
    const sampleAct2Points = () => {
      const ow = Math.round(vw * SAMPLE_SCALE);
      const oh = Math.round(vh * SAMPLE_SCALE);
      const off = document.createElement('canvas');
      off.width = ow;
      off.height = oh;
      const oCtx = off.getContext('2d');
      oCtx.clearRect(0, 0, ow, oh);
      oCtx.scale(SAMPLE_SCALE, SAMPLE_SCALE);

      const prefix = 'hi, im ';
      const accent = 'riya';

      const maxWidthRatio = vw < 640 ? 0.86 : 0.72;
      let sansSize = Math.round(clamp(vw * 0.054, 24, 72));
      let serifSize = Math.round(sansSize * 0.98);

      const measureLine = (sSize, eSize) => {
        oCtx.font = `700 ${sSize}px "Cabinet Grotesk", -apple-system, BlinkMacSystemFont, sans-serif`;
        const preW = oCtx.measureText(prefix).width;
        oCtx.font = `italic 400 ${eSize}px "Sentient", Georgia, serif`;
        const accW = oCtx.measureText(accent).width;
        return { preW, accW, totalW: preW + accW };
      };

      let m = measureLine(sansSize, serifSize);
      const maxAllowedW = vw * maxWidthRatio;
      if (m.totalW > maxAllowedW) {
        sansSize = Math.max(22, Math.floor(sansSize * (maxAllowedW / m.totalW)));
        serifSize = Math.round(sansSize * 0.98);
        m = measureLine(sansSize, serifSize);
      }

      const baselineY = Math.round(vh * 0.51 + sansSize * 0.24);
      const startX = Math.round((vw - m.totalW) / 2);

      oCtx.textBaseline = 'alphabetic';
      oCtx.fillStyle = '#141413';
      oCtx.font = `700 ${sansSize}px "Cabinet Grotesk", -apple-system, BlinkMacSystemFont, sans-serif`;
      oCtx.fillText(prefix, startX, baselineY);

      oCtx.fillStyle = '#C85A3A';
      oCtx.font = `italic 400 ${serifSize}px "Sentient", Georgia, serif`;
      oCtx.fillText(accent, startX + m.preW, baselineY);

      const scanYMin = Math.max(sampleStep, Math.floor((baselineY - serifSize * 1.2) * SAMPLE_SCALE));
      const scanYMax = Math.min(oh - sampleStep, Math.ceil((baselineY + serifSize * 0.65) * SAMPLE_SCALE));
      const scanH = Math.max(1, scanYMax - scanYMin);
      const scan = oCtx.getImageData(0, scanYMin, ow, scanH).data;
      const pts = [];

      for (let gy = scanYMin; gy < scanYMax; gy += sampleStep) {
        const rowOffset = (gy - scanYMin) * ow;
        for (let gx = sampleStep; gx < ow - sampleStep; gx += sampleStep) {
          const idx = (rowOffset + gx) * 4;
          if (scan[idx + 3] > 34) {
            const isTerra = scan[idx] > 110;
            pts.push({
              x: gx / SAMPLE_SCALE,
              y: gy / SAMPLE_SCALE,
              cIdx: isTerra ? 4 : 0,
            });
          }
        }
      }
      return pts;
    };

    // Act 3: Riya's Bayer-dithered micro-pixel portrait + crisp B&W clarity cutout
    const sampleAct3Points = () => {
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
      for (let gy = sampleStep; gy < sph - sampleStep; gy += sampleStep) {
        const by = Math.floor(gy / sampleStep) & 3;
        for (let gx = sampleStep; gx < spw - sampleStep; gx += sampleStep) {
          const bx = Math.floor(gx / sampleStep) & 3;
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

    const pickAnchor = (pts, i, fallbackX, fallbackY, r1, r2) => {
      if (i < pts.length) {
        return { x: pts[i].x, y: pts[i].y, cIdx: pts[i].cIdx, alpha: 1 };
      }
      if (pts.length > 0) {
        const ref = pts[i % pts.length];
        return {
          x: ref.x + (r1 - 0.5) * 26,
          y: ref.y + (r2 - 0.5) * 26,
          cIdx: ref.cIdx,
          alpha: 0,
        };
      }
      return { x: fallbackX, y: fallbackY, cIdx: 3, alpha: 0 };
    };

    const rebuildSystem = () => {
      if (disposed) return;
      computeLayout();

      const act1Pts = sampleAct1Points();
      const act2Pts = sampleAct2Points();
      const act3Pts = portraitReady ? sampleAct3Points() : [];

      shuffleDeterministic(act1Pts, 173);
      shuffleDeterministic(act2Pts, 419);
      shuffleDeterministic(act3Pts, 709);

      const total = Math.max(act1Pts.length, act2Pts.length, act3Pts.length);

      if (gl && glState) {
        const a1Data = new Float32Array(total * 4);
        const a2Data = new Float32Array(total * 4);
        const a3Data = new Float32Array(total * 4);
        const metaData = new Float32Array(total * 4);

        for (let i = 0; i < total; i++) {
          const r1 = seededRand(i * 4 + 1);
          const r2 = seededRand(i * 4 + 2);
          const r3 = seededRand(i * 4 + 3);
          const r4 = seededRand(i * 4 + 4);

          const fx = r1 * vw;
          const fy = r2 * vh;

          const p1 = pickAnchor(act1Pts, i, fx, fy, r1, r2);
          const p2 = pickAnchor(act2Pts, i, fx, fy, r2, r3);
          const p3 = pickAnchor(act3Pts, i, fx, fy, r3, r4);

          const off = i * 4;
          a1Data[off] = p1.x;
          a1Data[off + 1] = p1.y;
          a1Data[off + 2] = p1.cIdx;
          a1Data[off + 3] = p1.alpha;

          a2Data[off] = p2.x;
          a2Data[off + 1] = p2.y;
          a2Data[off + 2] = p2.cIdx;
          a2Data[off + 3] = p2.alpha;

          a3Data[off] = p3.x;
          a3Data[off + 1] = p3.y;
          a3Data[off + 2] = p3.cIdx;
          a3Data[off + 3] = p3.alpha;

          metaData[off] = r2; // delay
          metaData[off + 1] = r1 * Math.PI * 2; // phase
          metaData[off + 2] = r3 > 0.5 ? 1 : -1; // arcSign
          metaData[off + 3] = r4; // sparkRand
        }

        gl.bindBuffer(gl.ARRAY_BUFFER, glState.act1Buf);
        gl.bufferData(gl.ARRAY_BUFFER, a1Data, gl.STATIC_DRAW);

        gl.bindBuffer(gl.ARRAY_BUFFER, glState.act2Buf);
        gl.bufferData(gl.ARRAY_BUFFER, a2Data, gl.STATIC_DRAW);

        gl.bindBuffer(gl.ARRAY_BUFFER, glState.act3Buf);
        gl.bufferData(gl.ARRAY_BUFFER, a3Data, gl.STATIC_DRAW);

        gl.bindBuffer(gl.ARRAY_BUFFER, glState.metaBuf);
        gl.bufferData(gl.ARRAY_BUFFER, metaData, gl.STATIC_DRAW);

        glState.count = total;
      } else {
        const nextParticles = [];
        for (let i = 0; i < total; i++) {
          const r1 = seededRand(i * 4 + 1);
          const r2 = seededRand(i * 4 + 2);
          const r3 = seededRand(i * 4 + 3);
          const r4 = seededRand(i * 4 + 4);
          const fx = r1 * vw;
          const fy = r2 * vh;

          const p1 = pickAnchor(act1Pts, i, fx, fy, r1, r2);
          const p2 = pickAnchor(act2Pts, i, fx, fy, r2, r3);
          const p3 = pickAnchor(act3Pts, i, fx, fy, r3, r4);

          const arcSign = r3 > 0.5 ? 1 : -1;
          const dx12 = p2.x - p1.x;
          const dy12 = p2.y - p1.y;
          const l12 = Math.hypot(dx12, dy12) || 1;
          const amp12 = (34 + r4 * 96) * arcSign;

          const dx23 = p3.x - p2.x;
          const dy23 = p3.y - p2.y;
          const l23 = Math.hypot(dx23, dy23) || 1;
          const amp23 = (36 + (1 - r4) * 100) * -arcSign;

          nextParticles.push({
            x1: p1.x,
            y1: p1.y,
            c1: p1.cIdx,
            a1: p1.alpha,
            x2: p2.x,
            y2: p2.y,
            c2: p2.cIdx,
            a2: p2.alpha,
            x3: p3.x,
            y3: p3.y,
            c3: p3.cIdx,
            a3: p3.alpha,
            cx12: (p1.x + p2.x) * 0.5 + (-dy12 / l12) * amp12,
            cy12: (p1.y + p2.y) * 0.5 + (dx12 / l12) * amp12,
            cx23: (p2.x + p3.x) * 0.5 + (-dy23 / l23) * amp23,
            cy23: (p2.y + p3.y) * 0.5 + (dx23 / l23) * amp23,
            delay: r2 * 0.24,
            phase: r1 * Math.PI * 2,
            sparkIdx: r4 > 0.56 ? 4 : r4 > 0.28 ? 5 : 0,
            ox: 0,
            oy: 0,
            vx: 0,
            vy: 0,
            hot: 0,
            _x: p1.x,
            _y: p1.y,
          });
        }
        fallbackParticles = nextParticles;
      }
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
        pointer.prevSx = nx;
        pointer.prevSy = ny;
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
      if (smoothP >= 0.66) return;

      pointer.clickX = clamp(cx / Math.max(1, vw), 0, 1);
      pointer.clickY = clamp(1 - cy / Math.max(1, vh), 0, 1);
      pointer.clickPulse = 1.0;

      if (!gl && fallbackParticles.length) {
        const clickRadius = 120;
        const clickRadSq = clickRadius * clickRadius;
        for (let i = 0; i < fallbackParticles.length; i++) {
          const pt = fallbackParticles[i];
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
      }
    };

    const onPixelBurst = (e) => {
      const { x, y } = e.detail || {};
      if (typeof x !== 'number' || typeof y !== 'number') return;
      const rect = stickyEl.getBoundingClientRect();
      pointer.clickX = clamp((x - rect.left) / Math.max(1, vw), 0, 1);
      pointer.clickY = clamp(1 - (y - rect.top) / Math.max(1, vh), 0, 1);
      pointer.clickPulse = 1.0;
    };

    const onTouchBurst = (e) => {
      if (e.pointerType !== 'touch') return;
      onClick(e);
    };

    stickyEl.addEventListener('mousemove', onMouseMove);
    stickyEl.addEventListener('mouseleave', onMouseLeave);
    stickyEl.addEventListener('click', onClick);
    stickyEl.addEventListener('pointerdown', onTouchBurst, { passive: true });
    window.addEventListener('riya-pixel-burst', onPixelBurst);

    const drawViewfinderLens = (alpha, lx, ly, LENS) => {
      overlayCtx.clearRect(0, 0, vw, vh);
      if (alpha <= 0.02 || !portraitReady) return;

      overlayCtx.save();
      overlayCtx.globalAlpha = alpha;

      overlayCtx.save();
      overlayCtx.beginPath();
      overlayCtx.rect(lx, ly, LENS, LENS);
      overlayCtx.clip();
      overlayCtx.drawImage(bwCanvas, portraitRect.x, portraitRect.y, portraitRect.w, portraitRect.h);
      overlayCtx.restore();

      overlayCtx.strokeStyle = '#141413';
      overlayCtx.lineWidth = 1.2;
      overlayCtx.strokeRect(lx, ly, LENS, LENS);

      const b = 10;
      overlayCtx.strokeStyle = '#C85A3A';
      overlayCtx.lineWidth = 1.9;
      overlayCtx.beginPath();
      overlayCtx.moveTo(lx, ly + b);
      overlayCtx.lineTo(lx, ly);
      overlayCtx.lineTo(lx + b, ly);
      overlayCtx.moveTo(lx + LENS - b, ly);
      overlayCtx.lineTo(lx + LENS, ly);
      overlayCtx.lineTo(lx + LENS, ly + b);
      overlayCtx.moveTo(lx, ly + LENS - b);
      overlayCtx.lineTo(lx, ly + LENS);
      overlayCtx.lineTo(lx + b, ly + LENS);
      overlayCtx.moveTo(lx + LENS - b, ly + LENS);
      overlayCtx.lineTo(lx + LENS, ly + LENS);
      overlayCtx.lineTo(lx + LENS, ly + LENS - b);
      overlayCtx.stroke();

      overlayCtx.fillStyle = '#141413';
      overlayCtx.fillRect(lx, ly - 17, 78, 17);
      overlayCtx.fillStyle = '#FAF5ED';
      overlayCtx.font = '400 9px "Space Mono", monospace';
      overlayCtx.fillText('[ RIYA · 01 ]', lx + 6, ly - 5);

      overlayCtx.restore();
    };

    const updateDOMChoreography = (p) => {
      if (scrollCueRef.current) {
        const cueAlpha = 1 - smoothstep(0.01, 0.08, p);
        scrollCueRef.current.style.opacity = cueAlpha.toFixed(3);
      }

      // Act 3A: Left handwritten "that's me!" + curved arrow (tablet/desktop) & top-right phone note
      const act3AT = smoothstep(0.66, 0.76, p);
      if (leftNoteRef.current) {
        leftNoteRef.current.style.opacity = act3AT.toFixed(3);
        leftNoteRef.current.style.transform = `translate(${((1 - act3AT) * -22).toFixed(2)}px, -50%)`;
      }
      if (phoneNoteRef.current) {
        phoneNoteRef.current.style.opacity = act3AT.toFixed(3);
        phoneNoteRef.current.style.transform = `translateY(${((1 - act3AT) * -10).toFixed(2)}px)`;
      }

      // Act 3B: Right 5-line bio block & compact mobile caption
      const act3BT = smoothstep(0.74, 0.86, p);
      if (rightStoryRef.current) {
        rightStoryRef.current.style.opacity = act3BT.toFixed(3);
        rightStoryRef.current.style.transform = `translate(${((1 - act3BT) * 24).toFixed(2)}px, -50%)`;
        rightStoryRef.current.style.pointerEvents = act3BT > 0.5 ? 'auto' : 'none';
      }

      if (mobileStoryRef.current) {
        mobileStoryRef.current.style.opacity = act3BT.toFixed(3);
        mobileStoryRef.current.style.transform = `translateY(${((1 - act3BT) * 16).toFixed(2)}px)`;
        mobileStoryRef.current.style.pointerEvents = act3BT > 0.5 ? 'auto' : 'none';
      }

      // End-scroll fixed footer reveal — synced with SiteShell header bottomAlpha (0.86 -> 0.96)
      if (footerRef?.current) {
        const footerAlpha = prefersReduced ? 1 : smoothstep(0.86, 0.96, p);
        const isFooterActive = footerAlpha > 0.5;
        footerRef.current.style.opacity = footerAlpha.toFixed(3);
        footerRef.current.style.transform = `translateY(${((1 - footerAlpha) * 10).toFixed(2)}px)`;
        footerRef.current.style.visibility = footerAlpha > 0.02 ? 'visible' : 'hidden';
        footerRef.current.style.pointerEvents = isFooterActive ? 'auto' : 'none';
        footerRef.current.classList.toggle('is-inactive', !isFooterActive);
      }
    };

    const buckets = PALETTE.map(() => []);
    let lastTs = 0;

    const render = (ts) => {
      const dt = lastTs ? clamp((ts - lastTs) / 16.667, 0.25, 2.0) : 1;
      const dtSec = dt * (1 / 60);
      lastTs = ts;

      const diff = rawP - smoothP;
      if (Math.abs(diff) < 0.0005) smoothP = rawP;
      else smoothP += diff * (Math.abs(diff) > 0.12 ? 0.32 : 0.2);

      updateDOMChoreography(smoothP);

      // Smooth pointer interpolation
      const presenceLerp = 1 - Math.pow(1 - (pointer.active ? 0.24 : 0.14), dt);
      pointer.presence += ((pointer.active ? 1 : 0) - pointer.presence) * presenceLerp;

      pointer.prevSx = pointer.sx;
      pointer.prevSy = pointer.sy;

      if (pointer.active) {
        const posLerp = 1 - Math.pow(1 - 0.28, dt);
        pointer.sx += (pointer.targetX - pointer.sx) * posLerp;
        pointer.sy += (pointer.targetY - pointer.sy) * posLerp;

        const instVx = clamp((pointer.sx - pointer.prevSx) / dt, -28, 28);
        const instVy = clamp((pointer.sy - pointer.prevSy) / dt, -28, 28);
        const velLerp = 1 - Math.pow(1 - 0.28, dt);
        pointer.svx += (instVx - pointer.svx) * velLerp;
        pointer.svy += (instVy - pointer.svy) * velLerp;
      } else {
        const velDecay = Math.pow(0.84, dt);
        pointer.svx *= velDecay;
        pointer.svy *= velDecay;
      }

      if (pointer.clickPulse > 0.005) {
        pointer.clickPulse = Math.max(0, pointer.clickPulse - 0.032 * dt);
      } else {
        pointer.clickPulse = 0;
      }

      // Advance subtle ambient ghost Bezier stroke
      if (!prefersReduced) {
        if (ghost.active) {
          ghost.prevX = ghost.currX;
          ghost.prevY = ghost.currY;
          ghost.t += dtSec / ghost.duration;
          if (ghost.t >= 1) {
            ghost.active = false;
            ghost.cooldown = 2.4 + seededRand(ghost.seed * 13 + 7) * 2.2;
          } else {
            const u = ghost.t;
            const inv = 1 - u;
            ghost.currX = inv * inv * ghost.p0x + 2 * inv * u * ghost.p1x + u * u * ghost.p2x;
            ghost.currY = inv * inv * ghost.p0y + 2 * inv * u * ghost.p1y + u * u * ghost.p2y;
            ghost.vx = clamp((ghost.currX - ghost.prevX) * 26, -0.5, 0.5);
            // UV +Y is up, CSS vel +Y is down
            ghost.vy = clamp(-(ghost.currY - ghost.prevY) * 26, -0.5, 0.5);
          }
        } else {
          ghost.cooldown -= dtSec;
          if (ghost.cooldown <= 0) {
            spawnGhostStroke();
          }
        }
      }

      // 3-Act Morph Progress:
      // Act 1: 0.00 - 0.08 | Morph 1->2: 0.08 - 0.28 | Act 2: 0.28 - 0.44 | Morph 2->3: 0.44 - 0.68 | Act 3: 0.68 - 1.00
      const morph12 = clamp((smoothP - 0.08) / 0.2, 0, 1);
      const morph23 = clamp((smoothP - 0.44) / 0.24, 0, 1);

      const showLens = smoothP >= 0.66 && pointer.inPortrait;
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

      if (gl && glState && glState.fbos[0] && glState.fbos[1]) {
        const timeSec = ts * 0.001;
        const readFbo = glState.fbos[glState.readIdx];
        const writeIdx = 1 - glState.readIdx;
        const writeFbo = glState.fbos[writeIdx];

        // Pass 1: Update 0.25x Ping-Pong Fluid Bleed Trail FBO
        gl.bindFramebuffer(gl.FRAMEBUFFER, writeFbo.fbo);
        gl.viewport(0, 0, writeFbo.width, writeFbo.height);
        gl.disable(gl.BLEND);
        gl.useProgram(glState.trailProg);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, readFbo.tex);

        const tl = glState.trailLocs;
        gl.uniform1i(tl.uPrevTrail, 0);
        gl.uniform2f(tl.uTexel, 1 / writeFbo.width, 1 / writeFbo.height);
        gl.uniform1f(tl.uAspect, vw / Math.max(1, vh));
        gl.uniform1f(tl.uTime, timeSec);
        gl.uniform1f(tl.uDt, dt);

        const prevMx = clamp(pointer.prevSx / Math.max(1, vw), 0, 1);
        const prevMy = clamp(1 - pointer.prevSy / Math.max(1, vh), 0, 1);
        const currMx = clamp(pointer.sx / Math.max(1, vw), 0, 1);
        const currMy = clamp(1 - pointer.sy / Math.max(1, vh), 0, 1);
        const mouseSpeed = Math.hypot(pointer.svx, pointer.svy);

        gl.uniform2f(tl.uPrevMouse, prevMx, prevMy);
        gl.uniform2f(tl.uCurrMouse, currMx, currMy);
        gl.uniform2f(
          tl.uMouseVel,
          clamp(pointer.svx / 14, -1, 1),
          clamp(pointer.svy / 14, -1, 1)
        );
        gl.uniform1f(tl.uMouseActive, pointer.presence);
        gl.uniform1f(tl.uMouseSpeed, mouseSpeed);

        const ghostEnv = ghost.active ? Math.sin(ghost.t * Math.PI) : 0;
        gl.uniform2f(tl.uPrevGhost, ghost.prevX, ghost.prevY);
        gl.uniform2f(tl.uCurrGhost, ghost.currX, ghost.currY);
        gl.uniform2f(tl.uGhostVel, ghost.vx, ghost.vy);
        gl.uniform1f(tl.uGhostActive, ghostEnv);

        gl.uniform2f(tl.uClickPos, pointer.clickX, pointer.clickY);
        gl.uniform1f(tl.uClickPulse, pointer.clickPulse);
        gl.uniform1f(tl.uReducedMotion, prefersReduced ? 1.0 : 0.0);

        gl.bindVertexArray(glState.quadVao);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        glState.readIdx = writeIdx;

        // Pass 2: Render Ultra-Fine Living Micro-Pixels to Screen
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        if (glState.count > 0) {
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          gl.useProgram(glState.particleProg);

          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, writeFbo.tex);

          const pl = glState.particleLocs;
          gl.uniform1i(pl.uTrailTex, 0);
          gl.uniform2f(pl.uResolution, vw, vh);
          gl.uniform1f(pl.uDpr, dpr);
          gl.uniform1f(pl.uPointSize, 1.28);
          gl.uniform1f(pl.uTime, timeSec);
          gl.uniform1f(pl.uMorph12, morph12);
          gl.uniform1f(pl.uMorph23, morph23);
          gl.uniform1f(pl.uReducedMotion, prefersReduced ? 1.0 : 0.0);
          gl.uniform4f(pl.uLensRect, lx, ly, LENS, LENS);
          gl.uniform1f(pl.uLensMask, pointer.lensAlpha);
          gl.uniform4f(pl.uPortraitRect, portraitRect.x, portraitRect.y, portraitRect.w, portraitRect.h);

          gl.bindVertexArray(glState.particleVao);
          gl.drawArrays(gl.POINTS, 0, glState.count);
        }
      } else if (fallbackCtx) {
        // Automatic Canvas 2D Fallback
        fallbackCtx.clearRect(0, 0, vw, vh);

        const canRipple = !prefersReduced && pointer.presence > 0.01 && smoothP < 0.66;
        const rippleRadius = 78;
        const rippleRadSq = rippleRadius * rippleRadius;
        const pointerSpeed = Math.min(Math.hypot(pointer.svx, pointer.svy), 20);
        const swirlScale = (0.18 + pointerSpeed * 0.045) * pointer.presence;
        const radialScale = 1.45 * pointer.presence;
        const wakeScale = 0.21 * pointer.presence;
        const springK = 0.052 * dt;
        const damp = Math.pow(0.84, dt);
        const hotDecay = Math.pow(0.92, dt);
        const maskLens = pointer.lensAlpha > 0.5;
        const pixSize = 1.28;

        for (let b = 0; b < buckets.length; b++) buckets[b].length = 0;

        for (let i = 0; i < fallbackParticles.length; i++) {
          const pt = fallbackParticles[i];
          const t12 = smoothstep(pt.delay, 0.76 + pt.delay, morph12);
          const t23 = smoothstep(pt.delay, 0.76 + pt.delay, morph23);

          const inv12 = 1 - t12;
          const p12x = inv12 * inv12 * pt.x1 + 2 * inv12 * t12 * pt.cx12 + t12 * t12 * pt.x2;
          const p12y = inv12 * inv12 * pt.y1 + 2 * inv12 * t12 * pt.cy12 + t12 * t12 * pt.y2;

          const inv23 = 1 - t23;
          let bx = inv23 * inv23 * p12x + 2 * inv23 * t23 * pt.cx23 + t23 * t23 * pt.x3;
          let by = inv23 * inv23 * p12y + 2 * inv23 * t23 * pt.cy23 + t23 * t23 * pt.y3;

          if (!prefersReduced) {
            bx += Math.sin(ts * 0.0014 + pt.phase) * 0.24;
            by += Math.cos(ts * 0.0012 + pt.phase) * 0.24;
          }

          if (canRipple) {
            const dx = bx + pt.ox - pointer.sx;
            const dy = by + pt.oy - pointer.sy;
            const distSq = dx * dx + dy * dy;
            if (distSq < rippleRadSq && distSq > 0.04) {
              const dist = Math.sqrt(distSq);
              const u = dist / rippleRadius;
              const falloff = Math.exp(-3.4 * u * u) * (1 - u * u);
              const invDist = 1 / dist;
              const nx = dx * invDist;
              const ny = dy * invDist;
              const curl = (nx * pointer.svy - ny * pointer.svx) / (pointerSpeed + 1.5);
              pt.vx += (nx * falloff * radialScale - ny * falloff * swirlScale * curl + pointer.svx * falloff * wakeScale) * dt;
              pt.vy += (ny * falloff * radialScale + nx * falloff * swirlScale * curl + pointer.svy * falloff * wakeScale) * dt;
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

          const alpha = (pt.a1 * inv12 + pt.a2 * t12) * inv23 + pt.a3 * t23;
          if (alpha <= 0.08) continue;

          if (maskLens && drawX >= lx && drawX <= lx + LENS && drawY >= ly && drawY <= ly + LENS) {
            continue;
          }

          let cIdx = t23 > 0.5 ? pt.c3 : t12 > 0.5 ? pt.c2 : pt.c1;
          if (pt.hot > 0.22) {
            cIdx = pt.hot > 0.42 ? pt.sparkIdx : 4;
          }
          buckets[cIdx].push(drawX, drawY);
        }

        for (let b = 0; b < buckets.length; b++) {
          const arr = buckets[b];
          if (!arr.length) continue;
          fallbackCtx.fillStyle = PALETTE[b];
          for (let j = 0; j < arr.length; j += 2) {
            fallbackCtx.fillRect(arr[j], arr[j + 1], pixSize, pixSize);
          }
        }
      }

      drawViewfinderLens(pointer.lensAlpha, lx, ly, LENS);

      rafId = requestAnimationFrame(render);
    };

    updateDOMChoreography(smoothP);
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
      stickyEl.removeEventListener('pointerdown', onTouchBurst);
      window.removeEventListener('riya-pixel-burst', onPixelBurst);

      if (gl && glState) {
        for (let i = 0; i < 2; i++) {
          if (glState.fbos[i]) {
            gl.deleteFramebuffer(glState.fbos[i].fbo);
            gl.deleteTexture(glState.fbos[i].tex);
          }
        }
        gl.deleteBuffer(glState.act1Buf);
        gl.deleteBuffer(glState.act2Buf);
        gl.deleteBuffer(glState.act3Buf);
        gl.deleteBuffer(glState.metaBuf);
        gl.deleteVertexArray(glState.quadVao);
        gl.deleteVertexArray(glState.particleVao);
        gl.deleteProgram(glState.trailProg);
        gl.deleteProgram(glState.particleProg);
      }
    };
  }, [footerRef]);

  return (
    <section
      className="rd-hero-track"
      id="scrollTrack"
      ref={trackRef}
      aria-label="Interactive pixel hero story"
    >
      <h1 className="sr-only">
        RIYA NIGAM: Where product rigor meets a designer&rsquo;s eye. Hi, I&rsquo;m Riya.
      </h1>

      <div className="rd-hero-sticky" id="heroSticky" ref={stickyRef}>
        <canvas ref={glCanvasRef} className="rd-story-canvas" />
        <canvas
          ref={overlayCanvasRef}
          className="rd-story-canvas"
          style={{ zIndex: 2, pointerEvents: 'none' }}
          aria-hidden="true"
        />

        {/* Act 1 Pixel Bird Mini-Game (left) + Scroll Cue (right) */}
        <PixelBirdGame />

        <div className="rd-scroll-cue" ref={scrollCueRef}>
          <span>(scroll ↓)</span>
        </div>

        {/* Act 3A: Left Handwritten "that's me!" + Delicate Curved SVG Arrow */}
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

        {/* Act 3B: Right Single Refined Sentence */}
        <div className="rd-right-story" ref={rightStoryRef}>
          <p className="rd-right-lead">
            i <span className="try-to">(try to)</span> turn{' '}
            <span className="hl-butter">user behavior</span>
            <br />
            and messy data into
            <br />
            <strong>product strategy</strong>,
            <br />
            <strong>growth experiments</strong>,
            <br />
            and <span className="hl-terra">ai experiences</span>.
          </p>
          <div className="rd-right-cta">
            <VikiLink to="/work" label="VIEW WORK →" srLabel="View selected work" />
          </div>
        </div>

        {/* Act 3C: Phone Top-Right Handwritten "that's me!" + Delicate Curved Arrow */}
        <div className="rd-phone-annotation" ref={phoneNoteRef} aria-hidden="true">
          <span className="rd-phone-hand">that&apos;s me!</span>
          <svg className="rd-phone-arrow" viewBox="0 0 74 44" fill="none">
            <path
              d="M64 6 C 48 26, 28 34, 10 30"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M19 23 L 9 30 L 18 37"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Responsive Compact Caption for Phone Viewports (borderless, text only) */}
        <div className="rd-mobile-story" ref={mobileStoryRef}>
          <p className="rd-right-lead">
            i <span className="try-to">(try to)</span> turn{' '}
            <span className="hl-butter">user behavior</span> and messy data into{' '}
            <strong>product strategy</strong>, <strong>growth experiments</strong>, and{' '}
            <span className="hl-terra">ai experiences</span>.
          </p>
        </div>
      </div>
    </section>
  );
}
