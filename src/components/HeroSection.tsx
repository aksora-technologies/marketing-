import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, CheckCircle2, Play } from "lucide-react";
import { HeroMacbookScreen } from "./HeroMacbookScreen";

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  onOpenApplyModal: () => void;
  onOpenVideoModal: () => void;
}

// MacBook Pro keyboard layout: relative key widths per row (function row first)
const KEY_ROWS: number[][] = [
  [1.5, ...Array(12).fill(1), 1.2],
  [...Array(13).fill(1), 1.6],
  [1.5, ...Array(12).fill(1), 1.1],
  [1.8, ...Array(11).fill(1), 1.9],
  [2.3, ...Array(10).fill(1), 2.4],
  [1, 1, 1, 1.25, 5.2, 1.25, 1, 1, 1],
];

const HIGHLIGHTS = [
  "Open to 3rd-year students",
  "Zero interviews or tests",
  "AI-tutored fleet training",
  "Merit-based paid track",
];

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenVideoModal }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const laptopAssemblyRef = useRef<HTMLDivElement>(null);
  const lidRef = useRef<HTMLDivElement>(null);
  const screenDimRef = useRef<HTMLDivElement>(null);
  const lidSheenRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);

  const glowRef = useRef<HTMLDivElement>(null);
  const glowSoftRef = useRef<HTMLDivElement>(null);
  const cellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    const move = (e: MouseEvent) => {
      const r = sec.getBoundingClientRect();
      const x = `${e.clientX - r.left}px`;
      const y = `${e.clientY - r.top}px`;
      [glowRef.current, glowSoftRef.current].forEach((el) => {
        if (!el) return;
        el.style.setProperty("--mx", x);
        el.style.setProperty("--my", y);
        el.style.opacity = "1";
      });
      if (cellRef.current) {
        const cx = Math.floor((e.clientX - r.left) / 36) * 36;
        const cy = Math.floor((e.clientY - r.top) / 36) * 36;
        cellRef.current.style.transform = `translate(${cx}px, ${cy}px)`;
        cellRef.current.style.opacity = "1";
      }
    };
    const leave = () => {
      [glowRef.current, glowSoftRef.current].forEach((el) => {
        if (el) el.style.opacity = "0";
      });
      if (cellRef.current) cellRef.current.style.opacity = "0";
    };
    sec.addEventListener("mousemove", move);
    sec.addEventListener("mouseleave", leave);
    return () => {
      sec.removeEventListener("mousemove", move);
      sec.removeEventListener("mouseleave", leave);
    };
  }, []);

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
            ;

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
          backgroundSize: "100% 100%, 100% 100%, 36px 36px, 36px 36px",
          maskImage: "linear-gradient(to bottom, black 0%, black 72%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 72%, transparent 100%)",
        }}
      />

      {/* Cursor glow inside the grid cells (no borders/edges): each cell glows from its centre, fading with distance */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500"
        style={{
          backgroundImage:
            "radial-gradient(circle at center, rgba(120,110,255,0.42) 0%, rgba(90,80,245,0.16) 45%, transparent 72%)",
          backgroundSize: "36px 36px",
          maskImage:
            "radial-gradient(340px circle at var(--mx, 50%) var(--my, 50%), black 0%, rgba(0,0,0,0.5) 40%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(340px circle at var(--mx, 50%) var(--my, 50%), black 0%, rgba(0,0,0,0.5) 40%, transparent 100%)",
        }}
      />
      <div
        ref={glowSoftRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500"
        style={{
          backgroundImage:
            "radial-gradient(circle at center, rgba(215,210,255,0.55) 0%, rgba(150,140,255,0.2) 40%, transparent 68%)",
          backgroundSize: "36px 36px",
          maskImage:
            "radial-gradient(120px circle at var(--mx, 50%) var(--my, 50%), black 0%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(120px circle at var(--mx, 50%) var(--my, 50%), black 0%, transparent 100%)",
        }}
      />
      <div
        ref={cellRef}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-[36px] w-[36px] opacity-0 transition-[opacity,transform] duration-150 ease-out"
        style={{
          background:
            "radial-gradient(circle at center, rgba(190,182,255,0.75) 0%, rgba(120,110,255,0.35) 45%, transparent 72%)",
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
                className="relative w-full will-change-transform"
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
                  {/* Space-Gray Anodized Aluminum Deck Body (MacBook Pro top case) */}
                  <div className="relative h-full w-full rounded-b-[26px] rounded-t-[3px] border border-white/20 bg-gradient-to-b from-[#454861] via-[#343650] to-[#2A2C40] shadow-2xl overflow-hidden flex flex-col items-center py-[3.5%] px-[3%]">
                    {/* Hinge band */}
                    <div className="absolute top-0 left-0 right-0 h-[7px] bg-gradient-to-b from-[#05050A] via-[#2A2C40] to-[#3A3D58] border-b border-white/15" />
                    <div className="absolute inset-0 bg-gradient-to-br from-white/[0.07] via-transparent to-black/20" />

                    {/* Speaker grilles + keyboard well */}
                    <div className="relative mt-[2.5%] flex w-full items-stretch gap-[1.6%]" style={{ height: "56%" }}>
                      <div
                        className="w-[6.5%] rounded-md opacity-90"
                        style={{
                          backgroundImage: "radial-gradient(circle, #07070D 38%, transparent 42%)",
                          backgroundSize: "5px 5px",
                          backgroundColor: "#171827",
                          boxShadow: "inset 0 1px 2px rgba(0,0,0,0.8)",
                        }}
                      />
                      <div className="flex min-w-0 flex-1 flex-col gap-[2px] rounded-lg bg-[#05050A] p-[5px] shadow-[inset_0_2px_6px_rgba(0,0,0,0.9)] border border-black/70">
                        {KEY_ROWS.map((row, ri) => (
                          <div key={ri} className={`flex gap-[2px] ${ri === 0 ? "flex-[0.62]" : "flex-1"}`}>
                            {row.map((w, ki) => (
                              <div
                                key={ki}
                                className="rounded-[2px] bg-gradient-to-b from-[#232538] to-[#14151F] border-t border-[#B9B4FF]/25 shadow-[0_1px_0_rgba(0,0,0,0.9)]"
                                style={{ flex: w }}
                              />
                            ))}
                          </div>
                        ))}
                      </div>
                      <div
                        className="w-[6.5%] rounded-md opacity-90"
                        style={{
                          backgroundImage: "radial-gradient(circle, #07070D 38%, transparent 42%)",
                          backgroundSize: "5px 5px",
                          backgroundColor: "#171827",
                          boxShadow: "inset 0 1px 2px rgba(0,0,0,0.8)",
                        }}
                      />
                    </div>

                    {/* Force Touch Glass Trackpad */}
                    <div className="relative mt-[3.5%] w-[46%] flex-1 mb-[4%] rounded-[10px] bg-gradient-to-b from-[#2F3148] to-[#262839] border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_1px_6px_rgba(0,0,0,0.5)]">
                      <div className="absolute inset-0 rounded-[10px] bg-gradient-to-br from-white/[0.06] to-transparent" />
                    </div>

                    {/* Front Thumb Scoop Notch */}
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[16%] h-[8px] rounded-t-full bg-[#0A0A12] border-t border-white/25" />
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

                  {/* ---------- FRONT RETINA DISPLAY + REAL MACOS SCREEN ---------- */}
                  <div
                    className="relative w-full rounded-[18px] sm:rounded-[22px] pt-[14px] sm:pt-[18px] px-[7px] sm:px-[9px] pb-[7px] sm:pb-[9px] bg-gradient-to-b from-[#3B3D54] via-[#1B1C2B] to-[#0E0F18] border border-white/15 shadow-2xl shadow-black/80"
                    style={{
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      transform: "translateZ(1.5px)",
                    }}
                  >
                    {/* MacBook Top Notch + Camera Lens */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[2px] sm:top-[3px] left-1/2 -translate-x-1/2 z-30 h-[12px] sm:h-[15px] w-[62px] sm:w-[76px] rounded-b-lg bg-[#05050A] flex items-center justify-center gap-1.5 border-x border-b border-white/10"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-[#1C2A44] ring-1 ring-[#3B31DE]/50" />
                      <span className="h-1 w-1 rounded-full bg-[#27C93F]/75" />
                    </div>

                    {/* Inner Real macOS Retina Screen (Tabs, Windows, Dock & Automated Cursor Demo) */}
                    <HeroMacbookScreen screenDimRef={screenDimRef} />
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
