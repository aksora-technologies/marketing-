import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { PORTS, HANDOFF_SECTION } from "./ports";

/* One ship, one route, the whole page.
   When the ship sails between any two ports [Port k -> Port k+1], that entire port-to-port
   corridor transforms into 5 parallel animated sinusoidal ocean wave lines until the ship exits
   that corridor and enters the next leg—leaving the completed solid wake trail behind it along
   the exact same path.

   Performance design:
   - Pure JS cubic-Bezier sampling into typed arrays during build() (0 DOM getPointAtLength loops)
   - Precomputed normal vectors & smooth envelopes per port-to-port segment (reused Float32Arrays, 0 per-frame GC)
   - <clipPath> height reveal for the completed trail behind the active corridor (0 strokeDashoffset repaint)
   - Single coordinated gsap.ticker frame update after Lenis scroll sync
   - Safe outer-gutter wave channel on narrow laptop / tablet / mobile (no card overlap or overflow) */

type Pt = { x: number; y: number; line?: boolean };
type DarkBand = { top: number; bottom: number };

type WaveSeg = {
  startL: number;
  endL: number;
  startY: number;
  endY: number;
  count: number;
  x: Float32Array;
  y: Float32Array;
  nx: Float32Array;
  ny: Float32Array;
  s: Float32Array;
  env: Float32Array;
};

const DESKTOP_MIN_MARGIN = 58; // px of free gutter beside main content for alternating margin route
const WAVE_LANES = 5;
const WAVE_STEP_PX = 18;

const LANE_OFFSETS_WIDE = [-11, -5.5, 0, 5.5, 11];
const LANE_OFFSETS_COMPACT = [-6.2, -3.1, 0, 3.1, 6.2];
// Each lane: its own wavelength (150–215 px), cycle (≈5.4–9 s) and phase, so no two lines
// ever move in lock-step. A faint second harmonic keeps the crests from looking like a pure sine.
const LANE_AMP_WIDE = [1.9, 2.7, 3.3, 2.5, 1.7];
const LANE_AMP_COMPACT = [1.2, 1.7, 2.1, 1.6, 1.1];
const LANE_FREQ = [0.031, 0.038, 0.034, 0.041, 0.029];
const LANE_SPEED = [0.78, 1.02, 0.9, 1.16, 0.7];
const LANE_PHASE = [0.0, 2.1, 4.3, 1.2, 3.4];
const HARM = 0.22; // share of the second harmonic

// Motion tuning
const FOLLOW_RATE = 6.5; // 1/s: how fast the ship catches up with scroll (critically damped)
const TURN_RATE = 8; // 1/s: how fast the heading follows the route tangent
const FADE_RATE = 9; // 1/s: content-aware fade
const BEHIND_CONTENT_OPACITY = 0.3;
const MEANDER_MAX = 26; // px: half-width of the S-bends in the margins
const MEANDER_WAVELENGTH = 560; // px of vertical travel per half-bend (approx.)

const laneWave = (lane: number, s: number, t: number) => {
  const f = LANE_FREQ[lane];
  const w = LANE_SPEED[lane];
  const ph = LANE_PHASE[lane];
  return (1 - HARM) * Math.sin(f * s - w * t + ph) + HARM * Math.sin(2.3 * f * s - 1.45 * w * t + ph * 1.7);
};
const laneSlope = (lane: number, s: number, t: number) => {
  const f = LANE_FREQ[lane];
  const w = LANE_SPEED[lane];
  const ph = LANE_PHASE[lane];
  return (1 - HARM) * f * Math.cos(f * s - w * t + ph) + HARM * 2.3 * f * Math.cos(2.3 * f * s - 1.45 * w * t + ph * 1.7);
};
const LANE_OPACITY = [0.30, 0.52, 0.90, 0.52, 0.30];
const LANE_WIDTH = [1.0, 1.25, 1.8, 1.25, 1.0];

const isDarkSurface = (el: Element): boolean => {
  let cur: Element | null = el;
  while (cur) {
    const bg = getComputedStyle(cur).backgroundColor;
    const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (m && (m[4] === undefined || parseFloat(m[4]) > 0.05)) {
      const lum = 0.2126 * Number(m[1]) + 0.7152 * Number(m[2]) + 0.0722 * Number(m[3]);
      return lum < 90;
    }
    cur = cur.parentElement;
  }
  return false;
};

