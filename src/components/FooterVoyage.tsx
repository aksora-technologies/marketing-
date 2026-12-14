import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";

/* A living strip under the final CTA: layered swell, a detailed container ship riding it (pitching with the
   waves, smoke from the funnel, foam wake), a lighthouse sweeping its beam on the left and a container port
   on the right. Pure SVG, driven by gsap.ticker, paused when off screen. */

const W = 1200;
const H = 190;
const SEA = 128; // mean sea level in viewBox units

const wave = (x: number, t: number, a: number, k: number, w: number, phase = 0) =>
  SEA + a * Math.sin(k * x + w * t + phase) + a * 0.45 * Math.sin(k * 2.3 * x - w * 1.4 * t + phase * 1.7);

const LAYERS = [
  { a: 5, k: 0.012, w: 0.9, phase: 0, dy: -10, fill: "#15152A" },
  { a: 6, k: 0.016, w: 1.2, phase: 1.3, dy: 0, fill: "#1E1880" },
  { a: 4, k: 0.022, w: 1.6, phase: 2.6, dy: 16, fill: "#0B0B14" },
];

/* 5 parallel ocean-wave surface lines (solid ENTNT indigo/blue strokes, restrained opacities, phased motion) */
const WAVE_LINES = [
  { a: 3.4, k: 0.013, w: 0.95, phase: 0.2, dy: -12, stroke: "#B9B4FF", opacity: 0.28, sw: 1.1 },
  { a: 4.2, k: 0.015, w: 1.15, phase: 1.1, dy: -4, stroke: "#B9B4FF", opacity: 0.44, sw: 1.3 },
  { a: 4.8, k: 0.016, w: 1.25, phase: 1.9, dy: 3, stroke: "#3B31DE", opacity: 0.62, sw: 1.5 },
  { a: 3.8, k: 0.019, w: 1.45, phase: 2.8, dy: 11, stroke: "#B9B4FF", opacity: 0.36, sw: 1.2 },
  { a: 3.0, k: 0.022, w: 1.65, phase: 3.7, dy: 20, stroke: "#3B31DE", opacity: 0.26, sw: 1.0 },
];

const SHIP_SCALE = 1.3;
const SHIP_LEN = 150 * SHIP_SCALE;
const LOOP_S = 30;

/* dock: the page-wide voyage ship arrives here. Instead of looping, the ship sails in from the left as the page
   reaches the end (driven by the "voyage:sea" event, 0..1) and docks at the port. */
const DOCK_START = 40;
const DOCK_STOP = 950;

