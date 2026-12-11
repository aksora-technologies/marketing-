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
  const glowRef = useRef<HTMLDivElement>(null);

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

    // Pointer parallax (smoothly lerped through GSAP) + radial warp-star streaks
    const mouse = { x: 0, y: 0 };
    let lastProgress = 0.08;

    const renderFrame = (progress: number) => {
      lastProgress = progress;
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
        const tx = spec.x * fieldWidth * 0.5 * scaleY * spreadX + mouse.x * 46 * p;
        const ty = spec.y * fieldHeight * 0.5 * scaleY * spreadY + mouse.y * 32 * p;

        // Center exclusion zone (fade out when overlapping center copy)
        const nx = tx / (copyHalfW + 44);
        const ny = ty / (copyHalfH + 44);
        const dist = Math.sqrt(nx * nx + ny * ny);
        const clearZone = smoothstep(0.82, 1.24, dist);

        // Depth fade envelope: fade in from far, fade out as card flies off viewport edges
        const opacity = smoothstep(0, 0.16, p) * (1 - smoothstep(0.78, 0.97, p)) * clearZone;

        // True 3D: cards bank toward the viewer's centre like the walls of a tunnel
        const rotY = -(tx / fieldWidth) * 42;
        const rotX = (ty / fieldHeight) * 32;
        const rotZ = Math.sin(idx * 1.7 + p * 3) * 2.2;
        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) translate(-50%, -50%) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scaleY.toFixed(4)})`;
        // Depth haze: distant cards are dim and soft, near cards crisp
        const haze = smoothstep(0, 0.55, p);
        const blur = (1 - smoothstep(0, 0.3, p)) * 2.6;
        el.style.filter = `brightness(${(0.5 + haze * 0.5).toFixed(2)}) saturate(${(0.7 + haze * 0.4).toFixed(2)}) blur(${blur.toFixed(2)}px)`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(Math.round(p * 100));
        el.style.pointerEvents = opacity > 0.6 ? "auto" : "none";
      });

    };

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const onPointer = (e: PointerEvent) => {
      const r = section.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - Math.max(r.top, 0)) / window.innerHeight - 0.5) * 2;
      gsap.to(mouse, {
        x: nx,
        y: ny,
        duration: 0.9,
        ease: "power3.out",
        overwrite: true,
        onUpdate: () => renderFrame(lastProgress),
      });
    };
    if (!prefersReduced && window.matchMedia("(hover: hover)").matches) {
      section.addEventListener("pointermove", onPointer);
    }

    // Copy entrance choreography + number counters
    const ctx = gsap.context(() => {
      if (prefersReduced) return;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: copy, start: "top 85%", once: true },
      });
      tl.from("[data-vc-badge]", { y: 18, opacity: 0, scale: 0.9, duration: 0.7, ease: "back.out(1.6)" })
        .from("[data-vc-sub]", { y: 16, opacity: 0, duration: 0.7, ease: "power3.out" }, "-=0.2")
        .from("[data-vc-note]", { opacity: 0, y: 10, duration: 0.6, ease: "power2.out" }, "-=0.2");

      // All three stat boxes arrive together, numbers count up once
      gsap.fromTo(
        "[data-vc-box]",
        { y: 26, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, ease: "power2.out", scrollTrigger: { trigger: copy, start: "top 85%", once: true } }
      );
      copy.querySelectorAll<HTMLElement>("[data-vc-count]").forEach((el) => {
        const target = Number(el.dataset.vcCount);
        const o = { v: 0 };
        gsap.to(o, {
          v: target,
          duration: 1.6,
          ease: "power2.out",
          scrollTrigger: { trigger: copy, start: "top 85%", once: true },
          onUpdate: () => (el.textContent = String(Math.round(o.v))),
        });
      });

      gsap.to(glowRef.current, {
        scale: 1.18,
        opacity: 0.75,
        duration: 3.2,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
    }, section);

    if (prefersReduced) {
      section.classList.add("is-static");
      renderFrame(0.42);
      const onResize = () => renderFrame(0.42);
      window.addEventListener("resize", onResize);
      return () => {
        window.removeEventListener("resize", onResize);
        section.removeEventListener("pointermove", onPointer);
        ctx.revert();
      };
    }

    section.classList.remove("is-static");
    renderFrame(0.08);

    // The tunnel drifts on its own; scrolling only nudges it. Page scroll stays completely normal.
    let base = 0.08;
    let scrollOff = 0;
    let visible = true;
    const tick = (_t: number, dt: number) => {
      if (!visible) return;
      base += (dt / 1000) * 0.03;
      renderFrame(base + scrollOff);
    };
    gsap.ticker.add(tick);

    const st = ScrollTrigger.create({
      trigger: section,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        scrollOff = self.progress * 0.4;
      },
      onToggle: (self) => {
        visible = self.isActive;
      },
    });

    const onResize = () => renderFrame(base + scrollOff);
    window.addEventListener("resize", onResize);

    return () => {
      gsap.ticker.remove(tick);
      st.kill();
      window.removeEventListener("resize", onResize);
      section.removeEventListener("pointermove", onPointer);
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="fleet-cloud"
      ref={sectionRef}
      aria-label="Global Shipping Fleet 3D Showcase"
      className="vessel-cloud bg-gradient-to-b from-[#0B0B14] via-[#121226] to-[#0B0B14] text-white"
    >
      <div className="vessel-cloud__stage">
        {/* Seamless Top Feather from OceanWaveBanner (#0B0B14 across full width) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 right-0 h-20 z-[110] bg-gradient-to-b from-[#0B0B14] via-[#0B0B14]/60 to-transparent"
        />

        {/* Background Atmospheric Radial Glow */}
        <div
          ref={glowRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 50%, rgba(59, 49, 222, 0.34) 0%, rgba(11, 11, 20, 0.0) 62%)",
          }}
        />
        {/* Edge vignette for depth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[100]"
          style={{
            background:
              "radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(11,11,20,0.75) 100%)",
          }}
        />

        {/* 2.5D/3D Radial Card Field */}
        <div ref={fieldRef} className="vessel-cloud__field" data-cloud-field style={{ perspective: "1100px" }}>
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
          <div data-vc-badge className="inline-flex items-center gap-2 rounded-full border border-[#B9B4FF]/30 bg-[#0B0B14]/85 backdrop-blur-md px-4 py-1.5 mb-4">
            <Anchor className="h-3.5 w-3.5 text-[#B9B4FF]" />
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#B9B4FF]">
              Global Fleet Exposure
            </span>
          </div>

          <h2 data-gsap-words className="font-display font-extrabold text-3xl sm:text-5xl md:text-[58px] leading-[1.04] tracking-tight text-white drop-shadow-xl">
            Real Ships.{" "}
            <span className="text-[#B9B4FF]">Massive Fleets.</span>
          </h2>

          <p data-vc-sub className="mt-3 text-sm sm:text-base text-[#B9B4FF]/80 max-w-md mx-auto leading-relaxed">
            Trainees learn from real cases on these ships, and selected trainees work directly on them.
          </p>

          {/* Fleet numbers */}
          <div className="mt-7 grid grid-cols-3 gap-2.5 sm:gap-4">
            {FLEET_EXPOSURE.map((item) => {
              const num = Number(item.stat.replace(/[^0-9]/g, ""));
              const prefix = item.stat.match(/^[^0-9]*/)?.[0] ?? "";
              const [kind, name] = item.entity.includes(" · ") ? item.entity.split(" · ") : ["Partners", item.entity];
              return (
                <div
                  key={item.entity}
                  data-vc-box
                  className="rounded-xl border border-[#2A2A40] bg-[#12122A] px-3 py-4 text-left transition-colors hover:border-[#B9B4FF]/50 sm:px-5 sm:py-5"
                >
                  <div className="font-display text-[34px] font-bold leading-none tracking-tight text-white sm:text-[52px]">
                    <span className="text-[#B9B4FF]/70">{prefix}</span>
                    <span data-vc-count={num} className="tabular-nums">{num}</span>
                  </div>
                  <div className="mt-3 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#B9B4FF]">{kind}</div>
                  <div className="mt-0.5 text-[12px] leading-snug text-white/85 sm:text-[14px]">{name}</div>
                </div>
              );
            })}
          </div>

          <p data-vc-note className="mt-3 font-mono-tech text-[10px] text-[#8A8AA0]">
            Approx. fleet sizes · Forbes Greek Shipowners 2025; Lloyd&apos;s List; CCEC Q3 2026.
          </p>

          <div className="mt-4 inline-flex items-center gap-2 text-xs font-mono-tech text-[#B9B4FF]">
            <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
            <span>Scroll to explore</span>
          </div>
        </div>
      </div>
    </section>
  );
};
