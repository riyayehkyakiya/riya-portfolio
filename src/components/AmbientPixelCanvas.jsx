import { useEffect, useRef } from 'react';

const CELL_SIZE = 5.0;
const DOT_SIZE = 3.0;
const MAX_CRUMBS = 220;

const SIMPLEX_GLSL = `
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

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
`;

const FULLSCREEN_VERT = `#version 300 es
  out vec2 vUv;
  void main() {
    vec2 pos = vec2((gl_VertexID == 1) ? 3.0 : -1.0, (gl_VertexID == 2) ? 3.0 : -1.0);
    vUv = pos * 0.5 + 0.5;
    gl_Position = vec4(pos, 0.0, 1.0);
  }
`;

// Pass 1: Slim ping-pong fluid trail FBO (0.3x viewport resolution)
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

  ${SIMPLEX_GLSL}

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
    vec4 prev = texture(uPrevTrail, vUv);
    vec2 prevVel = (prev.gb - 0.5) * 2.0;

    vec2 curl = curlNoise(vUv * aspectVec * 3.4, uTime * 0.14) * 0.65
              + curlNoise(vUv * aspectVec * 7.2 + 3.7, uTime * 0.22) * 0.35;

    vec2 uvVel = vec2(prevVel.x, -prevVel.y);
    vec2 advOffset = (curl * 0.36 + uvVel * 0.45) * uTexel * (1.10 * uDt);
    vec2 advUv = clamp(vUv - advOffset, vec2(0.002), vec2(0.998));

    vec4 c = texture(uPrevTrail, advUv);
    vec4 nL = texture(uPrevTrail, advUv + vec2(-uTexel.x, 0.0) * 0.95);
    vec4 nR = texture(uPrevTrail, advUv + vec2(uTexel.x, 0.0) * 0.95);
    vec4 nU = texture(uPrevTrail, advUv + vec2(0.0, uTexel.y) * 0.95);
    vec4 nD = texture(uPrevTrail, advUv + vec2(0.0, -uTexel.y) * 0.95);

    float maxD = max(c.r, max(max(nL.r, nR.r), max(nU.r, nD.r)));
    float density = mix(c.r, maxD, 0.12);

    vec2 avgVel = (c.gb * 2.0 + nL.gb + nR.gb + nU.gb + nD.gb) / 6.0;
    vec2 vel = (avgVel - 0.5) * 2.0;
    float heat = mix(c.a, max(c.a, max(max(nL.a, nR.a), max(nU.a, nD.a))), 0.16);

    float jitter = mix(0.955, 1.012, hash12(gl_FragCoord.xy + fract(uTime * 17.3) * 97.0));
    density = clamp(density * pow(0.966, uDt) * jitter, 0.0, 1.0);
    vel *= pow(0.952, uDt);
    heat = clamp(heat * pow(0.964, uDt) * jitter, 0.0, 1.0);

    vec2 p = vUv * aspectVec;

    if (uMouseActive > 0.01) {
      vec2 a = uPrevMouse * aspectVec;
      vec2 b = uCurrMouse * aspectVec;
      float d = sdSegment(p, a, b);
      float radius = mix(0.016, 0.034, clamp(uMouseSpeed * 0.05, 0.0, 1.0));
      float stamp = smoothstep(radius, radius * 0.14, d) * uMouseActive;
      if (stamp > 0.001) {
        density = max(density, stamp * 0.98);
        vel = mix(vel, clamp(uMouseVel, vec2(-1.0), vec2(1.0)), clamp(stamp * 0.72, 0.0, 0.9));
        heat = max(heat, stamp * clamp(0.32 + uMouseSpeed * 0.06, 0.32, 1.0));
      }
    }

    if (uGhostActive > 0.01) {
      vec2 ga = uPrevGhost * aspectVec;
      vec2 gb = uCurrGhost * aspectVec;
      float gd = sdSegment(p, ga, gb);
      float gStamp = smoothstep(0.022, 0.004, gd) * uGhostActive * 0.38;
      if (gStamp > 0.001) {
        density = max(density, gStamp);
        vel = mix(vel, clamp(uGhostVel, vec2(-0.5), vec2(0.5)), gStamp * 0.5);
        heat = max(heat, gStamp * 0.35);
      }
    }

    if (uClickPulse > 0.01) {
      vec2 cp = uClickPos * aspectVec;
      vec2 diff = p - cp;
      float dist = length(diff);
      float ringR = (1.0 - uClickPulse) * 0.19 + 0.015;
      float ring = exp(-pow((dist - ringR) / 0.020, 2.0)) * uClickPulse;
      if (ring > 0.002 && dist > 1e-4) {
        vec2 dir = diff / dist;
        vec2 radialCss = vec2(dir.x, -dir.y);
        density = max(density, ring * 0.96);
        vel = mix(vel, radialCss, clamp(ring * 0.88, 0.0, 0.95));
        heat = max(heat, ring);
      }
    }

    vec2 encVel = clamp(vel * 0.5 + 0.5, 0.0, 1.0);
    fragColor = vec4(density, encVel.x, encVel.y, heat);
  }
