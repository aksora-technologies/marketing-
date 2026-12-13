import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const SHIP1_WIDTH = 240;
const SHIP1_HEIGHT = 104;
const SHIP2_WIDTH = 178;
const SHIP2_HEIGHT = 78;
const SHIP3_WIDTH = 142;
const SHIP3_HEIGHT = 61;
const SHIP4_WIDTH = 208;
const SHIP4_HEIGHT = 89;
// Pixel offset from ship box top to painted waterline stripe
const SHIP1_DRAFT = (85.2 * SHIP1_HEIGHT) / 112;
const SHIP2_DRAFT = (79.5 * SHIP2_HEIGHT) / 106;
const SHIP3_DRAFT = (69.5 * SHIP3_HEIGHT) / 92;
const SHIP4_DRAFT = (78.5 * SHIP4_HEIGHT) / 104;

const SHIP3_WATER_FRAC = 0.33;
const SHIP2_WATER_FRAC = 0.45;
const SHIP4_WATER_FRAC = 0.59;
const SHIP1_WATER_FRAC = 0.77;

interface FoamParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  g: number;
  d: number;
  layer: 1 | 2 | 3 | 4;
}

const CONTAINER_COLORS = [
  "#2B5B84",
  "#7C2D12",
  "#475569",
  "#0F4C5C",
  "#92400E",
  "#1E3A5F",
  "#7F1D1D",
  "#64748B",
  "#3F6212",
  "#B45309",
  "#334155",
  "#9A3412",
];
const BAY_ROWS = [4, 6, 7, 7, 7, 7, 7, 7, 6, 5, 4, 3];

const ContainerStacks: React.FC = () => (
  <g>
    {BAY_ROWS.map((rows, b) =>
      Array.from({ length: rows }).map((_, r) => {
        const x = 64 + b * 12.6;
        const y = 68.6 - (r + 1) * 5.5;
        const c = CONTAINER_COLORS[(b * 5 + r * 3 + ((b * r) % 4)) % CONTAINER_COLORS.length];
        return (
          <g key={`${b}-${r}`}>
            <rect x={x} y={y} width="12" height="5.4" fill={c} />
            <rect x={x} y={y} width="12" height="5.4" fill="url(#contCorr)" />
          </g>
        );
      })
    )}
  </g>
);

const Windows: React.FC<{
  x0: number;
  y0: number;
  cols: number;
  rows: number;
  dx: number;
  dy: number;
  w: number;
  seed: number;
}> = ({ x0, y0, cols, rows, dx, dy, w, seed }) => (
  <g>
    {Array.from({ length: rows }).map((_, r) =>
      Array.from({ length: cols }).map((_, c) => {
        const lit = (r * 7 + c * 3 + seed) % 4 === 0;
        return (
          <rect
            key={`${r}-${c}`}
            x={x0 + c * dx}
            y={y0 + r * dy}
            width={w}
            height="1.8"
            rx="0.3"
            fill={lit ? "#FDE68A" : "#334155"}
            opacity={lit ? 0.95 : 0.9}
          />
        );
      })
    )}
  </g>
);

// Synchronized heave/pitch wave helper matching the rolling GPU ocean swell cadence
function oceanSwellY(x: number, t: number, baseY: number, amp = 1): number {
  return (
    baseY +
    Math.sin(x * 0.0072 + t * 1.35) * (5.6 * amp) +
    Math.sin(x * 0.0155 - t * 1.75) * (2.6 * amp) +
    Math.cos(x * 0.0041 + t * 0.72) * (3.1 * amp)
  );
}

// ---------- GPU OCEAN: heightfield raymarched night sea (perspective, horizon, moon glitter, Kelvin wakes) ----------
const VERT_SRC = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  vUv.y = 1.0 - vUv.y;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

varying vec2 vUv;
uniform float uTime;
uniform vec2 uRes;
// Each ship: x = bowU, y = sternU, z = waterline V (0 = top), w = heading (+1 right, -1 left)
uniform vec4 uShip1;
uniform vec4 uShip2;
uniform vec4 uShip3;
uniform vec4 uShip4;

const float PI = 3.14159265;
const float FOCAL = 3.1;          // long lens -> compressed, natural swell perspective
const float HORIZON = 0.43;       // horizon height above screen centre (screen units)
const float CAM_H = 2.3;
const float SEA_HEIGHT = 0.30;
const float SEA_CHOPPY = 3.4;
const float SEA_FREQ = 0.42;
const mat2 OCT = mat2(1.6, 1.2, -1.2, 1.6);

const vec3 SKY_HORIZON = vec3(0.075, 0.082, 0.150);
const vec3 SKY_ZENITH  = vec3(0.016, 0.018, 0.036);
const vec3 SEA_BASE    = vec3(0.004, 0.014, 0.030);
const vec3 SEA_WATER   = vec3(0.050, 0.110, 0.150);
const vec3 MOON_COL    = vec3(0.80, 0.84, 0.95);

float seaTime;
float camPitch;

