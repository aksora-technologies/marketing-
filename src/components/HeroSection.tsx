import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  onOpenApplyModal: () => void;
}

const HIGHLIGHTS = [
  "Open to 3rd-year students",
  "No interviews or shortlisting",
  "AI tutor + real fleet cases",
  "Performance-based paid track",
];

export const HeroSection: React.FC<HeroSectionProps> = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const bgVesselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (bgVesselRef.current && sectionRef.current) {
        gsap.fromTo(
          bgVesselRef.current,
          { yPercent: 0, scale: 1.06 },
          {
            yPercent: 8,
            scale: 1.12,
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
        y: 20,
        opacity: 0,
        duration: 0.8,
        stagger: 0.07,
        ease: "power3.out",
        clearProps: "transform",
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-screen bg-navy-950 text-white overflow-hidden pt-24 pb-16 md:pt-28 md:pb-20 flex items-center"
    >
      {/* Minimal Subtle Ocean Radial Glow + Fine Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "radial-gradient(circle at 76% 28%, rgba(32, 197, 213, 0.26), transparent 44%), radial-gradient(circle at 14% 78%, rgba(37, 99, 235, 0.3), transparent 50%), linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 100% 100%, 72px 72px, 72px 72px",
        }}
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* LEFT EDITORIAL COLUMN — Clean & Minimal */}
          <div className="lg:col-span-6 space-y-6">
            <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-brand-cyan animate-pulse" />
              <span className="font-mono-tech text-[11px] sm:text-xs font-medium tracking-[0.14em] uppercase text-brand-light">
                ENTNT × IIT MADRAS
              </span>
            </div>

            <h1 className="hero-stagger font-display font-extrabold tracking-tight text-4xl sm:text-5xl xl:text-[62px] leading-[1.06]">
              Your Engineering Degree Can Take You{" "}
              <span className="inline-block rounded-2xl bg-brand-blue px-3.5 py-0.5 text-white shadow-lg shadow-brand-blue/30">
                Beyond
              </span>{" "}
              <span className="inline-block rounded-2xl bg-brand-yellow px-3.5 py-0.5 text-navy-950 mt-1.5 shadow-lg shadow-brand-yellow/20">
                the Classroom.
              </span>
            </h1>

            <p className="hero-stagger text-base sm:text-lg text-blue-100/85 max-w-lg leading-relaxed">
              Six months of practical ship management, fleet operations, and maritime tech—built for{" "}
              <strong className="text-white font-semibold">
                Naval Architecture &amp; Ocean Engineering
              </strong>{" "}
              students.
            </p>

            {/* Minimal 2x2 Highlights */}
            <ul className="hero-stagger grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 max-w-lg">
              {HIGHLIGHTS.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-sm text-blue-50/90"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-cyan" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Single Focused Primary CTA */}
            <div className="hero-stagger pt-1">
              <a
                href="#why-shipping"
                className="viewfinder-pill roll-btn bg-brand-blue text-white font-semibold text-sm sm:text-base shadow-xl shadow-brand-blue/35 hover:bg-brand-electric"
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
            </div>
          </div>

          {/* RIGHT CINEMATIC VESSEL STAGE + REFINED ANIMATED ROUTE + UNIFIED STATS DOCK */}
          <div className="hero-stagger lg:col-span-6">
            <div className="relative rounded-[28px] overflow-hidden border border-white/15 bg-navy-900 shadow-2xl shadow-black/55 aspect-[4/3] sm:aspect-[16/11] ring-1 ring-white/10">
              {/* Parallax Vessel Photo */}
              <div ref={bgVesselRef} className="absolute inset-0 will-change-transform">
                <img
                  src="/images/hero-vessel.jpg"
                  alt="Modern container vessel cruising across deep ocean waters"
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Clean Cinematic Gradient Overlay */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/20 to-navy-950/35"
              />

              {/* Subtle Top-Left Sea Route Label (Zero overlap with markers) */}
              <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-2 rounded-full bg-navy-950/75 backdrop-blur-md border border-white/15 px-3 py-1">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-cyan animate-pulse" />
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-blue-100/90">
                  Live Trade Route · Asia → Europe
                </span>
              </div>

              {/* High-Precision Animated Maritime Route Arc (Positioned in upper-left dark water lane) */}
              <svg
                viewBox="0 0 640 300"
                className="absolute inset-0 w-full h-full pointer-events-none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="heroRouteGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FFD84D" stopOpacity="0.95" />
                    <stop offset="50%" stopColor="#20C5D5" stopOpacity="1" />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.95" />
                  </linearGradient>
                  <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Soft glowing guide rail */}
                <path
                  id="voyageCurve"
                  d="M 54 175 C 125 110, 215 88, 292 104 C 365 118, 430 68, 528 54"
                  fill="none"
                  stroke="rgba(32, 197, 213, 0.28)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                {/* Smoothly moving animated trade route dashes */}
                <path
                  d="M 54 175 C 125 110, 215 88, 292 104 C 365 118, 430 68, 528 54"
                  fill="none"
                  stroke="url(#heroRouteGrad)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  filter="url(#routeGlow)"
                  className="animate-route-flow"
                />

                {/* Animated travelling vessel beacon along the exact path */}
                <circle r="4.5" fill="#FFFFFF" filter="url(#routeGlow)">
                  <animateMotion
                    dur="7s"
                    repeatCount="indefinite"
                    path="M 54 175 C 125 110, 215 88, 292 104 C 365 118, 430 68, 528 54"
                  />
                </circle>

                {/* Port 1: Vietnam */}
                <circle cx="54" cy="175" r="7" fill="rgba(255, 216, 77, 0.25)" />
                <circle cx="54" cy="175" r="3.5" fill="#FFD84D" />
                <g transform="translate(32, 188)">
                  <rect width="62" height="18" rx="6" fill="rgba(7, 22, 48, 0.82)" stroke="rgba(255,255,255,0.16)" strokeWidth="0.8" />
                  <text x="31" y="12.5" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontFamily="JetBrains Mono, monospace">
                    VIETNAM
                  </text>
                </g>

                {/* Port 2: Suez Canal */}
                <circle cx="292" cy="104" r="7" fill="rgba(32, 197, 213, 0.25)" />
                <circle cx="292" cy="104" r="3.5" fill="#20C5D5" />
                <g transform="translate(248, 72)">
                  <rect width="88" height="18" rx="6" fill="rgba(7, 22, 48, 0.82)" stroke="rgba(32,197,213,0.4)" strokeWidth="0.8" />
                  <text x="44" y="12.5" textAnchor="middle" fill="#EAF3FF" fontSize="9" fontFamily="JetBrains Mono, monospace">
                    SUEZ CANAL
                  </text>
                </g>

                {/* Port 3: Rotterdam */}
                <circle cx="528" cy="54" r="8" fill="rgba(59, 130, 246, 0.3)" />
                <circle cx="528" cy="54" r="4" fill="#FF715B" stroke="#FFFFFF" strokeWidth="1" />
                <g transform="translate(490, 24)">
                  <rect width="78" height="18" rx="6" fill="rgba(7, 22, 48, 0.85)" stroke="rgba(255,113,91,0.45)" strokeWidth="0.8" />
                  <text x="39" y="12.5" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontWeight="600" fontFamily="JetBrains Mono, monospace">
                    ROTTERDAM
                  </text>
                </g>
              </svg>

              {/* Sleek Unified Frosted Telemetry Dock (Accurate 5 · 26 · 291 Data) */}
              <div className="absolute bottom-3.5 left-3.5 right-3.5 rounded-2xl bg-navy-950/82 backdrop-blur-xl border border-white/15 shadow-xl grid grid-cols-3 divide-x divide-dashed divide-white/15">
                <div className="px-3.5 py-3 sm:px-4">
                  <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-brand-cyan">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-cyan" />
                    Duration
                  </div>
                  <div className="mt-0.5 font-display font-extrabold text-base sm:text-xl text-white">
                    6 Months
                  </div>
                  <div className="text-[10.5px] sm:text-[11px] text-blue-100/70 truncate">
                    6th Semester · Remote
                  </div>
                </div>

                <div className="px-3.5 py-3 sm:px-4">
                  <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-brand-yellow">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand-yellow" />
                    Cohort Size
                  </div>
                  <div className="mt-0.5 font-display font-extrabold text-base sm:text-xl text-white">
                    10–15
                  </div>
                  <div className="text-[10.5px] sm:text-[11px] text-blue-100/70 truncate">
                    3rd-Year Students
                  </div>
                </div>

                <div className="px-3.5 py-3 sm:px-4">
                  <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-brand-violet">
                    <Sparkles className="h-3 w-3" />
                    Curriculum
                  </div>
                  <div className="mt-0.5 font-display font-extrabold text-base sm:text-xl text-white">
                    26 Parts
                  </div>
                  <div className="text-[10.5px] sm:text-[11px] text-blue-100/70 truncate">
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
