import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { LAND_GRID, LAND_ROWS } from "./landDots";

// Decode the run-length land mask into flat lon/lat pairs (once, at module load)
const LAND_DOTS: number[] = (() => {
  const out: number[] = [];
  LAND_ROWS.forEach((row, r) => {
    if (!row) return;
    const lat = LAND_GRID.lat0 - r * LAND_GRID.step;
    const v = row.split(",").map(Number);
    for (let i = 0; i < v.length; i += 2) {
      for (let c = v[i]; c < v[i] + v[i + 1]; c++) out.push(LAND_GRID.lon0 + c * LAND_GRID.step, lat);
    }
  });
  return out;
})();

/* ------------------------------------------------------------------ */
/* Geography                                                            */
/* ------------------------------------------------------------------ */

type LonLat = [number, number];

// Asia → Europe via Suez: Ho Chi Minh → Singapore → Malacca → south of Sri Lanka →
// Gulf of Aden → Bab el-Mandeb → Red Sea → Suez Canal → Mediterranean → Gibraltar →
// Bay of Biscay → English Channel → Rotterdam. Waypoints follow open water.
const MAIN_ROUTE: LonLat[] = [
  [106.8, 10.5], [107.1, 10.2], [107.2, 8.5], [105.6, 4.5], [104.6, 1.4], [103.8, 1.2],
  [103.3, 1.25], [101.5, 2.6], [100.0, 3.6], [98.6, 4.9], [97.5, 5.9], [94.5, 6.2],
  [88.0, 5.8], [80.6, 5.4], [72.0, 10.0], [63.0, 13.2], [57.0, 14.0], [51.0, 13.0],
  [46.0, 12.4], [43.4, 12.6], [42.2, 14.5], [40.0, 17.5], [38.0, 20.5], [36.5, 23.5],
  [35.0, 26.0], [33.9, 27.6], [33.0, 28.8], [32.56, 29.95], [32.35, 31.25], [32.3, 31.6],
  [29.0, 33.0], [24.5, 34.4], [19.0, 35.6], [15.0, 36.3], [12.0, 37.35], [9.5, 37.6],
  [5.0, 37.4], [0.0, 36.6], [-2.5, 36.2], [-5.4, 35.95], [-7.0, 36.0], [-9.2, 36.8],
  [-9.8, 38.7], [-9.8, 42.0], [-9.4, 44.0], [-6.5, 46.5], [-5.6, 48.5], [-3.0, 49.8],
  [0.0, 50.3], [1.6, 50.95], [2.5, 51.4], [3.6, 51.85], [4.05, 52.0],
];

const MALACCA: LonLat[] = [[97.5, 5.9], [98.6, 4.9], [100.0, 3.6], [101.5, 2.6], [103.3, 1.25]];

const LANES: LonLat[][] = [
  // Chennai → Singapore
  [[80.4, 13.0], [84.0, 11.0], [90.0, 8.0], [94.5, 6.2], ...MALACCA],
  // Fujairah (Gulf of Oman) → Singapore
  [[56.6, 25.1], [57.6, 24.0], [60.3, 22.8], [64.0, 18.0], [72.0, 10.0], [78.0, 6.2],
   [80.6, 5.4], [88.0, 5.8], [94.5, 6.2], ...MALACCA],
  // Singapore → Shanghai
  [[104.4, 1.5], [106.5, 4.5], [110.0, 9.0], [113.5, 15.0], [116.5, 19.5], [118.5, 23.0],
   [120.0, 25.0], [122.0, 28.5], [122.0, 31.0]],
  // Mumbai → Gulf of Aden
  [[72.6, 18.9], [66.0, 16.0], [57.0, 14.0], [51.0, 13.0], [46.0, 12.4], [43.4, 12.6]],
  // Piraeus (Athens) → Port Said
  [[23.6, 37.6], [25.5, 36.2], [27.5, 34.8], [30.0, 32.8], [32.3, 31.4]],
];

type Port = {
  name: string;
  sub: string;
  at: LonLat;
  tone: "gold" | "lilac";
  dx: number;
  dy: number;
  align: CanvasTextAlign;
};

