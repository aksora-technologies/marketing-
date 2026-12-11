import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const SHIP1_WIDTH = 270;
const SHIP1_HEIGHT = 116.5;
const SHIP2_WIDTH = 196;
const SHIP2_HEIGHT = 86.5;
// Pixel offset from ship box top to the waterline (svg waterline scaled to box)
const SHIP1_DRAFT = (86 * SHIP1_HEIGHT) / 112 - 2;
const SHIP2_DRAFT = (81.6 * SHIP2_HEIGHT) / 106 - 2;

interface FoamParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  g?: number; // gravity (spray)
  d?: number; // alpha decay per second
}

const CONTAINER_COLORS = [
  "#2B5B84", "#7C2D12", "#475569", "#0F4C5C", "#92400E", "#1E3A5F",
  "#7F1D1D", "#64748B", "#3F6212", "#B45309", "#334155", "#9A3412",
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

// Lit / unlit accommodation windows
const Windows: React.FC<{ x0: number; y0: number; cols: number; rows: number; dx: number; dy: number; w: number; seed: number }> = ({
  x0, y0, cols, rows, dx, dy, w, seed,
}) => (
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

// Natural heavy ocean swell equation (longer wavelength, realistic sea cadence)
function naturalSwell(x: number, t: number, baseH: number, amp = 1): number {
  return (
    baseH +
    Math.sin(x * 0.0052 + t * 0.9) * (7.2 * amp) +
    Math.sin(x * 0.0112 - t * 1.2) * (3.0 * amp) +
    Math.cos(x * 0.0028 + t * 0.52) * (4.0 * amp)
  );
}

export const OceanWaveBanner: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const backCanvasRef = useRef<HTMLCanvasElement>(null);
  const midCanvasRef = useRef<HTMLCanvasElement>(null);
  const frontCanvasRef = useRef<HTMLCanvasElement>(null);
  const ship1Ref = useRef<HTMLDivElement>(null);
  const ship2Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const backCanvas = backCanvasRef.current;
    const midCanvas = midCanvasRef.current;
    const frontCanvas = frontCanvasRef.current;
    const ship1El = ship1Ref.current;
    const ship2El = ship2Ref.current;
    if (!section || !backCanvas || !midCanvas || !frontCanvas || !ship1El || !ship2El) return;

    const backCtx = backCanvas.getContext("2d");
    const midCtx = midCanvas.getContext("2d");
    const frontCtx = frontCanvas.getContext("2d");
    if (!backCtx || !midCtx || !frontCtx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = section.clientWidth || window.innerWidth;
    let height = section.clientHeight || 240;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = section.clientWidth || window.innerWidth;
      height = section.clientHeight || 240;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      [backCanvas, midCanvas, frontCanvas].forEach((c) => {
        c.width = Math.floor(width * dpr);
        c.height = Math.floor(height * dpr);
        c.style.width = `${width}px`;
        c.style.height = `${height}px`;
      });
    };
    resize();

    const ship1Width = SHIP1_WIDTH;
    const ship2Width = SHIP2_WIDTH;
    let ship1X = width < 640 ? width * 0.42 : width * 0.54;
    let ship2X = width < 640 ? width * 0.06 : width * 0.16;
    let speedBoost = 1;

    const foamFront: FoamParticle[] = [];
    const foamMid: FoamParticle[] = [];

    const st = ScrollTrigger.create({
      trigger: section,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const vel = Math.abs(self.getVelocity());
        speedBoost = Math.min(2.0, 1 + vel / 1800);
      },
    });

    const drawNaturalSwell = (
      ctx: CanvasRenderingContext2D,
      t: number,
      baseY: number,
      amp: number,
      freq: number,
      speed: number,
      fillStyle: string | CanvasGradient,
      crestStroke?: string
    ) => {
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width + 10; x += 10) {
        const y =
          baseY +
          Math.sin(x * freq + t * speed) * amp +
          Math.cos(x * (freq * 1.75) - t * (speed * 1.15)) * (amp * 0.36);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();

      if (crestStroke) {
        ctx.beginPath();
        for (let x = 0; x <= width + 10; x += 10) {
          const y =
            baseY +
            Math.sin(x * freq + t * speed) * amp +
            Math.cos(x * (freq * 1.75) - t * (speed * 1.15)) * (amp * 0.36);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = crestStroke;
        ctx.lineWidth = 1.05;
        ctx.stroke();
      }
    };

    const drawFoam = (ctx: CanvasRenderingContext2D, list: FoamParticle[], dt: number, time: number) => {
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        if (p.g) p.vy += p.g * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt + (p.g ? 0 : Math.sin(time * 2.1 + i) * 0.08);
        p.alpha -= dt * (p.d ?? 0.28);
        if (p.alpha <= 0.015) {
          list.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(218, 232, 248, ${p.alpha.toFixed(2)})`;
        ctx.fill();
      }
    };

    // Deterministic specular glint seeds (moonlit reflection path on the water)
    const glints = Array.from({ length: 90 }, (_, i) => {
      const h = (n: number) => {
        const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
        return v - Math.floor(v);
      };
      return { u: h(1), v: h(2), ph: h(3) * 6.28, len: 5 + h(4) * 20, sp: 1.4 + h(5) * 2.2 };
    });

    const drawGlints = (
      ctx: CanvasRenderingContext2D,
      t: number,
      surf: (x: number) => number,
      maxDepth: number,
      strength: number
    ) => {
      const cx = width * 0.7;
      ctx.lineCap = "round";
      for (const g of glints) {
        const spread = 40 + g.v * 260;
        const x = cx + (g.u - 0.5) * spread;
        const y = surf(x) + 5 + g.v * maxDepth;
        const a = Math.pow(Math.max(0, Math.sin(t * g.sp + g.ph)), 3) * strength * (1 - g.v * 0.55);
        if (a < 0.02) continue;
        ctx.strokeStyle = `rgba(206, 226, 250, ${a.toFixed(3)})`;
        ctx.lineWidth = 1 + (1 - g.v) * 0.8;
        ctx.beginPath();
        ctx.moveTo(x - g.len * 0.5, y);
        ctx.lineTo(x + g.len * 0.5, y);
        ctx.stroke();
      }
    };

    // Moving dashed ripple lines that follow the swell below the surface
    const drawRipples = (
      ctx: CanvasRenderingContext2D,
      t: number,
      surf: (x: number) => number,
      rows: number,
      gap: number,
      alpha: number
    ) => {
      for (let k = 1; k <= rows; k++) {
        ctx.beginPath();
        for (let x = 0; x <= width + 10; x += 12) {
          const y = surf(x) + k * gap + Math.sin(x * 0.012 + t * 0.8 + k) * 1.2;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.setLineDash([10 + k * 5, 22 + k * 9]);
        ctx.lineDashOffset = -t * (14 + k * 7) * (k % 2 ? 1 : -1);
        ctx.strokeStyle = `rgba(160, 196, 232, ${(alpha / (1 + k * 0.35)).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.setLineDash([]);
    };

    // Bright foam patches riding on the wave crests
    const drawCrestFoam = (
      ctx: CanvasRenderingContext2D,
      t: number,
      surf: (x: number) => number,
      strength: number
    ) => {
      ctx.lineCap = "round";
      for (let x = 0; x < width; x += 8) {
        const a = Math.pow(Math.max(0, Math.sin(x * 0.021 - t * 1.25 + Math.sin(x * 0.007) * 3)), 7) * strength;
        if (a < 0.03) continue;
        ctx.strokeStyle = `rgba(236, 245, 255, ${a.toFixed(3)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x, surf(x) + 0.5);
        ctx.lineTo(x + 8, surf(x + 8) + 0.5);
        ctx.stroke();
      }
    };

    let rafId = 0;
    let time = 0;
    let lastTs = performance.now();

    const renderFrame = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      speedBoost += (1 - speedBoost) * 0.04;
      time += dt * speedBoost;

      // Dual TSS shipping lanes: Ship 1 cruises Left -> Right closer; Ship 2 cruises Right -> Left further out
      if (!prefersReduced) {
        ship1X += dt * 28 * speedBoost;
        if (ship1X > width + 36) {
          ship1X = -ship1Width - 36;
          foamFront.length = 0;
        }

        ship2X -= dt * 19 * speedBoost;
        if (ship2X < -ship2Width - 36) {
          ship2X = width + 36;
          foamMid.length = 0;
        }
      }

      // ---- SHIP 2 PHYSICS (Distant LNG Carrier on Mid-Horizon Plane) ----
      const midWaterline = height * 0.5;
      const ship2LeftX = ship2X + ship2Width * 0.16; // bow on left
      const ship2RightX = ship2X + ship2Width * 0.84; // stern on right
      const y2Left = naturalSwell(ship2LeftX, time + 1.5, midWaterline, 0.62);
      const y2Right = naturalSwell(ship2RightX, time + 1.5, midWaterline, 0.62);
      const y2Center = (y2Left + y2Right) * 0.5;
      const pitch2Rad = Math.atan2(y2Right - y2Left, ship2RightX - ship2LeftX);

      ship2El.style.transform = `translate3d(${ship2X.toFixed(2)}px, ${(y2Center - SHIP2_DRAFT).toFixed(2)}px, 0) rotate(${(
        (pitch2Rad * 180) /
        Math.PI
      ).toFixed(2)}deg)`;

      // ---- SHIP 1 PHYSICS (Foreground Container Vessel on Main Plane) ----
      const mainWaterline = height * 0.59;
      const ship1SternX = ship1X + ship1Width * 0.16; // stern on left
      const ship1BowX = ship1X + ship1Width * 0.84; // bow on right
      const y1Stern = naturalSwell(ship1SternX, time, mainWaterline, 0.82);
      const y1Bow = naturalSwell(ship1BowX, time, mainWaterline, 0.82);
      const y1Center = (y1Stern + y1Bow) * 0.5;
      const pitch1Rad = Math.atan2(y1Bow - y1Stern, ship1BowX - ship1SternX);

      ship1El.style.transform = `translate3d(${ship1X.toFixed(2)}px, ${(y1Center - SHIP1_DRAFT).toFixed(2)}px, 0) rotate(${(
        (pitch1Rad * 180) /
        Math.PI
      ).toFixed(2)}deg)`;

      // Wake particles for Ship 1 (stern left, bow right) and Ship 2 (stern right, bow left)
      if (!prefersReduced) {
        if (Math.random() < 0.58) {
          foamFront.push({
            x: ship1SternX - 4 + Math.random() * 12,
            y: y1Stern + 2 + Math.random() * 3,
            vx: -14 - Math.random() * 14,
            vy: (Math.random() - 0.5) * 3.5,
            r: 0.9 + Math.random() * 1.6,
            alpha: 0.22 + Math.random() * 0.18,
          });
        }
        // Broad persistent wake streaks trailing the stern
        if (Math.random() < 0.5) {
          foamFront.push({
            x: ship1SternX - 8,
            y: y1Stern + 3 + Math.random() * 7,
            vx: -10 - Math.random() * 8,
            vy: (Math.random() - 0.5) * 1.2,
            r: 1.6 + Math.random() * 2.2,
            alpha: 0.12 + Math.random() * 0.1,
            d: 0.09,
          });
        }
        // Bow spray thrown up and falling back under gravity
        if (Math.random() < 0.55) {
          foamFront.push({
            x: ship1BowX + 4,
            y: y1Bow + 2,
            vx: 4 + Math.random() * 16,
            vy: -(9 + Math.random() * 16),
            r: 0.6 + Math.random() * 1.3,
            alpha: 0.5,
            g: 46,
            d: 0.55,
          });
        }
        if (Math.random() < 0.28) {
          foamFront.push({
            x: ship1BowX + 1,
            y: y1Bow + 1,
            vx: -7 - Math.random() * 8,
            vy: -1.5 - Math.random() * 3,
            r: 0.8 + Math.random() * 1.2,
            alpha: 0.2,
          });
        }
        if (Math.random() < 0.3) {
          foamMid.push({
            x: ship2LeftX - 3,
            y: y2Left + 2,
            vx: -(3 + Math.random() * 9),
            vy: -(6 + Math.random() * 10),
            r: 0.5 + Math.random() * 1,
            alpha: 0.38,
            g: 38,
            d: 0.6,
          });
        }
        if (Math.random() < 0.42) {
          foamMid.push({
            x: ship2RightX + 2 - Math.random() * 10,
            y: y2Right + 1 + Math.random() * 2.5,
            vx: 10 + Math.random() * 10,
            vy: (Math.random() - 0.5) * 2.5,
            r: 0.7 + Math.random() * 1.1,
            alpha: 0.16 + Math.random() * 0.14,
          });
        }
      }

      // ---- LAYER 1: BACK OCEAN (Horizon behind Ship 2) ----
      backCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      backCtx.clearRect(0, 0, width, height);

      const farGrad = backCtx.createLinearGradient(0, height * 0.4, 0, height);
      farGrad.addColorStop(0, "#0F1B2E");
      farGrad.addColorStop(0.65, "#0B0F1C");
      farGrad.addColorStop(1, "#0B0B14");
      drawNaturalSwell(
        backCtx,
        time,
        height * 0.43,
        3.8,
        0.0044,
        0.52,
        farGrad,
        "rgba(180, 204, 232, 0.08)"
      );

      // Soft hull water reflection under Ship 2
      const refl2 = backCtx.createRadialGradient(
        ship2X + ship2Width * 0.5,
        y2Center + 8,
        3,
        ship2X + ship2Width * 0.5,
        y2Center + 8,
        ship2Width * 0.46
      );
      refl2.addColorStop(0, "rgba(175, 202, 232, 0.08)");
      refl2.addColorStop(1, "rgba(11, 11, 20, 0)");
      backCtx.fillStyle = refl2;
      backCtx.fillRect(ship2X - 8, y2Center - 4, ship2Width + 16, 36);

      // ---- LAYER 2: MID OCEAN (Slices Ship 2's lower hull, sits behind Ship 1) ----
      midCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      midCtx.clearRect(0, 0, width, height);

      const midGrad = midCtx.createLinearGradient(0, midWaterline - 4, 0, height);
      midGrad.addColorStop(0, "rgba(21, 40, 66, 0.92)");
      midGrad.addColorStop(0.5, "rgba(12, 20, 34, 0.97)");
      midGrad.addColorStop(1, "#0B0B14");
      midCtx.beginPath();
      midCtx.moveTo(0, height);
      for (let x = 0; x <= width + 10; x += 10) {
        midCtx.lineTo(x, naturalSwell(x, time + 1.5, midWaterline + 2, 0.65));
      }
      midCtx.lineTo(width, height);
      midCtx.closePath();
      midCtx.fillStyle = midGrad;
      midCtx.fill();

      midCtx.beginPath();
      for (let x = 0; x <= width + 10; x += 10) {
        const y = naturalSwell(x, time + 1.5, midWaterline + 2, 0.65);
        if (x === 0) midCtx.moveTo(x, y);
        else midCtx.lineTo(x, y);
      }
      midCtx.strokeStyle = "rgba(196, 218, 242, 0.14)";
      midCtx.lineWidth = 1.0;
      midCtx.stroke();

      const midSurf = (x: number) => naturalSwell(x, time + 1.5, midWaterline + 2, 0.65);
      drawRipples(midCtx, time, midSurf, 3, 8, 0.1);
      drawGlints(midCtx, time, midSurf, 34, 0.32);
      drawCrestFoam(midCtx, time + 1.5, midSurf, 0.3);

      // Warm cabin-light & cool deck reflections shimmering below the LNG carrier
      for (let j = 0; j < 6; j++) {
        const rx = ship2X + (170 + j * 5) * (SHIP2_WIDTH / 240) + Math.sin(time * 2.6 + j) * 1.2;
        midCtx.fillStyle = `rgba(253, 224, 130, ${(0.05 + (j % 3) * 0.02).toFixed(3)})`;
        for (let k = 0; k < 6; k++) {
          const yy = y2Center + 12 + k * 5 + Math.sin(time * 3 + k + j) * 0.8;
          midCtx.fillRect(rx - 1, yy, 1.6, 2.4 - k * 0.25);
        }
      }

      drawFoam(midCtx, foamMid, dt, time);

      // Soft hull water reflection under Ship 1
      const refl1 = midCtx.createRadialGradient(
        ship1X + ship1Width * 0.5,
        y1Center + 12,
        4,
        ship1X + ship1Width * 0.5,
        y1Center + 12,
        ship1Width * 0.48
      );
      refl1.addColorStop(0, "rgba(180, 208, 238, 0.1)");
      refl1.addColorStop(1, "rgba(11, 11, 20, 0)");
      midCtx.fillStyle = refl1;
      midCtx.fillRect(ship1X - 10, y1Center - 4, ship1Width + 20, 44);

      // ---- LAYER 3: FRONT OCEAN (Slices Ship 1's lower hull, dissolves smoothly into #0B0B14) ----
      frontCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      frontCtx.clearRect(0, 0, width, height);

      const mainGrad = frontCtx.createLinearGradient(0, mainWaterline, 0, height);
      mainGrad.addColorStop(0, "rgba(22, 42, 70, 0.88)");
      mainGrad.addColorStop(0.42, "rgba(13, 21, 36, 0.96)");
      mainGrad.addColorStop(1, "#0B0B14");

      frontCtx.beginPath();
      frontCtx.moveTo(0, height);
      for (let x = 0; x <= width + 10; x += 10) {
        frontCtx.lineTo(x, naturalSwell(x, time, mainWaterline + 2, 0.85));
      }
      frontCtx.lineTo(width, height);
      frontCtx.closePath();
      frontCtx.fillStyle = mainGrad;
      frontCtx.fill();

      frontCtx.beginPath();
      for (let x = 0; x <= width + 10; x += 10) {
        const y = naturalSwell(x, time, mainWaterline + 2, 0.85);
        if (x === 0) frontCtx.moveTo(x, y);
        else frontCtx.lineTo(x, y);
      }
      frontCtx.strokeStyle = "rgba(214, 229, 248, 0.21)";
      frontCtx.lineWidth = 1.15;
      frontCtx.stroke();

      const frontSurf = (x: number) => naturalSwell(x, time, mainWaterline + 2, 0.85);
      drawRipples(frontCtx, time, frontSurf, 4, 9, 0.13);
      drawGlints(frontCtx, time, frontSurf, 62, 0.42);
      drawCrestFoam(frontCtx, time, frontSurf, 0.55);

      // Wavering bridge-window & masthead reflections below the container ship
      for (let j = 0; j < 8; j++) {
        const rx = ship1X + (27 + j * 3.6) * (SHIP1_WIDTH / 260) + Math.sin(time * 2.4 + j * 1.3) * 1.5;
        for (let k = 0; k < 8; k++) {
          const yy = y1Center + 17 + k * 5.2 + Math.sin(time * 3.1 + k * 0.8 + j) * 1.1;
          const al = (0.11 - k * 0.012) * (j % 2 ? 0.7 : 1);
          if (al <= 0) continue;
          frontCtx.fillStyle = `rgba(253, 224, 130, ${al.toFixed(3)})`;
          frontCtx.fillRect(rx - 1, yy, 1.8, 2.6);
        }
      }
      // Soft dark hull shadow on the water
      const hullShadow = frontCtx.createLinearGradient(0, y1Center + 14, 0, y1Center + 36);
      hullShadow.addColorStop(0, "rgba(4, 8, 16, 0.5)");
      hullShadow.addColorStop(1, "rgba(4, 8, 16, 0)");
      frontCtx.fillStyle = hullShadow;
      frontCtx.fillRect(ship1X + 14, y1Center + 14, ship1Width - 18, 22);

      const foreGrad = frontCtx.createLinearGradient(0, height * 0.7, 0, height);
      foreGrad.addColorStop(0, "rgba(14, 25, 44, 0.92)");
      foreGrad.addColorStop(0.62, "#0B0B14");
      foreGrad.addColorStop(1, "#0B0B14");
      drawNaturalSwell(
        frontCtx,
        time + 3.1,
        height * 0.72,
        6.4,
        0.0076,
        1.15,
        foreGrad,
        "rgba(165, 195, 230, 0.09)"
      );

      drawFoam(frontCtx, foamFront, dt, time);

      if (!prefersReduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    if (prefersReduced) {
      renderFrame(performance.now());
    } else {
      rafId = requestAnimationFrame(renderFrame);
    }

    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(rafId);
      st.kill();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Ocean swells with two sailing maritime vessels"
      className="relative h-[210px] sm:h-[248px] w-full overflow-hidden bg-[#0B0B14] select-none"
    >
      {/* Centered Balanced Night Horizon Glow (Identical Fade Left & Right, Zero Side Bias) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(66% 58% at 50% 47%, rgba(28, 52, 86, 0.34), transparent 72%)",
        }}
      />

      {/* Layer 1: Back Horizon Ocean */}
      <canvas
        ref={backCanvasRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-10"
      />

      {/* SHIP 2 (Distant Inbound Moss-Dome LNG Carrier, Right -> Left) */}
      <div
        ref={ship2Ref}
        aria-hidden="true"
        className="absolute top-0 left-0 z-[15] pointer-events-none will-change-transform origin-center opacity-90"
        style={{ width: SHIP2_WIDTH, height: SHIP2_HEIGHT }}
      >
        <svg viewBox="0 0 240 106" className="w-full h-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]">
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

          {/* Funnel with ENTNT indigo band */}
          <path d="M196 20 H210 L212 38 H194 Z" fill="#1E293B" />
          <path d="M196 24 H210.6 L211 29 H195.4 Z" fill="#3B31DE" />
          <rect x="195.6" y="26" width="15" height="1.2" fill="#F8FAFC" opacity="0.85" />
          <rect x="195" y="19" width="16" height="2.2" rx="0.6" fill="#0B0F1A" />
          <ellipse cx="214" cy="14" rx="7" ry="1.9" fill="rgba(203,213,225,0.09)" />

          {/* Accommodation block: 5 decks */}
          <path d="M170 38 H204 V66 H168 V42 Z" fill="url(#lngSuper)" />
          <rect x="168" y="33" width="38" height="4" rx="0.8" fill="#F1F5F9" />
          <rect x="172" y="29" width="27" height="4.2" rx="0.8" fill="#E2E8F0" />
          {/* Wheelhouse windows (continuous warm strip with mullions) */}
          <rect x="173" y="30.4" width="25" height="1.9" fill="#FDE68A" opacity="0.92" />
          {[176, 180, 184, 188, 192, 196].map((x) => (
            <line key={x} x1={x} y1="30.4" x2={x} y2="32.3" stroke="#475569" strokeWidth="0.5" />
          ))}
          <Windows x0={172} y0={40} cols={8} rows={4} dx={3.7} dy={5.6} w={2.4} seed={2} />
          <rect x="171" y="38" width="33" height="0.7" fill="#fff" opacity="0.35" />
          {/* Lifeboats */}
          <rect x="172" y="60" width="9" height="3" rx="1.4" fill="#EA580C" />
          <rect x="184" y="60" width="9" height="3" rx="1.4" fill="#EA580C" />

          {/* Mast, radar & lights */}
          <line x1="185" y1="29" x2="185" y2="10" stroke="#94A3B8" strokeWidth="1.1" />
          <line x1="179" y1="16" x2="191" y2="16" stroke="#94A3B8" strokeWidth="0.9" />
          <rect x="181" y="11.5" width="8" height="1.6" rx="0.6" fill="#CBD5E1" />
          <circle cx="185" cy="9.5" r="1.3" fill="#F8FAFC">
            <animate attributeName="opacity" values="0.95;0.25;0.95" dur="2.2s" repeatCount="indefinite" />
          </circle>

          {/* Raised cryogenic pipe-rack catwalk */}
          <rect x="40" y="60" width="126" height="2.6" fill="#475569" />
          <line x1="40" y1="58.6" x2="166" y2="58.6" stroke="#94A3B8" strokeWidth="0.6" opacity="0.7" />
          {Array.from({ length: 22 }).map((_, i) => (
            <line key={i} x1={42 + i * 5.7} y1="58.6" x2={42 + i * 5.7} y2="66" stroke="#64748B" strokeWidth="0.6" />
          ))}

          {/* Four Moss spherical LNG tanks on cylindrical skirts */}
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

          {/* Hull (bow on left) */}
          <path
            d="M8 54 L14 66 H226 C230 66 232 68 232 72 L231 84 C230 88 226 88 222 88 H30 C24 88 18 86 14 80 C11 74 9 64 8 54 Z"
            fill="url(#lngHull)"
          />
          {/* Gunwale highlight + bulwark rail */}
          <path d="M8 54 L14 66 H228 V67.6 H13 L7 54.8 Z" fill="#CBD5E1" opacity="0.5" />
          <line x1="22" y1="63" x2="42" y2="63" stroke="#94A3B8" strokeWidth="0.6" />
          {Array.from({ length: 5 }).map((_, i) => (
            <line key={i} x1={22 + i * 5} y1="63" x2={22 + i * 5} y2="66" stroke="#94A3B8" strokeWidth="0.5" />
          ))}
          {/* Plating seams */}
          {Array.from({ length: 11 }).map((_, i) => (
            <line key={i} x1={36 + i * 17.5} y1="67" x2={36 + i * 17.5} y2="82" stroke="#fff" strokeWidth="0.4" opacity="0.07" />
          ))}
          <line x1="16" y1="74.5" x2="230" y2="74.5" stroke="#fff" strokeWidth="0.4" opacity="0.08" />
          {/* Hull name */}
          <text x="96" y="73.5" fill="#E2E8F0" opacity="0.85" fontSize="5.6" fontWeight="700" letterSpacing="1.6" fontFamily="Plus Jakarta Sans, sans-serif">
            ENTNT LNG
          </text>
          {/* Anti-fouling boot-top */}
          <path d="M16 80 H231 L230 84 C229 88 226 88 222 88 H30 C24 88 19 86 16 80 Z" fill="#7F1D1D" />
          <rect x="16" y="79" width="215" height="1.2" fill="#E2E8F0" opacity="0.65" />
          {/* Draft marks at bow */}
          {[68, 72, 76].map((y) => (
            <line key={y} x1="13" y1={y} x2={16} y2={y} stroke="#F8FAFC" strokeWidth="0.7" opacity="0.8" />
          ))}
          {/* Foremast + mooring winch + anchor */}
          <line x1="26" y1="64" x2="26" y2="46" stroke="#94A3B8" strokeWidth="1" />
          <line x1="22" y1="51" x2="30" y2="51" stroke="#94A3B8" strokeWidth="0.8" />
          <circle cx="26" cy="45.4" r="1.1" fill="#FEF9C3">
            <animate attributeName="opacity" values="0.9;0.3;0.9" dur="3s" repeatCount="indefinite" />
          </circle>
          <rect x="30" y="62" width="7" height="3.6" rx="1" fill="#475569" />
          <circle cx="12.6" cy="70.5" r="1.1" fill="#0B0F1A" />
          {/* Stern lamp */}
          <circle cx="231" cy="64" r="0.9" fill="#FEF9C3" opacity="0.9" />
        </svg>
      </div>

      {/* Layer 2: Mid Ocean Swell (cuts cleanly across Ship 2 hull) */}
      <canvas
        ref={midCanvasRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-20"
      />

      {/* SHIP 1 (Foreground Outbound Container Vessel, Left -> Right) */}
      <div
        ref={ship1Ref}
        aria-hidden="true"
        className="absolute top-0 left-0 z-[25] pointer-events-none will-change-transform origin-center"
        style={{ width: SHIP1_WIDTH, height: SHIP1_HEIGHT }}
      >
        <svg viewBox="0 0 260 112" className="w-full h-full drop-shadow-[0_8px_16px_rgba(0,0,0,0.72)]">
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
            <linearGradient id="contNight" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#CFE0FF" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#050810" stopOpacity="0.4" />
            </linearGradient>
            {/* Corrugated container side: ribs + top highlight + bottom shade */}
            <pattern id="contCorr" patternUnits="objectBoundingBox" width="0.16667" height="1">
              <rect x="0" y="0" width="0.7" height="5.4" fill="#000" opacity="0.2" />
              <rect x="0" y="0" width="2" height="0.6" fill="#fff" opacity="0.22" />
              <rect x="0" y="4.9" width="2" height="0.5" fill="#000" opacity="0.3" />
            </pattern>
          </defs>

          {/* Funnel with ENTNT indigo band & soft exhaust */}
          <path d="M36 22 H51 L53 42 H34 Z" fill="#1E293B" />
          <path d="M36.6 27 H51.6 L52 32.5 H36 Z" fill="#3B31DE" />
          <rect x="36.3" y="29.2" width="15.4" height="1.2" fill="#F8FAFC" opacity="0.85" />
          <rect x="35.5" y="21" width="16.5" height="2.4" rx="0.6" fill="#0B0F1A" />
          <ellipse cx="30" cy="15" rx="8" ry="2.2" fill="rgba(203,213,225,0.1)" />
          <ellipse cx="18" cy="10" rx="11" ry="2.6" fill="rgba(203,213,225,0.06)" />

          {/* Accommodation tower: 5 decks, wings, lifeboats */}
          <path d="M22 40 H58 V70 H18 V45 Z" fill="url(#cargoSuper)" />
          <rect x="16" y="35.5" width="44" height="4.4" rx="0.8" fill="#F8FAFC" />
          <rect x="20" y="31" width="34" height="4.6" rx="0.8" fill="#E2E8F0" />
          {/* Wheelhouse glazing with mullions */}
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

          {/* Mast, radar bar, nav beacons */}
          <line x1="40" y1="31" x2="40" y2="9" stroke="#94A3B8" strokeWidth="1.2" />
          <line x1="33" y1="17" x2="47" y2="17" stroke="#94A3B8" strokeWidth="1" />
          <rect x="35" y="11.5" width="10" height="1.8" rx="0.8" fill="#CBD5E1" />
          <circle cx="40" cy="8" r="1.5" fill="#F8FAFC">
            <animate attributeName="opacity" values="0.95;0.25;0.95" dur="2s" repeatCount="indefinite" />
          </circle>

          {/* Hatch base + container stacks */}
          <rect x="62" y="68.4" width="156" height="2" fill="#0B1220" />
          <ContainerStacks />

          {/* Hull with raked bow */}
          <path
            d="M9 70 H233 C241 69 248 64 256 55 L252 66 C249 78 242 90 228 94 H20 C13 94 9 90 9 84 Z"
            fill="url(#cargoHull)"
          />
          {/* Gunwale highlight */}
          <path d="M9 69.5 H233 C241 68.5 248 63.5 256 54.5 L255 57 C247 65 240 70.4 233 71.4 H9 Z" fill="#CBD5E1" opacity="0.5" />
          {/* Bulwark rail with stanchions */}
          <line x1="62" y1="66.6" x2="218" y2="66.6" stroke="#94A3B8" strokeWidth="0.5" opacity="0.5" />
          {/* Forecastle deck, winches, bow mast */}
          <rect x="218" y="63" width="22" height="6.6" fill="#1F2D44" />
          <rect x="218" y="62.4" width="22" height="1" fill="#94A3B8" opacity="0.6" />
          <rect x="224" y="59.4" width="6" height="3.6" rx="1" fill="#475569" />
          <rect x="232" y="59.4" width="4" height="3.6" rx="1" fill="#475569" />
          <line x1="244" y1="64" x2="244" y2="50" stroke="#94A3B8" strokeWidth="1" />
          <circle cx="244" cy="49.4" r="1.1" fill="#FEF9C3" opacity="0.9" />
          {/* Plating seams */}
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1={26 + i * 18} y1="71" x2={26 + i * 18} y2="86" stroke="#fff" strokeWidth="0.4" opacity="0.07" />
          ))}
          <line x1="12" y1="78" x2="248" y2="78" stroke="#fff" strokeWidth="0.4" opacity="0.08" />
          {/* Hull name */}
          <text x="104" y="77.5" fill="#F1F5F9" opacity="0.88" fontSize="7.2" fontWeight="800" letterSpacing="2.4" fontFamily="Plus Jakarta Sans, sans-serif">
            ENTNT
          </text>
          {/* Bow anchor + hawse pipe */}
          <circle cx="243" cy="73" r="1.5" fill="#05080F" />
          <path d="M243 74.5 V78 M241.2 78 H244.8" stroke="#475569" strokeWidth="0.8" fill="none" />
          {/* Anti-fouling boot-top with waterline stripe */}
          <path d="M11 86 H244 L242 90 C238 93 233 94 228 94 H20 C13 94 10 91 10 86 Z" fill="#7F1D1D" />
          <rect x="11" y="85" width="233" height="1.3" fill="#E2E8F0" opacity="0.6" />
          {/* Draft marks */}
          {[72, 76, 80, 84].map((y) => (
            <line key={y} x1="244.6" y1={y} x2="248" y2={y - 2} stroke="#F8FAFC" strokeWidth="0.7" opacity="0.8" />
          ))}
          {/* Stern mooring deck + stern lamp */}
          <rect x="9" y="66" width="10" height="4" fill="#1F2D44" />
          <circle cx="10.5" cy="65" r="0.9" fill="#FEF9C3" opacity="0.9" />
        </svg>
      </div>

      {/* Layer 3: Front Ocean Swells & Wake (cuts cleanly across Ship 1 hull) */}
      <canvas
        ref={frontCanvasRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-30"
      />

      {/* 4-Side Multi-Stop Edge Feathers -> Pure #0B0B14 on Top, Bottom, Left & Right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-20 z-40"
        style={{
          background:
            "linear-gradient(to bottom, #0B0B14 0%, rgba(11,11,20,0.92) 22%, rgba(11,11,20,0.48) 58%, transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-24 z-40"
        style={{
          background:
            "linear-gradient(to top, #0B0B14 0%, rgba(11,11,20,0.94) 24%, rgba(11,11,20,0.5) 60%, transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 bottom-0 left-0 w-24 sm:w-44 z-40"
        style={{
          background:
            "linear-gradient(to right, #0B0B14 0%, rgba(11,11,20,0.85) 28%, rgba(11,11,20,0.35) 64%, transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 bottom-0 right-0 w-24 sm:w-44 z-40"
        style={{
          background:
            "linear-gradient(to left, #0B0B14 0%, rgba(11,11,20,0.85) 28%, rgba(11,11,20,0.35) 64%, transparent 100%)",
        }}
      />
    </section>
  );
};