float hash(vec2 p) {
  float h = dot(p, vec2(127.1, 311.7));
  return fract(sin(h) * 43758.5453123);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return -1.0 + 2.0 * mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

// One trochoid-like octave: sharp crests, wide rounded troughs
float seaOctave(vec2 uv, float choppy) {
  uv += noise(uv);
  vec2 wv = 1.0 - abs(sin(uv));
  vec2 swv = abs(cos(uv));
  wv = mix(wv, swv, wv);
  return pow(1.0 - pow(wv.x * wv.y, 0.65), choppy);
}

// Geometry: 3 octaves (used for ray tracing)
float mapGeo(vec3 p) {
  float freq = SEA_FREQ, amp = SEA_HEIGHT, choppy = SEA_CHOPPY;
  vec2 uv = p.xz; uv.x *= 0.75;
  float h = 0.0;
  for (int i = 0; i < 3; i++) {
    float d = seaOctave((uv + seaTime) * freq, choppy);
    d += seaOctave((uv - seaTime) * freq, choppy);
    h += d * amp;
    uv *= OCT; freq *= 1.9; amp *= 0.22;
    choppy = mix(choppy, 1.0, 0.2);
  }
  return p.y - h;
}
// Detail: 5 octaves (used for normals only -> fine ripples without noisy geometry)
float mapDetail(vec3 p) {
  float freq = SEA_FREQ, amp = SEA_HEIGHT, choppy = SEA_CHOPPY;
  vec2 uv = p.xz; uv.x *= 0.75;
  float h = 0.0;
  for (int i = 0; i < 5; i++) {
    float d = seaOctave((uv + seaTime) * freq, choppy);
    d += seaOctave((uv - seaTime) * freq, choppy);
    h += d * amp;
    uv *= OCT; freq *= 1.9; amp *= 0.22;
    choppy = mix(choppy, 1.0, 0.2);
  }
  return p.y - h;
}

vec3 cameraRay(vec2 uv) {
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 sp = vec2((uv.x - 0.5) * aspect, 0.5 - uv.y);
  vec3 rd = normalize(vec3(sp, FOCAL));
  float c = cos(camPitch), s = sin(camPitch);
  rd.yz = vec2(rd.y * c - rd.z * s, rd.y * s + rd.z * c);
  return rd;
}

// Where a screen point lands on the mean sea plane
vec2 screenToSea(vec2 uv) {
  vec3 rd = cameraRay(uv);
  float t = CAM_H / max(-rd.y, 0.004);
  return vec2(rd.x * t, rd.z * t);
}

vec3 skyColor(vec3 e) {
  float y = max(e.y, 0.0);
  vec3 col = mix(SKY_HORIZON, SKY_ZENITH, pow(y, 0.45));
  vec3 moonDir = normalize(vec3(0.16, 0.11, 1.0));
  float m = max(dot(e, moonDir), 0.0);
  col += MOON_COL * (pow(m, 1400.0) * 1.4 + pow(m, 40.0) * 0.06 + pow(m, 6.0) * 0.02);
  return col;
}

float specular(vec3 n, vec3 l, vec3 e, float s) {
  float nrm = (s + 8.0) / (PI * 8.0);
  return pow(max(dot(reflect(e, n), l), 0.0), s) * nrm;
}

// Ship wake on the sea plane: Kelvin arms (~19.5 deg), turbulent stern wash, hull-side foam
float shipWake(vec2 q, vec4 ship) {
  vec2 bow = screenToSea(vec2(ship.x, ship.z));
  vec2 stern = screenToSea(vec2(ship.y, ship.z));
  float dir = ship.w;
  float L = max(abs(bow.x - stern.x), 0.05);
  float aft = (bow.x - q.x) * dir;   // distance behind the bow
  float lat = q.y - bow.y;           // sideways (towards / away from camera)
  float foam = 0.0;

  if (aft > 0.0) {
    float arm = abs(abs(lat) - aft * 0.354);
    float w = 0.025 * L + aft * 0.018;
    float trail = exp(-aft / (L * 2.4));
    float crestBreak = 0.55 + 0.45 * sin(aft * 9.0 / L - uTime * 2.2);
    foam += exp(-(arm * arm) / (w * w)) * trail * crestBreak * 0.55;
  }

  float aftS = (stern.x - q.x) * dir;
  if (aftS > -0.15 * L) {
    float width = 0.05 * L + max(aftS, 0.0) * 0.05;
    float env = exp(-(lat * lat) / (width * width))
      * exp(-max(aftS, 0.0) / (L * 2.8))
      * smoothstep(-0.15 * L, 0.05 * L, aftS);
    foam += env * 0.9;
  }

  float alongHull = smoothstep(-0.02 * L, 0.04 * L, aft) * smoothstep(L * 1.02, L * 0.9, aft);
  foam += exp(-pow(lat / (0.035 * L + 0.02), 2.0)) * alongHull * 0.55;

  float bowCushion = exp(-dot(vec2(aft, lat) / vec2(0.08 * L, 0.05 * L), vec2(aft, lat) / vec2(0.08 * L, 0.05 * L)));
  foam += bowCushion * 0.7;
  return foam;
}

void main() {
  seaTime = 1.0 + uTime * 0.62;
  camPitch = atan(HORIZON / FOCAL);

  vec3 ro = vec3(0.0, CAM_H, 0.0);
  vec3 rd = cameraRay(vUv);
  vec3 sky = skyColor(rd);

  vec3 col = sky;
  if (rd.y < 0.0) {
    // Secant-method heightfield trace
    float tm = 0.0;
    float tx = 900.0;
    float hx = mapGeo(ro + rd * tx);
    vec3 p = ro + rd * tx;
    float tHit = tx;
    if (hx < 0.0) {
      float hm = mapGeo(ro);
      for (int i = 0; i < 12; i++) {
        float tmid = mix(tm, tx, hm / (hm - hx));
        p = ro + rd * tmid;
        float hmid = mapGeo(p);
        if (hmid < 0.0) { tx = tmid; hx = hmid; } else { tm = tmid; hm = hmid; }
        tHit = tmid;
      }
    }
    vec3 dist = p - ro;
    float aspect = uRes.x / max(uRes.y, 1.0);
    float eps = max(length(dist) * aspect / (FOCAL * uRes.x) * 1.6, 0.003);
    float h0 = mapDetail(p);
    vec3 n = normalize(vec3(mapDetail(vec3(p.x + eps, p.y, p.z)) - h0, eps, mapDetail(vec3(p.x, p.y, p.z + eps)) - h0));
    // Calm the normals with distance so the far field reads as glassy, not noisy
    n = normalize(mix(n, vec3(0.0, 1.0, 0.0), clamp(length(dist) / 220.0, 0.0, 0.7)));

    vec3 l = normalize(vec3(0.16, 0.11, 1.0));
    float fresnel = clamp(1.0 - dot(n, -rd), 0.0, 1.0);
    fresnel = min(pow(fresnel, 3.0), 0.55);
    vec3 reflected = skyColor(reflect(rd, n));
    vec3 refracted = SEA_BASE + pow(dot(n, l) * 0.4 + 0.6, 60.0) * SEA_WATER * 0.14;
    vec3 water = mix(refracted, reflected, fresnel);
    float atten = max(1.0 - dot(dist, dist) * 0.0012, 0.0);
    water += SEA_WATER * (p.y - SEA_HEIGHT) * 0.16 * atten;
    // Moon glitter path
    water += MOON_COL * specular(n, l, rd, 70.0) * 0.24;

    // Vessel wakes (foam is dim at night: silver-grey, never pure white)
    float foam = shipWake(p.xz, uShip1) + shipWake(p.xz, uShip2) + shipWake(p.xz, uShip3) + shipWake(p.xz, uShip4);
    float grain = noise(p.xz * 9.0 + vec2(uTime * 0.9, 0.0)) * 0.5 + 0.5;
    foam = clamp(foam * (0.55 + 0.7 * grain), 0.0, 1.0);
    foam = smoothstep(0.08, 0.9, foam);
    water = mix(water, vec3(0.42, 0.48, 0.56), foam * 0.6);

    // Atmospheric blend into the horizon
    float sea = pow(smoothstep(0.0, -0.035, rd.y), 0.35);
    col = mix(sky, water, sea);
  }

  // Subtle filmic tone + slight vignette darkening for a moody night
  col = pow(col, vec3(0.92));
  gl_FragColor = vec4(col, 1.0);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    gl.deleteShader(s);
    return null;
  }
  return s;
}

