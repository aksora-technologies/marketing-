import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, CheckCircle2, Sparkles, Play, Lock, BookOpen } from "lucide-react";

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
  const [activeTab, setActiveTab] = useState<"route" | "curriculum">("route");
  const sectionRef = useRef<HTMLElement>(null);
  const laptopAssemblyRef = useRef<HTMLDivElement>(null);
  const lidRef = useRef<HTMLDivElement>(null);
  const screenDimRef = useRef<HTMLDivElement>(null);
  const lidSheenRef = useRef<HTMLDivElement>(null);
  const deckShadowRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      {
        isDesktop: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        isMobile: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)",
      },
      (ctx) => {
        const { isDesktop } = ctx.conditions ?? {};
        const section = sectionRef.current;
        const assembly = laptopAssemblyRef.current;
        const lid = lidRef.current;
        const screenDim = screenDimRef.current;
        const lidSheen = lidSheenRef.current;
        const deckShadow = deckShadowRef.current;

        if (section && assembly && lid) {
          gsap.set(lid, { rotateX: 0, transformOrigin: "50% 100%" });
          gsap.set(assembly, { rotateX: 0, y: 0, transformOrigin: "50% 100%" });

          const macTl = gsap.timeline({
            scrollTrigger: {
              trigger: isDesktop ? section : assembly,
              start: isDesktop ? "top top" : "top 24%",
              end: isDesktop ? "62% top" : "bottom 12%",
              scrub: 0.45,
            },
          });

          // Smooth physical MacBook lid closure onto the +75deg aluminum keyboard base (scroll down closes, scroll up reopens)
          macTl
            .to(
              lid,
              {
                rotateX: -104,
                transformOrigin: "50% 100%",
                ease: "power1.inOut",
                duration: 1,
              },
              0
            )
            .to(
              assembly,
              {
                rotateX: -11,
                y: 14,
                transformOrigin: "50% 100%",
                ease: "power1.inOut",
                duration: 1,
              },
              0
            );

          if (screenDim) {
            macTl.to(
              screenDim,
              {
                opacity: 0.88,
                ease: "power2.in",
                duration: 0.75,
              },
              0.18
            );
          }

          if (deckShadow) {
            macTl.to(
              deckShadow,
              {
                opacity: 0.9,
                ease: "power1.in",
                duration: 0.85,
              },
              0.1
            );
          }

          if (lidSheen) {
            macTl.fromTo(
              lidSheen,
              { opacity: 0, xPercent: -30 },
              {
                opacity: 0.85,
                xPercent: 18,
                ease: "power1.out",
                duration: 0.45,
              },
              0.55
            );
          }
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
      }
    );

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

          {/* RIGHT 3D MACBOOK PRO WORKSTATION (Browser Tab Active -> Scroll-Driven Clamshell Close & Reopen) */}
          <div className="hero-stagger lg:col-span-6">
            <div
              className="relative mx-auto w-full max-w-[580px] pb-[24%]"
              style={{ perspective: "1700px" }}
            >
              {/* Subtle Desk Ambient Shadow under MacBook Chassis */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 left-[10%] right-[10%] h-10 rounded-full bg-black/75 blur-xl"
              />

              {/* 3D Assembly Pivot */}
              <div
                ref={laptopAssemblyRef}
                className="relative w-full aspect-[4/3] sm:aspect-[16/10.5] will-change-transform"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* ================= LOWER ALUMINUM KEYBOARD DECK (Fixed at Hinge, +75deg toward viewer) ================= */}
                <div
                  aria-hidden="true"
                  className="absolute top-full left-0 w-full h-full origin-top pointer-events-none"
                  style={{
                    transform: "rotateX(75deg)",
                    transformStyle: "preserve-3d",
                  }}
                >
                  {/* Space-Black / Dark Anodized Aluminum Deck Body */}
                  <div className="relative h-full w-full rounded-b-[22px] rounded-t-[4px] border border-white/15 bg-gradient-to-b from-[#2A2B3F] via-[#1C1D2D] to-[#34364E] shadow-2xl overflow-hidden flex flex-col items-center justify-between py-[6%] px-[10%]">
                    {/* Precision Aluminum Hinge Cylinder */}
                    <div className="absolute top-0 left-[12%] right-[12%] h-[8px] rounded-b bg-gradient-to-b from-[#07070D] via-[#3A3C52] to-[#11121E] border-b border-white/10" />

                    {/* Backlit Scissor-Switch Keyboard Well */}
                    <div className="mt-2 w-[82%] flex-1 max-h-[48%] rounded-xl bg-[#090910] border border-white/10 p-2 grid grid-rows-5 gap-1 shadow-inner">
                      <div className="grid grid-cols-12 gap-1">
                        {Array.from({ length: 12 }).map((_, k) => (
                          <div key={k} className="rounded-[2px] bg-[#191A28] border-t border-[#B9B4FF]/20" />
                        ))}
                      </div>
                      <div className="grid grid-cols-11 gap-1">
                        {Array.from({ length: 11 }).map((_, k) => (
                          <div key={k} className="rounded-[2px] bg-[#191A28] border-t border-[#B9B4FF]/20" />
                        ))}
                      </div>
                      <div className="grid grid-cols-11 gap-1">
                        {Array.from({ length: 11 }).map((_, k) => (
                          <div key={k} className="rounded-[2px] bg-[#191A28] border-t border-[#B9B4FF]/20" />
                        ))}
                      </div>
                      <div className="grid grid-cols-10 gap-1">
                        {Array.from({ length: 10 }).map((_, k) => (
                          <div key={k} className="rounded-[2px] bg-[#191A28] border-t border-[#B9B4FF]/20" />
                        ))}
                      </div>
                      <div className="grid grid-cols-8 gap-1">
                        <div className="rounded-[2px] bg-[#191A28] border-t border-[#B9B4FF]/20" />
                        <div className="rounded-[2px] bg-[#191A28] border-t border-[#B9B4FF]/20" />
                        <div className="col-span-4 rounded-[2px] bg-[#191A28] border-t border-[#B9B4FF]/25" />
                        <div className="rounded-[2px] bg-[#191A28] border-t border-[#B9B4FF]/20" />
                        <div className="rounded-[2px] bg-[#191A28] border-t border-[#B9B4FF]/20" />
                      </div>
                    </div>

                    {/* Force Touch Glass Trackpad */}
                    <div className="mt-[4%] w-[40%] h-[34%] rounded-xl bg-[#141522]/85 border border-white/10 shadow-inner" />

                    {/* Front Thumb Scoop Notch */}
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[18%] h-[10px] rounded-t-full bg-[#090910] border-t border-white/20" />

                    {/* Dynamic Closing Shadow cast by Lid onto Keyboard Deck */}
                    <div
                      ref={deckShadowRef}
                      className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#06060C]/95 via-[#06060C]/80 to-[#06060C]/60 opacity-0"
                    />
                  </div>
                </div>

                {/* ================= HINGED MACBOOK LID (Screen Front + Anodized Outer Shell Back) ================= */}
                <div
                  ref={lidRef}
                  className="relative w-full h-full origin-bottom will-change-transform"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  {/* ---------- OUTER ALUMINUM BACK SHELL (Revealed cleanly as lid closes on scroll down) ---------- */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[18px] sm:rounded-[22px] p-[2px] bg-gradient-to-b from-[#52546E] via-[#27283A] to-[#12131F] shadow-2xl"
                    style={{
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      transform: "rotateX(180deg) translateZ(1.5px)",
                    }}
                  >
                    <div className="relative w-full h-full rounded-[16px] sm:rounded-[20px] overflow-hidden bg-gradient-to-br from-[#2B2D42] via-[#191A2A] to-[#0D0E17] border border-white/10 flex flex-col items-center justify-center">
                      {/* Sweeping Anodized Metal Sheen on Closure */}
                      <div
                        ref={lidSheenRef}
                        className="pointer-events-none absolute -inset-12 bg-gradient-to-tr from-transparent via-white/15 to-transparent -rotate-12 opacity-0"
                      />

                      {/* Engraved Minimal ENTNT Lid Crest */}
                      <div className="relative z-10 flex flex-col items-center gap-2 select-none">
                        <div className="flex items-center gap-2 rounded-full border border-[#B9B4FF]/25 bg-[#0B0B14]/65 px-4 py-1.5 backdrop-blur-sm shadow-lg">
                          <img
                            src="/entntlogo.svg"
                            alt=""
                            className="h-4 w-4 brightness-0 invert opacity-90"
                          />
                          <span className="font-display font-bold tracking-[0.2em] text-xs text-white/90">
                            ENTNT
                          </span>
                        </div>
                        <span className="font-mono-tech text-[9px] uppercase tracking-[0.22em] text-[#B9B4FF]/60">
                          Maritime Workstation · IIT Madras Track
                        </span>
                      </div>

                      {/* Subtle Front Lip Groove at top edge when closed */}
                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-14 h-[2px] rounded-full bg-white/15" />
                    </div>
                  </div>

                  {/* ---------- FRONT RETINA DISPLAY + MACOS BROWSER WINDOW ---------- */}
                  <div
                    className="absolute inset-0 rounded-[18px] sm:rounded-[22px] p-[6px] sm:p-[9px] bg-gradient-to-b from-[#3B3D54] via-[#1B1C2B] to-[#0E0F18] border border-white/15 shadow-2xl shadow-black/80"
                    style={{
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      transform: "translateZ(1.5px)",
                    }}
                  >
                    {/* MacBook Top Notch + Camera Lens */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[6px] sm:top-[9px] left-1/2 -translate-x-1/2 z-30 h-[11px] sm:h-[13px] w-[54px] sm:w-[68px] rounded-b-lg bg-[#05050A] flex items-center justify-center border-x border-b border-white/10"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#1C2A44] ring-1 ring-[#3B31DE]/50" />
                    </div>

                    {/* Inner OLED Screen Canvas */}
                    <div className="relative h-full w-full rounded-[11px] sm:rounded-[13px] overflow-hidden bg-[#0B0B14] border border-white/10 flex flex-col">
                      {/* Slim Compact macOS Browser Tab Bar */}
                      <div className="relative z-20 flex items-center justify-between gap-2 bg-[#141524] border-b border-[#2A2A40] px-2.5 sm:px-3.5 h-8 sm:h-9 shrink-0">
                        {/* macOS Traffic Lights */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
                          <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
                          <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
                        </div>

                        {/* Interactive Browser Tabs */}
                        <div className="flex items-center gap-1 sm:gap-1.5 min-w-0 flex-1 max-w-[330px] pl-1">
                          <button
                            type="button"
                            onClick={() => setActiveTab("route")}
                            className={`group flex items-center gap-1.5 rounded-md px-2 sm:px-2.5 py-1 text-[10px] sm:text-[11px] font-medium truncate transition-colors ${
                              activeTab === "route"
                                ? "bg-[#23253E] text-white border border-[#B9B4FF]/25 shadow-sm"
                                : "text-[#8A8AA0] hover:text-white hover:bg-white/5"
                            }`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-[#27C93F] shrink-0" />
                            <span className="truncate">Live Route · Asia → Europe</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setActiveTab("curriculum")}
                            className={`hidden sm:flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium truncate transition-colors ${
                              activeTab === "curriculum"
                                ? "bg-[#23253E] text-white border border-[#B9B4FF]/25 shadow-sm"
                                : "text-[#8A8AA0] hover:text-white hover:bg-white/5"
                            }`}
                          >
                            <BookOpen className="h-3 w-3 text-[#B9B4FF] shrink-0" />
                            <span className="truncate">26 Parts · Syllabus</span>
                          </button>
                        </div>

                        {/* Compact Address Pill */}
                        <div className="hidden md:flex items-center gap-1 rounded-md bg-[#0B0B14]/80 border border-[#2A2A40] px-2 py-0.5 text-[10px] font-mono-tech text-[#8A8AA0] shrink-0">
                          <Lock className="h-2.5 w-2.5 text-[#B9B4FF]" />
                          <span>entnt.in/fleet</span>
                        </div>
                      </div>

                      {/* Browser Viewport Area */}
                      <div className="relative flex-1 w-full overflow-hidden">
                        {activeTab === "route" ? (
                          <>
                            <img
                              src="/images/hero-vessel.jpg"
                              alt="Modern container vessel cruising across deep ocean waters"
                              className="h-full w-full object-cover"
                            />

                            <div
                              aria-hidden="true"
                              className="absolute inset-0 bg-gradient-to-t from-[#0B0B14]/92 via-[#0B0B14]/25 to-[#0B0B14]/35"
                            />

                            {/* Clean Live Trade Route Tag */}
                            <div className="hidden sm:inline-flex absolute top-3 left-3 z-10 items-center gap-2 rounded-full bg-[#0B0B14]/80 backdrop-blur-md border border-[#2A2A40] px-2.5 py-0.5">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#B9B4FF] animate-pulse" />
                              <span className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-[#B9B4FF]">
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
                            <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-3 sm:left-3 sm:right-3 rounded-xl sm:rounded-2xl bg-[#0B0B14]/88 backdrop-blur-xl border border-[#2A2A40] shadow-xl grid grid-cols-3 divide-x divide-dashed divide-[#2A2A40]">
                              <div className="px-2.5 py-2 sm:px-3.5 sm:py-2.5">
                                <div className="flex items-center gap-1.5 font-mono-tech text-[9px] sm:text-[10px] uppercase tracking-wider text-[#B9B4FF]">
                                  <span className="h-1.5 w-1.5 rounded-full bg-[#B9B4FF]" />
                                  Duration
                                </div>
                                <div className="mt-0.5 font-display font-extrabold text-sm sm:text-lg text-white">
                                  6 Months
                                </div>
                                <div className="text-[9.5px] sm:text-[10.5px] text-[#8A8AA0] truncate">
                                  6th Sem · Remote
                                </div>
                              </div>

                              <div className="px-2.5 py-2 sm:px-3.5 sm:py-2.5">
                                <div className="flex items-center gap-1.5 font-mono-tech text-[9px] sm:text-[10px] uppercase tracking-wider text-white/80">
                                  <span className="h-1.5 w-1.5 rounded-full bg-[#3B31DE]" />
                                  Cohort
                                </div>
                                <div className="mt-0.5 font-display font-extrabold text-sm sm:text-lg text-white">
                                  10–15
                                </div>
                                <div className="text-[9.5px] sm:text-[10.5px] text-[#8A8AA0] truncate">
                                  3rd-Year Students
                                </div>
                              </div>

                              <div className="px-2.5 py-2 sm:px-3.5 sm:py-2.5">
                                <div className="flex items-center gap-1.5 font-mono-tech text-[9px] sm:text-[10px] uppercase tracking-wider text-[#B9B4FF]">
                                  <Sparkles className="h-2.5 w-2.5" />
                                  Curriculum
                                </div>
                                <div className="mt-0.5 font-display font-extrabold text-sm sm:text-lg text-white">
                                  26 Parts
                                </div>
                                <div className="text-[9.5px] sm:text-[10.5px] text-[#8A8AA0] truncate">
                                  291 Topics · 5 Sections
                                </div>
                              </div>
                            </div>
                          </>
                        ) : (
                          /* Secondary Interactive Tab inside MacBook Browser */
                          <div className="h-full w-full bg-gradient-to-br from-[#0F1224] via-[#0B0B14] to-[#15152A] p-4 sm:p-6 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#B9B4FF]">
                                  Curriculum Architecture
                                </span>
                                <a
                                  href="#curriculum"
                                  className="text-[11px] font-semibold text-[#B9B4FF] hover:text-white underline underline-offset-4"
                                >
                                  Open Full Index →
                                </a>
                              </div>
                              <h3 className="mt-1.5 font-display font-bold text-lg sm:text-2xl text-white">
                                5 Sections · 26 Parts · 291 Topics
                              </h3>
                              <p className="mt-1 text-xs sm:text-sm text-[#8A8AA0]">
                                Structured progression from vessel anatomy to technical ship management.
                              </p>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5 my-2">
                              {[
                                { n: "01", title: "Start Here", count: "2 Parts · 15 Topics" },
                                { n: "02", title: "The Ship", count: "5 Parts · 80 Topics" },
                                { n: "03", title: "The Industry", count: "6 Parts · 86 Topics" },
                                { n: "04", title: "Ship Mgmt", count: "11 Parts · 97 Topics" },
                                { n: "05", title: "Paths & Practice", count: "2 Parts · 13 Topics" },
                              ].map((s) => (
                                <a
                                  key={s.n}
                                  href="#curriculum"
                                  className="rounded-xl border border-[#2A2A40] bg-[#15152A]/85 hover:border-[#B9B4FF]/60 p-2.5 transition-colors"
                                >
                                  <div className="font-mono-tech text-[10px] text-[#B9B4FF]">{s.n}</div>
                                  <div className="font-display font-bold text-xs sm:text-sm text-white truncate">
                                    {s.title}
                                  </div>
                                  <div className="text-[10px] text-[#8A8AA0]">{s.count}</div>
                                </a>
                              ))}
                            </div>

                            <div className="flex items-center justify-between text-[11px] text-[#8A8AA0] border-t border-[#2A2A40] pt-2">
                              <span>Includes AI Tutor, Case Studies &amp; Checkpoints</span>
                              <button
                                type="button"
                                onClick={() => setActiveTab("route")}
                                className="text-[#B9B4FF] hover:text-white font-semibold"
                              >
                                ← Back to Route
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Subtle Display Anti-Glare Diagonal Highlight */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] to-white/[0.06]"
                        />

                        {/* Auto-Sleep Screen Dim Overlay during Lid Closure */}
                        <div
                          ref={screenDimRef}
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-[#05050A] opacity-0"
                        />
                      </div>
                    </div>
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
