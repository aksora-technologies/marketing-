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

// Natural heavy ocean swell equation (longer wavelength, realistic sea cadence)
function naturalSwell(x: number, t: number, baseH: number, amp = 1): number {
  return (
    baseH +
    Math.sin(x * 0.0052 + t * 0.92) * (7.5 * amp) +
    Math.sin(x * 0.0115 - t * 1.25) * (3.2 * amp) +
    Math.cos(x * 0.0028 + t * 0.55) * (4.2 * amp)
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
    let height = section.clientHeight || 220;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = section.clientWidth || window.innerWidth;
      height = section.clientHeight || 220;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      [backCanvas, frontCanvas].forEach((c) => {
        c.width = Math.floor(width * dpr);
        c.height = Math.floor(height * dpr);
        c.style.width = `${width}px`;
        c.style.height = `${height}px`;
      });
    };
    resize();

    let shipX = width * 0.22;
    let speedBoost = 1;
    const shipWidth = 210;
    const foam: FoamParticle[] = [];

    const st = ScrollTrigger.create({
      trigger: section,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        const vel = Math.abs(self.getVelocity());
        speedBoost = Math.min(2.1, 1 + vel / 1800);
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
        ctx.lineWidth = 1.1;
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

      // Realistic slow, steady cargo vessel speed
      if (!prefersReduced) {
        shipX += dt * 32 * speedBoost;
        if (shipX > width + shipWidth * 0.6) {
          shipX = -shipWidth * 1.05;
          foam.length = 0;
        }
      }

      const waterlineBase = height * 0.56;
      const bowX = shipX + shipWidth * 0.84;
      const sternX = shipX + shipWidth * 0.16;
      const yBow = naturalSwell(bowX, time, waterlineBase, 0.82);
      const yStern = naturalSwell(sternX, time, waterlineBase, 0.82);
      const yCenter = (yBow + yStern) * 0.5;
      const pitchRad = Math.atan2(yBow - yStern, bowX - sternX);

      // Gentle buoyant pitch & heave synced to water surface
      shipEl.style.transform = `translate3d(${shipX.toFixed(2)}px, ${(yCenter - 68).toFixed(2)}px, 0) rotate(${(
        (pitchRad * 180) /
        Math.PI
      ).toFixed(2)}deg)`;

      // Subtle natural wake mist behind stern and at bow waterline
      if (!prefersReduced && Math.random() < 0.62) {
        foam.push({
          x: sternX - 4 + Math.random() * 14,
          y: yStern + 2 + Math.random() * 4,
          vx: -14 - Math.random() * 16,
          vy: (Math.random() - 0.5) * 4,
          r: 1.0 + Math.random() * 1.8,
          alpha: 0.24 + Math.random() * 0.2,
        });
        if (Math.random() < 0.35) {
          foam.push({
            x: bowX + 1,
            y: yBow + 1,
            vx: -7 - Math.random() * 9,
            vy: -2 - Math.random() * 4,
            r: 0.9 + Math.random() * 1.3,
            alpha: 0.22,
          });
        }
      }

      // ---- BACK OCEAN CANVAS (Natural deep slate-ocean swells) ----
      backCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      backCtx.clearRect(0, 0, width, height);

      // Distant horizon sea layer
      const farGrad = backCtx.createLinearGradient(0, height * 0.42, 0, height);
      farGrad.addColorStop(0, "#0F1B2E");
      farGrad.addColorStop(1, "#0B0B14");
      drawNaturalSwell(
        backCtx,
        time,
        height * 0.45,
        4.2,
        0.0045,
        0.55,
        farGrad,
        "rgba(180, 204, 232, 0.08)"
      );

      // Mid Atlantic slate-navy swell
      const midGrad = backCtx.createLinearGradient(0, height * 0.48, 0, height);
      midGrad.addColorStop(0, "#152842");
      midGrad.addColorStop(0.55, "#0D1626");
      midGrad.addColorStop(1, "#0B0B14");
      drawNaturalSwell(
        backCtx,
        time + 1.8,
        height * 0.51,
        5.8,
        0.0062,
        0.85,
        midGrad,
        "rgba(203, 222, 245, 0.13)"
      );

      // Soft natural water reflection shimmer directly beneath the ship hull
      const reflGrad = backCtx.createRadialGradient(
        shipX + shipWidth * 0.5,
        yCenter + 12,
        4,
        shipX + shipWidth * 0.5,
        yCenter + 12,
        shipWidth * 0.48
      );
      reflGrad.addColorStop(0, "rgba(180, 205, 235, 0.1)");
      reflGrad.addColorStop(1, "rgba(11, 11, 20, 0)");
      backCtx.fillStyle = reflGrad;
      backCtx.fillRect(shipX - 10, yCenter - 4, shipWidth + 20, 44);

      // ---- FRONT OCEAN CANVAS (Cuts cleanly across hull waterline) ----
      frontCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      frontCtx.clearRect(0, 0, width, height);

      const mainGrad = frontCtx.createLinearGradient(0, waterlineBase, 0, height);
      mainGrad.addColorStop(0, "rgba(22, 42, 70, 0.88)");
      mainGrad.addColorStop(0.4, "rgba(13, 21, 36, 0.96)");
      mainGrad.addColorStop(1, "#0B0B14");

      frontCtx.beginPath();
      frontCtx.moveTo(0, height);
      for (let x = 0; x <= width + 10; x += 10) {
        frontCtx.lineTo(x, naturalSwell(x, time, waterlineBase + 3, 0.85));
      }
      frontCtx.lineTo(width, height);
      frontCtx.closePath();
      frontCtx.fillStyle = mainGrad;
      frontCtx.fill();

      // Subtle moonlit crest highlight
      frontCtx.beginPath();
      for (let x = 0; x <= width + 10; x += 10) {
        const y = naturalSwell(x, time, waterlineBase + 3, 0.85);
        if (x === 0) frontCtx.moveTo(x, y);
        else frontCtx.lineTo(x, y);
      }
      frontCtx.strokeStyle = "rgba(214, 229, 248, 0.22)";
      frontCtx.lineWidth = 1.2;
      frontCtx.stroke();

      // Foreground deep ocean roll dissolving seamlessly into #0B0B14
      const foreGrad = frontCtx.createLinearGradient(0, height * 0.68, 0, height);
      foreGrad.addColorStop(0, "rgba(14, 25, 44, 0.92)");
      foreGrad.addColorStop(0.65, "#0B0B14");
      foreGrad.addColorStop(1, "#0B0B14");
      drawNaturalSwell(
        frontCtx,
        time + 3.1,
        height * 0.71,
        6.8,
        0.0078,
        1.18,
        foreGrad,
        "rgba(165, 195, 230, 0.1)"
      );

      // Render natural sea foam wake bubbles
      for (let i = foam.length - 1; i >= 0; i--) {
        const p = foam[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt + Math.sin(time * 2.2 + i) * 0.1;
        p.alpha -= dt * 0.26;
        if (p.alpha <= 0.015) {
          foam.splice(i, 1);
          continue;
        }
        frontCtx.beginPath();
        frontCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        frontCtx.fillStyle = `rgba(226, 236, 248, ${p.alpha.toFixed(2)})`;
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
      aria-label="Ocean waves and sailing container ship"
      className="relative h-[200px] sm:h-[230px] w-full overflow-hidden bg-[#0B0B14] select-none"
    >
      {/* Subtle Natural Night-Sky Horizon Mist (blends directly from #0B0B14) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(50% 75% at 68% 42%, rgba(30, 58, 95, 0.28), transparent 72%), radial-gradient(40% 60% at 30% 45%, rgba(21, 40, 66, 0.25), transparent 75%)",
        }}
      />

      {/* Back Ocean Swells */}
      <canvas
        ref={backCanvasRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-10"
      />

      {/* Realistic Commercial Container Ship Silhouette (Muted Industrial Colors + Warm Cabin Lights) */}
      <div
        ref={shipRef}
        aria-hidden="true"
        className="absolute top-0 left-0 z-20 pointer-events-none will-change-transform origin-center"
        style={{ width: 210, height: 96 }}
      >
        <svg viewBox="0 0 260 112" className="w-full h-full drop-shadow-[0_8px_16px_rgba(0,0,0,0.7)]">
          <defs>
            <linearGradient id="hullShade" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="55%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#090D16" />
            </linearGradient>
            <linearGradient id="superShade" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
          </defs>

          {/* Funnel & Subtle Engine Exhaust */}
          <path d="M40 28 H51 L53 48 H38 Z" fill="#1E293B" />
          <path d="M40 28 H51 L51.6 33 H39.4 Z" fill="#7F1D1D" />
          <ellipse cx="34" cy="21" rx="7" ry="2.2" fill="rgba(203,213,225,0.1)" />
          <ellipse cx="22" cy="16" rx="10" ry="2.8" fill="rgba(203,213,225,0.06)" />

          {/* Accommodation Bridge Block */}
          <path d="M24 38 H56 V70 H20 V43 Z" fill="url(#superShade)" />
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

          {/* Radar Mast & Subtle Navigation Beacon */}
          <line x1="46" y1="38" x2="46" y2="18" stroke="#94A3B8" strokeWidth="1.3" />
          <line x1="39" y1="24" x2="53" y2="24" stroke="#94A3B8" strokeWidth="1.2" />
          <circle cx="46" cy="17.5" r="1.4" fill="#F8FAFC" opacity="0.85" />

          {/* Realistic Weathered Marine Container Stacks (Low-saturation industrial tones) */}
          {/* Bay 1 */}
          <rect x="64" y="59" width="24" height="11" fill="#1E3A5F" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="64" y="48" width="24" height="11" fill="#475569" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="64" y="37" width="24" height="11" fill="#7C2D12" stroke="#0B0B14" strokeWidth="0.6" />
          {/* Bay 2 */}
          <rect x="90" y="59" width="26" height="11" fill="#0F4C5C" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="90" y="48" width="26" height="11" fill="#2B5B84" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="90" y="37" width="26" height="11" fill="#64748B" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="90" y="26" width="26" height="11" fill="#1E3A5F" stroke="#0B0B14" strokeWidth="0.6" />
          {/* Bay 3 */}
          <rect x="118" y="59" width="26" height="11" fill="#7F1D1D" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="118" y="48" width="26" height="11" fill="#92400E" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="118" y="37" width="26" height="11" fill="#334155" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="118" y="26" width="26" height="11" fill="#2B5B84" stroke="#0B0B14" strokeWidth="0.6" />
          {/* Bay 4 */}
          <rect x="146" y="59" width="26" height="11" fill="#334155" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="146" y="48" width="26" height="11" fill="#0F4C5C" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="146" y="37" width="26" height="11" fill="#475569" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="146" y="26" width="26" height="11" fill="#7C2D12" stroke="#0B0B14" strokeWidth="0.6" />
          {/* Bay 5 */}
          <rect x="174" y="59" width="24" height="11" fill="#1E3A5F" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="174" y="48" width="24" height="11" fill="#64748B" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="174" y="37" width="24" height="11" fill="#92400E" stroke="#0B0B14" strokeWidth="0.6" />
          {/* Bay 6 (Forecastle) */}
          <rect x="200" y="59" width="20" height="11" fill="#475569" stroke="#0B0B14" strokeWidth="0.6" />
          <rect x="200" y="48" width="20" height="11" fill="#2B5B84" stroke="#0B0B14" strokeWidth="0.6" />

          {/* Main Vessel Hull & Flared Bow */}
          <path
            d="M10 70 H232 L249 61 L234 90 C231 93, 227 94, 220 94 H16 C12 94, 9 89, 8 83 L10 70 Z"
            fill="url(#hullShade)"
          />
          {/* Subtle Steel Gunwale Line */}
          <path d="M10 70 H232 L249 61 L247 63.5 L231 72 H10 Z" fill="#CBD5E1" opacity="0.45" />
          {/* Dark Red Antifouling Boot-Topping Waterline */}
          <path d="M10 85 H233 L228 94 H16 C12 94, 10 90, 10 85 Z" fill="#7F1D1D" />
          {/* Foremast */}
          <line x1="230" y1="65" x2="230" y2="48" stroke="#94A3B8" strokeWidth="1.2" />
          <circle cx="230" cy="47.5" r="1.3" fill="#F8FAFC" opacity="0.8" />
        </svg>
      </div>

      {/* Front Ocean Wave Canvas (cuts naturally across lower hull) */}
      <canvas
        ref={frontCanvasRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-30"
      />

      {/* Seamless Top & Bottom Edge Feather Overlays (Eliminates ANY visible top/bottom border seam) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 right-0 h-14 z-40 bg-gradient-to-b from-[#0B0B14] via-[#0B0B14]/45 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-16 z-40 bg-gradient-to-t from-[#0B0B14] via-[#0B0B14]/70 to-transparent"
      />
    </section>
  );
};
