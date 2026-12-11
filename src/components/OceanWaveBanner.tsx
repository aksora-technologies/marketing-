import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface FoamParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

// Compute compound ocean swell Y at coordinate x and time t
function waveHeight(x: number, t: number, baseH: number, ampScale = 1): number {
  return (
    baseH +
    Math.sin(x * 0.0085 + t * 1.45) * (9 * ampScale) +
    Math.sin(x * 0.019 - t * 2.1) * (4.5 * ampScale) +
    Math.cos(x * 0.0042 + t * 0.85) * (5 * ampScale)
  );
}

export const OceanWaveBanner: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const backCanvasRef = useRef<HTMLCanvasElement>(null);
  const frontCanvasRef = useRef<HTMLCanvasElement>(null);
  const shipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const backCanvas = backCanvasRef.current;
    const frontCanvas = frontCanvasRef.current;
    const shipEl = shipRef.current;
    if (!section || !backCanvas || !frontCanvas || !shipEl) return;

    const backCtx = backCanvas.getContext("2d");
    const frontCtx = frontCanvas.getContext("2d");
    if (!backCtx || !frontCtx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = section.clientWidth || window.innerWidth;
    let height = section.clientHeight || 196;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = section.clientWidth || window.innerWidth;
      height = section.clientHeight || 196;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      [backCanvas, frontCanvas].forEach((c) => {
        c.width = Math.floor(width * dpr);
        c.height = Math.floor(height * dpr);
        c.style.width = `${width}px`;
        c.style.height = `${height}px`;
      });
    };
    resize();

    // Ship state & wake foam particles
    let shipX = width * 0.18;
    let speedBoost = 1;
    const shipWidth = 176;
    const foam: FoamParticle[] = [];

    // GSAP ScrollTrigger subtly boosts vessel speed on scroll
    const st = ScrollTrigger.create({
      trigger: section,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const vel = Math.abs(self.getVelocity());
        speedBoost = Math.min(2.6, 1 + vel / 1400);
      },
    });

    const drawWaveLayer = (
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
      for (let x = 0; x <= width + 12; x += 12) {
        const y =
          baseY +
          Math.sin(x * freq + t * speed) * amp +
          Math.cos(x * (freq * 1.9) - t * (speed * 1.35)) * (amp * 0.42);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();

      if (crestStroke) {
        ctx.beginPath();
        for (let x = 0; x <= width + 12; x += 12) {
          const y =
            baseY +
            Math.sin(x * freq + t * speed) * amp +
            Math.cos(x * (freq * 1.9) - t * (speed * 1.35)) * (amp * 0.42);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = crestStroke;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }
    };

    let rafId = 0;
    let time = 0;
    let lastTs = performance.now();

    const renderFrame = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      speedBoost += (1 - speedBoost) * 0.05;
      time += dt * speedBoost;

      // Advance ship horizontally across viewport smoothly
      if (!prefersReduced) {
        shipX += dt * 44 * speedBoost;
        if (shipX > width + shipWidth * 0.7) {
          shipX = -shipWidth * 1.1;
          foam.length = 0;
        }
      }

      const waterlineBase = height * 0.57;
      // Sample exact wave elevation at bow and stern for authentic buoyancy pitch
      const bowX = shipX + shipWidth * 0.82;
      const sternX = shipX + shipWidth * 0.16;
      const yBow = waveHeight(bowX, time, waterlineBase, 0.9);
      const yStern = waveHeight(sternX, time, waterlineBase, 0.9);
      const yCenter = (yBow + yStern) * 0.5;
      const pitchRad = Math.atan2(yBow - yStern, bowX - sternX);

      // Position ship smoothly in DOM (sandwiched between back ocean and front crest)
      shipEl.style.transform = `translate3d(${shipX.toFixed(2)}px, ${(yCenter - 66).toFixed(2)}px, 0) rotate(${(
        (pitchRad * 180) /
        Math.PI
      ).toFixed(2)}deg)`;

      // Spawn realistic stern & bow foam spray particles
      if (!prefersReduced && Math.random() < 0.75) {
        foam.push({
          x: sternX - 6 + Math.random() * 14,
          y: yStern + 2 + Math.random() * 5,
          vx: -18 - Math.random() * 24,
          vy: (Math.random() - 0.5) * 8,
          r: 1.2 + Math.random() * 2.2,
          alpha: 0.55 + Math.random() * 0.3,
        });
        if (Math.random() < 0.45) {
          foam.push({
            x: bowX + 2,
            y: yBow + 1,
            vx: -8 - Math.random() * 12,
            vy: -5 - Math.random() * 8,
            r: 1 + Math.random() * 1.6,
            alpha: 0.45,
          });
        }
      }

      // ---- BACK OCEAN CANVAS ----
      backCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      backCtx.clearRect(0, 0, width, height);

      // Distant subtle swell #1
      drawWaveLayer(
        backCtx,
        time,
        height * 0.44,
        5.5,
        0.006,
        0.75,
        "#13132B",
        "rgba(185, 180, 255, 0.12)"
      );

      // Mid ocean swell #2
      const midGrad = backCtx.createLinearGradient(0, height * 0.46, 0, height);
      midGrad.addColorStop(0, "#1D1A68");
      midGrad.addColorStop(1, "#0B0B14");
      drawWaveLayer(
        backCtx,
        time + 1.4,
        height * 0.51,
        7.5,
        0.008,
        1.15,
        midGrad,
        "rgba(185, 180, 255, 0.2)"
      );

      // ---- FRONT OCEAN CANVAS (sits in front of lower hull + renders sea foam wake) ----
      frontCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      frontCtx.clearRect(0, 0, width, height);

      // Main waterline swell cutting across the ship hull
      const mainGrad = frontCtx.createLinearGradient(0, waterlineBase, 0, height);
      mainGrad.addColorStop(0, "rgba(59, 49, 222, 0.42)");
      mainGrad.addColorStop(0.28, "rgba(21, 21, 48, 0.88)");
      mainGrad.addColorStop(1, "#0B0B14");

      frontCtx.beginPath();
      frontCtx.moveTo(0, height);
      for (let x = 0; x <= width + 10; x += 10) {
        frontCtx.lineTo(x, waveHeight(x, time, waterlineBase + 3, 0.95));
      }
      frontCtx.lineTo(width, height);
      frontCtx.closePath();
      frontCtx.fillStyle = mainGrad;
      frontCtx.fill();

      // Subtle translucent sea-foam crest line
      frontCtx.beginPath();
      for (let x = 0; x <= width + 10; x += 10) {
        const y = waveHeight(x, time, waterlineBase + 3, 0.95);
        if (x === 0) frontCtx.moveTo(x, y);
        else frontCtx.lineTo(x, y);
      }
      frontCtx.strokeStyle = "rgba(185, 180, 255, 0.45)";
      frontCtx.lineWidth = 1.5;
      frontCtx.stroke();

      // Foreground deep obsidian wave trough
      drawWaveLayer(
        frontCtx,
        time + 2.8,
        height * 0.72,
        8.5,
        0.0095,
        1.7,
        "#0B0B14",
        "rgba(59, 49, 222, 0.38)"
      );

      // Update and render stern & bow wake foam bubbles
      for (let i = foam.length - 1; i >= 0; i--) {
        const p = foam[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt + Math.sin(time * 3 + i) * 0.15;
        p.alpha -= dt * 0.36;
        if (p.alpha <= 0.02) {
          foam.splice(i, 1);
          continue;
        }
        frontCtx.beginPath();
        frontCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        frontCtx.fillStyle = `rgba(235, 240, 255, ${p.alpha.toFixed(2)})`;
        frontCtx.fill();
      }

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
      aria-label="Animated ocean waves and sailing vessel"
      className="relative h-[180px] sm:h-[210px] w-full overflow-hidden bg-gradient-to-b from-[#0B0B14] via-[#12122A] to-[#0B0B14] border-y border-[#2A2A40]/70 select-none"
    >
      {/* Horizon Ambient Moonlight Shimmer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(45% 90% at 72% 28%, rgba(185, 180, 255, 0.14), transparent 70%), radial-gradient(35% 70% at 28% 35%, rgba(59, 49, 222, 0.2), transparent 75%)",
        }}
      />

      {/* Back Ocean Swell Canvas */}
      <canvas
        ref={backCanvasRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-10"
      />

      {/* Detailed Gliding Container Ship (Physics-Driven Pitch & Heave on Real Wave Height) */}
      <div
        ref={shipRef}
        aria-hidden="true"
        className="absolute top-0 left-0 z-20 pointer-events-none will-change-transform origin-center"
        style={{ width: 176, height: 86 }}
      >
        <svg viewBox="0 0 220 105" className="w-full h-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)]">
          {/* Funnel & Exhaust */}
          <rect x="34" y="24" width="11" height="20" rx="2" fill="#1F2937" />
          <rect x="34" y="24" width="11" height="5" rx="1" fill="#3B31DE" />
          <ellipse cx="32" cy="18" rx="6" ry="2.5" fill="rgba(185,180,255,0.22)" />
          <ellipse cx="22" cy="13" rx="8" ry="3" fill="rgba(185,180,255,0.14)" />

          {/* Bridge Superstructure & Lit Cabin Windows */}
          <path d="M24 34 H50 V66 H20 V40 Z" fill="#F4F3EE" />
          <rect x="18" y="34" width="34" height="5" rx="1" fill="#E2E8F0" />
          {/* Lit Bridge Windows */}
          <rect x="38" y="37" width="10" height="3" rx="0.8" fill="#B9B4FF" />
          <rect x="27" y="44" width="4" height="2.5" fill="#94A3B8" />
          <rect x="34" y="44" width="4" height="2.5" fill="#94A3B8" />
          <rect x="41" y="44" width="4" height="2.5" fill="#94A3B8" />
          <rect x="27" y="51" width="4" height="2.5" fill="#94A3B8" />
          <rect x="34" y="51" width="4" height="2.5" fill="#94A3B8" />
          <rect x="41" y="51" width="4" height="2.5" fill="#94A3B8" />

          {/* Radar Mast & Nav Light */}
          <line x1="39" y1="34" x2="39" y2="17" stroke="#CBD5E1" strokeWidth="1.6" />
          <line x1="33" y1="22" x2="45" y2="22" stroke="#CBD5E1" strokeWidth="1.4" />
          <circle cx="39" cy="16" r="2" fill="#B9B4FF" />

          {/* Container Stacks (Real Maritime Container Colors: Indigo, Slate, Rust, Teal, Amber) */}
          {/* Stack 1 */}
          <rect x="56" y="54" width="22" height="12" rx="1" fill="#3B31DE" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="56" y="42" width="22" height="12" rx="1" fill="#0EA5E9" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="56" y="30" width="22" height="12" rx="1" fill="#EA580C" stroke="#0B0B14" strokeWidth="0.6" />
          {/* Stack 2 */}
          <rect x="80" y="54" width="24" height="12" rx="1" fill="#0D9488" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="80" y="42" width="24" height="12" rx="1" fill="#3B31DE" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="80" y="30" width="24" height="12" rx="1" fill="#CBD5E1" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="80" y="18" width="24" height="12" rx="1" fill="#0284C7" stroke="#0B0B14" strokeWidth="0.6" />
          {/* Stack 3 */}
          <rect x="106" y="54" width="24" height="12" rx="1" fill="#DC2626" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="106" y="42" width="24" height="12" rx="1" fill="#D97706" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="106" y="30" width="24" height="12" rx="1" fill="#1E293B" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="106" y="18" width="24" height="12" rx="1" fill="#3B31DE" stroke="#0B0B14" strokeWidth="0.6" />
          {/* Stack 4 */}
          <rect x="132" y="54" width="22" height="12" rx="1" fill="#1E293B" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="132" y="42" width="22" height="12" rx="1" fill="#0D9488" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="132" y="30" width="22" height="12" rx="1" fill="#B9B4FF" stroke="#0B0B14" strokeWidth="0.6" />
          {/* Stack 5 (Bow) */}
          <rect x="156" y="54" width="20" height="12" rx="1" fill="#EA580C" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="156" y="42" width="20" height="12" rx="1" fill="#0284C7" stroke="#0B0B14" strokeWidth="0.6" />

          {/* Main Vessel Hull + Bulbous Bow + Red Boot-Topping Waterline */}
          <path
            d="M10 66 H198 L212 58 L200 84 C198 87, 194 88, 188 88 H16 C12 88, 9 84, 8 78 L10 66 Z"
            fill="#111827"
          />
          {/* White Hull Deck Trim */}
          <path d="M10 66 H198 L212 58 L210 61 L197 69 H10 Z" fill="#F4F3EE" opacity="0.85" />
          {/* Red Antifouling Waterline */}
          <path d="M10 80 H198 L194 88 H16 C12 88, 10 84, 10 80 Z" fill="#B91C1C" />
          {/* Bow Mast & Navigation Light */}
          <line x1="194" y1="62" x2="194" y2="45" stroke="#CBD5E1" strokeWidth="1.4" />
          <circle cx="194" cy="44" r="1.8" fill="#FFFFFF" />
        </svg>
      </div>

      {/* Front Ocean Wave Crest + Wake Foam Canvas (Sits in front of hull waterline) */}
      <canvas
        ref={frontCanvasRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-30"
      />
    </section>
  );
};