`;

// Pass 2: Fullscreen Viki 5px Warm Studio Micro-Pixel Lattice
const LATTICE_FRAG = `#version 300 es
  precision highp float;
  in vec2 vUv;
  out vec4 fragColor;

  uniform sampler2D uTrailTex;
  uniform vec2 uResolution;
  uniform float uDpr;
  uniform float uTime;
  uniform float uScroll;
  uniform float uCellSize;
  uniform float uDotSize;
  uniform float uContentCalm;
  uniform float uSubtle;

  ${SIMPLEX_GLSL}

  void main() {
    vec2 cssPos = vec2(gl_FragCoord.x, uResolution.y * uDpr - gl_FragCoord.y) / max(uDpr, 1.0);
    vec2 cellIdx = floor(cssPos / uCellSize);
    vec2 localPx = mod(cssPos, uCellSize);
    vec2 cellCenterCss = (cellIdx + 0.5) * uCellSize;
    vec2 cellUv = vec2(cellCenterCss.x / uResolution.x, 1.0 - cellCenterCss.y / uResolution.y);
    vec2 norm = cellCenterCss / max(uResolution, vec2(1.0));
    vec2 aspectPos = vec2((norm.x - 0.5) * (uResolution.x / max(uResolution.y, 1.0)), norm.y - 0.5);

    // Ambient tonal cloud drift synced subtly to time + scroll (grid stays pixel-locked)
    float cloudT = uTime * 0.08 + uScroll * 0.18;
    float n1 = snoise(vec3(aspectPos * 1.45 + vec2(0.15, -0.1), cloudT));
    float n2 = snoise(vec3(aspectPos * 2.65 + vec2(-1.4, 2.2), cloudT * 1.5 + 4.1));
    float cloud = clamp(n1 * 0.52 + n2 * 0.24 + 0.52, 0.0, 1.0);

    float sideWeight = smoothstep(0.06, 0.58, abs(norm.x - 0.5) * 1.65 + abs(norm.y - 0.5) * 0.48);
    float shadowAmt = clamp(cloud * 0.68 + sideWeight * 0.46, 0.0, 1.0);

    // Home headline halo vs broader content halo for consistent text readability on every page
    vec2 hB = vec2(0.30, 0.22);
    vec2 hQ = abs(norm - vec2(0.5, 0.49)) - hB;
    float hDist = length(max(hQ, 0.0)) + min(max(hQ.x, hQ.y), 0.0);
    float homeHalo = 1.0 - smoothstep(-0.07, 0.21, hDist);

    vec2 cB = vec2(0.40, 0.38);
    vec2 cQ = abs(norm - vec2(0.5, 0.50)) - cB;
    float cDist = length(max(cQ, 0.0)) + min(max(cQ.x, cQ.y), 0.0);
    float contentHalo = 1.0 - smoothstep(-0.08, 0.22, cDist);

    float activeHalo = mix(homeHalo, contentHalo, uContentCalm);

    // Warm Humanist Studio palette
    vec3 warmMid = vec3(0.9529, 0.9373, 0.9059);       // #F3EFE7
    vec3 warmDeep = vec3(0.8980, 0.8745, 0.8314);      // #E5DFD4
    vec3 warmTerraMist = vec3(0.9255, 0.8706, 0.8392); // #ECDFD6
    vec3 warmHalo = vec3(0.9686, 0.9569, 0.9333);      // #F7F4EE

    vec3 warmGrad = mix(warmMid, warmDeep, smoothstep(0.28, 0.88, shadowAmt));
    float mistMask = smoothstep(0.56, 0.94, cloud) * sideWeight * 0.22;
    warmGrad = mix(warmGrad, warmTerraMist, mistMask);

    float topCalm = 1.0 - smoothstep(0.04, 0.16, norm.y);
    float botCalm = smoothstep(0.84, 0.96, norm.y);
    float uiCalm = clamp(max(activeHalo, max(topCalm, botCalm) * 0.90), 0.0, 1.0);

    vec3 baseGrad = mix(warmGrad, warmHalo, uiCalm * mix(0.82, 0.88, uSubtle));

    // Bounded local micro-square lift (~8.2 RGB behind text, ~6.7 on case studies)
    float outerLift = mix(0.056, 0.044, uSubtle);
    float textLift = mix(0.032, 0.026, uSubtle);
    float localLift = mix(outerLift, textLift, uiCalm);
    vec3 squareCol = clamp(baseGrad + vec3(localLift, localLift * 0.985, localLift * 0.95), 0.0, 0.996);

    // Sample slim trail FBO at cell center for crisp pixelated wake clearing
    vec4 trail = texture(uTrailTex, clamp(cellUv, 0.0, 1.0));
    float h = hash12(cellIdx);
    float thresh = mix(0.20, 0.86, h);
    float cellPresent = 1.0 - smoothstep(thresh - 0.05, thresh + 0.05, trail.r);

    float edgeBand = smoothstep(0.08, 0.28, trail.r) * (1.0 - smoothstep(0.34, 0.68, trail.r));
    vec3 clearedCol = baseGrad - vec3(0.034, 0.032, 0.028) * trail.r;
    clearedCol = mix(clearedCol, mix(clearedCol, warmTerraMist - vec3(0.04, 0.05, 0.05), 0.45), edgeBand * 0.32);

    float halfDot = uDotSize * 0.5;
    vec2 distFromCenter = abs(localPx - uCellSize * 0.5);
    float maxDist = max(distFromCenter.x, distFromCenter.y);
    float aa = 0.26 / max(uDpr, 1.0);
    float sqMask = 1.0 - smoothstep(halfDot - aa, halfDot + aa, maxDist);

    vec3 finalCol = mix(clearedCol, squareCol, sqMask * cellPresent);
    fragColor = vec4(finalCol, 1.0);
  }
