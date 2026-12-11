import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const SHIP1_WIDTH = 224;
const SHIP1_HEIGHT = 100;
const SHIP2_WIDTH = 160;
const SHIP2_HEIGHT = 74;

interface FoamParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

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
        p.x += p.vx * dt;
        p.y += p.vy * dt + Math.sin(time * 2.1 + i) * 0.08;
        p.alpha -= dt * 0.28;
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

      ship2El.style.transform = `translate3d(${ship2X.toFixed(2)}px, ${(y2Center - 55).toFixed(2)}px, 0) rotate(${(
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

      ship1El.style.transform = `translate3d(${ship1X.toFixed(2)}px, ${(y1Center - 69).toFixed(2)}px, 0) rotate(${(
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
            <linearGradient id="hullShadeDistant" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="60%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#090D16" />
            </linearGradient>
            <linearGradient id="superShadeDistant" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#64748B" />
            </linearGradient>
            <radialGradient id="domeShadeDistant" cx="35%" cy="30%" r="65%">
              <stop offset="0%" stopColor="#CBD5E1" />
              <stop offset="60%" stopColor="#64748B" />
              <stop offset="100%" stopColor="#334155" />
            </radialGradient>
          </defs>

          {/* Aft Funnel (on right, facing stern) */}
          <path d="M190 30 H200 L202 48 H188 Z" fill="#1E293B" />
          <path d="M190 30 H200 L200.5 34.5 H189.5 Z" fill="#0F4C5C" />
          <ellipse cx="208" cy="23" rx="6" ry="1.8" fill="rgba(203,213,225,0.08)" />

          {/* Aft Accommodation Superstructure */}
          <path d="M168 38 H198 V66 H165 V42 Z" fill="url(#superShadeDistant)" />
          <rect x="166" y="38" width="33" height="3.5" rx="0.8" fill="#E2E8F0" />
          {/* Warm Bridge & Cabin Slits */}
          <rect x="169" y="40.5" width="7" height="1.8" rx="0.4" fill="#FDE68A" opacity="0.82" />
          <rect x="174" y="46.5" width="3" height="1.8" fill="#FEF08A" opacity="0.7" />
          <rect x="180" y="46.5" width="3" height="1.8" fill="#475569" />
          <rect x="186" y="46.5" width="3" height="1.8" fill="#475569" />

          {/* Radar Mast & Nav Light */}
          <line x1="178" y1="38" x2="178" y2="21" stroke="#94A3B8" strokeWidth="1.2" />
          <line x1="172" y1="26" x2="184" y2="26" stroke="#94A3B8" strokeWidth="1" />
          <circle cx="178" cy="20.5" r="1.2" fill="#F8FAFC" opacity="0.8" />

          {/* Cryogenic Deck Trunk & Pipework */}
          <rect x="44" y="61" width="116" height="6" fill="#334155" />

          {/* Four Iconic Moss-Type Spherical LNG Domes */}
          <circle cx="62" cy="54" r="13.5" fill="url(#domeShadeDistant)" stroke="#1E293B" strokeWidth="0.8" />
          <circle cx="92" cy="54" r="13.5" fill="url(#domeShadeDistant)" stroke="#1E293B" strokeWidth="0.8" />
          <circle cx="122" cy="54" r="13.5" fill="url(#domeShadeDistant)" stroke="#1E293B" strokeWidth="0.8" />
          <circle cx="150" cy="55" r="12.5" fill="url(#domeShadeDistant)" stroke="#1E293B" strokeWidth="0.8" />
          {/* Equatorial Skirts */}
          <rect x="48" y="62" width="115" height="4" fill="#1E293B" />

          {/* Main Vessel Hull (Bow facing Left, Stern on Right) */}
          <path
            d="M12 58 L28 66 H226 L228 79 C228 84, 224 88, 219 88 H24 C19 88, 16 83, 12 58 Z"
            fill="url(#hullShadeDistant)"
          />
          <path d="M12 58 L28 66 H226 V68 H27 L12 60 Z" fill="#94A3B8" opacity="0.38" />
          {/* Dark Antifouling Boot-Topping Waterline */}
          <path d="M21 79 H228 L225 88 H25 C21 88, 20 84, 21 79 Z" fill="#7F1D1D" />
          {/* Foremast */}
          <line x1="27" y1="62" x2="27" y2="48" stroke="#94A3B8" strokeWidth="1.1" />
          <circle cx="27" cy="47.5" r="1.2" fill="#FEF9C3" opacity="0.8" />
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
            <linearGradient id="hullShadePrimary" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="55%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#090D16" />
            </linearGradient>
            <linearGradient id="superShadePrimary" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
          </defs>

          {/* Funnel & Subtle Engine Exhaust */}
          <path d="M40 28 H51 L53 48 H38 Z" fill="#1E293B" />
          <path d="M40 28 H51 L51.6 33 H39.4 Z" fill="#7F1D1D" />
          <ellipse cx="33" cy="21" rx="7" ry="2.1" fill="rgba(203,213,225,0.1)" />
          <ellipse cx="21" cy="16" rx="10" ry="2.6" fill="rgba(203,213,225,0.06)" />

          {/* Accommodation Bridge Block */}
          <path d="M24 38 H56 V70 H20 V43 Z" fill="url(#superShadePrimary)" />
          <rect x="19" y="38" width="38" height="4" rx="0.8" fill="#F1F5F9" />
          {/* Warm Pinpoint Bridge & Porthole Lights */}
          <rect x="44" y="40.5" width="9" height="2" rx="0.5" fill="#FDE68A" opacity="0.9" />
          <rect x="28" y="47" width="3.5" height="2" fill="#475569" />
          <rect x="34" y="47" width="3.5" height="2" fill="#FEF08A" opacity="0.75" />
          <rect x="40" y="47" width="3.5" height="2" fill="#475569" />
          <rect x="46" y="47" width="3.5" height="2" fill="#475569" />
          <rect x="28" y="54" width="3.5" height="2" fill="#475569" />
          <rect x="34" y="54" width="3.5" height="2" fill="#475569" />
          <rect x="40" y="54" width="3.5" height="2" fill="#FEF08A" opacity="0.65" />
          <rect x="46" y="54" width="3.5" height="2" fill="#475569" />

          {/* Radar Mast & Navigation Beacon */}
          <line x1="46" y1="38" x2="46" y2="18" stroke="#94A3B8" strokeWidth="1.3" />
          <line x1="39" y1="24" x2="53" y2="24" stroke="#94A3B8" strokeWidth="1.2" />
          <circle cx="46" cy="17.5" r="1.4" fill="#F8FAFC" opacity="0.85" />

          {/* Weathered Marine Container Stacks */}
          <rect x="64" y="59" width="24" height="11" fill="#1E3A5F" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="64" y="48" width="24" height="11" fill="#475569" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="64" y="37" width="24" height="11" fill="#7C2D12" stroke="#0B0B14" strokeWidth="0.6" />

          <rect x="90" y="59" width="26" height="11" fill="#0F4C5C" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="90" y="48" width="26" height="11" fill="#2B5B84" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="90" y="37" width="26" height="11" fill="#64748B" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="90" y="26" width="26" height="11" fill="#1E3A5F" stroke="#0B0B14" strokeWidth="0.6" />

          <rect x="118" y="59" width="26" height="11" fill="#7F1D1D" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="118" y="48" width="26" height="11" fill="#92400E" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="118" y="37" width="26" height="11" fill="#334155" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="118" y="26" width="26" height="11" fill="#2B5B84" stroke="#0B0B14" strokeWidth="0.6" />

          <rect x="146" y="59" width="26" height="11" fill="#334155" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="146" y="48" width="26" height="11" fill="#0F4C5C" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="146" y="37" width="26" height="11" fill="#475569" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="146" y="26" width="26" height="11" fill="#7C2D12" stroke="#0B0B14" strokeWidth="0.6" />

          <rect x="174" y="59" width="24" height="11" fill="#1E3A5F" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="174" y="48" width="24" height="11" fill="#64748B" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="174" y="37" width="24" height="11" fill="#92400E" stroke="#0B0B14" strokeWidth="0.6" />

          <rect x="200" y="59" width="20" height="11" fill="#475569" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="200" y="48" width="20" height="11" fill="#2B5B84" stroke="#0B0B14" strokeWidth="0.6" />

          {/* Main Vessel Hull & Flared Bow */}
          <path
            d="M10 70 H232 L249 61 L234 90 C231 93, 227 94, 220 94 H16 C12 94, 9 89, 8 83 L10 70 Z"
            fill="url(#hullShadePrimary)"
          />
          <path d="M10 70 H232 L249 61 L247 63.5 L231 72 H10 Z" fill="#CBD5E1" opacity="0.42" />
          <path d="M10 85 H233 L228 94 H16 C12 94, 10 90, 10 85 Z" fill="#7F1D1D" />
          <line x1="230" y1="65" x2="230" y2="48" stroke="#94A3B8" strokeWidth="1.2" />
          <circle cx="230" cy="47.5" r="1.3" fill="#F8FAFC" opacity="0.8" />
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