export const FooterVoyage: React.FC<{ dock?: boolean }> = ({ dock = false }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const layers = Array.from(svg.querySelectorAll<SVGPathElement>("[data-fv-wave]"));
    const waveLines = Array.from(svg.querySelectorAll<SVGPathElement>("[data-fv-line]"));
    const ship = svg.querySelector<SVGGElement>("[data-fv-ship]");
    const beam = svg.querySelector<SVGPolygonElement>("[data-fv-beam]");
    const smokeLayer = svg.querySelector<SVGGElement>("[data-fv-smoke]");
    const wakeLayer = svg.querySelector<SVGGElement>("[data-fv-wake]");
    const stars = Array.from(svg.querySelectorAll<SVGCircleElement>("[data-fv-star]"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let t = 0;
    let lastPuff = 0;
    let lastFoam = 0;
    let seaTarget = 0;
    let sea = 0;
    let lastU = 0;
    const onSea = (e: Event) => {
      seaTarget = (e as CustomEvent<number>).detail;
    };
    if (dock) window.addEventListener("voyage:sea", onSea);

    let lastStarT = -1;
    // Fixed zero-allocation SVG object pools for smoke & wake foam (zero createElementNS/tween GC during scroll)
    const SMOKE_N = 8;
    const smokeSlots = Array.from({ length: SMOKE_N }, () => {
      const el = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      el.setAttribute("fill", "rgba(185,180,255,0.35)");
      el.setAttribute("opacity", "0");
      smokeLayer?.appendChild(el);
      return { el, x: 0, y: 0, dx: 0, dy: 0, r0: 4, r1: 14, age: 99, life: 2.6 };
    });
    let smokeIdx = 0;

    const WAKE_N = 18;
    const wakeSlots = Array.from({ length: WAKE_N }, () => {
      const el = document.createElementNS("http://www.w3.org/2000/svg", "ellipse");
      el.setAttribute("fill", "rgba(255,255,255,0.7)");
      el.setAttribute("opacity", "0");
      wakeLayer?.appendChild(el);
      return { el, x: 0, y: 0, dx: 0, age: 99, life: 1.8 };
    });
    let wakeIdx = 0;

    const render = (dt: number) => {
      t += dt;

      // swell fill bands
      layers.forEach((p, i) => {
        const L = LAYERS[i];
        let d = `M0 ${H}`;
        for (let x = 0; x <= W; x += 30) d += ` L${x} ${(wave(x, t, L.a, L.k, L.w, L.phase) + L.dy).toFixed(1)}`;
        d += ` L${W} ${H} Z`;
        p.setAttribute("d", d);
      });

      // 5 parallel animated ocean wave lines
      waveLines.forEach((p, i) => {
        const WL = WAVE_LINES[i];
        let d = `M0 ${(wave(0, t, WL.a, WL.k, WL.w, WL.phase) + WL.dy).toFixed(1)}`;
        for (let x = 30; x <= W; x += 30) {
          d += ` L${x} ${(wave(x, t, WL.a, WL.k, WL.w, WL.phase) + WL.dy).toFixed(1)}`;
        }
        p.setAttribute("d", d);
      });

      // ship rides the middle layer, pitching with the slope
      const L = LAYERS[1];
      let u: number;
      let shown = true;
      if (dock) {
        sea = seaTarget;
        u = DOCK_START + (DOCK_STOP - DOCK_START) * sea;
        shown = sea > 0.004;
        if (ship) ship.style.opacity = shown ? "1" : "0";
      } else {
        u = ((t / LOOP_S) % 1) * (W + SHIP_LEN * 2) - SHIP_LEN;
      }
      const moving = Math.abs(u - lastU) / Math.max(dt, 0.001) > 4;
      lastU = u;
      const bow = wave(u + SHIP_LEN * 0.45, t, L.a, L.k, L.w, L.phase);
      const stern = wave(u - SHIP_LEN * 0.45, t, L.a, L.k, L.w, L.phase);
      const y = (bow + stern) / 2;
      const pitch = (Math.atan2(bow - stern, SHIP_LEN * 0.9) * 180) / Math.PI;
      // arriving from the page: the ship grows smoothly from the small voyage size to full size
      let scale = SHIP_SCALE;
      if (dock) {
        const g = Math.min(1, sea / 0.35);
        scale = SHIP_SCALE * (0.24 + 0.76 * g * g * (3 - 2 * g));
      }
      ship?.setAttribute("transform", `translate(${u.toFixed(1)} ${(y - 2).toFixed(1)}) rotate(${pitch.toFixed(2)}) scale(${scale.toFixed(3)})`);

      // lighthouse beam sweep
      if (beam) beam.setAttribute("opacity", (0.18 + 0.16 * Math.sin(t * 1.6)).toFixed(3));

      // stars twinkle (updated at ~10 Hz instead of 60 Hz DOM attr churn)
      if (t - lastStarT > 0.1) {
        lastStarT = t;
        stars.forEach((s, i) => s.setAttribute("opacity", (0.3 + 0.5 * Math.abs(Math.sin(t * 0.8 + i * 1.7))).toFixed(2)));
      }

      // smoke puffs from pooled circles
      if (shown && smokeLayer && t - lastPuff > (moving || !dock ? 0.35 : 0.9) && u > -SHIP_LEN && u < W + SHIP_LEN) {
        lastPuff = t;
        const slot = smokeSlots[smokeIdx % SMOKE_N];
        smokeIdx++;
        slot.x = u - 40 * scale;
        slot.y = y - 58 * scale;
        slot.dx = -70 - ((smokeIdx * 17) % 30);
        slot.dy = -42 - ((smokeIdx * 11) % 14);
        slot.r0 = 4;
        slot.r1 = 11 + (smokeIdx % 6);
        slot.age = 0;
      }
      for (let i = 0; i < SMOKE_N; i++) {
        const s = smokeSlots[i];
        if (s.age >= s.life) continue;
        s.age += dt;
        const p = Math.min(1, s.age / s.life);
        const ease = 1 - Math.pow(1 - p, 2);
        s.el.setAttribute("cx", (s.x + s.dx * ease).toFixed(1));
        s.el.setAttribute("cy", (s.y + s.dy * ease).toFixed(1));
        s.el.setAttribute("r", (s.r0 + (s.r1 - s.r0) * ease).toFixed(1));
        s.el.setAttribute("opacity", p >= 1 ? "0" : (1 - p).toFixed(2));
      }

      // foam wake from pooled ellipses
      if (shown && (moving || !dock) && wakeLayer && t - lastFoam > 0.1 && u > -SHIP_LEN && u < W + SHIP_LEN) {
        lastFoam = t;
        const slot = wakeSlots[wakeIdx % WAKE_N];
        wakeIdx++;
        const fx = u - SHIP_LEN * 0.48 * (scale / SHIP_SCALE);
        slot.x = fx;
        slot.y = wave(fx, t, L.a, L.k, L.w, L.phase) + 1;
        slot.dx = -50 - ((wakeIdx * 13) % 30);
        slot.age = 0;
      }
      for (let i = 0; i < WAKE_N; i++) {
        const w = wakeSlots[i];
        if (w.age >= w.life) continue;
        w.age += dt;
        const p = Math.min(1, w.age / w.life);
        const ease = 1 - Math.pow(1 - p, 2);
        w.el.setAttribute("cx", (w.x + w.dx * ease).toFixed(1));
        w.el.setAttribute("cy", w.y.toFixed(1));
        w.el.setAttribute("rx", (6 + 10 * ease).toFixed(1));
        w.el.setAttribute("ry", (1.6 + 0.6 * ease).toFixed(1));
        w.el.setAttribute("opacity", p >= 1 ? "0" : (1 - p).toFixed(2));
      }
    };

    if (reduce) {
      if (dock) seaTarget = sea = 1;
      render(LOOP_S * 0.4);
      return;
    }

    let running = false;
    const tick = (_time: number, deltaMs: number) => render(Math.min(deltaMs, 50) / 1000);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) {
        gsap.ticker.add(tick);
        running = true;
      } else if (!e.isIntersecting && running) {
        gsap.ticker.remove(tick);
        running = false;
      }
    });
    io.observe(svg);
    render(LOOP_S * 0.42);

    return () => {
      io.disconnect();
      gsap.ticker.remove(tick);
      window.removeEventListener("voyage:sea", onSea);
    };
  }, [dock]);

  const containers: { x: number; y: number; c: string }[] = [];
  const palette = ["#3B31DE", "#B9B4FF", "#FFFFFF", "#2A2A40", "#3B31DE", "#F4F3EE"];
  for (let bay = 0; bay < 7; bay++) {
    const tiers = [3, 4, 4, 4, 3, 3, 2][bay];
    for (let tier = 0; tier < tiers; tier++) containers.push({ x: -20 + bay * 13, y: -18 - tier * 7, c: palette[(bay * 3 + tier) % palette.length] });
  }

  return (
    <svg ref={svgRef} data-fv-scene viewBox={`0 0 ${W} ${H}`} className="relative block h-auto w-full" aria-hidden="true">
      {/* stars */}
      {[
        [80, 30], [190, 58], [320, 22], [470, 46], [610, 18], [760, 40], [880, 24], [1010, 52], [1130, 30], [540, 70], [260, 84],
      ].map(([x, y], i) => (
        <circle key={i} data-fv-star cx={x} cy={y} r={i % 3 === 0 ? 1.6 : 1.1} fill="#FFFFFF" opacity="0.5" />
      ))}

      {/* lighthouse on the left headland */}
      <g>
        <path d="M0 128 Q 40 104 92 116 L 110 140 L 0 140 Z" fill="#15152A" />
        <polygon data-fv-beam points="58,62 340,30 340,96" fill="#B9B4FF" opacity="0.16" />
        <path d="M50 116 L 54 68 L 62 68 L 66 116 Z" fill="#F4F3EE" />
        <rect x="52" y="80" width="12" height="6" fill="#3B31DE" />
        <rect x="51" y="96" width="14" height="6" fill="#3B31DE" />
        <rect x="52" y="58" width="12" height="10" rx="2" fill="#FFFFFF" />
        <path d="M50 58 L 58 50 L 66 58 Z" fill="#B9B4FF" />
      </g>

      {/* container port on the right */}
      <g fill="#15152A">
        <rect x="1040" y="112" width="160" height="30" />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${1056 + i * 46} 0)`}>
            <rect x="0" y="48" width="4" height="66" />
            <rect x="22" y="48" width="4" height="66" />
            <rect x="-14" y="48" width="56" height="5" />
            <rect x="-14" y="44" width="10" height="5" fill="#2A2A40" />
            <circle cx="40" cy="46" r="1.6" fill="#B9B4FF" data-fv-star />
          </g>
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={1046 + i * 26} y={104 - (i % 2) * 7} width="22" height={8 + (i % 2) * 7} fill={["#3B31DE", "#2A2A40", "#3B31DE", "#2A2A40", "#3B31DE"][i]} opacity="0.75" />
        ))}
      </g>

      {/* back swell */}
      <path data-fv-wave fill={LAYERS[0].fill} />

      {/* smoke behind the ship */}
      <g data-fv-smoke />

      {/* the ship (origin = midships at the waterline) */}
      <g data-fv-ship style={dock ? { opacity: 0, transition: "opacity .4s" } : undefined}>
        {/* waterline shadow band */}
        <ellipse cx="0" cy="6" rx="78" ry="5" fill="#3B31DE" opacity="0.35" />
        {/* containers */}
        {containers.map((b, i) => (
          <rect key={i} x={b.x} y={b.y} width="12" height="6.4" rx="0.8" fill={b.c} opacity={b.c === "#FFFFFF" ? 0.85 : 1} />
        ))}
        {/* bridge + accommodation at the stern */}
        <rect x="-58" y="-44" width="26" height="40" rx="2" fill="#F4F3EE" />
        {[0, 1, 2, 3].map((r) => (
          <rect key={r} x="-55" y={-40 + r * 9} width="20" height="3" rx="1" fill="#1E1880" opacity="0.75" />
        ))}
        <rect x="-66" y="-48" width="42" height="5" rx="1.5" fill="#F4F3EE" />
        <rect x="-63" y="-47" width="36" height="2.2" fill="#3B31DE" opacity="0.85" />
        {/* lit bridge windows */}
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={-61 + i * 7} y="-47" width="4" height="2.2" rx="0.4" fill="#FFFFFF" opacity="0.9" data-fv-star />
        ))}
        {/* lifeboat on its davit */}
        <path d="M-70 -22 h 11 q -1 4 -5.5 4 q -4.5 0 -5.5 -4 z" fill="#3B31DE" />
        <rect x="-70" y="-24" width="11" height="2" rx="1" fill="#B9B4FF" />
        <path d="M-59 -32 v 10" stroke="#F4F3EE" strokeWidth="1" />
        {/* funnel */}
        <rect x="-44" y="-58" width="9" height="12" rx="1" fill="#0B0B14" />
        <rect x="-44" y="-54" width="9" height="3" fill="#3B31DE" />
        {/* mast + light */}
        <rect x="-48" y="-64" width="1.6" height="16" fill="#F4F3EE" />
        <circle data-fv-star cx="-47.2" cy="-65" r="1.6" fill="#B9B4FF" />
        {/* forecastle + bow mast */}
        <rect x="58" y="-14" width="2" height="12" fill="#F4F3EE" />
        <circle data-fv-star cx="59" cy="-15" r="1.4" fill="#FFFFFF" />
        {/* deck cranes */}
        {[6, 32].map((cx) => (
          <g key={cx}>
            <rect x={cx} y="-30" width="2" height="26" fill="#B9B4FF" />
            <path d={`M${cx + 1} -29 L ${cx + 14} -36`} stroke="#B9B4FF" strokeWidth="1.6" strokeLinecap="round" />
            <path d={`M${cx + 13} -36 v 8`} stroke="#F4F3EE" strokeWidth="0.6" />
          </g>
        ))}
        {/* hull */}
        <path d="M-74 -4 H 66 Q 76 -4 80 -10 L 76 8 Q 72 14 60 14 H -66 Q -74 14 -76 6 Z" fill="#15152A" />
        <path d="M-74 4 H 77" stroke="#B9B4FF" strokeWidth="2.2" opacity="0.85" />
        <path d="M-70 -2 H 64" stroke="#FFFFFF" strokeWidth="0.8" opacity="0.25" />
        {/* plating seams */}
        {[-50, -26, -2, 22, 46].map((x) => (
          <line key={x} x1={x} y1="-3" x2={x} y2="12" stroke="#FFFFFF" strokeOpacity="0.08" />
        ))}
        {/* anchor + hawse pipe */}
        <circle cx="68" cy="0" r="1.8" fill="#0B0B14" stroke="#B9B4FF" strokeOpacity="0.6" strokeWidth="0.6" />
        <path d="M68 2 v 5 m -2.5 -1 q 2.5 2.5 5 0" stroke="#B9B4FF" strokeOpacity="0.65" strokeWidth="0.9" fill="none" />
        <text x="-6" y="3" textAnchor="middle" fontSize="6" fontWeight="800" fill="#FFFFFF" opacity="0.75" fontFamily="Instrument Sans, sans-serif" letterSpacing="1.5">
          ENTNT
        </text>
        {/* bow wave */}
        <path d="M70 8 q 10 -2 16 -9" stroke="#FFFFFF" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7" />
      </g>

      {/* foam wake on the water surface */}
      <g data-fv-wake />

      {/* mid + front swell + 5 parallel animated ocean wave lines */}
      <path data-fv-wave fill={LAYERS[1].fill} />
      <path data-fv-wave fill={LAYERS[2].fill} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {WAVE_LINES.map((wl, i) => (
          <path
            key={i}
            data-fv-line
            stroke={wl.stroke}
            strokeOpacity={wl.opacity}
            strokeWidth={wl.sw}
          />
        ))}
      </g>
    </svg>
  );
};