const PORTS: Port[] = [
  { name: "Ho Chi Minh", sub: "Vietnam", at: [106.75, 10.75], tone: "gold", dx: 10, dy: -8, align: "left" },
  { name: "Singapore", sub: "Malacca Strait", at: [103.85, 1.3], tone: "gold", dx: 0, dy: 22, align: "center" },
  { name: "Suez Canal", sub: "Egypt", at: [32.55, 30.4], tone: "gold", dx: 12, dy: 2, align: "left" },
  { name: "Rotterdam", sub: "Netherlands", at: [4.1, 51.95], tone: "gold", dx: 0, dy: -24, align: "center" },
  { name: "Chennai", sub: "IIT Madras", at: [80.27, 13.08], tone: "lilac", dx: -12, dy: -6, align: "right" },
  { name: "Athens", sub: "Greek ship managers", at: [23.72, 37.98], tone: "lilac", dx: 10, dy: -10, align: "left" },
];

// Stops the voyage tag counts down to, as fractions along the main route (filled on build)
const STOP_NAMES = ["Singapore", "Suez Canal", "Rotterdam"];

/* ------------------------------------------------------------------ */
/* Projection + path helpers                                            */
/* ------------------------------------------------------------------ */

const RAD = Math.PI / 180;
// Orthographic (globe) projection centred over the Arabian Sea, so the map curves away at its
// edges like the real Earth seen from space.
const L0 = 56 * RAD;
const P0 = 22 * RAD;
const SIN_P0 = Math.sin(P0);
const COS_P0 = Math.cos(P0);

type Fit = { R: number; ox: number; oy: number };

// > 0 when the point faces the viewer; 1 at the centre of the globe, 0 at its rim
const facing = (lon: number, lat: number) => {
  const p = lat * RAD;
  return SIN_P0 * Math.sin(p) + COS_P0 * Math.cos(p) * Math.cos(lon * RAD - L0);
};

const project = (f: Fit, lon: number, lat: number): [number, number] => {
  const l = lon * RAD - L0;
  const p = lat * RAD;
  return [
    f.ox + f.R * Math.cos(p) * Math.sin(l),
    f.oy - f.R * (COS_P0 * Math.sin(p) - SIN_P0 * Math.cos(p) * Math.cos(l)),
  ];
};

type Path = { xs: Float32Array; ys: Float32Array; len: Float32Array; total: number };

// Catmull-Rom through the projected waypoints, sampled densely, with cumulative length
const buildPath = (f: Fit, pts: LonLat[]): Path => {
  const p = pts.map(([lo, la]) => project(f, lo, la));
  const xs: number[] = [];
  const ys: number[] = [];
  const SEG = 10;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[Math.max(0, i - 1)];
    const p1 = p[i];
    const p2 = p[i + 1];
    const p3 = p[Math.min(p.length - 1, i + 2)];
    for (let s = 0; s < SEG; s++) {
      const t = s / SEG;
      const t2 = t * t;
      const t3 = t2 * t;
      const cr = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      xs.push(cr(p0[0], p1[0], p2[0], p3[0]));
      ys.push(cr(p0[1], p1[1], p2[1], p3[1]));
    }
  }
  xs.push(p[p.length - 1][0]);
  ys.push(p[p.length - 1][1]);
  const len = new Float32Array(xs.length);
  for (let i = 1; i < xs.length; i++) {
    len[i] = len[i - 1] + Math.hypot(xs[i] - xs[i - 1], ys[i] - ys[i - 1]);
  }
  return { xs: Float32Array.from(xs), ys: Float32Array.from(ys), len, total: len[len.length - 1] };
};

// Point + heading at fraction u (0..1) along a path
const at = (path: Path, u: number): [number, number, number] => {
  const d = Math.min(Math.max(u, 0), 1) * path.total;
  let lo = 0;
  let hi = path.len.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (path.len[mid] < d) lo = mid;
    else hi = mid;
  }
  const seg = path.len[hi] - path.len[lo] || 1;
  const t = (d - path.len[lo]) / seg;
  const x = path.xs[lo] + (path.xs[hi] - path.xs[lo]) * t;
  const y = path.ys[lo] + (path.ys[hi] - path.ys[lo]) * t;
  const a = Math.atan2(path.ys[hi] - path.ys[lo], path.xs[hi] - path.xs[lo]);
  return [x, y, a];
};

