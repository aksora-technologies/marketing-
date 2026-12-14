import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { PORTS, HANDOFF_SECTION } from "./ports";

/* One ship, one route, the whole page.
   The route leaves the hero globe, runs down the empty side margins (switching sides in the padding between
   sections, so it never crosses content), and ends docked at the port in the footer sea. Each section is a port
   of call. Positions are measured from the live DOM, so the route always matches the real layout. */

type Pt = { x: number; y: number; line?: boolean };

const MIN_MARGIN = 72; // px of free margin needed beside the content to draw the route

export const VoyageLayer: React.FC = () => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const bgRef = useRef<SVGPathElement>(null);
  const progRef = useRef<SVGPathElement>(null);
  const shipRef = useRef<HTMLDivElement>(null);
  const portsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const svg = svgRef.current;
    const bg = bgRef.current;
    const prog = progRef.current;
    const ship = shipRef.current;
    const portsBox = portsRef.current;
    if (!wrap || !svg || !bg || !prog || !ship || !portsBox) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let enabled = false;
    let total = 1;
    let sx: Float32Array = new Float32Array(0);
    let sy: Float32Array = new Float32Array(0);
    let sl: Float32Array = new Float32Array(0);
    let iV = 0; // sample index where the vertical run ends (start of the final run across the sea)
    let yV = 0;
    let portLens: number[] = [];
    let portDots: Array<{ el: HTMLElement; dark: boolean; passed: boolean | null }> = [];
    let cachedDocH = 1;
    let curL = 0;
    let lastDrawnL = -1;
    let drawTotal = 1;
    let lastSea = -1;
    let lastScrollY = -1;

    const contentLeft = (sec: HTMLElement) => {
      const c = sec.querySelector<HTMLElement>(".mx-auto") ?? sec;
      const r = c.getBoundingClientRect();
      return r.left + parseFloat(getComputedStyle(c).paddingLeft || "0");
    };

    const build = () => {
      const W = document.documentElement.clientWidth;
      const docH = document.documentElement.scrollHeight;
      cachedDocH = docH;
      wrap.style.height = `${docH}px`;
      svg.setAttribute("viewBox", `0 0 ${W} ${docH}`);
      svg.setAttribute("width", String(W));
      svg.setAttribute("height", String(docH));

      const secs = PORTS.map((p) => document.getElementById(p.id)).filter(Boolean) as HTMLElement[];
      if (secs.length !== PORTS.length) {
        enabled = false;
        wrap.style.display = "none";
        return;
      }
      const mid = secs.slice(1, -1);
      const lefts = mid.map(contentLeft);
      const minLeft = Math.min(...lefts);
      enabled = minLeft >= MIN_MARGIN;
      wrap.style.display = enabled ? "block" : "none";
      if (!enabled) return;

      const abs = (el: Element) => {
        const r = el.getBoundingClientRect();
        return { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY, left: r.left, right: r.right, width: r.width, height: r.height };
      };

      const hero = abs(secs[0]);
      const footer = secs[secs.length - 1];
      const sea = footer.querySelector("svg[data-fv-scene]") ?? footer;
      const seaBox = abs(sea);

      // start: just under the hero globe
      const pts: Pt[] = [{ x: W * 0.755, y: hero.bottom - 110 }];
      const portPts: Pt[] = [{ ...pts[0] }];

      // down the margins, alternating sides; first side is the right (the globe is on the right)
      mid.forEach((sec, i) => {
        const b = abs(sec);
        const x = i % 2 === 0 ? W - lefts[i] / 2 : lefts[i] / 2;
        pts.push({ x, y: b.top + 46 });
        portPts.push({ x, y: b.top + 46 });

        // Indian Ocean: the ship turns in and sails straight down the 6-month timeline's centre rail
        const rail = sec.id === "six-month-journey" ? sec.querySelector<HTMLElement>("[data-sm-fill]") : null;
        // measure without the rail's scroll-scrub transform: offset* are layout values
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

        // Suez Canal: the ship leaves the margin and sails the curriculum's own winding route
        const route = sec.id === HANDOFF_SECTION ? sec.querySelector<SVGPathElement>("[data-cv-route]") : null;
        const routeLen = route && route.getAttribute("d") ? route.getTotalLength() : 0;
        if (route && routeLen > 50) {
          const box = (route.ownerSVGElement ?? route).getBoundingClientRect();
          const ox = box.left;
          const oy = box.top + window.scrollY;
          const start = route.getPointAtLength(0);
          // stay in the margin past the heading, then turn in just above the first note
          pts.push({ x, y: oy + start.y - 44 });
          for (let L = 0; L <= routeLen; L += 6) {
            const q = route.getPointAtLength(L);
            pts.push({ x: ox + q.x, y: oy + q.y, line: L > 0 });
          }
          const end = route.getPointAtLength(routeLen);
          pts.push({ x: ox + end.x, y: oy + end.y, line: true });
        } else {
          pts.push({ x, y: b.bottom - 70 });
        }
      });

      // into the footer down the last margin, then across the sea to the port
      const lastX = pts[pts.length - 1].x;
      const waterY = seaBox.top + seaBox.height * (118 / 190);
      const dock: Pt = { x: seaBox.left + seaBox.width * (1108 / 1200), y: waterY };
      const vEnd: Pt = { x: lastX, y: waterY };
      pts.push(vEnd);

      let d = `M${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const c = pts[i];
        if (c.line) {
          // follow the curriculum route exactly
          d += ` L${c.x.toFixed(1)} ${c.y.toFixed(1)}`;
          continue;
        }
        const dy = (c.y - a.y) * 0.5;
        d += ` C${a.x.toFixed(1)} ${(a.y + dy).toFixed(1)}, ${c.x.toFixed(1)} ${(c.y - dy).toFixed(1)}, ${c.x.toFixed(1)} ${c.y.toFixed(1)}`;
      }
      // the drawn route stops at the water; on the sea the footer's own detailed ship takes over and rides the waves
      const dDraw = d;
      const dx = (dock.x - vEnd.x) * 0.5;
      d += ` C${(vEnd.x + dx).toFixed(1)} ${(vEnd.y - 6).toFixed(1)}, ${(dock.x - dx).toFixed(1)} ${(dock.y + 6).toFixed(1)}, ${dock.x.toFixed(1)} ${dock.y.toFixed(1)}`;
      portPts.push(dock);

      prog.setAttribute("d", d);
      total = prog.getTotalLength();

      // sample the route
      const n = Math.ceil(total / 6) + 1;
      sx = new Float32Array(n);
      sy = new Float32Array(n);
      sl = new Float32Array(n);
      iV = n - 1;
      for (let i = 0; i < n; i++) {
        const L = Math.min(total, i * 6);
        const p = prog.getPointAtLength(L);
        sx[i] = p.x;
        sy[i] = p.y;
        sl[i] = L;
      }
      for (let i = 0; i < n; i++) {
        if (Math.abs(sx[i] - vEnd.x) < 1 && Math.abs(sy[i] - vEnd.y) < 4) {
          iV = i;
          break;
        }
      }
      yV = sy[iV];

      // where along the route each port sits
      portLens = portPts.map((pp) => {
        let best = 0;
        let bd = Infinity;
        for (let i = 0; i < n; i++) {
          const dd = (sx[i] - pp.x) ** 2 + (sy[i] - pp.y) ** 2;
          if (dd < bd) {
            bd = dd;
            best = i;
          }
        }
        return sl[best];
      });

      bg.setAttribute("d", dDraw);
      prog.setAttribute("d", dDraw);
      drawTotal = prog.getTotalLength();
      prog.style.strokeDasharray = `${drawTotal}`;

      // port markers
      portsBox.innerHTML = "";
      portPts.forEach((pp, i) => {
        const m = document.createElement("div");
        m.className = "absolute flex -translate-x-1/2 flex-col items-center text-center";
        m.style.left = `${pp.x}px`;
        m.style.top = `${pp.y - 5}px`;
        m.dataset.port = String(i);
        const label = i === 0 ? "Departure" : i === portPts.length - 1 ? "Arrival" : `Port ${String(i + 1).padStart(2, "0")}`;
        const maxW = i === 0 || i === portPts.length - 1 ? 140 : Math.max(60, Math.min(lefts[Math.max(0, i - 1)] ?? 100, 150) - 12);
        m.innerHTML = `
          <span data-port-dot style="width:10px;height:10px;border-radius:9999px;border:2px solid #B9B4FF;background:#F4F3EE;display:block;transition:background-color .3s,border-color .3s"></span>
          <span style="margin-top:6px;font:600 9px 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.14em;text-transform:uppercase;color:#3B31DE;opacity:.75">${label}</span>
          <span style="margin-top:2px;max-width:${maxW}px;font:700 11px 'Plus Jakarta Sans',Inter,sans-serif;line-height:1.15;color:#0B0B14;opacity:.7">${PORTS[i].name}</span>`;
        portsBox.appendChild(m);
      });
      // Cache dot elements once on build so 60fps scroll ticks never querySelectorAll
      portDots = [];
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

      curL = Math.min(curL, total);
      lastDrawnL = -1;
      lastScrollY = -1;
      update(true);
    };

    const targetLength = () => {
      const vh = window.innerHeight;
      const maxScroll = Math.max(1, cachedDocH - vh);
      const p = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      // the ship rides from 35% down the viewport at the top of the page to 85% at the bottom
      const ty = window.scrollY + vh * (0.35 + 0.5 * p);
      const tyMax = maxScroll + vh * 0.85;
      if (ty <= yV) {
        let lo = 0;
        let hi = iV;
        while (hi - lo > 1) {
          const m = (lo + hi) >> 1;
          if (sy[m] < ty) lo = m;
          else hi = m;
        }
        return sl[lo];
      }
      const q = Math.min(1, (ty - yV) / Math.max(1, tyMax - yV));
      return sl[iV] + (total - sl[iV]) * q;
    };

    const placeShip = (L: number) => {
      const i = Math.min(sl.length - 1, Math.max(0, Math.round(L / 6)));
      const j = Math.min(sl.length - 1, i + 1);
      const ang = (Math.atan2(sy[j] - sy[i], sx[j] - sx[i]) * 180) / Math.PI;
      gsap.set(ship, { x: sx[i], y: sy[i], rotation: ang });
      const onSea = i >= iV;
      ship.style.opacity = onSea ? "0" : "1";
      prog.style.strokeDashoffset = String(Math.max(0, drawTotal - Math.min(L, drawTotal)));
      // tell the footer how far across the sea the ship has sailed (0..1)
      const sea = onSea ? Math.min(1, (L - sl[iV]) / Math.max(1, total - sl[iV])) : 0;
      if (Math.abs(sea - lastSea) > 0.001) {
        lastSea = sea;
        window.dispatchEvent(new CustomEvent("voyage:sea", { detail: sea }));
      }
      for (let k = 0; k < portDots.length; k++) {
        const d = portDots[k];
        const passed = L >= portLens[k] - 2;
        if (d.passed !== passed) {
          d.passed = passed;
          d.el.style.background = passed ? "#FFD84D" : d.dark ? "#0B0B14" : "#F4F3EE";
          d.el.style.borderColor = passed ? "#E0A800" : "#B9B4FF";
        }
      }
    };

    const update = (snap = false, dtMs = 16.7) => {
      if (!enabled || sl.length === 0) return;
      const syNow = window.scrollY;
      if (!snap && syNow === lastScrollY && Math.abs(lastDrawnL - curL) < 0.15) return;
      const tL = targetLength();
      if (!snap && syNow === lastScrollY && Math.abs(tL - curL) < 0.25 && Math.abs(lastDrawnL - curL) < 0.25) {
        return;
      }
      // time-based easing (same feel at any frame rate); big jumps (nav clicks) catch up fast
      const k = 1 - Math.pow(0.86, dtMs / 16.7);
      curL = snap || Math.abs(tL - curL) > 2500 ? tL : curL + (tL - curL) * k;
      if (Math.abs(tL - curL) < 0.2) curL = tL;
      lastScrollY = syNow;
      lastDrawnL = curL;
      placeShip(curL);
    };

    const tick = (_time: number, deltaMs: number) => update(reduce, deltaMs);

    let t: number | undefined;
    const rebuild = () => {
      window.clearTimeout(t);
      t = window.setTimeout(build, 120);
    };
    const ro = new ResizeObserver(rebuild);
    ro.observe(document.body);
    window.addEventListener("resize", rebuild);
    window.addEventListener("voyage:layout", rebuild);
    if (document.fonts?.ready) document.fonts.ready.then(rebuild);

    build();
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
      window.removeEventListener("resize", rebuild);
      window.removeEventListener("voyage:layout", rebuild);
      window.clearTimeout(t);
    };
  }, []);

  return (
    <div ref={wrapRef} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-40 w-full overflow-hidden" style={{ display: "none" }}>
      <svg ref={svgRef} className="absolute left-0 top-0 overflow-visible">
        <path ref={bgRef} fill="none" stroke="#B9B4FF" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="2 7" strokeLinecap="round" />
        <path ref={progRef} fill="none" stroke="#3B31DE" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <div ref={portsRef} className="absolute left-0 top-0 h-full w-full" />
      <div ref={shipRef} className="absolute left-0 top-0 -ml-[19px] -mt-[8px] h-[16px] w-[38px] will-change-transform transition-opacity duration-300">
        <svg viewBox="0 0 38 16" className="h-full w-full overflow-visible drop-shadow-[0_4px_8px_rgba(59,49,222,0.45)]">
          <path d="M6 5 L-10 0 M6 11 L-10 16" stroke="#B9B4FF" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
          <path d="M3 2 H26 L37 8 L26 14 H3 Q 1 14 1 12 V4 Q 1 2 3 2 Z" fill="#1E1880" />
          <path d="M4 3.5 H26 L34 8 L26 12.5 H4 Z" fill="#FFD84D" />
          <rect x="5" y="5" width="6" height="6" rx="1" fill="#F4F3EE" />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={13 + i * 4.4} y="5" width="3.6" height="6" rx="0.6" fill={["#3B31DE", "#B9B4FF", "#FF8A80"][i]} />
          ))}
        </svg>
      </div>
    </div>
  );
};
