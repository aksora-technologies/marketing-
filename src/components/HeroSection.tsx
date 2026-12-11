import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, CheckCircle2, Sparkles, Play, Lock, BookOpen, LayoutDashboard, Bot, Ship, Award } from "lucide-react";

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
  const [activeTab, setActiveTab] = useState<"route" | "curriculum">("route");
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
                            <span className="truncate">Dashboard · Cadet View</span>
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
                          <div className="flex h-full w-full bg-[#0B0B14]">
                            {/* Sidebar */}
                            <aside className="hidden sm:flex w-[104px] shrink-0 flex-col gap-0.5 border-r border-[#1E1F33] bg-[#0F1020] p-2">
                              <div className="flex items-center gap-1.5 px-1.5 py-1 mb-1">
                                <img src="/entntlogo.svg" alt="" className="h-3.5 w-3.5 brightness-0 invert" />
                                <span className="font-display font-bold text-[10px] tracking-[0.16em] text-white">ENTNT</span>
                              </div>
                              {[
                                { i: LayoutDashboard, l: "Dashboard", on: true },
                                { i: BookOpen, l: "Curriculum" },
                                { i: Bot, l: "AI Tutor" },
                                { i: Ship, l: "Fleet" },
                                { i: Award, l: "Certificate" },
                              ].map(({ i: Icon, l, on }) => (
                                <div
                                  key={l}
                                  className={`flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[9.5px] font-medium ${
                                    on ? "bg-[#3B31DE]/25 text-white" : "text-[#8A8AA0]"
                                  }`}
                                >
                                  <Icon className={`h-3 w-3 ${on ? "text-[#B9B4FF]" : ""}`} />
                                  {l}
                                </div>
                              ))}
                              <div className="mt-auto rounded-lg border border-[#2A2A40] bg-[#15162A] p-1.5">
                                <div className="text-[8.5px] text-[#8A8AA0]">Stipend track</div>
                                <div className="font-display font-bold text-[10px] text-white">Top 10%</div>
                                <div className="mt-1 h-1 rounded-full bg-[#23253E]">
                                  <div className="h-1 w-[78%] rounded-full bg-gradient-to-r from-[#3B31DE] to-[#B9B4FF]" />
                                </div>
                              </div>
                            </aside>

                            {/* Main */}
                            <div className="flex min-w-0 flex-1 flex-col gap-2 p-2.5 sm:p-3">
                              <div className="flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="font-display font-bold text-[11px] sm:text-[13px] text-white truncate">
                                    Welcome back, Cadet
                                  </div>
                                  <div className="text-[8.5px] sm:text-[9.5px] text-[#8A8AA0] truncate">
                                    Part 9 · Chartering &amp; Voyage Basics
                                  </div>
                                </div>
                                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#27C93F]/30 bg-[#27C93F]/10 px-1.5 py-0.5 text-[8.5px] font-medium text-[#6EE787]">
                                  <span className="h-1 w-1 rounded-full bg-[#27C93F] animate-pulse" />
                                  AI Tutor online
                                </span>
                              </div>

                              <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                                {[
                                  { l: "Course progress", v: "68%", d: "+12% this week", bar: 68 },
                                  { l: "Topics done", v: "198", d: "of 291 topics", bar: 68 },
                                  { l: "Learning streak", v: "21d", d: "Personal best", bar: 85 },
                                ].map((c) => (
                                  <div key={c.l} className="rounded-lg border border-[#23253E] bg-[#12132A] p-1.5 sm:p-2">
                                    <div className="text-[8px] sm:text-[9px] text-[#8A8AA0] truncate">{c.l}</div>
                                    <div className="font-display font-extrabold text-[13px] sm:text-[17px] leading-tight text-white">
                                      {c.v}
                                    </div>
                                    <div className="text-[8px] sm:text-[8.5px] text-[#6EE787] truncate">{c.d}</div>
                                    <div className="mt-1 h-[3px] rounded-full bg-[#23253E]">
                                      <div
                                        className="h-[3px] rounded-full bg-gradient-to-r from-[#3B31DE] to-[#B9B4FF]"
                                        style={{ width: `${c.bar}%` }}
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <div className="grid min-h-0 flex-1 grid-cols-5 gap-1.5 sm:gap-2">
                                {/* Weekly activity chart */}
                                <div className="col-span-3 flex min-h-0 flex-col rounded-lg border border-[#23253E] bg-[#12132A] p-2">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[9px] sm:text-[10px] font-semibold text-white">Weekly learning</span>
                                    <span className="font-mono-tech text-[8px] text-[#B9B4FF]">12.4 hrs</span>
                                  </div>
                                  <svg viewBox="0 0 240 80" preserveAspectRatio="none" className="mt-1 min-h-0 w-full flex-1">
                                    <defs>
                                      <linearGradient id="heroAreaGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#6C63FF" stopOpacity="0.55" />
                                        <stop offset="100%" stopColor="#3B31DE" stopOpacity="0" />
                                      </linearGradient>
                                    </defs>
                                    {[20, 40, 60].map((y) => (
                                      <line key={y} x1="0" x2="240" y1={y} y2={y} stroke="#23253E" strokeDasharray="3 4" />
                                    ))}
                                    <path
                                      d="M0 62 C20 56, 32 48, 48 50 C68 52, 78 34, 96 32 C116 30, 126 44, 144 38 C164 32, 176 14, 196 16 C214 18, 226 8, 240 6 L240 80 L0 80 Z"
                                      fill="url(#heroAreaGrad)"
                                    />
                                    <path
                                      d="M0 62 C20 56, 32 48, 48 50 C68 52, 78 34, 96 32 C116 30, 126 44, 144 38 C164 32, 176 14, 196 16 C214 18, 226 8, 240 6"
                                      fill="none"
                                      stroke="#B9B4FF"
                                      strokeWidth="1.8"
                                      strokeLinecap="round"
                                      vectorEffect="non-scaling-stroke"
                                    />
                                  </svg>
                                  <div className="mt-0.5 flex justify-between font-mono-tech text-[7.5px] text-[#6B6B85]">
                                    {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                                      <span key={i}>{d}</span>
                                    ))}
                                  </div>
                                </div>

                                {/* Live route card */}
                                <div className="relative col-span-2 min-h-0 overflow-hidden rounded-lg border border-[#23253E]">
                                  <img
                                    src="/images/hero-vessel.jpg"
                                    alt="Container vessel cruising across deep ocean"
                                    className="absolute inset-0 h-full w-full object-cover"
                                  />
                                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B14] via-[#0B0B14]/40 to-[#0B0B14]/20" />
                                  <svg viewBox="0 0 120 80" className="absolute inset-0 h-full w-full" aria-hidden="true">
                                    <path
                                      id="heroMiniRoute"
                                      d="M12 58 C30 30, 54 44, 72 28 C86 16, 100 20, 110 12"
                                      fill="none"
                                      stroke="#B9B4FF"
                                      strokeWidth="1.6"
                                      strokeLinecap="round"
                                      strokeDasharray="3 3"
                                      className="animate-route-flow"
                                    />
                                    <circle r="2.8" fill="#fff">
                                      <animateMotion dur="6s" repeatCount="indefinite" path="M12 58 C30 30, 54 44, 72 28 C86 16, 100 20, 110 12" />
                                    </circle>
                                    <circle cx="12" cy="58" r="2" fill="#B9B4FF" />
                                    <circle cx="110" cy="12" r="2.4" fill="#3B31DE" stroke="#fff" strokeWidth="0.8" />
                                  </svg>
                                  <div className="absolute bottom-1.5 left-2 right-2">
                                    <div className="font-display font-bold text-[10px] sm:text-[11px] text-white">Vietnam → Rotterdam</div>
                                    <div className="text-[8px] text-[#B9B4FF]/80">via Suez Canal · 18 days</div>
                                  </div>
                                </div>
                              </div>

                            </div>
                          </div>
                        ) : (
                          <div className="h-full w-full bg-[#0B0B14] p-3 sm:p-4 flex flex-col gap-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="font-mono-tech text-[8.5px] uppercase tracking-[0.14em] text-[#B9B4FF]">
                                  Curriculum Architecture
                                </span>
                                <h3 className="mt-0.5 font-display font-bold text-sm sm:text-lg text-white">
                                  5 Sections · 26 Parts · 291 Topics
                                </h3>
                                <p className="text-[9px] sm:text-[10.5px] text-[#8A8AA0]">
                                  From vessel anatomy to technical ship management.
                                </p>
                              </div>
                              <a
                                href="#curriculum"
                                className="shrink-0 rounded-md bg-[#3B31DE] px-2 py-1 text-[9px] sm:text-[10px] font-semibold text-white"
                              >
                                Open index →
                              </a>
                            </div>

                            <div className="flex-1 min-h-0 flex flex-col justify-between gap-1">
                              {[
                                { n: "01", title: "Start Here", count: "2 Parts · 15 Topics", w: 8 },
                                { n: "02", title: "The Ship", count: "5 Parts · 80 Topics", w: 36 },
                                { n: "03", title: "The Industry", count: "6 Parts · 86 Topics", w: 66 },
                                { n: "04", title: "Ship Management", count: "11 Parts · 97 Topics", w: 100 },
                                { n: "05", title: "Paths & Practice", count: "2 Parts · 13 Topics", w: 22 },
                              ].map((s) => (
                                <a
                                  key={s.n}
                                  href="#curriculum"
                                  className="flex items-center gap-2 rounded-lg border border-[#23253E] bg-[#12132A] px-2 py-1.5 hover:border-[#B9B4FF]/50 transition-colors"
                                >
                                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#3B31DE]/25 font-mono-tech text-[9px] text-[#B9B4FF]">
                                    {s.n}
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-baseline justify-between gap-2">
                                      <span className="truncate font-display font-semibold text-[10px] sm:text-[11px] text-white">
                                        {s.title}
                                      </span>
                                      <span className="shrink-0 text-[8.5px] text-[#8A8AA0]">{s.count}</span>
                                    </div>
                                    <div className="mt-1 h-[3px] rounded-full bg-[#23253E]">
                                      <div
                                        className="h-[3px] rounded-full bg-gradient-to-r from-[#3B31DE] to-[#B9B4FF]"
                                        style={{ width: `${s.w}%` }}
                                      />
                                    </div>
                                  </div>
                                </a>
                              ))}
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