const strokePath = (ctx: CanvasRenderingContext2D, path: Path, u0 = 0, u1 = 1) => {
  const d0 = u0 * path.total;
  const d1 = u1 * path.total;
  ctx.beginPath();
  let started = false;
  for (let i = 0; i < path.xs.length; i++) {
    if (path.len[i] < d0) continue;
    if (path.len[i] > d1) {
      const [x, y] = at(path, u1);
      ctx.lineTo(x, y);
      break;
    }
    if (!started) {
      const [x, y] = at(path, u0);
      ctx.moveTo(x, y);
      started = true;
    }
    ctx.lineTo(path.xs[i], path.ys[i]);
  }
  ctx.stroke();
};

const drawHull = (ctx: CanvasRenderingContext2D, x: number, y: number, a: number, s: number) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.beginPath();
  ctx.moveTo(s * 1.1, 0);
  ctx.lineTo(s * 0.35, -s * 0.42);
  ctx.lineTo(-s * 0.9, -s * 0.42);
  ctx.lineTo(-s * 0.9, s * 0.42);
  ctx.lineTo(s * 0.35, s * 0.42);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};

/* ------------------------------------------------------------------ */
/* Component                                                            */
/* ------------------------------------------------------------------ */

type Traffic = { lane: number; dur: number; offset: number; reverse: boolean };

const TRAFFIC: Traffic[] = [
  { lane: 0, dur: 15, offset: 0.1, reverse: false },
  { lane: 1, dur: 26, offset: 0.55, reverse: true },
  { lane: 2, dur: 18, offset: 0.3, reverse: false },
  { lane: 3, dur: 13, offset: 0.4, reverse: false },
  { lane: 4, dur: 9, offset: 0.2, reverse: true },
  { lane: -1, dur: 48, offset: 0.62, reverse: true }, // a ship on the main lane, heading east
];

const MAIN_DUR = 26; // seconds for one Ho Chi Minh → Rotterdam loop
const VOYAGE_DAYS = 30; // "~1 month at sea"

const smooth = (edge0: number, edge1: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0 || 1)));
  return t * t * (3 - 2 * t);
};

