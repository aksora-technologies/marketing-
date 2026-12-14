import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/*
 * Ship's bridge ARPA radar (head-up, 6 NM range) on the Red Sea leg towards Suez.
 * Everything on the scope follows real radar behaviour:
 *  - echoes are painted by the rotating sweep and then decay (phosphor afterglow)
 *  - targets move with their own course/speed; the scope shows relative motion
 *  - CPA / TCPA in the tooltip are computed from the live relative motion
 * The vessel names are generic types, the numbers are an illustrative scenario.
 */

const RANGE_NM = 6;
const OWN_SOG = 14.2; // knots
const OWN_HDG = 335; // degrees true (Red Sea, northbound towards Suez)
const TIME_SCALE = 42; // scenario runs faster than real time so motion is visible
const SWEEP_RPS = 0.42; // revolutions per second (a real X-band antenna turns ~24 rpm)

const ECHO = "143, 233, 255";
const LILAC = "185, 180, 255";
const GOLD = "#FFD84D";

interface Target {
  id: string;
  label: string;
  type: string;
  x: number; // NM east of own ship
  y: number; // NM north of own ship
  cog: number;
  sog: number;
  size: number;
  trail: Array<[number, number]>;
}

const INITIAL_TARGETS: Omit<Target, "trail">[] = [
  { id: "T1", label: "Container ship", type: "Southbound lane", x: 2.4, y: 4.4, cog: 155, sog: 16.5, size: 1.4 },
  { id: "T2", label: "Bulk carrier", type: "Overtaken, same lane", x: -0.7, y: 2.1, cog: 336, sog: 11.2, size: 1.2 },
  { id: "T3", label: "Crude tanker", type: "Southbound lane", x: 3.4, y: 0.6, cog: 152, sog: 12.8, size: 1.5 },
  { id: "T4", label: "Fishing vessel", type: "Crossing", x: -3.6, y: -1.2, cog: 62, sog: 6.5, size: 0.6 },
  { id: "T5", label: "Offshore supply", type: "Crossing", x: -2.2, y: 4.8, cog: 205, sog: 9.4, size: 0.8 },
];

const rad = (d: number) => (d * Math.PI) / 180;
const vel = (cog: number, sog: number): [number, number] => [Math.sin(rad(cog)) * sog, Math.cos(rad(cog)) * sog];

// Deterministic value noise for the coastline and land texture
const hash = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};
const vnoise = (x: number) => {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return hash(i) * (1 - u) + hash(i + 1) * u;
};
// Cross-track distance (NM, negative = port side) of the coastline at along-track position a
const coastAt = (a: number) => -4.7 + (vnoise(a * 0.55) - 0.5) * 1.6 + (vnoise(a * 2.1 + 9) - 0.5) * 0.45;