export const OceanWaveBanner: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const glCanvasRef = useRef<HTMLCanvasElement>(null);
  const sprayCanvasRef = useRef<HTMLCanvasElement>(null);
  const ship1Ref = useRef<HTMLDivElement>(null);
  const ship2Ref = useRef<HTMLDivElement>(null);
  const ship3Ref = useRef<HTMLDivElement>(null);
  const ship4Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const glCanvas = glCanvasRef.current;
    const sprayCanvas = sprayCanvasRef.current;
    const ship1El = ship1Ref.current;
    const ship2El = ship2Ref.current;
    const ship3El = ship3Ref.current;
    const ship4El = ship4Ref.current;
    if (!section || !glCanvas || !sprayCanvas || !ship1El || !ship2El || !ship3El || !ship4El) return;

    const sprayCtx = sprayCanvas.getContext("2d");
    if (!sprayCtx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Initialize WebGL ocean shader
    const gl = glCanvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
    let glProgram: WebGLProgram | null = null;
    let glBuffer: WebGLBuffer | null = null;
    let uTimeLoc: WebGLUniformLocation | null = null;
    let uResLoc: WebGLUniformLocation | null = null;
    let uShip1Loc: WebGLUniformLocation | null = null;
    let uShip2Loc: WebGLUniformLocation | null = null;
    let uShip3Loc: WebGLUniformLocation | null = null;
    let uShip4Loc: WebGLUniformLocation | null = null;

    if (gl) {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      if (vs && fs) {
        const prog = gl.createProgram();
        if (prog) {
          gl.attachShader(prog, vs);
          gl.attachShader(prog, fs);
          gl.linkProgram(prog);
          if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            glProgram = prog;
            const buf = gl.createBuffer();
            glBuffer = buf;
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
            const aPos = gl.getAttribLocation(prog, "aPos");
            gl.enableVertexAttribArray(aPos);
            gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
            uTimeLoc = gl.getUniformLocation(prog, "uTime");
            uResLoc = gl.getUniformLocation(prog, "uRes");
            uShip1Loc = gl.getUniformLocation(prog, "uShip1");
            uShip2Loc = gl.getUniformLocation(prog, "uShip2");
            uShip3Loc = gl.getUniformLocation(prog, "uShip3");
            uShip4Loc = gl.getUniformLocation(prog, "uShip4");
          } else {
            gl.deleteProgram(prog);
          }
        }
      }
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
    }

    let width = section.clientWidth || window.innerWidth;
    let height = section.clientHeight || 280;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = section.clientWidth || window.innerWidth;
      height = section.clientHeight || 280;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      // Keep WebGL buffer crisp without over-taxing 4K screens
      const glDpr = Math.min(dpr, 1.25);
      glCanvas.width = Math.max(1, Math.floor(width * glDpr));
      glCanvas.height = Math.max(1, Math.floor(height * glDpr));
      glCanvas.style.width = `${width}px`;
      glCanvas.style.height = `${height}px`;
      if (gl) {
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
      }

      sprayCanvas.width = Math.max(1, Math.floor(width * dpr));
      sprayCanvas.height = Math.max(1, Math.floor(height * dpr));
      sprayCanvas.style.width = `${width}px`;
      sprayCanvas.style.height = `${height}px`;
    };
    resize();

    // Staggered traffic schedule: clean crossing choreography & zero initial clump
    let ship1X = width < 640 ? width * 0.44 : width * 0.58;
    let ship2X = width < 640 ? width * 0.08 : width * 0.15;
    let ship3X = -SHIP3_WIDTH - Math.max(120, width * 0.15);
    let ship4X = width + Math.max(240, width * 0.28);
    let speedBoost = 1;
    const sprays: FoamParticle[] = [];

    const st = ScrollTrigger.create({
      trigger: section,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const vel = Math.abs(self.getVelocity());
        speedBoost = Math.min(2.0, 1 + vel / 1800);
      },
    });

    let rafId = 0;
    let time = 1.2;
    let lastTs = performance.now();

    const renderFrame = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      speedBoost += (1 - speedBoost) * 0.04;
      time += dt * speedBoost;

      if (!prefersReduced) {
        const runway1 = Math.max(180, width * 0.24);
        const runway2 = Math.max(220, width * 0.28);
        const runway3 = Math.max(420, width * 0.44);
        const runway4 = Math.max(360, width * 0.36);

        ship1X += dt * 30 * speedBoost;
        if (ship1X > width + runway1) {
          ship1X = -SHIP1_WIDTH - runway1;
          sprays.length = 0;
        }
        ship2X -= dt * 20 * speedBoost;
        if (ship2X < -SHIP2_WIDTH - runway2) {
          ship2X = width + runway2;
        }
        ship3X += dt * 15.5 * speedBoost;
        if (ship3X > width + runway3) {
          ship3X = -SHIP3_WIDTH - runway3;
        }
        ship4X -= dt * 24.5 * speedBoost;
        if (ship4X < -SHIP4_WIDTH - runway4) {
          ship4X = width + runway4;
        }
      }

      // ---- SHIP 3 PHYSICS (Distant Crude Oil Tanker L -> R, Horizon Lane) ----
      const farWaterY = height * SHIP3_WATER_FRAC;
      const ship3SternX = ship3X + SHIP3_WIDTH * 0.08;
      const ship3BowX = ship3X + SHIP3_WIDTH * 0.92;
      const y3Stern = oceanSwellY(ship3SternX, time + 2.7, farWaterY, 0.2);
      const y3Bow = oceanSwellY(ship3BowX, time + 2.7, farWaterY, 0.2);
      const y3Center = (y3Stern + y3Bow) * 0.5;
      const pitch3Rad = Math.atan2(y3Bow - y3Stern, ship3BowX - ship3SternX);
      const ship3Top = y3Center - SHIP3_DRAFT + 2;

      ship3El.style.transform = `translate3d(${ship3X.toFixed(2)}px, ${ship3Top.toFixed(2)}px, 0) rotate(${(
        (pitch3Rad * 180) /
        Math.PI
      ).toFixed(2)}deg)`;

      // ---- SHIP 2 PHYSICS (LNG Carrier R -> L, Mid Horizon Plane) ----
      const midWaterY = height * SHIP2_WATER_FRAC;
      const ship2BowX = ship2X + SHIP2_WIDTH * 0.09;
      const ship2SternX = ship2X + SHIP2_WIDTH * 0.91;
      const y2Bow = oceanSwellY(ship2BowX, time + 1.4, midWaterY, 0.28);
      const y2Stern = oceanSwellY(ship2SternX, time + 1.4, midWaterY, 0.28);
      const y2Center = (y2Bow + y2Stern) * 0.5;
      const pitch2Rad = Math.atan2(y2Stern - y2Bow, ship2SternX - ship2BowX);
      const ship2Top = y2Center - SHIP2_DRAFT + 2.5;

      ship2El.style.transform = `translate3d(${ship2X.toFixed(2)}px, ${ship2Top.toFixed(2)}px, 0) rotate(${(
        (pitch2Rad * 180) /
        Math.PI
      ).toFixed(2)}deg)`;

      // ---- SHIP 4 PHYSICS (Geared Bulk Carrier R -> L, Mid-Foreground Plane) ----
      const bulkWaterY = height * SHIP4_WATER_FRAC;
      const ship4BowX = ship4X + SHIP4_WIDTH * 0.09;
      const ship4SternX = ship4X + SHIP4_WIDTH * 0.91;
      const y4Bow = oceanSwellY(ship4BowX, time + 0.7, bulkWaterY, 0.36);
      const y4Stern = oceanSwellY(ship4SternX, time + 0.7, bulkWaterY, 0.36);
      const y4Center = (y4Bow + y4Stern) * 0.5;
      const pitch4Rad = Math.atan2(y4Stern - y4Bow, ship4SternX - ship4BowX);
      const ship4Top = y4Center - SHIP4_DRAFT + 2.5;

      ship4El.style.transform = `translate3d(${ship4X.toFixed(2)}px, ${ship4Top.toFixed(2)}px, 0) rotate(${(
        (pitch4Rad * 180) /
        Math.PI
      ).toFixed(2)}deg)`;

      // ---- SHIP 1 PHYSICS (Container Vessel L -> R, Foreground Plane) ----
      const mainWaterY = height * SHIP1_WATER_FRAC;
      const ship1SternX = ship1X + SHIP1_WIDTH * 0.08;
      const ship1BowX = ship1X + SHIP1_WIDTH * 0.91;
      const y1Stern = oceanSwellY(ship1SternX, time, mainWaterY, 0.44);
      const y1Bow = oceanSwellY(ship1BowX, time, mainWaterY, 0.44);
      const y1Center = (y1Stern + y1Bow) * 0.5;
      const pitch1Rad = Math.atan2(y1Bow - y1Stern, ship1BowX - ship1SternX);
      const ship1Top = y1Center - SHIP1_DRAFT + 2.5;

      ship1El.style.transform = `translate3d(${ship1X.toFixed(2)}px, ${ship1Top.toFixed(2)}px, 0) rotate(${(
        (pitch1Rad * 180) /
        Math.PI
      ).toFixed(2)}deg)`;

      // ---- RENDER 3D WEBGL OCEAN ----
      if (gl && glProgram && glBuffer) {
        gl.useProgram(glProgram);
        gl.uniform1f(uTimeLoc, time);
        gl.uniform2f(uResLoc, glCanvas.width, glCanvas.height);
        const W = Math.max(width, 1);
        const H = Math.max(height, 1);
        gl.uniform4f(uShip1Loc, ship1BowX / W, ship1SternX / W, y1Center / H, 1);
        gl.uniform4f(uShip2Loc, ship2BowX / W, ship2SternX / W, y2Center / H, -1);
        gl.uniform4f(uShip3Loc, ship3BowX / W, ship3SternX / W, y3Center / H, 1);
        gl.uniform4f(uShip4Loc, ship4BowX / W, ship4SternX / W, y4Center / H, -1);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      // ---- RENDER DEPTH-OCCLUDED AIRBORNE BOW SPRAY PARTICLES ONLY ----
      sprayCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sprayCtx.clearRect(0, 0, width, height);

      if (!prefersReduced) {
        if (ship1BowX > -20 && ship1BowX < width + 20 && Math.random() < 0.62) {
          sprays.push({
            x: ship1BowX - 2,
            y: y1Bow - 1,
            vx: 6 + Math.random() * 18,
            vy: -(8 + Math.random() * 14),
            r: 0.7 + Math.random() * 1.2,
            alpha: 0.55,
            g: 44,
            d: 0.75,
            layer: 4,
          });
        }
        if (ship4BowX > -20 && ship4BowX < width + 20 && Math.random() < 0.48) {
          sprays.push({
            x: ship4BowX + 2,
            y: y4Bow - 1,
            vx: -(5 + Math.random() * 14),
            vy: -(7 + Math.random() * 12),
            r: 0.65 + Math.random() * 1.05,
            alpha: 0.48,
            g: 42,
            d: 0.78,
            layer: 3,
          });
        }
        if (ship2BowX > -20 && ship2BowX < width + 20 && Math.random() < 0.35) {
          sprays.push({
            x: ship2BowX + 2,
            y: y2Bow - 1,
            vx: -(4 + Math.random() * 12),
            vy: -(6 + Math.random() * 10),
            r: 0.55 + Math.random() * 0.9,
            alpha: 0.42,
            g: 40,
            d: 0.8,
            layer: 2,
          });
        }
        if (ship3BowX > -20 && ship3BowX < width + 20 && Math.random() < 0.24) {
          sprays.push({
            x: ship3BowX - 1,
            y: y3Bow - 0.5,
            vx: 3 + Math.random() * 9,
            vy: -(4.5 + Math.random() * 8),
            r: 0.45 + Math.random() * 0.75,
            alpha: 0.34,
            g: 36,
            d: 0.85,
            layer: 1,
          });
        }
      }

      const insideCloserShip = (px: number, py: number, layer: number) => {
        if (layer < 4 && px >= ship1X + 12 && px <= ship1X + SHIP1_WIDTH - 10 && py >= ship1Top + 26 && py <= y1Center) {
          return true;
        }
        if (layer < 3 && px >= ship4X + 12 && px <= ship4X + SHIP4_WIDTH - 10 && py >= ship4Top + 24 && py <= y4Center) {
          return true;
        }
        if (layer < 2 && px >= ship2X + 10 && px <= ship2X + SHIP2_WIDTH - 10 && py >= ship2Top + 22 && py <= y2Center) {
          return true;
        }
        return false;
      };

      for (let i = sprays.length - 1; i >= 0; i--) {
        const p = sprays[i];
        p.vy += p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha -= dt * p.d;
        if (p.alpha <= 0.02) {
          sprays.splice(i, 1);
          continue;
        }
        if (insideCloserShip(p.x, p.y, p.layer)) continue;
        sprayCtx.beginPath();
        sprayCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        sprayCtx.fillStyle = `rgba(228, 243, 255, ${p.alpha.toFixed(2)})`;
        sprayCtx.fill();
      }

      if (!prefersReduced && running) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    let running = false;
    const start = () => {
      if (running || prefersReduced) return;
      running = true;
      lastTs = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(rafId);
    };
    renderFrame(performance.now());
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { rootMargin: "120px" });
    io.observe(section);

    window.addEventListener("resize", resize);
    return () => {
      stop();
      io.disconnect();
      st.kill();
      window.removeEventListener("resize", resize);
      if (gl) {
        if (glBuffer) gl.deleteBuffer(glBuffer);
        if (glProgram) gl.deleteProgram(glProgram);
      }
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Open ocean with four staggered sailing vessels"
      className="relative h-[185px] sm:h-[215px] w-full overflow-hidden bg-[#0B0B14] select-none"
    >
      {/* Everything (sea, ships, spray) dissolves into the page on all four edges through one soft mask */}
      <div
        className="absolute inset-0"
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.35) 5%, black 16%, black 84%, rgba(0,0,0,0.35) 95%, transparent 100%), linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.5) 9%, black 26%, black 78%, rgba(0,0,0,0.4) 91%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, rgba(0,0,0,0.35) 5%, black 16%, black 84%, rgba(0,0,0,0.35) 95%, transparent 100%), linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.5) 9%, black 26%, black 78%, rgba(0,0,0,0.4) 91%, transparent 100%)",
          maskComposite: "intersect",
          WebkitMaskComposite: "source-in",
        }}
      >
      {/* Layer 1: Pure Real-Time 3D WebGL Ocean Surface (Zero sky strip, blends seamlessly to #0B0B14 on all 4 sides) */}
      <canvas
        ref={glCanvasRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-10"
      />

      {/* SHIP 3 (Distant Crude Oil / Chemical Tanker, Left -> Right, Far Lane) */}
      <div
        ref={ship3Ref}
        aria-hidden="true"
        className="absolute top-0 left-0 z-[14] pointer-events-none will-change-transform origin-center"
        style={{
          filter: "brightness(0.72) saturate(0.8)",
          width: SHIP3_WIDTH,
          height: SHIP3_HEIGHT,
          maskImage: "linear-gradient(to bottom, black 74%, rgba(0,0,0,0.4) 80%, transparent 86%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 74%, rgba(0,0,0,0.4) 80%, transparent 86%)",
        }}
      >
        <svg viewBox="0 0 216 92" className="w-full h-full">
          <defs>
            <linearGradient id="tankerHull" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="45%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#050810" />
            </linearGradient>
            <linearGradient id="tankerSuper" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
          </defs>

          {/* Funnel with ENTNT indigo band */}
          <path d="M27 16 H39 L41 32 H25 Z" fill="#1E293B" />
          <path d="M27.5 20 H39.6 L40 24.5 H27 Z" fill="#3B31DE" />
          <rect x="27" y="21.8" width="12.6" height="1" fill="#F8FAFC" opacity="0.85" />
          <rect x="26.5" y="15" width="13.5" height="2" rx="0.5" fill="#0B0F1A" />
          <ellipse cx="21" cy="11" rx="6" ry="1.6" fill="rgba(203,213,225,0.08)" />

          {/* Aft Pump-room & 4-deck white accommodation tower */}
          <path d="M16 32 H46 V58 H14 V36 Z" fill="url(#tankerSuper)" />
          <rect x="13" y="28" width="35" height="3.8" rx="0.6" fill="#F8FAFC" />
          <rect x="17" y="24.2" width="26" height="3.8" rx="0.6" fill="#E2E8F0" />
          <rect x="18" y="25.5" width="24" height="1.7" fill="#FDE68A" opacity="0.95" />
          <Windows x0={17} y0={34} cols={7} rows={3} dx={3.5} dy={5.2} w={2.2} seed={3} />
          <rect x="18" y="51.5" width="9" height="2.8" rx="1.4" fill="#EA580C" />

          {/* Mast */}
          <line x1="30" y1="24.2" x2="30" y2="8" stroke="#94A3B8" strokeWidth="1" />
          <circle cx="30" cy="7.5" r="1.1" fill="#F8FAFC">
            <animate attributeName="opacity" values="0.9;0.3;0.9" dur="2.5s" repeatCount="indefinite" />
          </circle>

          {/* Exposed Oxide-Red Cargo Tank Deck + Longitudinal White Manifold Piping + Midship Hose Cranes */}
          <rect x="46" y="56.4" width="144" height="2.2" fill="#991B1B" />
          <rect x="46" y="54.2" width="142" height="1.4" fill="#CBD5E1" opacity="0.78" />
          <line x1="46" y1="52.6" x2="188" y2="52.6" stroke="#94A3B8" strokeWidth="0.6" opacity="0.7" />
          {/* Raised Cargo Manifolds & Risers */}
          {[68, 94, 120, 146, 170].map((mx) => (
            <g key={mx}>
              <rect x={mx} y="51.6" width="5" height="4.8" fill="#475569" rx="0.5" />
              <line x1={mx + 2.5} y1="48" x2={mx + 2.5} y2="51.6" stroke="#CBD5E1" strokeWidth="0.8" />
            </g>
          ))}
          {/* Midships Tanker Hose Crane */}
          <rect x="111" y="45" width="4.5" height="11.5" fill="#94A3B8" />
          <line x1="114" y1="46" x2="128" y2="39" stroke="#CBD5E1" strokeWidth="1.2" />

          {/* Long Low-Freeboard Tanker Hull (bow on right) */}
          <path
            d="M8 58 H196 C203 57 208 53 213 46 L210 56 C208 66 203 74 192 77 H16 C11 77 8 73 8 68 Z"
            fill="url(#tankerHull)"
          />
          <path d="M8 57.6 H196 C203 56.6 208 52.6 213 45.6 L212 47.6 C207 54 202 58.6 196 59.2 H8 Z" fill="#CBD5E1" opacity="0.48" />
          <text x="86" y="65" fill="#E2E8F0" opacity="0.82" fontSize="5.4" fontWeight="700" letterSpacing="1.8" fontFamily="Plus Jakarta Sans, sans-serif">
            ENTNT TANKER
          </text>
          {/* Deep Loaded Anti-Fouling Boot-Top */}
          <path d="M10 69 H205 L203 73 C200 76 196 77 192 77 H16 C11 77 9 74 10 69 Z" fill="#7F1D1D" />
          <rect x="10" y="68.4" width="195" height="1.1" fill="#E2E8F0" opacity="0.55" />
          {/* Foremast */}
          <line x1="201" y1="53" x2="201" y2="41" stroke="#94A3B8" strokeWidth="0.9" />
          <circle cx="201" cy="40.5" r="0.9" fill="#FEF9C3" opacity="0.9" />
        </svg>
      </div>

      {/* SHIP 2 (Distant Inbound Moss-Dome LNG Carrier, Right -> Left) */}
      <div
        ref={ship2Ref}
        aria-hidden="true"
        className="absolute top-0 left-0 z-[18] pointer-events-none will-change-transform origin-center"
        style={{
          filter: "brightness(0.84) saturate(0.9)",
          width: SHIP2_WIDTH,
          height: SHIP2_HEIGHT,
          maskImage: "linear-gradient(to bottom, black 75%, rgba(0,0,0,0.4) 80%, transparent 85%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 75%, rgba(0,0,0,0.4) 80%, transparent 85%)",
        }}
      >
        <svg viewBox="0 0 240 106" className="w-full h-full">
          <defs>
            <linearGradient id="lngHull" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="35%" stopColor="#1B2638" />
              <stop offset="100%" stopColor="#0A0F1B" />
            </linearGradient>
            <linearGradient id="lngSuper" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#8393A9" />
            </linearGradient>
            <radialGradient id="lngDome" cx="32%" cy="26%" r="78%">
              <stop offset="0%" stopColor="#F1F5F9" />
              <stop offset="35%" stopColor="#B4C0D0" />
              <stop offset="75%" stopColor="#5F6F86" />
              <stop offset="100%" stopColor="#2A3547" />
            </radialGradient>
          </defs>

          <path d="M196 20 H210 L212 38 H194 Z" fill="#1E293B" />
          <path d="M196 24 H210.6 L211 29 H195.4 Z" fill="#3B31DE" />
          <rect x="195.6" y="26" width="15" height="1.2" fill="#F8FAFC" opacity="0.85" />
          <rect x="195" y="19" width="16" height="2.2" rx="0.6" fill="#0B0F1A" />
          <ellipse cx="214" cy="14" rx="7" ry="1.9" fill="rgba(203,213,225,0.09)" />

          <path d="M170 38 H204 V66 H168 V42 Z" fill="url(#lngSuper)" />
          <rect x="168" y="33" width="38" height="4" rx="0.8" fill="#F1F5F9" />
          <rect x="172" y="29" width="27" height="4.2" rx="0.8" fill="#E2E8F0" />
          <rect x="173" y="30.4" width="25" height="1.9" fill="#FDE68A" opacity="0.92" />
          {[176, 180, 184, 188, 192, 196].map((x) => (
            <line key={x} x1={x} y1="30.4" x2={x} y2="32.3" stroke="#475569" strokeWidth="0.5" />
          ))}
          <Windows x0={172} y0={40} cols={8} rows={4} dx={3.7} dy={5.6} w={2.4} seed={2} />
          <rect x="171" y="38" width="33" height="0.7" fill="#fff" opacity="0.35" />
          <rect x="172" y="60" width="9" height="3" rx="1.4" fill="#EA580C" />
          <rect x="184" y="60" width="9" height="3" rx="1.4" fill="#EA580C" />

          <line x1="185" y1="29" x2="185" y2="10" stroke="#94A3B8" strokeWidth="1.1" />
          <line x1="179" y1="16" x2="191" y2="16" stroke="#94A3B8" strokeWidth="0.9" />
          <rect x="181" y="11.5" width="8" height="1.6" rx="0.6" fill="#CBD5E1" />
          <circle cx="185" cy="9.5" r="1.3" fill="#F8FAFC">
            <animate attributeName="opacity" values="0.95;0.25;0.95" dur="2.2s" repeatCount="indefinite" />
          </circle>

          <rect x="40" y="60" width="126" height="2.6" fill="#475569" />
          <line x1="40" y1="58.6" x2="166" y2="58.6" stroke="#94A3B8" strokeWidth="0.6" opacity="0.7" />
          {Array.from({ length: 22 }).map((_, i) => (
            <line key={i} x1={42 + i * 5.7} y1="58.6" x2={42 + i * 5.7} y2="66" stroke="#64748B" strokeWidth="0.6" />
          ))}

          {[58, 88, 118, 148].map((cx, i) => (
            <g key={cx}>
              <rect x={cx - 11} y="57" width="22" height="9" fill="#2A3547" />
              <rect x={cx - 11} y="57" width="22" height="1.6" fill="#94A3B8" opacity="0.55" />
              <circle cx={cx} cy="49" r={i === 3 ? 12.5 : 13.5} fill="url(#lngDome)" stroke="#1E293B" strokeWidth="0.7" />
              <ellipse cx={cx} cy="49" rx={i === 3 ? 12.5 : 13.5} ry="3.4" fill="none" stroke="#1E293B" strokeWidth="0.6" opacity="0.55" />
              <ellipse cx={cx} cy="49" rx="5.5" ry={i === 3 ? 12.5 : 13.5} fill="none" stroke="#1E293B" strokeWidth="0.5" opacity="0.35" />
              <circle cx={cx} cy="36.4" r="1.4" fill="#475569" />
              <path d={`M${cx - 8} 41 A10 10 0 0 1 ${cx - 2} 37`} stroke="#fff" strokeWidth="1" fill="none" opacity="0.5" strokeLinecap="round" />
            </g>
          ))}

          <path
            d="M8 54 L14 66 H226 C230 66 232 68 232 72 L231 84 C230 88 226 88 222 88 H30 C24 88 18 86 14 80 C11 74 9 64 8 54 Z"
            fill="url(#lngHull)"
          />
          <path d="M8 54 L14 66 H228 V67.6 H13 L7 54.8 Z" fill="#CBD5E1" opacity="0.5" />
          <line x1="22" y1="63" x2="42" y2="63" stroke="#94A3B8" strokeWidth="0.6" />
          {Array.from({ length: 5 }).map((_, i) => (
            <line key={i} x1={22 + i * 5} y1="63" x2={22 + i * 5} y2="66" stroke="#94A3B8" strokeWidth="0.5" />
          ))}
          {Array.from({ length: 11 }).map((_, i) => (
            <line key={i} x1={36 + i * 17.5} y1="67" x2={36 + i * 17.5} y2="82" stroke="#fff" strokeWidth="0.4" opacity="0.07" />
          ))}
          <line x1="16" y1="74.5" x2="230" y2="74.5" stroke="#fff" strokeWidth="0.4" opacity="0.08" />
          <text x="96" y="73.5" fill="#E2E8F0" opacity="0.85" fontSize="5.6" fontWeight="700" letterSpacing="1.6" fontFamily="Plus Jakarta Sans, sans-serif">
            ENTNT LNG
          </text>
          <path d="M16 80 H231 L230 84 C229 88 226 88 222 88 H30 C24 88 19 86 16 80 Z" fill="#7F1D1D" />
          <rect x="16" y="79" width="215" height="1.2" fill="#E2E8F0" opacity="0.65" />
          {[68, 72, 76].map((y) => (
            <line key={y} x1="13" y1={y} x2={16} y2={y} stroke="#F8FAFC" strokeWidth="0.7" opacity="0.8" />
          ))}
          <line x1="26" y1="64" x2="26" y2="46" stroke="#94A3B8" strokeWidth="1" />
          <line x1="22" y1="51" x2="30" y2="51" stroke="#94A3B8" strokeWidth="0.8" />
          <circle cx="26" cy="45.4" r="1.1" fill="#FEF9C3">
            <animate attributeName="opacity" values="0.9;0.3;0.9" dur="3s" repeatCount="indefinite" />
          </circle>
          <rect x="30" y="62" width="7" height="3.6" rx="1" fill="#475569" />
          <circle cx="12.6" cy="70.5" r="1.1" fill="#0B0F1A" />
          <circle cx="231" cy="64" r="0.9" fill="#FEF9C3" opacity="0.9" />
        </svg>
      </div>

      {/* SHIP 4 (Mid-Foreground Geared Dry Bulk Carrier with 4 Amber Deck Cranes, Right -> Left) */}
      <div
        ref={ship4Ref}
        aria-hidden="true"
        className="absolute top-0 left-0 z-[22] pointer-events-none will-change-transform origin-center"
        style={{
          filter: "brightness(0.93)",
          width: SHIP4_WIDTH,
          height: SHIP4_HEIGHT,
          maskImage: "linear-gradient(to bottom, black 75%, rgba(0,0,0,0.45) 81%, transparent 86%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 75%, rgba(0,0,0,0.45) 81%, transparent 86%)",
        }}
      >
        <svg viewBox="0 0 246 104" className="w-full h-full">
          <defs>
            <linearGradient id="bulkHull" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1D3342" />
              <stop offset="45%" stopColor="#11202B" />
              <stop offset="100%" stopColor="#070E14" />
            </linearGradient>
            <linearGradient id="bulkSuper" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
          </defs>

          {/* Funnel with ENTNT indigo band */}
          <path d="M204 19 H218 L220 37 H202 Z" fill="#1E293B" />
          <path d="M204 23 H218.5 L219 28 H203.5 Z" fill="#3B31DE" />
          <rect x="203.6" y="25" width="15" height="1.1" fill="#F8FAFC" opacity="0.85" />
          <rect x="203" y="18" width="16" height="2.1" rx="0.5" fill="#0B0F1A" />
          <ellipse cx="223" cy="13" rx="7" ry="1.8" fill="rgba(203,213,225,0.08)" />

          {/* Aft Accommodation House (5 decks, warm bridge glazing) */}
          <path d="M178 37 H212 V65 H176 V41 Z" fill="url(#bulkSuper)" />
          <rect x="176" y="32" width="38" height="4" rx="0.7" fill="#F8FAFC" />
          <rect x="180" y="28" width="28" height="4.2" rx="0.7" fill="#E2E8F0" />
          <rect x="181" y="29.4" width="26" height="1.9" fill="#FDE68A" opacity="0.95" />
          {[184, 188, 192, 196, 200, 204].map((x) => (
            <line key={x} x1={x} y1="29.4" x2={x} y2="31.3" stroke="#475569" strokeWidth="0.5" />
          ))}
          <Windows x0={180} y0={39} cols={8} rows={4} dx={3.7} dy={5.6} w={2.4} seed={4} />
          <rect x="181" y="59" width="9" height="3" rx="1.4" fill="#EA580C" />

          {/* Tall Main Radar Mast */}
          <line x1="194" y1="28" x2="194" y2="9" stroke="#94A3B8" strokeWidth="1.1" />
          <line x1="188" y1="15" x2="200" y2="15" stroke="#94A3B8" strokeWidth="0.9" />
          <circle cx="194" cy="8.5" r="1.3" fill="#F8FAFC">
            <animate attributeName="opacity" values="0.95;0.25;0.95" dur="2.1s" repeatCount="indefinite" />
          </circle>

          {/* 5 Raised Steel Corrugated Cargo Hatch Covers (Handymax/Supramax Bulk Profile) */}
          {[38, 66, 94, 122, 150].map((hx) => (
            <g key={hx}>
              <rect x={hx} y="60.5" width="21" height="4.8" rx="0.6" fill="#334155" />
              <rect x={hx - 1} y="59.4" width="23" height="1.5" rx="0.4" fill="#64748B" />
              <line x1={hx + 5} y1="60.5" x2={hx + 5} y2="65.3" stroke="#1E293B" strokeWidth="0.6" />
              <line x1={hx + 11} y1="60.5" x2={hx + 11} y2="65.3" stroke="#1E293B" strokeWidth="0.6" />
              <line x1={hx + 16} y1="60.5" x2={hx + 16} y2="65.3" stroke="#1E293B" strokeWidth="0.6" />
            </g>
          ))}

          {/* 4 Tall Signature Amber-Yellow Deck Cargo Cranes */}
          {[61, 89, 117, 145].map((cx) => (
            <g key={cx}>
              <rect x={cx - 1.8} y="43" width="3.6" height="22" fill="#D97706" rx="0.5" />
              <rect x={cx - 2.6} y="46" width="5.2" height="5" fill="#F59E0B" rx="0.5" />
              {/* Angled crane jib boom + hoisting cable */}
              <line x1={cx} y1="45" x2={cx - 17} y2="33" stroke="#FBBF24" strokeWidth="1.5" strokeLinecap="round" />
              <line x1={cx - 16.5} y1="33.5" x2={cx} y2="51" stroke="#CBD5E1" strokeWidth="0.45" opacity="0.65" />
            </g>
          ))}

          {/* Hull (bow on left, slight sheer up toward forecastle) */}
          <path
            d="M8 53 L15 65 H232 C236 65 239 67 239 71 L237 83 C236 86 232 87 228 87 H30 C23 87 18 85 14 78 C11 72 9 62 8 53 Z"
            fill="url(#bulkHull)"
          />
          <path d="M8 53 L15 65 H234 V66.6 H14 L7.5 53.8 Z" fill="#CBD5E1" opacity="0.52" />
          <text x="95" y="72.5" fill="#E2E8F0" opacity="0.86" fontSize="6.1" fontWeight="800" letterSpacing="1.8" fontFamily="Plus Jakarta Sans, sans-serif">
            ENTNT BULK
          </text>
          {/* Boot-top Plimsoll & waterline */}
          <path d="M16 78 H238 L236 83 C234 86 231 87 228 87 H30 C23 87 19 85 16 78 Z" fill="#7F1D1D" />
          <rect x="16" y="77.4" width="222" height="1.2" fill="#E2E8F0" opacity="0.6" />
          {/* Foremast & Winches */}
          <line x1="25" y1="63" x2="25" y2="45" stroke="#94A3B8" strokeWidth="1" />
          <circle cx="25" cy="44.4" r="1.1" fill="#FEF9C3" opacity="0.9" />
          <circle cx="13.5" cy="69" r="1.2" fill="#060B11" />
        </svg>
      </div>

      {/* SHIP 1 (Foreground Outbound Container Vessel, Left -> Right) */}
      <div
        ref={ship1Ref}
        aria-hidden="true"
        className="absolute top-0 left-0 z-[26] pointer-events-none will-change-transform origin-center"
        style={{
          width: SHIP1_WIDTH,
          height: SHIP1_HEIGHT,
          maskImage: "linear-gradient(to bottom, black 76%, rgba(0,0,0,0.45) 81%, transparent 86%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 76%, rgba(0,0,0,0.45) 81%, transparent 86%)",
        }}
      >
        <svg viewBox="0 0 260 112" className="w-full h-full">
          <defs>
            <linearGradient id="cargoHull" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2F4260" />
              <stop offset="40%" stopColor="#17233A" />
              <stop offset="100%" stopColor="#0A101D" />
            </linearGradient>
            <linearGradient id="cargoSuper" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F1F5F9" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
            <pattern id="contCorr" patternUnits="objectBoundingBox" width="0.16667" height="1">
              <rect x="0" y="0" width="0.7" height="5.4" fill="#000" opacity="0.2" />
              <rect x="0" y="0" width="2" height="0.6" fill="#fff" opacity="0.22" />
              <rect x="0" y="4.9" width="2" height="0.5" fill="#000" opacity="0.3" />
            </pattern>
          </defs>

          <path d="M36 22 H51 L53 42 H34 Z" fill="#1E293B" />
          <path d="M36.6 27 H51.6 L52 32.5 H36 Z" fill="#3B31DE" />
          <rect x="36.3" y="29.2" width="15.4" height="1.2" fill="#F8FAFC" opacity="0.85" />
          <rect x="35.5" y="21" width="16.5" height="2.4" rx="0.6" fill="#0B0F1A" />
          <ellipse cx="30" cy="15" rx="8" ry="2.2" fill="rgba(203,213,225,0.1)" />
          <ellipse cx="18" cy="10" rx="11" ry="2.6" fill="rgba(203,213,225,0.06)" />

          <path d="M22 40 H58 V70 H18 V45 Z" fill="url(#cargoSuper)" />
          <rect x="16" y="35.5" width="44" height="4.4" rx="0.8" fill="#F8FAFC" />
          <rect x="20" y="31" width="34" height="4.6" rx="0.8" fill="#E2E8F0" />
          <rect x="21" y="32.6" width="32" height="2.2" fill="#FDE68A" opacity="0.95" />
          {[25, 29, 33, 37, 41, 45, 49].map((x) => (
            <line key={x} x1={x} y1="32.6" x2={x} y2="34.8" stroke="#475569" strokeWidth="0.55" />
          ))}
          <rect x="14" y="36.5" width="5" height="1.2" fill="#CBD5E1" />
          <rect x="57" y="36.5" width="5" height="1.2" fill="#CBD5E1" />
          <Windows x0={22} y0={42} cols={9} rows={4} dx={3.9} dy={6.2} w={2.6} seed={1} />
          <rect x="20" y="40" width="38" height="0.7" fill="#fff" opacity="0.4" />
          <rect x="22" y="63" width="11" height="3.4" rx="1.6" fill="#EA580C" />
          <rect x="36" y="63" width="11" height="3.4" rx="1.6" fill="#EA580C" />

          <line x1="40" y1="31" x2="40" y2="9" stroke="#94A3B8" strokeWidth="1.2" />
          <line x1="33" y1="17" x2="47" y2="17" stroke="#94A3B8" strokeWidth="1" />
          <rect x="35" y="11.5" width="10" height="1.8" rx="0.8" fill="#CBD5E1" />
          <circle cx="40" cy="8" r="1.5" fill="#F8FAFC">
            <animate attributeName="opacity" values="0.95;0.25;0.95" dur="2s" repeatCount="indefinite" />
          </circle>

          <rect x="62" y="68.4" width="156" height="2" fill="#0B1220" />
          <ContainerStacks />

          <path
            d="M9 70 H233 C241 69 248 64 256 55 L252 66 C249 78 242 90 228 94 H20 C13 94 9 90 9 84 Z"
            fill="url(#cargoHull)"
          />
          <path d="M9 69.5 H233 C241 68.5 248 63.5 256 54.5 L255 57 C247 65 240 70.4 233 71.4 H9 Z" fill="#CBD5E1" opacity="0.5" />
          <line x1="62" y1="66.6" x2="218" y2="66.6" stroke="#94A3B8" strokeWidth="0.5" opacity="0.5" />
          <rect x="218" y="63" width="22" height="6.6" fill="#1F2D44" />
          <rect x="218" y="62.4" width="22" height="1" fill="#94A3B8" opacity="0.6" />
          <rect x="224" y="59.4" width="6" height="3.6" rx="1" fill="#475569" />
          <rect x="232" y="59.4" width="4" height="3.6" rx="1" fill="#475569" />
          <line x1="244" y1="64" x2="244" y2="50" stroke="#94A3B8" strokeWidth="1" />
          <circle cx="244" cy="49.4" r="1.1" fill="#FEF9C3" opacity="0.9" />
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1={26 + i * 18} y1="71" x2={26 + i * 18} y2="86" stroke="#fff" strokeWidth="0.4" opacity="0.07" />
          ))}
          <line x1="12" y1="78" x2="248" y2="78" stroke="#fff" strokeWidth="0.4" opacity="0.08" />
          <text x="104" y="77.5" fill="#F1F5F9" opacity="0.88" fontSize="7.2" fontWeight="800" letterSpacing="2.4" fontFamily="Plus Jakarta Sans, sans-serif">
            ENTNT
          </text>
          <circle cx="243" cy="73" r="1.5" fill="#05080F" />
          <path d="M243 74.5 V78 M241.2 78 H244.8" stroke="#475569" strokeWidth="0.8" fill="none" />
          <path d="M11 86 H244 L242 90 C238 93 233 94 228 94 H20 C13 94 10 91 10 86 Z" fill="#7F1D1D" />
          <rect x="11" y="85" width="233" height="1.3" fill="#E2E8F0" opacity="0.6" />
          {[72, 76, 80, 84].map((y) => (
            <line key={y} x1="244.6" y1={y} x2="248" y2={y - 2} stroke="#F8FAFC" strokeWidth="0.7" opacity="0.8" />
          ))}
          <rect x="9" y="66" width="10" height="4" fill="#1F2D44" />
          <circle cx="10.5" cy="65" r="0.9" fill="#FEF9C3" opacity="0.9" />
        </svg>
      </div>

      {/* Layer 3: Occlusion-Safe Airborne Bow Spray */}
      <canvas
        ref={sprayCanvasRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-30"
      />

      </div>
    </section>
  );
};