`;

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

function seededRand(i) {
  const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

function compileShader(gl, type, src) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function createProgram(gl, vsSrc, fsSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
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

function createTrailFBO(gl, w, h) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;

  gl.viewport(0, 0, w, h);
  gl.clearColor(0.0, 0.5, 0.5, 0.0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  if (!ok) {
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(tex);
    return null;
  }
  return { fbo, tex, w, h };
}

function targetCalmFor(pageKind) {
  if (pageKind === 'home') return 0.0;
  if (pageKind === 'case-study') return 1.0;
  return 0.78;
}

/**
 * Full-viewport Viki 5px Warm Studio interactive micro-pixel lattice.
 * Runs persistently behind all routes with smooth per-page calm zones so copy stays crisp,
 * a slim ping-pong fluid dispersal trail, subtle detached 3x3px crumbs, and automatic Canvas 2D fallback.
 */
export default function AmbientPixelCanvas({ subtle = false, pageKind = 'content' }) {
  const glCanvasRef = useRef(null);
  const fxCanvasRef = useRef(null);
  const configRef = useRef({ subtle, pageKind });

  useEffect(() => {
    configRef.current = { subtle, pageKind };
  }, [subtle, pageKind]);

  useEffect(() => {
    const glCanvas = glCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!glCanvas || !fxCanvas) return undefined;

    const fxCtx = fxCanvas.getContext('2d');
    if (!fxCtx) return undefined;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let lastTs = 0;
    let disposed = false;

    let contentCalm = targetCalmFor(configRef.current.pageKind);
    let subtleMix = configRef.current.subtle ? 1.0 : 0.0;
    let smoothScroll = window.scrollY / Math.max(1, vh);

    let gl = null;
    let glRes = null;
    let fallbackCtx = null;

    const initWebGL = () => {
      const ctx = glCanvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
      });
      if (!ctx) return null;

      const trailProg = createProgram(ctx, FULLSCREEN_VERT, TRAIL_FRAG);
      const latticeProg = createProgram(ctx, FULLSCREEN_VERT, LATTICE_FRAG);
      if (!trailProg || !latticeProg) return null;

      const quadVao = ctx.createVertexArray();

      const tl = {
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

      const ll = {
        uTrailTex: ctx.getUniformLocation(latticeProg, 'uTrailTex'),
        uResolution: ctx.getUniformLocation(latticeProg, 'uResolution'),
        uDpr: ctx.getUniformLocation(latticeProg, 'uDpr'),
        uTime: ctx.getUniformLocation(latticeProg, 'uTime'),
        uScroll: ctx.getUniformLocation(latticeProg, 'uScroll'),
        uCellSize: ctx.getUniformLocation(latticeProg, 'uCellSize'),
        uDotSize: ctx.getUniformLocation(latticeProg, 'uDotSize'),
        uContentCalm: ctx.getUniformLocation(latticeProg, 'uContentCalm'),
        uSubtle: ctx.getUniformLocation(latticeProg, 'uSubtle'),
      };

      return {
        ctx,
        trailProg,
        latticeProg,
        quadVao,
        tl,
        ll,
        fbos: [null, null],
        readIdx: 0,
      };
    };

    glRes = initWebGL();
    if (glRes) {
      gl = glRes.ctx;
    } else {
      fallbackCtx = glCanvas.getContext('2d');
      if (!fallbackCtx) return undefined;
    }

    const rebuildFBOs = () => {
      if (!gl || !glRes) return;
      for (let i = 0; i < 2; i += 1) {
        if (glRes.fbos[i]) {
          gl.deleteFramebuffer(glRes.fbos[i].fbo);
          gl.deleteTexture(glRes.fbos[i].tex);
          glRes.fbos[i] = null;
        }
      }
      const tw = Math.max(64, Math.round(vw * 0.3));
      const th = Math.max(64, Math.round(vh * 0.3));
      const f0 = createTrailFBO(gl, tw, th);
      const f1 = createTrailFBO(gl, tw, th);
      if (!f0 || !f1) {
        gl = null;
        glRes = null;
        fallbackCtx = glCanvas.getContext('2d');
        return;
      }
      glRes.fbos = [f0, f1];
      glRes.readIdx = 0;
    };

    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      glCanvas.width = Math.floor(vw * dpr);
      glCanvas.height = Math.floor(vh * dpr);
      fxCanvas.width = Math.floor(vw * dpr);
      fxCanvas.height = Math.floor(vh * dpr);
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (fallbackCtx) {
        fallbackCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      if (gl && glRes) {
        rebuildFBOs();
      }
    };

    resize();

    const pointer = {
      tx: -999,
      ty: -999,
      sx: -999,
      sy: -999,
      prevSx: -999,
      prevSy: -999,
      svx: 0,
      svy: 0,
      presence: 0,
      active: false,
      hasMoved: false,
      lastActiveTs: 0,
      clickX: 0.5,
      clickY: 0.5,
      clickPulse: 0,
    };

    const ghost = {
      active: false,
      t: 0,
      dur: 2.0,
      cooldown: 2.0,
      p0x: 0.14,
      p0y: 0.34,
      p1x: 0.28,
      p1y: 0.52,
      p2x: 0.18,
      p2y: 0.72,
      prevX: 0.14,
      prevY: 0.34,
      currX: 0.14,
      currY: 0.34,
      vx: 0,
      vy: 0,
      seed: 1,
    };

    const spawnGhost = () => {
      ghost.seed += 1;
      const r1 = seededRand(ghost.seed * 11 + 1);
      const r2 = seededRand(ghost.seed * 11 + 2);
      const r3 = seededRand(ghost.seed * 11 + 3);
      const leftSide = r1 > 0.5;
      ghost.p0x = leftSide ? 0.08 + r2 * 0.16 : 0.76 + r2 * 0.16;
      ghost.p2x = leftSide ? 0.16 + r3 * 0.18 : 0.68 + r3 * 0.18;
      ghost.p0y = 0.22 + r3 * 0.22;
      ghost.p2y = 0.58 + r2 * 0.22;
      ghost.p1x = (ghost.p0x + ghost.p2x) * 0.5 + (r2 - 0.5) * 0.18;
      ghost.p1y = 0.5 + (r3 - 0.5) * 0.22;
      ghost.prevX = ghost.currX = ghost.p0x;
      ghost.prevY = ghost.currY = ghost.p0y;
      ghost.vx = 0;
      ghost.vy = 0;
      ghost.t = 0;
      ghost.dur = 1.9 + r1 * 0.9;
      ghost.active = true;
    };

    const crumbs = [];

    const spawnCrumbs = (x, y, vx, vy, count) => {
      if (prefersReduced || subtleMix >= 0.7) return;
      for (let i = 0; i < count; i += 1) {
        if (crumbs.length >= MAX_CRUMBS) crumbs.shift();
        const ang = Math.random() * Math.PI * 2;
        const rad = 4 + Math.random() * 13;
        const spd = 0.45 + Math.random() * 1.9;
        const r = Math.random();
        let color = '#FDFBF7';
        if (r < 0.07) color = '#C85A3A';
        else if (r < 0.12) color = '#FCE588';

        crumbs.push({
          x: x + Math.cos(ang) * rad,
          y: y + Math.sin(ang) * rad,
          vx: Math.cos(ang) * spd + vx * (0.28 + Math.random() * 0.35),
          vy: Math.sin(ang) * spd + vy * (0.28 + Math.random() * 0.35),
          size: DOT_SIZE,
          life: 0,
          maxLife: 0.34 + Math.random() * 0.38,
          phase: Math.random() * Math.PI * 2,
          color,
        });
      }
    };

    const isMenuOpen = () => Boolean(document.getElementById('siteRoot')?.classList.contains('is-shown'));

    const onPointerMove = (e) => {
      if (e.pointerType === 'touch' || isMenuOpen()) {
        pointer.active = false;
        return;
      }
      const nx = e.clientX;
      const ny = e.clientY;
      if (!pointer.hasMoved) {
        pointer.sx = pointer.prevSx = nx;
        pointer.sy = pointer.prevSy = ny;
        pointer.hasMoved = true;
      }
      pointer.tx = nx;
      pointer.ty = ny;
      pointer.active = true;
      pointer.lastActiveTs = performance.now();
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onPointerDown = (e) => {
      if (isMenuOpen()) return;
      if (e.target?.closest?.('a, button, input, textarea, [role="button"]')) return;
      pointer.clickX = clamp(e.clientX / Math.max(1, vw), 0, 1);
      pointer.clickY = clamp(1 - e.clientY / Math.max(1, vh), 0, 1);
      pointer.clickPulse = 1.0;
      spawnCrumbs(e.clientX, e.clientY, 0, -1.0, 14);
    };

    const onPixelBurst = (e) => {
      const { x, y } = e.detail || {};
      if (typeof x !== 'number' || typeof y !== 'number') return;
      pointer.clickX = clamp(x / Math.max(1, vw), 0, 1);
      pointer.clickY = clamp(1 - y / Math.max(1, vh), 0, 1);
      pointer.clickPulse = 1.0;
      spawnCrumbs(x, y, 0, -1.0, 14);
    };

    const onVisibilityChange = () => {
      if (!document.hidden) {
        lastTs = 0;
      }
    };

    const onContextLost = (e) => {
      e.preventDefault();
      gl = null;
      glRes = null;
      fallbackCtx = glCanvas.getContext('2d');
      if (fallbackCtx) {
        fallbackCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('blur', onPointerLeave);
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('riya-pixel-burst', onPixelBurst);
    document.addEventListener('visibilitychange', onVisibilityChange);
    glCanvas.addEventListener('webglcontextlost', onContextLost);

    const render = (ts) => {
      if (disposed) return;

      const dt = lastTs ? clamp((ts - lastTs) / 16.667, 0.25, 2.0) : 1;
      const dtSec = dt * (1 / 60);
      lastTs = ts;

      const mixLerp = 1 - Math.pow(1 - 0.12, dt);
      contentCalm += (targetCalmFor(configRef.current.pageKind) - contentCalm) * mixLerp;
      subtleMix += ((configRef.current.subtle ? 1.0 : 0.0) - subtleMix) * mixLerp;

      const targetScroll = window.scrollY / Math.max(1, vh);
      smoothScroll += (targetScroll - smoothScroll) * (1 - Math.pow(1 - 0.08, dt));

      const menuOpen = isMenuOpen();
      const pointerLive = pointer.active && !menuOpen;

      const pLerp = 1 - Math.pow(1 - (pointerLive ? 0.28 : 0.14), dt);
      pointer.presence += ((pointerLive ? 1 : 0) - pointer.presence) * pLerp;

      pointer.prevSx = pointer.sx;
      pointer.prevSy = pointer.sy;
      if (pointer.hasMoved) {
        const posLerp = 1 - Math.pow(1 - 0.34, dt);
        pointer.sx += (pointer.tx - pointer.sx) * posLerp;
        pointer.sy += (pointer.ty - pointer.sy) * posLerp;

        const instVx = clamp((pointer.sx - pointer.prevSx) / dt, -34, 34);
        const instVy = clamp((pointer.sy - pointer.prevSy) / dt, -34, 34);
        const vLerp = 1 - Math.pow(1 - 0.34, dt);
        pointer.svx += (instVx - pointer.svx) * vLerp;
        pointer.svy += (instVy - pointer.svy) * vLerp;

        const speed = Math.hypot(pointer.svx, pointer.svy);
        if (pointerLive && speed > 1.5 && !prefersReduced && subtleMix < 0.7) {
          const count = Math.min(5, Math.max(1, Math.round(speed * 0.26)));
          spawnCrumbs(pointer.sx, pointer.sy, pointer.svx * 0.12, pointer.svy * 0.12, count);
        }
      }

      if (pointer.clickPulse > 0.005) {
        pointer.clickPulse = Math.max(0, pointer.clickPulse - 0.036 * dt);
      } else {
        pointer.clickPulse = 0;
      }

      // Gentle idle peripheral ghost breeze (disabled on subtle case-study routes and reduced motion)
      const idleSec = (performance.now() - pointer.lastActiveTs) * 0.001;
      if (!prefersReduced && !menuOpen && subtleMix < 0.5 && (!pointer.hasMoved || idleSec > 3.6)) {
        if (ghost.active) {
          ghost.prevX = ghost.currX;
          ghost.prevY = ghost.currY;
          ghost.t += dtSec / ghost.dur;
          if (ghost.t >= 1) {
            ghost.active = false;
            ghost.cooldown = 3.8 + seededRand(ghost.seed * 17) * 1.4;
          } else {
            const u = ghost.t;
            const inv = 1 - u;
            ghost.currX = inv * inv * ghost.p0x + 2 * inv * u * ghost.p1x + u * u * ghost.p2x;
            ghost.currY = inv * inv * ghost.p0y + 2 * inv * u * ghost.p1y + u * u * ghost.p2y;
            ghost.vx = clamp((ghost.currX - ghost.prevX) * 28, -0.5, 0.5);
            ghost.vy = clamp(-(ghost.currY - ghost.prevY) * 28, -0.5, 0.5);
          }
        } else {
          ghost.cooldown -= dtSec;
          if (ghost.cooldown <= 0) spawnGhost();
        }
      } else {
        ghost.active = false;
      }

      const timeSec = ts * 0.001;

      if (gl && glRes && glRes.fbos[0] && glRes.fbos[1]) {
        const readFbo = glRes.fbos[glRes.readIdx];
        const writeIdx = 1 - glRes.readIdx;
        const writeFbo = glRes.fbos[writeIdx];

        // Pass 1: Trail FBO update
        gl.bindFramebuffer(gl.FRAMEBUFFER, writeFbo.fbo);
        gl.viewport(0, 0, writeFbo.w, writeFbo.h);
        gl.disable(gl.BLEND);
        gl.useProgram(glRes.trailProg);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, readFbo.tex);

        const tl = glRes.tl;
        gl.uniform1i(tl.uPrevTrail, 0);
        gl.uniform2f(tl.uTexel, 1 / writeFbo.w, 1 / writeFbo.h);
        gl.uniform1f(tl.uAspect, vw / Math.max(1, vh));
        gl.uniform1f(tl.uTime, timeSec);
        gl.uniform1f(tl.uDt, dt);
        gl.uniform2f(
          tl.uPrevMouse,
          clamp(pointer.prevSx / Math.max(1, vw), 0, 1),
          clamp(1 - pointer.prevSy / Math.max(1, vh), 0, 1)
        );
        gl.uniform2f(
          tl.uCurrMouse,
          clamp(pointer.sx / Math.max(1, vw), 0, 1),
          clamp(1 - pointer.sy / Math.max(1, vh), 0, 1)
        );
        gl.uniform2f(tl.uMouseVel, clamp(pointer.svx / 14, -1, 1), clamp(pointer.svy / 14, -1, 1));
        gl.uniform1f(tl.uMouseActive, pointer.presence);
        gl.uniform1f(tl.uMouseSpeed, Math.hypot(pointer.svx, pointer.svy));

        const gEnv = ghost.active ? Math.sin(ghost.t * Math.PI) : 0;
        gl.uniform2f(tl.uPrevGhost, ghost.prevX, ghost.prevY);
        gl.uniform2f(tl.uCurrGhost, ghost.currX, ghost.currY);
        gl.uniform2f(tl.uGhostVel, ghost.vx, ghost.vy);
        gl.uniform1f(tl.uGhostActive, gEnv);

        gl.uniform2f(tl.uClickPos, pointer.clickX, pointer.clickY);
        gl.uniform1f(tl.uClickPulse, pointer.clickPulse);
        gl.uniform1f(tl.uReducedMotion, prefersReduced ? 1 : 0);

        gl.bindVertexArray(glRes.quadVao);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        glRes.readIdx = writeIdx;

        // Pass 2: Fullscreen Viki 5px Warm Studio Lattice
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
        gl.useProgram(glRes.latticeProg);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, writeFbo.tex);

        const ll = glRes.ll;
        gl.uniform1i(ll.uTrailTex, 0);
        gl.uniform2f(ll.uResolution, vw, vh);
        gl.uniform1f(ll.uDpr, dpr);
        gl.uniform1f(ll.uTime, timeSec);
        gl.uniform1f(ll.uScroll, smoothScroll);
        gl.uniform1f(ll.uCellSize, CELL_SIZE);
        gl.uniform1f(ll.uDotSize, DOT_SIZE);
        gl.uniform1f(ll.uContentCalm, contentCalm);
        gl.uniform1f(ll.uSubtle, subtleMix);

        gl.bindVertexArray(glRes.quadVao);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      } else if (fallbackCtx) {
        // Automatic Canvas 2D Fallback
        fallbackCtx.fillStyle = '#ECE7DE';
        fallbackCtx.fillRect(0, 0, vw, vh);
        const off = (CELL_SIZE - DOT_SIZE) * 0.5;
        fallbackCtx.fillStyle = '#F7F4EE';
        for (let y = 0; y < vh; y += CELL_SIZE) {
          for (let x = 0; x < vw; x += CELL_SIZE) {
            if (pointerLive && Math.hypot(x - pointer.sx, y - pointer.sy) < 28) continue;
            fallbackCtx.fillRect(x + off, y + off, DOT_SIZE, DOT_SIZE);
          }
        }
      }

      // 2D Overlay: Subtle 3x3px detached scatter crumbs
      fxCtx.clearRect(0, 0, vw, vh);
      for (let i = crumbs.length - 1; i >= 0; i -= 1) {
        const c = crumbs[i];
        c.life += dtSec;
        if (c.life >= c.maxLife) {
          crumbs.splice(i, 1);
          continue;
        }
        const t = c.life / c.maxLife;
        c.vx += Math.sin(timeSec * 3.1 + c.phase) * 0.04 * dt;
        c.vy += Math.cos(timeSec * 2.7 + c.phase) * 0.04 * dt;
        c.vx *= Math.pow(0.94, dt);
        c.vy *= Math.pow(0.94, dt);
        c.x += c.vx * dt;
        c.y += c.vy * dt;

        fxCtx.globalAlpha = (1 - t * t) * 0.92;
        fxCtx.fillStyle = c.color;
        fxCtx.fillRect(Math.round(c.x), Math.round(c.y), c.size, c.size);
      }
      fxCtx.globalAlpha = 1;

      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('riya-pixel-burst', onPixelBurst);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      glCanvas.removeEventListener('webglcontextlost', onContextLost);

      if (glRes && glRes.ctx) {
        const ctx = glRes.ctx;
        for (let i = 0; i < 2; i += 1) {
          if (glRes.fbos[i]) {
            ctx.deleteFramebuffer(glRes.fbos[i].fbo);
            ctx.deleteTexture(glRes.fbos[i].tex);
          }
        }
        ctx.deleteVertexArray(glRes.quadVao);
        ctx.deleteProgram(glRes.trailProg);
        ctx.deleteProgram(glRes.latticeProg);
      }
    };
  }, []);

  return (
    <div className="rd-ambient-bg" aria-hidden="true">
      <canvas ref={glCanvasRef} className="rd-ambient-canvas" />
      <canvas ref={fxCanvasRef} className="rd-ambient-fx" />
    </div>
  );
}