export const HeroVoyageMap: React.FC<{ className?: string }> = ({ className = "" }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const base = document.createElement("canvas");
    const bctx = base.getContext("2d")!;
    // "bright" = the fully lit map; "reveal" = bright layer cut to a soft circle around the cursor
    const bright = document.createElement("canvas");
    const brctx = bright.getContext("2d")!;
    const reveal = document.createElement("canvas");
    const rvctx = reveal.getContext("2d")!;
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let W = 0;
    let H = 0;
    let dpr = 1;
    let fit: Fit = { R: 1, ox: 0, oy: 0 };
    let dotX = new Float32Array(0);
    let dotY = new Float32Array(0);
    let dotFade = new Float32Array(0);
    let dotR = 1;
    let main: Path | null = null;
    let lanes: Path[] = [];
    let stopU: number[] = [];
    let portXY: [number, number][] = [];
    let mobile = false;
    let fcx = 0;
    let fcy = 0;
    let frx = 1;
    let fry = 1;

    const intro = { land: reduce ? 1 : 0, route: reduce ? 1 : 0, ships: reduce ? 1 : 0 };
    const mouse = { x: -9999, y: -9999, a: 0 };
    const spot = { x: -9999, y: -9999, a: 0 }; // smoothed reveal position

    const layout = () => {
      const r = wrap.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width));
      H = Math.max(1, Math.round(r.height));
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      base.width = canvas.width;
      base.height = canvas.height;
      bright.width = canvas.width;
      bright.height = canvas.height;
      reveal.width = canvas.width;
      reveal.height = canvas.height;
      mobile = W < 1024;

      // Fit the voyage cleanly on the right of the copy on desktop so Rotterdam & headline never collide
      const tx0 = mobile ? W * 0.03 : W * 0.54;
      const tx1 = mobile ? W * 0.97 : W * 0.97;
      const ty0 = mobile ? H * 0.03 : H * 0.1;
      const ty1 = mobile ? H * 0.97 : H * 0.94;
      // Show the whole globe, centred in the target box, so its round edge reads as the Earth
      const R = Math.min(tx1 - tx0, ty1 - ty0) / 2;
      fit = { R, ox: (tx0 + tx1) / 2, oy: (ty0 + ty1) / 2 };
      fcx = fit.ox;
      fcy = fit.oy;
      frx = R;
      fry = R;

      const n = LAND_DOTS.length / 2;
      dotX = new Float32Array(n);
      dotY = new Float32Array(n);
      dotFade = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const lo = LAND_DOTS[i * 2];
        const la = LAND_DOTS[i * 2 + 1];
        const f = facing(lo, la);
        if (f <= 0) continue; // far side of the globe
        const [x, y] = project(fit, lo, la);
        dotX[i] = x;
        dotY[i] = y;
        // Limb darkening: land dims as it curves away toward the rim of the globe
        const limb = smooth(0.0, 0.62, f);
        // On desktop, dissolve dots before they reach the headline copy
        const copyClear = mobile ? 1 : smooth(W * 0.47, W * 0.56, x);
        dotFade[i] = limb * copyClear;
      }
      dotR = Math.max(0.45, Math.min(1.05, 0.5 * RAD * R * 0.26));

      main = buildPath(fit, MAIN_ROUTE);
      lanes = LANES.map((l) => buildPath(fit, l));
      portXY = PORTS.map((p) => project(fit, p.at[0], p.at[1]));

      // Fractions along the main route where each named stop sits
      stopU = STOP_NAMES.map((nm) => {
        const p = PORTS.find((q) => q.name === nm)!;
        const [px, py] = project(fit, p.at[0], p.at[1]);
        let best = 0;
        let bd = Infinity;
        for (let i = 0; i < main!.xs.length; i++) {
          const d = Math.hypot(main!.xs[i] - px, main!.ys[i] - py);
          if (d < bd) {
            bd = d;
            best = i;
          }
        }
        return main!.len[best] / main!.total;
      });

      // Pre-render two versions of the land: a faint resting map and a fully lit one for the reveal
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bctx.clearRect(0, 0, W, H);
      brctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      brctx.clearRect(0, 0, W, H);

      // The globe itself: soft sphere shading only, no rim line, so its edge melts into the page
      const sphere = (c: CanvasRenderingContext2D, k: number) => {
        const { R: r, ox: gx, oy: gy } = fit;
        c.save();
        const body = c.createRadialGradient(gx - r * 0.35, gy - r * 0.4, r * 0.05, gx, gy, r);
        body.addColorStop(0, `rgba(80,70,240,${0.14 * k})`);
        body.addColorStop(0.55, `rgba(40,34,140,${0.05 * k})`);
        body.addColorStop(1, "rgba(40,34,140,0)");
        c.fillStyle = body;
        c.beginPath();
        c.arc(gx, gy, r, 0, Math.PI * 2);
        c.fill();
        c.restore();
      };

      // Graticule: meridians and parallels every 15°, front hemisphere only
      const grid = (c: CanvasRenderingContext2D, alpha: number) => {
        c.save();
        c.lineWidth = 0.6;
        c.setLineDash([1.5, 4]);
        c.strokeStyle = `rgba(185,180,255,${alpha})`;
        const line = (pts: LonLat[]) => {
          c.beginPath();
          let pen = false;
          pts.forEach(([lo, la]) => {
            if (facing(lo, la) <= 0.3) {
              pen = false;
              return;
            }
            const [x, y] = project(fit, lo, la);
            if (pen) c.lineTo(x, y);
            else c.moveTo(x, y);
            pen = true;
          });
          c.stroke();
        };
        for (let lon = -45; lon <= 165; lon += 15) {
          const pts: LonLat[] = [];
          for (let lat = -80; lat <= 80; lat += 2) pts.push([lon, lat]);
          line(pts);
        }
        for (let lat = -60; lat <= 75; lat += 15) {
          const pts: LonLat[] = [];
          for (let lon = -40; lon <= 155; lon += 2) pts.push([lon, lat]);
          line(pts);
        }
        c.restore();
      };
      sphere(bctx, 1);
      sphere(brctx, 1.6);
      grid(bctx, 0.05);
      grid(brctx, 0.32);

      const step = mobile ? 2 : 1;
      for (let i = 0; i < n; i++) {
        // On small screens use every other dot so the land reads as dots, not a grey fill
        if (step === 2 && (Math.round(LAND_DOTS[i * 2] * 2) % 2 !== 0 || Math.round(LAND_DOTS[i * 2 + 1] * 2) % 2 !== 0)) continue;
        const fade = dotFade[i];
        if (fade <= 0.005) continue;
        const x = dotX[i];
        const y = dotY[i];
        if (x < -4 || y < -4 || x > W + 4 || y > H + 4) continue;
        bctx.fillStyle = `rgba(185,180,255,${(0.13 * fade).toFixed(3)})`;
        bctx.fillRect(x - dotR, y - dotR, dotR * 2, dotR * 2);
        const br = dotR * 1.25;
        brctx.fillStyle = `rgba(222,218,255,${Math.min(1, 1.1 * fade).toFixed(3)})`;
        brctx.fillRect(x - br, y - br, br * 2, br * 2);
      }
      // Keep the globe's shading and rim out from under the headline on desktop
      if (!mobile) {
        [bctx, brctx].forEach((c) => {
          c.save();
          c.globalCompositeOperation = "destination-out";
          const g = c.createLinearGradient(W * 0.44, 0, W * 0.56, 0);
          g.addColorStop(0, "rgba(0,0,0,1)");
          g.addColorStop(1, "rgba(0,0,0,0)");
          c.fillStyle = g;
          c.fillRect(0, 0, W * 0.56, H);
          c.restore();
        });
      }
    };

    const draw = (time: number) => {
      const t = time / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (!main) return;

      // Land
      ctx.globalAlpha = intro.land;
      ctx.drawImage(base, 0, 0, W, H);

      // Spotlight: follows the cursor on desktop; on touch screens it wanders on its own
      if (canHover) {
        spot.x += (mouse.x - spot.x) * 0.18;
        spot.y += (mouse.y - spot.y) * 0.18;
        spot.a = mouse.a;
      } else {
        spot.x = fcx + frx * 0.55 * Math.sin(t * 0.32);
        spot.y = fcy + fry * 0.4 * Math.sin(t * 0.51 + 1);
        spot.a = intro.land;
      }

      // Reveal: crop strictly to the 2R spotlight rect instead of blitting & masking the full viewport bitmap each frame
      if (spot.a > 0.01) {
        const R = mobile ? 120 : 200;
        const pad = Math.ceil(R + 4);
        const sx0 = Math.max(0, Math.floor(spot.x - pad));
        const sy0 = Math.max(0, Math.floor(spot.y - pad));
        const sx1 = Math.min(W, Math.ceil(spot.x + pad));
        const sy1 = Math.min(H, Math.ceil(spot.y + pad));
        const sw = sx1 - sx0;
        const sh = sy1 - sy0;

        ctx.globalAlpha = 1;
        const halo = ctx.createRadialGradient(spot.x, spot.y, 0, spot.x, spot.y, R * 1.3);
        halo.addColorStop(0, `rgba(90,80,245,${0.22 * spot.a})`);
        halo.addColorStop(1, "rgba(90,80,245,0)");
        ctx.fillStyle = halo;
        ctx.fillRect(spot.x - R * 1.3, spot.y - R * 1.3, R * 2.6, R * 2.6);

        if (sw > 0 && sh > 0) {
          const px = Math.floor(sx0 * dpr);
          const py = Math.floor(sy0 * dpr);
          const pw = Math.min(bright.width - px, Math.ceil(sw * dpr));
          const ph = Math.min(bright.height - py, Math.ceil(sh * dpr));
          if (pw > 0 && ph > 0) {
            rvctx.setTransform(1, 0, 0, 1, 0, 0);
            rvctx.globalCompositeOperation = "source-over";
            rvctx.clearRect(px, py, pw, ph);
            rvctx.drawImage(bright, px, py, pw, ph, px, py, pw, ph);
            rvctx.globalCompositeOperation = "destination-in";
            rvctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const m = rvctx.createRadialGradient(spot.x, spot.y, 0, spot.x, spot.y, R);
            m.addColorStop(0, `rgba(0,0,0,${spot.a})`);
            m.addColorStop(0.5, `rgba(0,0,0,${0.55 * spot.a})`);
            m.addColorStop(1, "rgba(0,0,0,0)");
            rvctx.fillStyle = m;
            rvctx.fillRect(sx0, sy0, sw, sh);
            ctx.globalAlpha = intro.land;
            ctx.drawImage(reveal, px, py, pw, ph, sx0, sy0, sw, sh);
          }
        }
      }
      ctx.globalAlpha = 1;

      // Background lanes: faint, dashes flowing
      ctx.save();
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 5]);
      ctx.lineDashOffset = -t * 12;
      ctx.strokeStyle = `rgba(185,180,255,${0.18 * intro.route})`;
      lanes.forEach((l) => strokePath(ctx, l));
      ctx.restore();

      // Main route: draws in, then a light pulse travels along it
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = "rgba(255,216,77,0.3)";
      strokePath(ctx, main, 0, intro.route);
      if (intro.route >= 1) {
        const pu = (t / 6) % 1;
        const u0 = Math.max(0, pu - 0.05);
        // Cheap outer glow pass instead of expensive Canvas shadowBlur filter
        ctx.lineWidth = 6.5;
        ctx.strokeStyle = "rgba(255,216,77,0.22)";
        strokePath(ctx, main, u0, pu);
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = "rgba(255,236,160,0.92)";
        strokePath(ctx, main, u0, pu);
      }
      ctx.restore();

      // Ports
      PORTS.forEach((p, i) => {
        const [x, y] = portXY[i];
        const gold = p.tone === "gold";
        const c = gold ? "255,216,77" : "185,180,255";
        const show = gold ? intro.route : intro.land;
        if (show <= 0.01) return;
        ctx.globalAlpha = Math.min(1, show * 1.4);
        const ph = (t * 0.6 + i * 0.27) % 1;
        ctx.strokeStyle = `rgba(${c},${0.6 * (1 - ph)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, 3 + ph * 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = `rgb(${c})`;
        ctx.beginPath();
        ctx.arc(x, y, gold ? 3 : 2.6, 0, Math.PI * 2);
        ctx.fill();
        // Labels stay quiet until the spotlight comes near
        const near = Math.max(0, 1 - Math.hypot(x - spot.x, y - spot.y) / (mobile ? 140 : 220)) * spot.a;
        const la = mobile ? (gold ? 0.9 : 0) : 0.28 + 0.72 * near;
        if (la > 0.02) {
          ctx.globalAlpha = Math.min(1, show * 1.4) * la;
          ctx.font = `600 ${mobile ? 9.5 : 11}px Inter, system-ui, sans-serif`;
          // Flip a left-aligned label to the other side if it would run off the canvas
          let align = p.align;
          let lx = x + p.dx;
          if (align === "left" && lx + ctx.measureText(p.name).width > W - 4) {
            align = "right";
            lx = x - Math.max(8, p.dx);
          }
          ctx.textAlign = align;
          ctx.fillStyle = "rgba(255,255,255,0.92)";
          ctx.fillText(p.name, lx, y + p.dy);
          ctx.fillStyle = `rgba(${c},0.85)`;
          ctx.font = `500 ${mobile ? 8 : 8.5}px "JetBrains Mono", ui-monospace, monospace`;
          ctx.fillText(p.sub.toUpperCase(), lx, y + p.dy + (mobile ? 10.5 : 12));
        }
        ctx.globalAlpha = 1;
      });

      // Coordinate readout under the cursor (desktop)
      const gx = (spot.x - fit.ox) / fit.R;
      const gy = (fit.oy - spot.y) / fit.R;
      const rho = Math.hypot(gx, gy);
      if (canHover && spot.a > 0.3 && rho > 0.001 && rho < 0.98) {
        const cc = Math.asin(rho);
        const lat =
          Math.asin(Math.cos(cc) * SIN_P0 + (gy * Math.sin(cc) * COS_P0) / rho) / RAD;
        let lon =
          (L0 + Math.atan2(gx * Math.sin(cc), rho * Math.cos(cc) * COS_P0 - gy * Math.sin(cc) * SIN_P0)) / RAD;
        if (lon > 180) lon -= 360;
        const txt = `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? "N" : "S"}  ${Math.abs(lon).toFixed(2)}°${lon >= 0 ? "E" : "W"}`;
        ctx.globalAlpha = spot.a;
        ctx.strokeStyle = "rgba(185,180,255,0.55)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(spot.x - 10, spot.y);
        ctx.lineTo(spot.x - 4, spot.y);
        ctx.moveTo(spot.x + 4, spot.y);
        ctx.lineTo(spot.x + 10, spot.y);
        ctx.moveTo(spot.x, spot.y - 10);
        ctx.lineTo(spot.x, spot.y - 4);
        ctx.moveTo(spot.x, spot.y + 4);
        ctx.lineTo(spot.x, spot.y + 10);
        ctx.stroke();
        ctx.font = '500 10px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = "left";
        ctx.fillStyle = "rgba(185,180,255,0.8)";
        ctx.fillText(txt, spot.x + 14, spot.y + 22);
        ctx.globalAlpha = 1;
      }

      if (intro.ships <= 0.01) return;
      ctx.globalAlpha = intro.ships;

      // Traffic: small white ships with short wakes
      TRAFFIC.forEach((s) => {
        const path = s.lane === -1 ? main! : lanes[s.lane];
        let u = (t / s.dur + s.offset) % 1;
        if (s.reverse) u = 1 - u;
        const edge = Math.min(u, 1 - u) * 14; // fade at the ends of the lane
        const alpha = Math.min(1, edge);
        const dir = s.reverse ? -1 : 1;
        ctx.lineWidth = 1.2;
        for (let k = 1; k <= 8; k++) {
          const [x0, y0] = at(path, u - (dir * (k - 1) * 0.004));
          const [x1, y1] = at(path, u - (dir * k * 0.004));
          ctx.strokeStyle = `rgba(255,255,255,${0.35 * (1 - k / 8) * alpha})`;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
        const [x, y, a] = at(path, u);
        ctx.fillStyle = `rgba(255,255,255,${0.9 * alpha})`;
        drawHull(ctx, x, y, s.reverse ? a + Math.PI : a, mobile ? 3.2 : 4);
      });

      // The voyage: gold ship with a glowing wake
      const u = (t / MAIN_DUR) % 1;
      ctx.lineCap = "round";
      for (let k = 1; k <= 22; k++) {
        const [x0, y0] = at(main, u - (k - 1) * 0.0035);
        const [x1, y1] = at(main, u - k * 0.0035);
        ctx.strokeStyle = `rgba(255,216,77,${0.75 * (1 - k / 22)})`;
        ctx.lineWidth = 3 * (1 - k / 22) + 0.6;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x1, y1);
        ctx.stroke();
      }
      const [sx, sy, sa] = at(main, u);
      const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, 26);
      glow.addColorStop(0, "rgba(255,216,77,0.52)");
      glow.addColorStop(0.4, "rgba(255,216,77,0.18)");
      glow.addColorStop(1, "rgba(255,216,77,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(sx - 26, sy - 26, 52, 52);
      ctx.fillStyle = "#FFD84D";
      drawHull(ctx, sx, sy, sa, mobile ? 5 : 6.5);

      // Voyage tag that rides with the ship: day count + next stop
      const day = Math.max(1, Math.ceil(u * VOYAGE_DAYS));
      const nextIdx = stopU.findIndex((v) => v > u + 0.002);
      const next = nextIdx === -1 ? "Rotterdam" : STOP_NAMES[nextIdx];
      const line1 = `DAY ${String(day).padStart(2, "0")} / ~${VOYAGE_DAYS}`;
      const line2 = `next · ${next}`;
      ctx.font = `600 ${mobile ? 9 : 10}px "JetBrains Mono", ui-monospace, monospace`;
      const w1 = ctx.measureText(line1).width;
      ctx.font = `500 ${mobile ? 9.5 : 11}px Inter, system-ui, sans-serif`;
      const w2 = ctx.measureText(line2).width;
      const bw = Math.max(w1, w2) + 18;
      const bh = mobile ? 34 : 38;
      let bx = sx + 14;
      let by = sy - bh - 12;
      if (bx + bw > W - 6) bx = sx - bw - 14;
      if (by < 6) by = sy + 14;
      ctx.fillStyle = "rgba(11,11,20,0.82)";
      ctx.strokeStyle = "rgba(255,216,77,0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 8);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = "left";
      ctx.fillStyle = "#FFD84D";
      ctx.font = `600 ${mobile ? 9 : 10}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.fillText(line1, bx + 9, by + (mobile ? 14 : 15));
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.font = `500 ${mobile ? 9.5 : 11}px Inter, system-ui, sans-serif`;
      ctx.fillText(line2, bx + 9, by + (mobile ? 27 : 30));
      ctx.globalAlpha = 1;
    };

    layout();

    // Intro: land fades in, the route draws itself, then ships appear
    const tl = gsap.timeline({ delay: 0.3 });
    if (!reduce) {
      tl.to(intro, { land: 1, duration: 1.4, ease: "power2.out" })
        .to(intro, { route: 1, duration: 2.2, ease: "power2.inOut" }, 0.5)
        .to(intro, { ships: 1, duration: 0.8, ease: "power2.out" }, 2.2);
    }

    gsap.set(wrap, { transformPerspective: 1400 });

    // Pointer glow + subtle 3D tilt of the map toward the cursor
    const tiltX = gsap.quickTo(wrap, "rotationX", { duration: 1.2, ease: "power3" });
    const tiltY = gsap.quickTo(wrap, "rotationY", { duration: 1.2, ease: "power3" });
    const host: HTMLElement = wrap.closest("section") ?? wrap;
    let pointerActive = false;
    let wrapRect: DOMRect | null = null;
    const onEnter = () => {
      wrapRect = wrap.getBoundingClientRect();
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = wrapRect ?? (wrapRect = wrap.getBoundingClientRect());
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      if (!pointerActive) {
        pointerActive = true;
        if (mouse.a < 0.05) {
          spot.x = mouse.x;
          spot.y = mouse.y;
        }
        gsap.to(mouse, { a: 1, duration: 0.3, overwrite: "auto" });
      }
      if (!reduce) {
        tiltY(((e.clientX - r.left) / r.width - 0.5) * 5);
        tiltX(-((e.clientY - r.top) / r.height - 0.5) * 4);
      }
    };
    const onLeave = () => {
      pointerActive = false;
      wrapRect = null;
      gsap.to(mouse, { a: 0, duration: 0.5, overwrite: "auto" });
      tiltX(0);
      tiltY(0);
    };
    host.addEventListener("pointerenter", onEnter);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);

    // Render loop, paused while the hero is off screen
    let raf = 0;
    let visible = true;
    const loop = (time: number) => {
      draw(reduce ? 0 : time);
      if (visible && !reduce) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(loop);
    });
    io.observe(wrap);

    const ro = new ResizeObserver(() => {
      wrapRect = null;
      layout();
      if (reduce) draw(0);
    });
    ro.observe(wrap);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      tl.kill();
      host.removeEventListener("pointerenter", onEnter);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className={`absolute inset-0 ${className}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
};