export const HeroBridgeRadar: React.FC = () => {
  const rootRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ringRef = useRef<SVGGElement>(null);
  const hdgRef = useRef<HTMLSpanElement>(null);
  const cogRef = useRef<HTMLSpanElement>(null);
  const dtgRef = useRef<HTMLSpanElement>(null);
  const etaRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<null | { id: string; label: string; type: string; brg: string; rng: string; cpa: string; tcpa: string; cog: string; sog: string }>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const echo = document.createElement("canvas");
    const ectx = echo.getContext("2d");
    if (!ectx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let S = 0;
    let dpr = 1;
    let landPattern: CanvasPattern | null = null;

    const makeLandPattern = () => {
      const p = document.createElement("canvas");
      p.width = p.height = 96;
      const pc = p.getContext("2d");
      if (!pc) return null;
      for (let i = 0; i < 900; i++) {
        const a = 0.25 + hash(i * 3.1) * 0.75;
        pc.fillStyle = `rgba(${ECHO}, ${a.toFixed(2)})`;
        const w = 1 + Math.floor(hash(i * 7.7) * 3);
        pc.fillRect(Math.floor(hash(i) * 96), Math.floor(hash(i * 1.9) * 96), w, w);
      }
      return ctx.createPattern(p, "repeat");
    };

    const resize = () => {
      S = canvas.clientWidth;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = echo.width = Math.max(1, Math.round(S * dpr));
      canvas.height = echo.height = Math.max(1, Math.round(S * dpr));
      landPattern = makeLandPattern();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const targets: Target[] = INITIAL_TARGETS.map((t) => ({ ...t, trail: [] }));
    const own = vel(OWN_HDG, OWN_SOG);
    let travelled = 0; // NM along track
    let sweep = 0; // screen angle, 0 = up, clockwise (radians)
    let lastSweepTurn = 0;
    let yaw = 0;
    let simTime = 0;
    let dtg = 312;
    let clutter: Array<[number, number, number]> = [];
    const screenPos: Array<{ t: Target; sx: number; sy: number }> = [];

    const regenClutter = () => {
      clutter = [];
      for (let i = 0; i < 140; i++) {
        const r = Math.pow(Math.random(), 1.8) * 0.95; // sea clutter is strongest close to the ship
        const b = Math.random() * Math.PI * 2;
        clutter.push([r, b, 0.25 + Math.random() * 0.6]);
      }
      // a passing rain cell on the starboard bow
      for (let i = 0; i < 70; i++) {
        const r = 3.6 + Math.random() * 1.1;
        const b = rad(38) + (Math.random() - 0.5) * 0.32;
        clutter.push([r, b, 0.12 + Math.random() * 0.22]);
      }
    };
    regenClutter();

    const hdg = () => OWN_HDG + yaw;
    // true-frame NM -> screen px (head-up)
    const toScreen = (x: number, y: number, cx: number, R: number) => {
      const brg = Math.atan2(x, y) - rad(hdg());
      const r = (Math.hypot(x, y) / RANGE_NM) * R;
      return [cx + Math.sin(brg) * r, cx - Math.cos(brg) * r];
    };

    let raf = 0;
    let last = performance.now();
    let running = false;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const simDt = (dt * TIME_SCALE) / 3600; // hours
      simTime += dt;

      // ---- simulation ----
      yaw = Math.sin(simTime * 0.23) * 1.6 + Math.sin(simTime * 0.61) * 0.5; // gentle autopilot yaw
      travelled += OWN_SOG * simDt;
      dtg = Math.max(0, 312 - travelled);
      const prevSweep = sweep;
      sweep = (sweep + dt * SWEEP_RPS * Math.PI * 2) % (Math.PI * 2);
      const newTurn = sweep < prevSweep;
      if (newTurn) regenClutter();

      targets.forEach((t) => {
        const [vx, vy] = vel(t.cog, t.sog);
        t.x += (vx - own[0]) * simDt;
        t.y += (vy - own[1]) * simDt;
        if (Math.hypot(t.x, t.y) > RANGE_NM * 1.05) {
          // a new vessel appears at the edge of the range, somewhere ahead
          const b = rad(OWN_HDG + (Math.random() - 0.5) * 120);
          const r = RANGE_NM * (0.9 + Math.random() * 0.1);
          t.x = Math.sin(b) * r;
          t.y = Math.cos(b) * r;
          t.trail = [];
        }
      });
      if (newTurn || now - lastSweepTurn > 1600) {
        lastSweepTurn = now;
        targets.forEach((t) => {
          t.trail.unshift([t.x, t.y]);
          if (t.trail.length > 6) t.trail.pop();
        });
      }

      // ---- drawing ----
      const W = canvas.width;
      const cx = W / 2;
      const R = cx - 1 * dpr;

      // Echo layer: everything the antenna "sees"
      ectx.setTransform(1, 0, 0, 1, 0, 0);
      ectx.clearRect(0, 0, W, W);
      ectx.save();
      ectx.beginPath();
      ectx.arc(cx, cx, R, 0, Math.PI * 2);
      ectx.clip();

      // Coastline (port side) drawn in the along-track frame, rotated by the yaw
      ectx.save();
      ectx.translate(cx, cx);
      ectx.rotate(rad(-yaw));
      const pxNm = R / RANGE_NM;
      ectx.beginPath();
      ectx.moveTo(-R * 1.6, -R * 1.6);
      for (let a = 8; a >= -8; a -= 0.15) {
        const c = coastAt(a + travelled);
        ectx.lineTo(c * pxNm, -a * pxNm);
      }
      ectx.lineTo(-R * 1.6, R * 1.6);
      ectx.closePath();
      if (landPattern) {
        landPattern.setTransform(new DOMMatrix().translate(0, (travelled * pxNm) % 96));
        ectx.fillStyle = landPattern;
      } else {
        ectx.fillStyle = `rgba(${ECHO}, 0.5)`;
      }
      ectx.fill();
      // strong return along the shoreline itself
      ectx.beginPath();
      for (let a = 8; a >= -8; a -= 0.15) {
        const c = coastAt(a + travelled);
        if (a === 8) ectx.moveTo(c * pxNm, -a * pxNm);
        else ectx.lineTo(c * pxNm, -a * pxNm);
      }
      ectx.strokeStyle = `rgba(${ECHO}, 0.9)`;
      ectx.lineWidth = 2 * dpr;
      ectx.stroke();
      // small island to starboard, recurring every 22 NM
      const isA = 4.5 - ((travelled + 3) % 22);
      ectx.beginPath();
      for (let k = 0; k <= 24; k++) {
        const ang = (k / 24) * Math.PI * 2;
        const rr = (0.34 + vnoise(k * 0.9) * 0.22) * pxNm;
        const px = 4.1 * pxNm + Math.cos(ang) * rr * 1.5;
        const py = -isA * pxNm + Math.sin(ang) * rr;
        if (k === 0) ectx.moveTo(px, py);
        else ectx.lineTo(px, py);
      }
      ectx.fillStyle = landPattern ?? `rgba(${ECHO}, 0.5)`;
      ectx.fill();
      ectx.strokeStyle = `rgba(${ECHO}, 0.85)`;
      ectx.lineWidth = 1.5 * dpr;
      ectx.stroke();
      ectx.restore();

      // Sea + rain clutter (bearing relative to bow)
      clutter.forEach(([r, b, a]) => {
        const rr = (r / RANGE_NM) * R;
        const x = cx + Math.sin(b) * rr;
        const y = cx - Math.cos(b) * rr;
        ectx.fillStyle = `rgba(${ECHO}, ${a})`;
        ectx.fillRect(x, y, 1.6 * dpr, 1.6 * dpr);
      });

      // Target echoes: smeared in azimuth like a real beam
      targets.forEach((t) => {
        const rng = Math.hypot(t.x, t.y);
        const brg = Math.atan2(t.x, t.y) - rad(hdg()) - Math.PI / 2;
        const rr = (rng / RANGE_NM) * R;
        const spread = Math.max(0.03, (0.02 * t.size * RANGE_NM) / Math.max(rng, 0.3));
        ectx.beginPath();
        ectx.arc(cx, cx, rr, brg - spread, brg + spread);
        ectx.strokeStyle = `rgba(${ECHO}, 1)`;
        ectx.lineWidth = (3.4 + t.size * 2.4) * dpr;
        ectx.lineCap = "round";
        ectx.stroke();
      });
      ectx.restore();

      // Phosphor afterglow: echoes are bright where the sweep just passed and decay behind it
      const g0 = -Math.PI / 2 + sweep;
      if (typeof ectx.createConicGradient === "function") {
        const mask = ectx.createConicGradient(g0, cx, cx);
        mask.addColorStop(0, "rgba(0,0,0,1)");
        mask.addColorStop(0.004, "rgba(0,0,0,0.3)");
        mask.addColorStop(0.55, "rgba(0,0,0,0.36)");
        mask.addColorStop(0.8, "rgba(0,0,0,0.55)");
        mask.addColorStop(0.93, "rgba(0,0,0,0.8)");
        mask.addColorStop(1, "rgba(0,0,0,1)");
        ectx.globalCompositeOperation = "destination-in";
        ectx.fillStyle = mask;
        ectx.fillRect(0, 0, W, W);
        ectx.globalCompositeOperation = "source-over";
      }

      // ---- main scope ----
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, W, W);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cx, R, 0, Math.PI * 2);
      ctx.clip();
      const bg = ctx.createRadialGradient(cx, cx, 0, cx, cx, R);
      bg.addColorStop(0, "#0E1530");
      bg.addColorStop(0.7, "#090D20");
      bg.addColorStop(1, "#05070F");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, W);

      // Range rings every 1.5 NM + bearing spokes every 30 degrees
      ctx.lineWidth = 1 * dpr;
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath();
        ctx.arc(cx, cx, (R * i) / 4, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${LILAC}, ${i === 4 ? 0.28 : 0.16})`;
        ctx.stroke();
      }
      ctx.save();
      ctx.translate(cx, cx);
      ctx.rotate(rad(-hdg()));
      for (let b = 0; b < 360; b += 30) {
        ctx.save();
        ctx.rotate(rad(b));
        ctx.beginPath();
        ctx.moveTo(0, -R * 0.08);
        ctx.lineTo(0, -R);
        ctx.strokeStyle = `rgba(${LILAC}, 0.07)`;
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      ctx.drawImage(echo, 0, 0);

      // Sweep beam (trailing glow + bright leading edge)
      if (typeof ctx.createConicGradient === "function") {
        const beam = ctx.createConicGradient(g0, cx, cx);
        beam.addColorStop(0, `rgba(${LILAC}, 0.34)`);
        beam.addColorStop(0.002, `rgba(${LILAC}, 0)`);
        beam.addColorStop(0.86, `rgba(${LILAC}, 0)`);
        beam.addColorStop(0.97, `rgba(${LILAC}, 0.08)`);
        beam.addColorStop(1, `rgba(${LILAC}, 0.26)`);
        ctx.fillStyle = beam;
        ctx.fillRect(0, 0, W, W);
      }
      ctx.beginPath();
      ctx.moveTo(cx, cx);
      ctx.lineTo(cx + Math.sin(sweep) * R, cx - Math.cos(sweep) * R);
      ctx.strokeStyle = `rgba(${LILAC}, 0.75)`;
      ctx.lineWidth = 1.4 * dpr;
      ctx.stroke();

      // Heading line (always straight up in head-up mode)
      ctx.beginPath();
      ctx.moveTo(cx, cx);
      ctx.lineTo(cx, cx - R);
      ctx.strokeStyle = "rgba(255, 216, 77, 0.7)";
      ctx.lineWidth = 1.2 * dpr;
      ctx.stroke();

      // VRM (variable range marker) at 2.5 NM + EBL (electronic bearing line) on the nearest target
      ctx.setLineDash([4 * dpr, 5 * dpr]);
      ctx.beginPath();
      ctx.arc(cx, cx, (2.5 / RANGE_NM) * R, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255, 216, 77, 0.32)";
      ctx.stroke();
      ctx.setLineDash([]);

      // ARPA: tracked-target symbols, true vectors (6 min) and past positions
      screenPos.length = 0;
      targets.forEach((t) => {
        const [sx, sy] = toScreen(t.x, t.y, cx, R);
        screenPos.push({ t, sx: sx / dpr, sy: sy / dpr });
        const [vx, vy] = vel(t.cog, t.sog);
        const [ex, ey] = toScreen(t.x + vx * 0.1 * 2.4, t.y + vy * 0.1 * 2.4, cx, R);
        t.trail.forEach(([px, py], i) => {
          const [qx, qy] = toScreen(px, py, cx, R);
          ctx.fillStyle = `rgba(${LILAC}, ${0.45 - i * 0.07})`;
          ctx.fillRect(qx - 1 * dpr, qy - 1 * dpr, 2 * dpr, 2 * dpr);
        });
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.strokeStyle = "rgba(255,255,255,0.55)";
        ctx.lineWidth = 1 * dpr;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(sx, sy, 8 * dpr, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(255,255,255,0.7)";
        ctx.stroke();
        ctx.font = `${9 * dpr}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        ctx.fillStyle = "rgba(255,255,255,0.55)";
        ctx.fillText(t.id, sx + 8 * dpr, sy - 6 * dpr);
      });

      // Own ship outline at the centre
      ctx.save();
      ctx.translate(cx, cx);
      ctx.beginPath();
      ctx.moveTo(0, -9 * dpr);
      ctx.quadraticCurveTo(4 * dpr, -4 * dpr, 3.6 * dpr, 6 * dpr);
      ctx.lineTo(-3.6 * dpr, 6 * dpr);
      ctx.quadraticCurveTo(-4 * dpr, -4 * dpr, 0, -9 * dpr);
      ctx.fillStyle = GOLD;
      ctx.fill();
      ctx.restore();

      // Glass vignette at the rim
      const vig = ctx.createRadialGradient(cx, cx, R * 0.72, cx, cx, R);
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(0,0,0,0.55)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, W);
      ctx.restore();

      // ---- DOM readouts ----
      if (ringRef.current) ringRef.current.setAttribute("transform", `rotate(${(-hdg()).toFixed(2)} 300 300)`);
      if (hdgRef.current) hdgRef.current.textContent = `${(((hdg() % 360) + 360) % 360).toFixed(1)}°`;
      if (cogRef.current) cogRef.current.textContent = `${Math.round(OWN_HDG + yaw * 0.3)}°`;
      if (dtgRef.current) dtgRef.current.textContent = `${dtg.toFixed(1)} NM`;
      if (etaRef.current) {
        const h = dtg / OWN_SOG;
        etaRef.current.textContent = `${Math.floor(h)}h ${String(Math.floor((h % 1) * 60)).padStart(2, "0")}m`;
      }

      if (running) raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };
    frame(performance.now());
    const io = new IntersectionObserver(([e]) => (e.isIntersecting && !reduced ? start() : stop()));
    io.observe(root);

    // Hover a target -> live ARPA data (CPA / TCPA from current relative motion)
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const mx = e.clientX - r.left;
      const my = e.clientY - r.top;
      let best: (typeof screenPos)[number] | null = null;
      let bd = 16;
      screenPos.forEach((p) => {
        const d = Math.hypot(p.sx - mx, p.sy - my);
        if (d < bd) {
          bd = d;
          best = p;
        }
      });
      if (!best) {
        setTip(null);
        return;
      }
      const { t, sx, sy } = best as (typeof screenPos)[number];
      const [vx, vy] = vel(t.cog, t.sog);
      const rvx = vx - own[0];
      const rvy = vy - own[1];
      const v2 = rvx * rvx + rvy * rvy;
      const tcpa = v2 > 1e-6 ? -(t.x * rvx + t.y * rvy) / v2 : 0;
      const cpa = Math.hypot(t.x + rvx * Math.max(tcpa, 0), t.y + rvy * Math.max(tcpa, 0));
      const brg = (((Math.atan2(t.x, t.y) * 180) / Math.PI) + 360) % 360;
      setTip({
        id: t.id,
        label: t.label,
        type: t.type,
        brg: `${brg.toFixed(0).padStart(3, "0")}°`,
        rng: `${Math.hypot(t.x, t.y).toFixed(2)} NM`,
        cpa: `${cpa.toFixed(2)} NM`,
        tcpa: tcpa > 0 ? `${Math.round(tcpa * 60)} min` : "opening",
        cog: `${t.cog}°`,
        sog: `${t.sog.toFixed(1)} kn`,
      });
      if (tipRef.current) {
        tipRef.current.style.left = `${sx}px`;
        tipRef.current.style.top = `${sy}px`;
      }
    };
    const onLeave = () => setTip(null);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // Entrance, scroll and pointer-parallax motion
  useEffect(() => {
    const root = rootRef.current;
    const tilt = tiltRef.current;
    if (!root || !tilt) return;
    const g = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ delay: 0.25 });
        tl.fromTo("[data-bezel]", { rotate: -70, scale: 0.86, opacity: 0 }, { rotate: 0, scale: 1, opacity: 1, duration: 1.3, ease: "expo.out", clearProps: "transform" })
          .fromTo("[data-scope]", { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(50% at 50% 50%)", duration: 1.1, ease: "power3.inOut" }, 0.35)
          .fromTo("[data-card]", { y: 18, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, duration: 0.7, stagger: 0.12, ease: "back.out(1.6)", clearProps: "transform" }, 0.9);

        gsap.to(tilt, {
          rotateX: 16,
          scale: 0.94,
          y: -30,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top 20%", end: "bottom top", scrub: 0.5 },
        });
        gsap.to("[data-card-float]", {
          y: (i) => (i % 2 ? -46 : -22),
          ease: "none",
          scrollTrigger: { trigger: root, start: "top 20%", end: "bottom top", scrub: 0.6 },
        });

        if (window.matchMedia("(hover: hover)").matches) {
          const rx = gsap.quickTo("[data-parallax]", "rotationX", { duration: 0.8, ease: "power3" });
          const ry = gsap.quickTo("[data-parallax]", "rotationY", { duration: 0.8, ease: "power3" });
          const onMove = (e: PointerEvent) => {
            const r = root.getBoundingClientRect();
            ry(((e.clientX - (r.left + r.width / 2)) / r.width) * 10);
            rx(-((e.clientY - (r.top + r.height / 2)) / r.height) * 8);
          };
          const onLeave = () => {
            rx(0);
            ry(0);
          };
          root.addEventListener("pointermove", onMove);
          root.addEventListener("pointerleave", onLeave);
          return () => {
            root.removeEventListener("pointermove", onMove);
            root.removeEventListener("pointerleave", onLeave);
          };
        }
      });
    }, root);
    return () => g.revert();
  }, []);

  const bearingLabels = Array.from({ length: 12 }, (_, i) => i * 30);

  return (
    <div ref={rootRef} className="relative mx-auto w-full max-w-[560px] select-none" style={{ perspective: "1400px" }}>
      <div ref={tiltRef} className="relative will-change-transform" style={{ transformStyle: "preserve-3d" }}>
        <div data-parallax className="relative aspect-square w-full" style={{ transformStyle: "preserve-3d" }}>
          {/* Ambient glow behind the console */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-8 rounded-full blur-3xl"
            style={{ background: "radial-gradient(closest-side, rgba(59,49,222,0.35), rgba(185,180,255,0.08) 60%, transparent)" }}
          />

          {/* Bezel with rotating true-bearing scale (head-up: the scale turns as the ship yaws) */}
          <svg data-bezel viewBox="0 0 600 600" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <defs>
              <linearGradient id="hbrMetal" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#2A2C3D" />
                <stop offset="45%" stopColor="#14151F" />
                <stop offset="100%" stopColor="#262838" />
              </linearGradient>
              <linearGradient id="hbrEdge" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(255,255,255,0.28)" />
                <stop offset="50%" stopColor="rgba(255,255,255,0.03)" />
                <stop offset="100%" stopColor="rgba(185,180,255,0.18)" />
              </linearGradient>
            </defs>
            <circle cx="300" cy="300" r="297" fill="url(#hbrMetal)" />
            <circle cx="300" cy="300" r="296" fill="none" stroke="url(#hbrEdge)" strokeWidth="2" />
            <circle cx="300" cy="300" r="256" fill="#05070F" stroke="rgba(185,180,255,0.25)" strokeWidth="1.5" />
            <g ref={ringRef}>
              {Array.from({ length: 360 }, (_, d) => {
                const long = d % 10 === 0;
                const mid = d % 5 === 0;
                const r1 = 288;
                const r2 = long ? 272 : mid ? 278 : 282;
                const a = rad(d);
                return (
                  <line
                    key={d}
                    x1={300 + Math.sin(a) * r1}
                    y1={300 - Math.cos(a) * r1}
                    x2={300 + Math.sin(a) * r2}
                    y2={300 - Math.cos(a) * r2}
                    stroke={long ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.28)"}
                    strokeWidth={long ? 1.6 : 1}
                  />
                );
              })}
              {bearingLabels.map((d) => {
                const a = rad(d);
                return (
                  <text
                    key={d}
                    x={300 + Math.sin(a) * 264}
                    y={300 - Math.cos(a) * 264}
                    transform={`rotate(${d} ${300 + Math.sin(a) * 264} ${300 - Math.cos(a) * 264})`}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="11"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                    fill={d === 0 ? GOLD : "rgba(255,255,255,0.6)"}
                    fontWeight={d === 0 ? 700 : 500}
                  >
                    {d === 0 ? "N" : String(d).padStart(3, "0")}
                  </text>
                );
              })}
            </g>
            {/* Fixed heading marker */}
            <polygon points="300,6 292,22 308,22" fill={GOLD} />
          </svg>

          {/* Radar scope */}
          <canvas
            data-scope
            ref={canvasRef}
            aria-label="Animated ship radar showing nearby vessels on the Red Sea route to Suez"
            role="img"
            className="absolute rounded-full"
            style={{ left: "7.4%", top: "7.4%", width: "85.2%", height: "85.2%", cursor: "crosshair" }}
          />

          {/* Target tooltip */}
          <div className="pointer-events-none absolute" style={{ left: "7.4%", top: "7.4%", width: "85.2%", height: "85.2%" }}>
            <div
              ref={tipRef}
              className={`absolute z-20 w-[188px] -translate-x-1/2 translate-y-4 rounded-xl border border-white/15 bg-[#0B0B14]/90 p-3 backdrop-blur-md transition-opacity duration-150 ${tip ? "opacity-100" : "opacity-0"}`}
            >
              {tip && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-[10px] tracking-[0.14em] text-[#FFD84D]">ARPA · {tip.id}</span>
                    <span className="text-[10px] text-white/50">{tip.type}</span>
                  </div>
                  <div className="mt-1 font-display text-sm font-bold text-white">{tip.label}</div>
                  <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 font-mono-tech text-[10px]">
                    {[
                      ["BRG", tip.brg],
                      ["RNG", tip.rng],
                      ["COG", tip.cog],
                      ["SOG", tip.sog],
                      ["CPA", tip.cpa],
                      ["TCPA", tip.tcpa],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between">
                        <dt className="text-white/45">{k}</dt>
                        <dd className="text-white">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              )}
            </div>
          </div>

          {/* Mode strip */}
          <div className="pointer-events-none absolute inset-x-0 top-[16%] text-center font-mono-tech text-[9px] tracking-[0.2em] text-white/45 sm:text-[10px]">
            X-BAND · HEAD UP · 6 NM
          </div>

          {/* Readout cards */}
          <div data-card-float className="absolute -left-2 top-[13%] sm:-left-8" style={{ transform: "translateZ(60px)" }}>
            <div data-card className="rounded-2xl border border-white/12 bg-[#11111F]/80 px-2.5 py-2 shadow-2xl sm:px-3.5 sm:py-2.5 shadow-black/50 backdrop-blur-md">
              <div className="font-mono-tech text-[9px] tracking-[0.18em] text-[#B9B4FF]/80">OWN SHIP</div>
              <div className="mt-1 flex items-baseline gap-3">
                <div>
                  <div className="text-[9px] text-white/45">HDG</div>
                  <span ref={hdgRef} className="font-display text-sm font-bold tabular-nums text-white sm:text-lg">335.0°</span>
                </div>
                <div>
                  <div className="text-[9px] text-white/45">SOG</div>
                  <span className="font-display text-sm font-bold tabular-nums text-white sm:text-lg">{OWN_SOG} kn</span>
                </div>
                <div className="hidden sm:block">
                  <div className="text-[9px] text-white/45">COG</div>
                  <span ref={cogRef} className="font-display text-sm font-bold tabular-nums text-white sm:text-lg">335°</span>
                </div>
              </div>
            </div>
          </div>

          <div data-card-float className="absolute -right-1 top-[50%] sm:-right-10 sm:top-[42%]" style={{ transform: "translateZ(90px)" }}>
            <div data-card className="rounded-2xl border border-[#FFD84D]/25 bg-[#11111F]/80 px-2.5 py-2 sm:px-3.5 sm:py-2.5 shadow-2xl shadow-black/50 backdrop-blur-md">
              <div className="font-mono-tech text-[9px] tracking-[0.18em] text-[#FFD84D]">NEXT WAYPOINT</div>
              <div className="mt-0.5 font-display text-xs font-bold text-white sm:text-sm">Suez Canal · Port Said</div>
              <div className="mt-1 flex gap-2 font-mono-tech text-[9px] text-white/70 sm:gap-3 sm:text-[10px]">
                <span>
                  DTG <span ref={dtgRef} className="tabular-nums text-white">312.0 NM</span>
                </span>
                <span>
                  ETA <span ref={etaRef} className="tabular-nums text-white">21h 58m</span>
                </span>
              </div>
            </div>
          </div>

          <div data-card-float className="absolute bottom-[1%] left-[11%] w-[78%]" style={{ transform: "translateZ(70px)" }}>
            <div data-card className="rounded-2xl border border-white/12 bg-[#11111F]/80 px-4 py-2.5 shadow-2xl shadow-black/50 backdrop-blur-md">
              <div className="flex items-center justify-between whitespace-nowrap font-mono-tech text-[8px] tracking-[0.1em] text-white/50 sm:text-[9px] sm:tracking-[0.16em]">
                <span>VOYAGE · 1 CONTAINER</span>
                <span className="text-[#B9B4FF]">~1 MONTH AT SEA</span>
              </div>
              {/* Positions follow the share of sea distance (HCM -> Rotterdam via Suez, roughly 9,900 NM) */}
              <div className="relative mt-2.5 h-1 rounded-full bg-white/10">
                <div className="absolute inset-y-0 left-0 w-[64%] rounded-full bg-gradient-to-r from-[#3B31DE] to-[#B9B4FF]" />
                {[0, 7, 67, 100].map((p) => (
                  <span key={p} className="absolute top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/60" style={{ left: `${p}%` }} />
                ))}
                <span className="absolute left-[64%] top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#FFD84D] shadow-[0_0_10px_#FFD84D]" />
              </div>
              <div className="relative mt-1.5 h-3.5 text-[9px] text-white/70 sm:text-[10px]">
                <span className="absolute left-0">Ho Chi Minh → Singapore</span>
                <span className="absolute left-[67%] -translate-x-1/2 text-[#FFD84D]">Suez</span>
                <span className="absolute right-0">Rotterdam</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
