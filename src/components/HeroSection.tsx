import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, CheckCircle2, Sparkles, Play } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  onOpenApplyModal: () => void;
  onOpenVideoModal: () => void;
}

const HIGHLIGHTS = [
  "Open to 3rd-year students",
  "Zero interviews or tests",
  "AI-tutored fleet training",
  "Merit-based paid track",
];

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenVideoModal }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const bgVesselRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (bgVesselRef.current && sectionRef.current) {
        gsap.fromTo(
          bgVesselRef.current,
          { yPercent: 0, scale: 1.06 },
          {
            yPercent: 9,
            scale: 1.13,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }

      gsap.from(".hero-stagger", {
        y: 22,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });

      // Subtle magnetic CTA pull (careers.entnt.in M15 style)
      const cta = ctaRef.current;
      if (cta && window.matchMedia("(hover: hover)").matches) {
        const xTo = gsap.quickTo(cta, "x", { duration: 0.45, ease: "power3" });
        const yTo = gsap.quickTo(cta, "y", { duration: 0.45, ease: "power3" });
        const onMove = (e: PointerEvent) => {
          const r = cta.getBoundingClientRect();
          xTo((e.clientX - (r.left + r.width / 2)) * 0.2);
          yTo((e.clientY - (r.top + r.height / 2)) * 0.2);
        };
        const onLeave = () => {
          xTo(0);
          yTo(0);
        };
        cta.addEventListener("pointermove", onMove);
        cta.addEventListener("pointerleave", onLeave);
        return () => {
          cta.removeEventListener("pointermove", onMove);
          cta.removeEventListener("pointerleave", onLeave);
        };
      }
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-screen bg-[#0B0B14] text-white overflow-hidden pt-24 pb-16 md:pt-28 md:pb-20 flex items-center"
    >
      {/* Signature careers.entnt.in Indigo-Lilac Mesh (fades cleanly to #0B0B14 at bottom on both left & right) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(60% 85% at 86% 6%, rgba(59, 49, 222, 0.38), transparent 70%), radial-gradient(40% 55% at 14% 72%, rgba(185, 180, 255, 0.1), transparent 62%), linear-gradient(to right, rgba(185,180,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(185,180,255,0.035) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 100% 100%, 72px 72px, 72px 72px",
          maskImage: "linear-gradient(to bottom, black 0%, black 72%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 72%, transparent 100%)",
        }}
      />

      {/* Seamless full-width bottom dissolve into OceanWaveBanner (#0B0B14) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-28 z-[5] bg-gradient-to-b from-transparent via-[#0B0B14]/70 to-[#0B0B14]"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* LEFT EDITORIAL COLUMN */}
          <div className="lg:col-span-6 space-y-6">
            <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-[#B9B4FF]/25 bg-[#15152A]/85 px-3.5 py-1.5 backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-[#B9B4FF] animate-pulse" />
              <span className="font-mono-tech text-[11px] sm:text-xs font-medium tracking-[0.14em] uppercase text-[#B9B4FF]">
                ENTNT × IIT MADRAS
              </span>
            </div>

            <h1 className="hero-stagger font-display font-extrabold tracking-tight text-4xl sm:text-5xl xl:text-[64px] leading-[1.04]">
              Your Engineering Degree Can Take You{" "}
              <span className="inline-block rounded-2xl bg-[#3B31DE] px-3.5 py-0.5 text-white shadow-lg shadow-[#3B31DE]/35">
                Beyond
              </span>{" "}
              <span className="inline-block rounded-2xl bg-[#B9B4FF] px-3.5 py-0.5 text-[#0B0B14] mt-1.5 shadow-lg shadow-[#B9B4FF]/20">
                the Classroom.
              </span>
            </h1>

            <p className="hero-stagger text-base sm:text-lg text-[#B9B4FF]/85 max-w-lg leading-relaxed">
              Six months of real ship operations, maritime tech, and live fleet cases—built for third-year ocean engineers.
            </p>

            {/* Concise 2x2 Highlights */}
            <ul className="hero-stagger grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 max-w-lg">
              {HIGHLIGHTS.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-sm text-white/90"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#B9B4FF]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Single Magnetic CTA + Watch Film */}
            <div className="hero-stagger flex flex-wrap items-center gap-4 pt-1">
              <a
                ref={ctaRef}
                href="#why-shipping"
                className="viewfinder-pill roll-btn bg-[#3B31DE] text-white font-semibold text-sm sm:text-base shadow-xl shadow-[#3B31DE]/35 hover:bg-[#5249F5]"
              >
                <span className="roll-track">
                  <span className="roll-primary">
                    Explore the Programme <ArrowRight className="h-4 w-4" />
                  </span>
                  <span className="roll-secondary" aria-hidden="true">
                    Explore the Programme <ArrowRight className="h-4 w-4" />
                  </span>
                </span>
              </a>

              <button
                type="button"
                onClick={onOpenVideoModal}
                className="inline-flex items-center gap-2.5 rounded-2xl border border-[#2A2A40] bg-[#15152A]/85 hover:border-[#B9B4FF] px-4 py-3 text-sm font-semibold text-white transition-colors"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#B9B4FF] text-[#0B0B14]">
                  <Play className="h-3 w-3 ml-0.5 fill-current" />
                </span>
                Watch ENTNT Film
              </button>
            </div>
          </div>

          {/* RIGHT DRIBBBLE-GRADE DARK SAAS VESSEL CARD */}
          <div className="hero-stagger lg:col-span-6">
            <div className="relative rounded-[28px] overflow-hidden border border-[#2A2A40] bg-[#15152A] shadow-2xl shadow-black/70 aspect-[4/3] sm:aspect-[16/11]">
              <div ref={bgVesselRef} className="absolute inset-0 will-change-transform">
                <img
                  src="/images/hero-vessel.jpg"
                  alt="Modern container vessel cruising across deep ocean waters"
                  className="h-full w-full object-cover"
                />
              </div>

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B0B14]/92 via-[#0B0B14]/25 to-[#0B0B14]/40"
              />

              {/* Clean Live Trade Route Tag */}
              <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-2 rounded-full bg-[#0B0B14]/80 backdrop-blur-md border border-[#2A2A40] px-3 py-1">
                <span className="h-1.5 w-1.5 rounded-full bg-[#B9B4FF] animate-pulse" />
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#B9B4FF]">
                  Live Trade Route · Asia → Europe
                </span>
              </div>

              {/* Animated SVG Maritime Route Curve */}
              <svg
                viewBox="0 0 640 300"
                className="absolute inset-0 w-full h-full pointer-events-none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="heroRouteGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#B9B4FF" stopOpacity="0.95" />
                    <stop offset="55%" stopColor="#FFFFFF" stopOpacity="1" />
                    <stop offset="100%" stopColor="#3B31DE" stopOpacity="0.95" />
                  </linearGradient>
                  <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                <path
                  d="M 54 175 C 125 110, 215 88, 292 104 C 365 118, 430 68, 528 54"
                  fill="none"
                  stroke="rgba(185, 180, 255, 0.25)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                <path
                  d="M 54 175 C 125 110, 215 88, 292 104 C 365 118, 430 68, 528 54"
                  fill="none"
                  stroke="url(#heroRouteGrad)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  filter="url(#routeGlow)"
                  className="animate-route-flow"
                />

                <circle r="4.5" fill="#FFFFFF" filter="url(#routeGlow)">
                  <animateMotion
                    dur="7s"
                    repeatCount="indefinite"
                    path="M 54 175 C 125 110, 215 88, 292 104 C 365 118, 430 68, 528 54"
                  />
                </circle>

                <circle cx="54" cy="175" r="3.5" fill="#B9B4FF" />
                <g transform="translate(32, 188)">
                  <rect width="62" height="18" rx="6" fill="rgba(11, 11, 20, 0.85)" stroke="rgba(185,180,255,0.3)" strokeWidth="0.8" />
                  <text x="31" y="12.5" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontFamily="JetBrains Mono, monospace">
                    VIETNAM
                  </text>
                </g>

                <circle cx="292" cy="104" r="3.5" fill="#FFFFFF" />
                <g transform="translate(248, 72)">
                  <rect width="88" height="18" rx="6" fill="rgba(11, 11, 20, 0.85)" stroke="rgba(185,180,255,0.4)" strokeWidth="0.8" />
                  <text x="44" y="12.5" textAnchor="middle" fill="#B9B4FF" fontSize="9" fontFamily="JetBrains Mono, monospace">
                    SUEZ CANAL
                  </text>
                </g>

                <circle cx="528" cy="54" r="4" fill="#3B31DE" stroke="#FFFFFF" strokeWidth="1.2" />
                <g transform="translate(490, 24)">
                  <rect width="78" height="18" rx="6" fill="rgba(11, 11, 20, 0.88)" stroke="rgba(59,49,222,0.7)" strokeWidth="0.9" />
                  <text x="39" y="12.5" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="600" fontFamily="JetBrains Mono, monospace">
                    ROTTERDAM
                  </text>
                </g>
              </svg>

              {/* Unified Frosted Telemetry Dock */}
              <div className="absolute bottom-3.5 left-3.5 right-3.5 rounded-2xl bg-[#0B0B14]/88 backdrop-blur-xl border border-[#2A2A40] shadow-xl grid grid-cols-3 divide-x divide-dashed divide-[#2A2A40]">
                <div className="px-3.5 py-3 sm:px-4">
                  <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-[#B9B4FF]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#B9B4FF]" />
                    Duration
                  </div>
                  <div className="mt-0.5 font-display font-extrabold text-base sm:text-xl text-white">
                    6 Months
                  </div>
                  <div className="text-[10.5px] sm:text-[11px] text-[#8A8AA0] truncate">
                    6th Sem · Remote
                  </div>
                </div>

                <div className="px-3.5 py-3 sm:px-4">
                  <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-white/80">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3B31DE]" />
                    Cohort
                  </div>
                  <div className="mt-0.5 font-display font-extrabold text-base sm:text-xl text-white">
                    10–15
                  </div>
                  <div className="text-[10.5px] sm:text-[11px] text-[#8A8AA0] truncate">
                    3rd-Year Students
                  </div>
                </div>

                <div className="px-3.5 py-3 sm:px-4">
                  <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-[#B9B4FF]">
                    <Sparkles className="h-3 w-3" />
                    Curriculum
                  </div>
                  <div className="mt-0.5 font-display font-extrabold text-base sm:text-xl text-white">
                    26 Parts
                  </div>
                  <div className="text-[10.5px] sm:text-[11px] text-[#8A8AA0] truncate">
                    291 Topics · 5 Sections
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
