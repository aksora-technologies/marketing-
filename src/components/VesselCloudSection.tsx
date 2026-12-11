import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CLOUD_CARDS, FLEET_EXPOSURE } from "../data/programmeData";
import { Anchor, ArrowDown } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

// Smoothstep helper matching Breakpoint Club's Te(min, max, x)
function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

interface CardSpiralSpec {
  x: number;
  y: number;
  z: number;
}

export const VesselCloudSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    const field = fieldRef.current;
    const copy = copyRef.current;
    if (!section || !field || !copy) return;

    const total = CLOUD_CARDS.length;
    // Exact Breakpoint Club golden-angle spiral placement
    const specs: CardSpiralSpec[] = CLOUD_CARDS.map((_, i) => {
      const angle = i * (Math.PI * (3 - Math.sqrt(5))) + 0.6;
      const w = 0.62 + ((i * 7) % 5) * 0.11;
      const x = Math.cos(angle) * w;
      const y = Math.sin(angle) * w * 0.92;
      const z = (i / total + ((i * 13) % 7) * 0.006) % 1;
      return { x, y, z };
    });

    const farZ = 4.2;
    const nearZ = 0.34;

    const renderFrame = (progress: number) => {
      const fieldWidth = field.clientWidth || window.innerWidth;
      const fieldHeight = field.clientHeight || window.innerHeight;
      const isMobile = window.innerWidth <= 720;
      const spreadX = isMobile ? 1.7 : 1.18;
      const spreadY = isMobile ? 1.2 : 1.15;

      const copyRect = copy.getBoundingClientRect();
      const copyHalfW = Math.max(copyRect.width * 0.5, 160);
      const copyHalfH = Math.max(copyRect.height * 0.5, 120);

      const travel = progress * 1.35;

      specs.forEach((spec, idx) => {
        const el = cardRefs.current[idx];
        if (!el) return;

        // Cyclic depth P in [0, 1): 0 = far back, 1 = flying past camera
        const p = (((spec.z + travel) % 1) + 1) % 1;
        // Reciprocal pin-hole perspective scale Y
        const scaleY = 1 / (farZ - (farZ - nearZ) * p);

        // Radial screen-space offset accelerated outward as scaleY grows
        const tx = spec.x * fieldWidth * 0.5 * scaleY * spreadX;
        const ty = spec.y * fieldHeight * 0.5 * scaleY * spreadY;

        // Center exclusion zone (fade out when overlapping center copy)
        const nx = tx / (copyHalfW + 44);
        const ny = ty / (copyHalfH + 44);
        const dist = Math.sqrt(nx * nx + ny * ny);
        const clearZone = smoothstep(0.82, 1.24, dist);

        // Depth fade envelope: fade in from far, fade out as card flies off viewport edges
        const opacity = smoothstep(0, 0.16, p) * (1 - smoothstep(0.78, 0.97, p)) * clearZone;

        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) translate(-50%, -50%) scale(${scaleY.toFixed(4)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(Math.round(p * 100));
        el.style.pointerEvents = opacity > 0.6 ? "auto" : "none";
      });
    };

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      section.classList.add("is-static");
      renderFrame(0.42);
      const onResize = () => renderFrame(0.42);
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }

    section.classList.remove("is-static");
    renderFrame(0.08);

    const st = ScrollTrigger.create({
      trigger: section,
      start: "top bottom",
      end: "bottom top",
      scrub: true,
      onUpdate: (self) => {
        renderFrame(self.progress);
      },
    });

    const onResize = () => renderFrame(st.progress);
    window.addEventListener("resize", onResize);

    return () => {
      st.kill();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section
      id="fleet-cloud"
      ref={sectionRef}
      aria-label="Global Shipping Fleet 3D Showcase"
      className="vessel-cloud bg-gradient-to-b from-navy-950 via-[#0C2147] to-navy-900 text-white"
    >
      <div className="vessel-cloud__stage">
        {/* Background Atmospheric Radial Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(37, 99, 235, 0.25) 0%, rgba(7, 22, 48, 0.0) 65%)",
          }}
        />

        {/* 2.5D/3D Radial Card Field */}
        <div ref={fieldRef} className="vessel-cloud__field" data-cloud-field>
          {CLOUD_CARDS.map((card, i) => {
            const sizeCls =
              card.variant === "wide"
                ? "vc-card--wide"
                : card.variant === "tall"
                  ? "vc-card--tall"
                  : "";
            return (
              <div
                key={card.id}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className={`vc-card ${sizeCls}`}
              >
                <div
                  className={`vc-card__frame ${card.cut} border border-white/20 bg-navy-900 shadow-2xl shadow-black/60`}
                >
                  <img
                    src={card.image}
                    alt={`${card.title} — ${card.metric}`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/20 to-transparent" />
                  <div className="absolute bottom-2.5 left-3 right-3">
                    <div className="font-mono-tech text-[9px] tracking-[0.12em] uppercase text-brand-cyan">
                      {card.tag}
                    </div>
                    <div className="font-display font-bold text-xs sm:text-sm text-white leading-tight">
                      {card.title}
                    </div>
                    <div className="text-[10px] text-blue-100/75">{card.metric}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Center Foreground Editorial Copy (z-index: 120) */}
        <div
          ref={copyRef}
          className="vessel-cloud__copy mx-auto max-w-2xl px-6 text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-cyan/35 bg-navy-950/80 backdrop-blur-md px-4 py-1.5 mb-5">
            <Anchor className="h-3.5 w-3.5 text-brand-cyan" />
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-brand-cyan">
              Our Industry Exposure · Scroll to Fly Through
            </span>
          </div>

          <h2 className="font-display font-extrabold text-3xl sm:text-5xl md:text-[54px] leading-[1.03] tracking-tight text-white drop-shadow-xl">
            We Work With Some of the{" "}
            <span className="text-brand-yellow">Largest Fleets</span> in the World.
          </h2>

          <p className="mt-4 text-sm sm:text-base text-blue-100/85 max-w-xl mx-auto leading-relaxed">
            Trainees learn from real operational cases across tankers, LNG carriers, container ships, bulk carriers, chemical tankers, and reefers—and selected trainees work directly on them.
          </p>

          {/* Compact 3-Stat Industry Scale Pills */}
          <div className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-4 max-w-lg mx-auto">
            {FLEET_EXPOSURE.map((item) => (
              <div
                key={item.entity}
                className="rounded-2xl border border-white/15 bg-navy-950/80 backdrop-blur-md p-3 text-left"
              >
                <div className="font-display font-extrabold text-xl sm:text-2xl text-brand-yellow">
                  {item.stat}
                </div>
                <div className="text-[11px] sm:text-xs font-medium text-white leading-snug mt-0.5">
                  {item.entity}
                </div>
              </div>
            ))}
          </div>

          <p className="mt-3 font-mono-tech text-[10px] text-blue-200/60">
            Approximate fleet sizes · Sources: Forbes Greek Shipowners 2025; Lloyd&apos;s List; Capital Clean Energy Carriers Q3 2026 results.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 text-xs font-mono-tech text-brand-cyan/90">
            <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
            <span>Keep scrolling to step into the industry</span>
          </div>
        </div>
      </div>
    </section>
  );
};