export const VoyageLayer: React.FC = () => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const bgRef = useRef<SVGPathElement>(null);
  const progRef = useRef<SVGPathElement>(null);
  const clipRectRef = useRef<SVGRectElement>(null);
  const waveGroupRef = useRef<SVGGElement>(null);
  const wavePathRefs = useRef<(SVGPathElement | null)[]>([]);
  const shipRef = useRef<HTMLDivElement>(null);
  const hullRef = useRef<SVGGElement>(null);
  const portsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const svg = svgRef.current;
    const bg = bgRef.current;
    const prog = progRef.current;
    const clipRect = clipRectRef.current;
    const waveGroup = waveGroupRef.current;
    const wavePaths = wavePathRefs.current;
    const ship = shipRef.current;
    const hull = hullRef.current;
    const portsBox = portsRef.current;
    if (!wrap || !svg || !bg || !prog || !clipRect || !waveGroup || !ship || !hull || !portsBox) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let enabled = false;
    let compactMode = false;
    let total = 1;
    let sx: Float32Array = new Float32Array(0);
    let sy: Float32Array = new Float32Array(0);
    let sl: Float32Array = new Float32Array(0);
    let iV = 0;
    let yV = 0;
    let portLens: number[] = [];
    let portDots: Array<{ el: HTMLElement; dark: boolean; passed: boolean | null }> = [];
    let darkBands: DarkBand[] = [];
    let waveSegs: WaveSeg[] = [];
    let scratchX: Float32Array = new Float32Array(160);
    let scratchY: Float32Array = new Float32Array(160);
    let cachedDocH = 1;
    let shipScale = 1;
    let lastSea = -1;
    let lastScrollY = -1;
    let lastWaveOpaque: boolean | null = null;
    let lastDark: boolean | null = null;
    let lastClipH = -1;
    let lastBuildSig = "";
    let wavesRendered = false;
    let curL = 0;
    let curSegIdx = 0;
    let curX = 0;
    let curY = 0;
    let curAng = 90;
    let curNx = -1;
    let curNy = 0;
    let curOnSea = false;
    // Smoothed motion state
    let targetL = 0;
    let smoothL = 0;
    let smoothAng = 90;
    let lastTime = -1;
    let shipOpacity = 1;
    let lastWrittenOpacity = -1;
    // Content rectangles (document coords) the ship should fade behind: [l, t, r, b] * n
    let contentRects: Float32Array = new Float32Array(0);

    const contentLeft = (sec: HTMLElement) => {
      const c = sec.querySelector<HTMLElement>(".mx-auto") ?? sec;
      const r = c.getBoundingClientRect();
      return r.left + parseFloat(getComputedStyle(c).paddingLeft || "0");
    };

    const sampleAt = (L: number): { x: number; y: number } => {
      const clamped = Math.max(0, Math.min(total, L));
      let lo = 0;
      let hi = sl.length - 1;
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (sl[m] <= clamped) lo = m;
        else hi = m;
      }
      const span = sl[hi] - sl[lo];
      const frac = span > 1e-4 ? (clamped - sl[lo]) / span : 0;
      return {
        x: sx[lo] + (sx[hi] - sx[lo]) * frac,
        y: sy[lo] + (sy[hi] - sy[lo]) * frac,
      };
    };

    const build = (force = false) => {
      const W = document.documentElement.clientWidth;
      const secs = PORTS.map((p) => document.getElementById(p.id)).filter(Boolean) as HTMLElement[];
      if (secs.length !== PORTS.length || W <= 0) {
        enabled = false;
        wrap.style.display = "none";
        return;
      }

      const heroEl = secs[0];
      const footerEl = secs[secs.length - 1];
      const footerRect = footerEl.getBoundingClientRect();
      const docH = Math.max(document.documentElement.scrollHeight, Math.round(footerRect.bottom + window.scrollY));
      const cvRoute = document.querySelector<SVGPathElement>(`#${HANDOFF_SECTION} [data-cv-route]`);
      const cvSig = cvRoute?.dataset.cvLocalPts ? String(cvRoute.dataset.cvLocalPts.length) : "0";
      const sig = `${W}x${docH}:${secs.length}:${cvSig}`;
      if (!force && sig === lastBuildSig) return;
      lastBuildSig = sig;

      cachedDocH = docH;
      wrap.style.height = `${docH}px`;
      svg.setAttribute("viewBox", `0 0 ${W} ${docH}`);
      svg.setAttribute("width", String(W));
      svg.setAttribute("height", String(docH));
      clipRect.setAttribute("width", String(W));

      const mid = secs.slice(1, -1);
      const lefts = mid.map(contentLeft);
      const minLeft = lefts.length ? Math.min(...lefts) : 0;

      compactMode = minLeft < DESKTOP_MIN_MARGIN;
      shipScale = compactMode ? (W < 520 ? 0.64 : 0.76) : 1;
      enabled = true;
      wrap.style.display = "block";

      const abs = (el: Element) => {
        const r = el.getBoundingClientRect();
        return {
          top: r.top + window.scrollY,
          bottom: r.bottom + window.scrollY,
          left: r.left,
          right: r.right,
          width: r.width,
          height: r.height,
        };
      };

      darkBands = secs
        .map((s) => {
          const b = abs(s);
          return isDarkSurface(s) ? { top: b.top, bottom: b.bottom } : null;
        })
        .filter((b): b is DarkBand => b !== null);

      const hero = abs(heroEl);
      const sea = footerEl.querySelector("svg[data-fv-scene]") ?? footerEl;
      const seaBox = abs(sea);
      const waterY = seaBox.top + seaBox.height * (118 / 190);
      const dock: Pt = { x: seaBox.left + seaBox.width * (1108 / 1200), y: waterY };

      const pts: Pt[] = [];
      const portPts: Pt[] = [];

      if (compactMode) {
        // Mobile / Tablet / Narrow Laptop: stay strictly inside safe right outer gutter (0 card overlap)
        const laneX = W - (W < 520 ? 11 : 17);
        pts.push({ x: laneX, y: Math.min(hero.bottom - 36, Math.max(96, hero.bottom * 0.72)) });
        portPts.push({ ...pts[0] });

        mid.forEach((sec, i) => {
          const b = abs(sec);
          const sway = i % 2 === 0 ? 0 : -3;
          pts.push({ x: laneX + sway, y: b.top + 36 });
          portPts.push({ x: laneX + sway, y: b.top + 36 });
          pts.push({ x: laneX + sway, y: b.bottom - 36, line: true });
        });

        pts.push({ x: laneX, y: waterY });
      } else {
        // Desktop / Wide Laptop: alternating margins + 6-month centre rail + curriculum canal
        pts.push({ x: W * 0.755, y: hero.bottom - 110 });
        portPts.push({ ...pts[0] });

        mid.forEach((sec, i) => {
          const b = abs(sec);
          const x = i % 2 === 0 ? W - lefts[i] / 2 : lefts[i] / 2;
          pts.push({ x, y: b.top + 46 });
          portPts.push({ x, y: b.top + 46 });

          const rail = sec.id === "six-month-journey" ? sec.querySelector<HTMLElement>("[data-sm-fill]") : null;
          const listBox = rail?.parentElement?.getBoundingClientRect();
          if (rail && listBox && rail.offsetHeight > 200) {
            const rx = listBox.left + rail.offsetLeft + rail.offsetWidth / 2;
            const rTop = listBox.top + window.scrollY + rail.offsetTop;
            const rBot = rTop + rail.offsetHeight;
            if (rx < W * 0.3 || rx > W * 0.7) {
              pts.push({ x, y: b.bottom - 70 });
              return;
            }
            pts.push({ x, y: rTop - 46 });
            pts.push({ x: rx, y: rTop });
            pts.push({ x: rx, y: rBot, line: true });
            return;
          }

          const route = sec.id === HANDOFF_SECTION ? sec.querySelector<SVGPathElement>("[data-cv-route]") : null;
          const localStr = route?.dataset.cvLocalPts;
          if (route && localStr) {
            try {
              const localPts = JSON.parse(localStr) as Array<{ x: number; y: number }>;
              if (localPts.length >= 2) {
                const box = (route.ownerSVGElement ?? route).getBoundingClientRect();
                const ox = box.left;
                const oy = box.top + window.scrollY;
                pts.push({ x, y: oy + localPts[0].y - 44 });
                for (let k = 0; k < localPts.length; k++) {
                  pts.push({ x: ox + localPts[k].x, y: oy + localPts[k].y });
                }
                return;
              }
            } catch {
              // ignore malformed dataset and fall through to margin line
            }
          }
          pts.push({ x, y: b.bottom - 70 });
        });

        const lastX = pts[pts.length - 1].x;
        pts.push({ x: lastX, y: waterY });
      }

      const vEnd = pts[pts.length - 1];
      portPts.push(dock);

      // Build SVG path string AND sample the route purely in JS typed arrays (<0.5ms)
      let dDraw = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      const tempX: number[] = [pts[0].x];
      const tempY: number[] = [pts[0].y];
      const tempL: number[] = [0];
      let cumLen = 0;

      const pushSample = (x: number, y: number) => {
        const px = tempX[tempX.length - 1];
        const py = tempY[tempY.length - 1];
        const seg = Math.hypot(x - px, y - py);
        if (seg < 0.05) return;
        cumLen += seg;
        tempX.push(x);
        tempY.push(y);
        tempL.push(cumLen);
      };

      const appendCurve = (ax: number, ay: number, cx1: number, cy1: number, cx2: number, cy2: number, bx: number, by: number) => {
        const dist = Math.hypot(bx - ax, by - ay);
        const steps = Math.max(8, Math.min(80, Math.ceil(dist / 7)));
        for (let s = 1; s <= steps; s++) {
          const t = s / steps;
          const u = 1 - t;
          const tt = t * t;
          const uu = u * u;
          const uuu = uu * u;
          const ttt = tt * t;
          const x = uuu * ax + 3 * uu * t * cx1 + 3 * u * tt * cx2 + ttt * bx;
          const y = uuu * ay + 3 * uu * t * cy1 + 3 * u * tt * cy2 + ttt * by;
          pushSample(x, y);
        }
      };

      let meanderSign = 1;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const c = pts[i];
        const runY = c.y - a.y;
        const room = Math.min(a.x, W - a.x) - 18;
        if (!c.line && !compactMode && Math.abs(c.x - a.x) < 2 && runY > 260 && room > 8) {
          // Long margin run: a gentle S-shaped meander instead of a ruler-straight line.
          // Whole number of half-bends + eased ends keeps the tangent vertical at both joins.
          const A = Math.min(MEANDER_MAX, room);
          const n = Math.max(1, Math.round(runY / MEANDER_WAVELENGTH));
          const steps = Math.max(16, Math.ceil(runY / 8));
          const edge = 0.14;
          for (let k = 1; k <= steps; k++) {
            const t = k / steps;
            const e = Math.min(1, Math.min(t, 1 - t) / edge);
            const env = e * e * (3 - 2 * e);
            const x = a.x + meanderSign * A * Math.sin(Math.PI * n * t) * env;
            const y = a.y + runY * t;
            dDraw += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
            pushSample(x, y);
          }
          meanderSign = -meanderSign;
          continue;
        }
        if (c.line) {
          dDraw += ` L${c.x.toFixed(1)} ${c.y.toFixed(1)}`;
          const dist = Math.hypot(c.x - a.x, c.y - a.y);
          const steps = Math.max(2, Math.ceil(dist / 12));
          for (let s = 1; s <= steps; s++) {
            const t = s / steps;
            pushSample(a.x + (c.x - a.x) * t, a.y + (c.y - a.y) * t);
          }
        } else {
          const dy = (c.y - a.y) * 0.5;
          const cx1 = a.x;
          const cy1 = a.y + dy;
          const cx2 = c.x;
          const cy2 = c.y - dy;
          dDraw += ` C${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${c.x.toFixed(1)} ${c.y.toFixed(1)}`;
          appendCurve(a.x, a.y, cx1, cy1, cx2, cy2, c.x, c.y);
        }
      }

      const seaStartIdx = tempL.length - 1;
      yV = tempY[seaStartIdx];

      const dxSea = (dock.x - vEnd.x) * 0.5;
      appendCurve(vEnd.x, vEnd.y, vEnd.x + dxSea, vEnd.y - 6, dock.x - dxSea, dock.y + 6, dock.x, dock.y);

      sx = Float32Array.from(tempX);
      sy = Float32Array.from(tempY);
      sl = Float32Array.from(tempL);
      iV = seaStartIdx;
      total = Math.max(1, cumLen);

      // Locate nearest route sample index for each port
      const portIdx = portPts.map((pp) => {
        let best = 0;
        let bd = Infinity;
        for (let i = 0; i < sl.length; i++) {
          const dd = (sx[i] - pp.x) ** 2 + (sy[i] - pp.y) ** 2;
          if (dd < bd) {
            bd = dd;
            best = i;
          }
        }
        return best;
      });
      portLens = portIdx.map((idx) => sl[idx]);

      // Precompute resampled geometry & unit normal buffers for every [Port k -> Port k+1] corridor
      waveSegs = [];
      let maxSegCount = 64;
      for (let k = 0; k < portIdx.length - 1; k++) {
        const startL = sl[portIdx[k]];
        const endL = sl[Math.min(seaStartIdx, portIdx[k + 1])];
        const segSpan = Math.max(1, endL - startL);
        const count = Math.max(4, Math.ceil(segSpan / WAVE_STEP_PX) + 1);
        if (count > maxSegCount) maxSegCount = count;

        const wx = new Float32Array(count);
        const wy = new Float32Array(count);
        const wnx = new Float32Array(count);
        const wny = new Float32Array(count);
        const ws = new Float32Array(count);
        const wenv = new Float32Array(count);

        const taperDist = Math.min(72, segSpan * 0.22);
        for (let m = 0; m < count; m++) {
          const frac = m / (count - 1);
          const L = startL + segSpan * frac;
          const pt = sampleAt(L);
          wx[m] = pt.x;
          wy[m] = pt.y;
          ws[m] = L;

          const edgeDist = Math.min(L - startL, endL - L);
          const u = taperDist > 1e-3 ? Math.min(1, Math.max(0, edgeDist / taperDist)) : 1;
          wenv[m] = u * u * (3 - 2 * u); // smooth fan-out / fan-in at ports
        }

        for (let m = 0; m < count; m++) {
          const mPrev = Math.max(0, m - 1);
          const mNext = Math.min(count - 1, m + 1);
          const tx = wx[mNext] - wx[mPrev];
          const ty = wy[mNext] - wy[mPrev];
          const tLen = Math.hypot(tx, ty) || 1;
          wnx[m] = -ty / tLen;
          wny[m] = tx / tLen;
        }

        waveSegs.push({
          startL,
          endL,
          startY: wy[0],
          endY: wy[count - 1],
          count,
          x: wx,
          y: wy,
          nx: wnx,
          ny: wny,
          s: ws,
          env: wenv,
        });
      }

      if (scratchX.length < maxSegCount) {
        scratchX = new Float32Array(maxSegCount);
        scratchY = new Float32Array(maxSegCount);
      }

      bg.setAttribute("d", dDraw);
      prog.setAttribute("d", dDraw);

      // Content the ship should slip "behind": text, cards, buttons, images
      const rectList: number[] = [];
      document
        .querySelectorAll<HTMLElement>(
          "main h1, main h2, main h3, main h4, main p, main li, main article, main button, main a, main img, main [data-sm-gate] > div, footer h2, footer p, footer a"
        )
        .forEach((el) => {
          if (wrap.contains(el)) return;
          const r = el.getBoundingClientRect();
          // Skip full-width layout wrappers (timeline rows, list shells): only real content blocks count
          if (r.width < 4 || r.height < 4 || r.width > Math.min(720, W * 0.6)) return;
          rectList.push(r.left, r.top + window.scrollY, r.right, r.bottom + window.scrollY);
        });
      contentRects = Float32Array.from(rectList);

      // Update wave lane stroke attributes cleanly for current viewport mode
      const widths = LANE_WIDTH;
      for (let lane = 0; lane < WAVE_LANES; lane++) {
        const wp = wavePaths[lane];
        if (!wp) continue;
        wp.setAttribute("stroke-width", String(compactMode ? widths[lane] * 0.88 : widths[lane]));
        wp.setAttribute("stroke-opacity", String(LANE_OPACITY[lane]));
      }

      // Render port labels on wide viewports; keep mobile/tablet gutter uncluttered
      portsBox.innerHTML = "";
      portDots = [];
      if (!compactMode) {
        portPts.forEach((pp, i) => {
          const m = document.createElement("div");
          m.className = "absolute flex -translate-x-1/2 flex-col items-center text-center";
          m.style.left = `${pp.x}px`;
          m.style.top = `${pp.y - 5}px`;
          m.dataset.port = String(i);
          const label = i === 0 ? "Departure" : i === portPts.length - 1 ? "Arrival" : `Port ${String(i + 1).padStart(2, "0")}`;
          const maxW = i === 0 || i === portPts.length - 1 ? 140 : Math.max(60, Math.min(lefts[Math.max(0, i - 1)] ?? 100, 150) - 12);
          m.innerHTML = `
            <span data-port-dot style="width:10px;height:10px;border-radius:9999px;border:2px solid #8A8AA0;background:#F4F3EE;display:block;transition:background-color .25s,border-color .25s"></span>
            <span style="margin-top:6px;font:600 9px 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#3B31DE;opacity:.85">${label}</span>
            <span style="margin-top:2px;max-width:${maxW}px;font:700 11px 'Instrument Sans',sans-serif;line-height:1.15;color:#0B0B14;opacity:.75">${PORTS[i]?.name ?? ""}</span>`;
          portsBox.appendChild(m);
        });

        portsBox.querySelectorAll<HTMLElement>("[data-port]").forEach((m) => {
          const i = Number(m.dataset.port);
          const dark = i === 0 || i === 1 || i === portPts.length - 1;
          const dotEl = m.querySelector<HTMLElement>("[data-port-dot]");
          if (dark) {
            const spans = m.querySelectorAll<HTMLElement>("span");
            spans[1].style.color = "#B9B4FF";
            spans[2].style.color = "#FFFFFF";
            if (dotEl) dotEl.style.background = "#0B0B14";
          }
          if (dotEl) portDots.push({ el: dotEl, dark, passed: null });
        });
      }

      lastScrollY = -1;
      lastClipH = -1;
      lastDark = null;
      lastWaveOpaque = null;
      wavesRendered = false;
      update(0, true);
    };

    const targetLength = (scrollY: number) => {
      const vh = window.innerHeight;
      const maxScroll = Math.max(1, cachedDocH - vh);
      const p = Math.min(1, Math.max(0, scrollY / maxScroll));
      const ty = scrollY + vh * (0.35 + 0.5 * p);
      const tyMax = maxScroll + vh * 0.85;
      if (ty <= yV) {
        let lo = 0;
        let hi = iV;
        while (hi - lo > 1) {
          const m = (lo + hi) >> 1;
          if (sy[m] <= ty) lo = m;
          else hi = m;
        }
        const dy = sy[hi] - sy[lo];
        const frac = dy > 1e-4 ? Math.max(0, Math.min(1, (ty - sy[lo]) / dy)) : 0;
        return sl[lo] + (sl[hi] - sl[lo]) * frac;
      }
      const q = Math.min(1, (ty - yV) / Math.max(1, tyMax - yV));
      return sl[iV] + (total - sl[iV]) * q;
    };

    const renderSegWaves = (seg: WaveSeg, timeSec: number) => {
      const offsets = compactMode ? LANE_OFFSETS_COMPACT : LANE_OFFSETS_WIDE;
      const amps = compactMode ? LANE_AMP_COMPACT : LANE_AMP_WIDE;
      const M = seg.count;
      const sxArr = seg.x;
      const syArr = seg.y;
      const nxArr = seg.nx;
      const nyArr = seg.ny;
      const sArr = seg.s;
      const envArr = seg.env;

      for (let lane = 0; lane < WAVE_LANES; lane++) {
        const pathEl = wavePaths[lane];
        if (!pathEl) continue;

        const baseOff = offsets[lane];
        const amp = amps[lane];
        for (let m = 0; m < M; m++) {
          const osc = reduce ? 0 : amp * laneWave(lane, sArr[m], timeSec);
          const disp = (baseOff + osc) * envArr[m];
          scratchX[m] = sxArr[m] + nxArr[m] * disp;
          scratchY[m] = syArr[m] + nyArr[m] * disp;
        }

        let d = `M${scratchX[0].toFixed(1)} ${scratchY[0].toFixed(1)}`;
        for (let m = 1; m < M - 1; m++) {
          const cx = scratchX[m];
          const cy = scratchY[m];
          const mx = (cx + scratchX[m + 1]) * 0.5;
          const my = (cy + scratchY[m + 1]) * 0.5;
          d += ` Q${cx.toFixed(1)} ${cy.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
        }
        d += ` L${scratchX[M - 1].toFixed(1)} ${scratchY[M - 1].toFixed(1)}`;
        pathEl.setAttribute("d", d);
      }
    };

    const applyWaveAndBoat = (timeSec: number, waveSegChanged: boolean) => {
      if (curOnSea) return;
      const seg = waveSegs[curSegIdx];
      if (!seg) return;

      // Update the 5 oscillating ocean wave paths across [Port k -> Port k+1]
      if (!reduce || !wavesRendered || waveSegChanged) {
        renderSegWaves(seg, timeSec);
        wavesRendered = true;
      }

      // Sync the boat directly to the center ocean wave crest (lane 2) + gentle wave slope rocking
      const segSpan = Math.max(1, seg.endL - seg.startL);
      const taperDist = Math.min(72, segSpan * 0.22);
      const edgeDist = Math.min(curL - seg.startL, seg.endL - curL);
      const u = taperDist > 1e-3 ? Math.min(1, Math.max(0, edgeDist / taperDist)) : 1;
      const boatEnv = u * u * (3 - 2 * u);

      const amps = compactMode ? LANE_AMP_COMPACT : LANE_AMP_WIDE;
      // Ride the centre lane: same function that draws it, so the hull sits on the crest
      const waveDisp = reduce ? 0 : amps[2] * laneWave(2, curL, timeSec) * boatEnv;
      // Tilt follows the local wave slope, plus a slow independent roll; clamped to ±3°
      const slopeDeg = Math.atan(amps[2] * laneSlope(2, curL, timeSec) * boatEnv) * (180 / Math.PI) * 0.4;
      const roll = 0.9 * Math.sin(timeSec * 1.25 + 0.4);
      const tilt = reduce ? 0 : Math.max(-3, Math.min(3, slopeDeg + roll));
      const heave = reduce ? 0 : 0.7 * Math.sin(timeSec * 1.7 + 1.1);

      const bx = curX + curNx * (waveDisp + heave);
      const by = curY + curNy * (waveDisp + heave);
      ship.style.transform = `translate3d(${bx.toFixed(2)}px, ${by.toFixed(2)}px, 0) scale(${shipScale}) rotate(${curAng.toFixed(2)}deg)`;
      hull.setAttribute("transform", reduce ? "" : `rotate(${tilt.toFixed(2)} 19 8)`);
    };

    const overContent = (x: number, y: number, pad: number) => {
      const r = contentRects;
      for (let k = 0; k < r.length; k += 4) {
        if (y >= r[k + 1] - pad && y <= r[k + 3] + pad && x >= r[k] - pad && x <= r[k + 2] + pad) return true;
      }
      return false;
    };

    const placeShip = (L: number, timeSec: number, dt: number) => {
      curL = L;
      const p = sampleAt(L);
      const pBack = sampleAt(L - 26);
      const pAhead = sampleAt(L + 26);
      curX = p.x;
      curY = p.y;
      // Heading follows the route tangent, eased so bends turn smoothly instead of snapping
      const targetAng = (Math.atan2(pAhead.y - pBack.y, pAhead.x - pBack.x) * 180) / Math.PI;
      let dAng = targetAng - smoothAng;
      dAng = ((dAng + 540) % 360) - 180;
      smoothAng += dt > 0 ? dAng * (1 - Math.exp(-dt * TURN_RATE)) : dAng;
      curAng = smoothAng;
      const rad = (smoothAng * Math.PI) / 180;
      curNx = -Math.sin(rad);
      curNy = Math.cos(rad);
      curOnSea = L >= sl[iV];

      // Content-aware depth: fade softly while passing over text and cards
      const fadeTarget = curOnSea ? 0 : overContent(p.x, p.y, 6 * shipScale) ? BEHIND_CONTENT_OPACITY : 1;
      if (curOnSea || dt <= 0) shipOpacity = fadeTarget;
      else shipOpacity += (fadeTarget - shipOpacity) * (1 - Math.exp(-dt * FADE_RATE));
      if (Math.abs(shipOpacity - lastWrittenOpacity) > 0.004) {
        lastWrittenOpacity = shipOpacity;
        ship.style.opacity = shipOpacity.toFixed(3);
      }

      // Determine active [Port k -> Port k+1] corridor containing the boat
      let nextSeg = waveSegs.length - 1;
      for (let k = 0; k < waveSegs.length; k++) {
        if (L < waveSegs[k].endL || k === waveSegs.length - 1) {
          nextSeg = k;
          break;
        }
      }
      nextSeg = Math.max(0, nextSeg);
      const segChanged = nextSeg !== curSegIdx;
      curSegIdx = nextSeg;

      if (curOnSea !== lastWaveOpaque) {
        lastWaveOpaque = curOnSea;
        waveGroup.style.opacity = curOnSea ? "0" : "1";
      }

      if (!curOnSea) {
        let onDark = false;
        for (let d = 0; d < darkBands.length; d++) {
          if (p.y >= darkBands[d].top && p.y <= darkBands[d].bottom) {
            onDark = true;
            break;
          }
        }
        if (onDark !== lastDark) {
          lastDark = onDark;
          waveGroup.style.color = onDark ? "#B9B4FF" : "#3B31DE";
        }
        applyWaveAndBoat(timeSec, segChanged);
      }

      // Completed solid trail covers [Hero -> start of active corridor] behind the boat;
      // on the footer sea, the full land route stays filled cleanly.
      const activeSeg = waveSegs[curSegIdx];
      const clipH = curOnSea
        ? Math.ceil(yV) + 24
        : Math.round(Math.max(0, activeSeg ? activeSeg.startY : p.y));
      if (Math.abs(clipH - lastClipH) >= 1) {
        lastClipH = clipH;
        clipRect.setAttribute("height", String(clipH));
      }

      const sea = curOnSea ? Math.min(1, (L - sl[iV]) / Math.max(1, total - sl[iV])) : 0;
      if (Math.abs(sea - lastSea) > 0.001 || (sea === 0 && lastSea !== 0)) {
        lastSea = sea;
        window.dispatchEvent(new CustomEvent("voyage:sea", { detail: sea }));
      }

      for (let k = 0; k < portDots.length; k++) {
        const d = portDots[k];
        const passed = L >= portLens[k] - 2;
        if (d.passed !== passed) {
          d.passed = passed;
          d.el.style.background = passed ? (d.dark ? "#B9B4FF" : "#3B31DE") : d.dark ? "#0B0B14" : "#F4F3EE";
          d.el.style.borderColor = passed ? "#3B31DE" : "#8A8AA0";
        }
      }
    };

    const update = (timeSec: number, force = false) => {
      if (!enabled || sl.length === 0 || document.hidden) return;
      const dt = lastTime < 0 || force ? 0 : Math.min(0.05, Math.max(0, timeSec - lastTime));
      lastTime = timeSec;

      const scrollY = window.scrollY;
      if (force || scrollY !== lastScrollY) {
        lastScrollY = scrollY;
        targetL = targetLength(scrollY);
      }

      // First placement, reduced motion, or a resize: jump straight to the target
      if (force || reduce) {
        smoothL = targetL;
        placeShip(smoothL, timeSec, 0);
        return;
      }

      const gap = targetL - smoothL;
      if (Math.abs(gap) > 0.05) {
        smoothL += gap * (1 - Math.exp(-dt * FOLLOW_RATE));
        placeShip(smoothL, timeSec, dt);
      } else if (!curOnSea) {
        // Ship at rest: keep it riding the waves and finishing any turn / fade
        placeShip(smoothL, timeSec, dt);
      }
    };

    const tick = (time: number) => update(time, false);

    let rebuildRaf = 0;
    const scheduleRebuild = () => {
      if (rebuildRaf) return;
      rebuildRaf = requestAnimationFrame(() => {
        rebuildRaf = 0;
        build(false);
      });
    };

    const mainEl = document.querySelector("main") ?? document.body;
    const ro = new ResizeObserver(scheduleRebuild);
    ro.observe(mainEl);
    window.addEventListener("resize", scheduleRebuild, { passive: true });
    window.addEventListener("voyage:layout", scheduleRebuild);
    if (document.fonts?.ready) document.fonts.ready.then(scheduleRebuild);

    build(true);

    if (reduce) {
      const onScrollStatic = () => update(0, true);
      window.addEventListener("scroll", onScrollStatic, { passive: true });
      return () => {
        ro.disconnect();
        window.removeEventListener("scroll", onScrollStatic);
        window.removeEventListener("resize", scheduleRebuild);
        window.removeEventListener("voyage:layout", scheduleRebuild);
        if (rebuildRaf) cancelAnimationFrame(rebuildRaf);
      };
    }

    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
      window.removeEventListener("resize", scheduleRebuild);
      window.removeEventListener("voyage:layout", scheduleRebuild);
      if (rebuildRaf) cancelAnimationFrame(rebuildRaf);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 z-[15] w-full overflow-hidden"
      style={{ display: "none" }}
    >
      <svg ref={svgRef} className="absolute left-0 top-0 overflow-hidden">
        <defs>
          <clipPath id="vl-prog-clip">
            <rect ref={clipRectRef} x="0" y="0" width="0" height="0" />
          </clipPath>
        </defs>

        {/* Faint uncharted guide path ahead */}
        <path
          ref={bgRef}
          fill="none"
          stroke="#8A8AA0"
          strokeOpacity="0.32"
          strokeWidth="1.5"
          strokeDasharray="2 7"
          strokeLinecap="round"
        />

        {/* Completed solid charted wake trail behind the active port-to-port wave corridor */}
        <path
          ref={progRef}
          fill="none"
          stroke="#3B31DE"
          strokeWidth="2"
          strokeLinecap="round"
          clipPath="url(#vl-prog-clip)"
        />

        {/* 5 parallel oscillating ocean-wave lines spanning the entire active [Port k -> Port k+1] corridor */}
        <g
          ref={waveGroupRef}
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ color: "#3B31DE", transition: "color 180ms ease, opacity 180ms ease" }}
        >
          {Array.from({ length: WAVE_LANES }, (_, i) => (
            <path
              key={i}
              ref={(el) => {
                wavePathRefs.current[i] = el;
              }}
            />
          ))}
        </g>
      </svg>

      <div ref={portsRef} className="absolute left-0 top-0 h-full w-full" />

      {/* Sailing container ship riding the center ocean wave along the corridor */}
      <div
        ref={shipRef}
        className="pointer-events-none absolute left-0 top-0 will-change-transform"
        style={{ width: 0, height: 0 }}
      >
        <svg viewBox="0 0 38 16" width="38" height="16" className="-ml-[19px] -mt-[8px] overflow-visible">
          <g ref={hullRef}>
            <path d="M6 5 L-10 0 M6 11 L-10 16" stroke="#B9B4FF" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
            <path d="M3 2 H26 L37 8 L26 14 H3 Q 1 14 1 12 V4 Q 1 2 3 2 Z" fill="#0B0B14" />
            <path d="M4 3.5 H26 L34 8 L26 12.5 H4 Z" fill="#3B31DE" />
            <rect x="5" y="5" width="6" height="6" rx="1" fill="#F4F3EE" />
            {[0, 1, 2].map((i) => (
              <rect
                key={i}
                x={13 + i * 4.4}
                y="5"
                width="3.6"
                height="6"
                rx="0.6"
                fill={["#B9B4FF", "#FFFFFF", "#15152A"][i]}
              />
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
};
