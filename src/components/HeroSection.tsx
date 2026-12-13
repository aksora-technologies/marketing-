import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { HeroMacbookScreen } from "./HeroMacbookScreen";

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  onOpenApplyModal: () => void;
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

export const HeroSection: React.FC<HeroSectionProps> = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const laptopAssemblyRef = useRef<HTMLDivElement>(null);
  const lidRef = useRef<HTMLDivElement>(null);
  const screenDimRef = useRef<HTMLDivElement>(null);
  const screenHaloRef = useRef<HTMLDivElement>(null);
  const keyGlowRef = useRef<HTMLDivElement>(null);
  const deckShadowRef = useRef<HTMLDivElement>(null);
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
        const screenHalo = screenHaloRef.current;
        const keyGlow = keyGlowRef.current;
        const deckShadow = deckShadowRef.current;
        const lidSheen = lidSheenRef.current;

        if (section && assembly && lid) {
          gsap.set(lid, { rotateX: -1, transformOrigin: "50% 100%" });
          gsap.set(assembly, { rotateX: 0, y: 0, transformOrigin: "50% 100%" });

          const macTl = gsap.timeline({
            scrollTrigger: {
              trigger: isDesktop ? section : assembly,
              start: isDesktop ? "top top" : "top 24%",
              end: isDesktop ? "62% top" : "bottom 12%",
              scrub: 0.45,
            },
          });

          // Smooth physical Space Black MacBook lid closure onto a rock-solid level +69deg base (base stays level, zero tilt)
          macTl.to(
            lid,
            {
              rotateX: -111,
              transformOrigin: "50% 100%",
              ease: "power1.inOut",
              duration: 1,
            },
            0
          );

          if (screenHalo) {
            macTl.to(
              screenHalo,
              {
                opacity: 0,
                scale: 0.85,
                ease: "power2.in",
                duration: 0.55,
              },
              0.08
            );
          }

          if (keyGlow) {
            macTl.to(
              keyGlow,
              {
                opacity: 0,
                ease: "power2.in",
                duration: 0.5,
              },
              0.08
            );
          }

          if (deckShadow) {
            macTl.to(
              deckShadow,
              {
                opacity: 0.9,
                ease: "power1.inOut",
                duration: 0.72,
              },
              0.22
            );
          }

          if (screenDim) {
            macTl.to(
              screenDim,
              {
                opacity: 0.96,
                ease: "power2.in",
                duration: 0.65,
              },
              0.2
            );
          }

          if (lidSheen) {
            macTl.fromTo(
              lidSheen,
              { opacity: 0, xPercent: -32 },
              {
                opacity: 0.85,
                xPercent: 20,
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

            {/* Single Magnetic CTA */}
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
            </div>
          </div>

          {/* RIGHT 3D SPACE BLACK MACBOOK PRO WORKSTATION (Symmetric level base + animated lid & dynamic screen glow) */}
          <div className="hero-stagger lg:col-span-6">
            <div
              className="relative mx-auto w-full max-w-[590px] pb-[34%]"
              style={{ perspective: "1650px", perspectiveOrigin: "50% 42%" }}
            >
              {/* Symmetric Screen Backlight Ambient Glow (ON when lid open, fades OFF cleanly as lid shuts) */}
              <div
                ref={screenHaloRef}
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-6 -top-6 bottom-[26%] rounded-[36px] blur-3xl opacity-85 will-change-transform"
                style={{
                  background:
                    "radial-gradient(70% 60% at 50% 46%, rgba(86,108,255,0.34), rgba(255,112,72,0.22) 48%, rgba(56,92,255,0.12) 72%, transparent 100%)",
                }}
              />

              {/* Centered Symmetric Chassis Contact Shadow on Desk */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[2%] left-[4%] right-[4%] h-7 rounded-full bg-black/90 blur-xl"
              />

              {/* 3D Assembly Pivot (Base stays stationary & completely level left=right) */}
              <div
                ref={laptopAssemblyRef}
                className="relative w-full will-change-transform"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* ================= LOWER SPACE BLACK ANODIZED DECK (+69deg symmetric trapezoid matching lid 1:1) ================= */}
                <div
                  aria-hidden="true"
                  className="absolute top-full left-0 w-full h-full origin-top pointer-events-none"
                  style={{
                    transform: "rotateX(69deg)",
                    transformStyle: "preserve-3d",
                  }}
                >
                  {/* Main Space Black Unibody Top Case (100% Left/Right Mirror-Symmetric Anodized Shading) */}
                  <div
                    className="relative h-full w-full rounded-b-[16px] rounded-t-[2px] border border-white/[0.13] bg-gradient-to-b from-[#23252C] via-[#2B2D35] to-[#202228] shadow-2xl overflow-hidden flex flex-col items-center pt-[2.8%] pb-[4.2%] px-[3.2%]"
                    style={{ transformStyle: "preserve-3d" }}
                  >
                    {/* Centered Black Hinge Clutch Barrel (80% width matching MacBook Pro) */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[78%] h-[8px] rounded-b-[3px] bg-gradient-to-b from-[#040406] via-[#131418] to-[#0A0B0E] border-b border-white/[0.08]" />

                    {/* Strictly Symmetric Left & Right Chamfered Edge Highlights */}
                    <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.09)_0%,rgba(255,255,255,0.02)_10%,transparent_50%,rgba(255,255,255,0.02)_90%,rgba(255,255,255,0.09)_100%)]" />

                    {/* Dynamic Symmetric Screen Bounce Illumination on Keyboard & Palmrest (turns OFF cleanly on close) */}
                    <div
                      ref={keyGlowRef}
                      className="pointer-events-none absolute inset-0 z-10 mix-blend-screen opacity-90"
                      style={{
                        background:
                          "radial-gradient(84% 72% at 50% 4%, rgba(162,188,255,0.24) 0%, rgba(255,142,102,0.16) 40%, rgba(72,118,255,0.09) 70%, transparent 100%)",
                      }}
                    />

                    {/* Deepening Occlusion Shadow across Keyboard Deck during Closure */}
                    <div
                      ref={deckShadowRef}
                      className="pointer-events-none absolute inset-0 z-20 bg-[#050609] opacity-0"
                    />

                    {/* Symmetric Side Speaker Grilles + 6-Row Matte Black Scissor Keyboard */}
                    <div className="relative z-10 mt-[2.6%] flex w-full items-stretch gap-[1.8%]" style={{ height: "54%" }}>
                      <div
                        className="w-[6.8%] rounded-[4px] opacity-90"
                        style={{
                          backgroundImage: "radial-gradient(circle, #060609 36%, transparent 42%)",
                          backgroundSize: "4px 4px",
                          backgroundColor: "#17181D",
                          boxShadow: "inset 0 1px 2px rgba(0,0,0,0.85)",
                        }}
                      />

                      <div className="flex min-w-0 flex-1 flex-col gap-[2.5px] rounded-[7px] bg-[#0B0C10] p-[4px] sm:p-[5px] shadow-[inset_0_2px_7px_rgba(0,0,0,0.95)] border border-black/80">
                        {KEY_ROWS.map((row, ri) => (
                          <div key={ri} className={`flex gap-[2.5px] ${ri === 0 ? "flex-[0.58]" : "flex-1"}`}>
                            {row.map((w, ki) => (
                              <div
                                key={ki}
                                className="relative rounded-[2.5px] bg-gradient-to-b from-[#212329] to-[#15161B] border-t border-white/[0.14] shadow-[0_1px_0_rgba(0,0,0,0.95)]"
                                style={{ flex: w }}
                              />
                            ))}
                          </div>
                        ))}
                      </div>

                      <div
                        className="w-[6.8%] rounded-[4px] opacity-90"
                        style={{
                          backgroundImage: "radial-gradient(circle, #060609 36%, transparent 42%)",
                          backgroundSize: "4px 4px",
                          backgroundColor: "#17181D",
                          boxShadow: "inset 0 1px 2px rgba(0,0,0,0.85)",
                        }}
                      />
                    </div>

                    {/* Centered Flush Force Touch Glass Trackpad */}
                    <div className="relative z-10 mt-[3.2%] w-[43%] flex-1 rounded-[9px] bg-gradient-to-b from-[#25272E] to-[#1E2026] border border-black/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_1px_3px_rgba(0,0,0,0.45)]">
                      <div className="absolute inset-0 rounded-[9px] bg-gradient-to-b from-white/[0.04] to-transparent" />
                    </div>
                  </div>

                  {/* EXTRUDED 3D FRONT VERTICAL CHASSIS EDGE + BRIGHT CONCAVE THUMB CUTOUT + SYMMETRIC RUBBER FEET */}
                  <div
                    className="relative left-0 w-full h-[10px] sm:h-[12px] origin-top rounded-b-[11px] border-x border-b border-black/90 bg-gradient-to-b from-[#45474F] via-[#2B2D34] to-[#121318] shadow-[0_8px_16px_rgba(0,0,0,0.92)]"
                    style={{
                      transform: "translateY(-1px) rotateX(-69deg)",
                      transformStyle: "preserve-3d",
                    }}
                  >
                    {/* Machined Bright Anodized Aluminum Thumb Scoop Notch */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[15.5%] h-[6.5px] sm:h-[7.5px] rounded-b-[6px] bg-gradient-to-b from-[#D5D9E2] via-[#9BA0AB] to-[#5D616B] shadow-[inset_0_-1.5px_2px_rgba(0,0,0,0.55),0_1px_0_rgba(255,255,255,0.18)] border-x border-black/40" />

                    {/* Identical Matte Black Corner Feet resting evenly left & right */}
                    <div className="absolute -bottom-[3px] left-[4.2%] w-[7.5%] h-[3.5px] rounded-b-full bg-[#090A0D] shadow-[0_2px_4px_rgba(0,0,0,0.95)]" />
                    <div className="absolute -bottom-[3px] right-[4.2%] w-[7.5%] h-[3.5px] rounded-b-full bg-[#090A0D] shadow-[0_2px_4px_rgba(0,0,0,0.95)]" />
                  </div>
                </div>

                {/* ================= HINGED SPACE BLACK LID (Retina Display + Anodized Outer Shell Back) ================= */}
                <div
                  ref={lidRef}
                  className="relative w-full h-full origin-bottom will-change-transform"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  {/* ---------- OUTER SPACE BLACK BRUSHED BACK SHELL (Revealed cleanly as lid closes on scroll down) ---------- */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[14px] sm:rounded-[18px] p-[1.5px] bg-gradient-to-b from-[#4B4D56] via-[#25272D] to-[#111216] shadow-2xl"
                    style={{
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      transform: "rotateX(180deg) translateZ(1.5px)",
                    }}
                  >
                    <div className="relative w-full h-full rounded-[13px] sm:rounded-[16.5px] overflow-hidden bg-gradient-to-br from-[#2B2D34] via-[#1B1C22] to-[#0F1014] border border-white/[0.08] flex flex-col items-center justify-center">
                      {/* Sweeping Anodized Metal Sheen on Closure */}
                      <div
                        ref={lidSheenRef}
                        className="pointer-events-none absolute -inset-12 bg-gradient-to-tr from-transparent via-white/15 to-transparent -rotate-12 opacity-0"
                      />

                      {/* Engraved Dark-Chrome Minimal ENTNT Emblem */}
                      <div className="relative z-10 flex flex-col items-center gap-2 select-none">
                        <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-4 py-1.5 backdrop-blur-sm shadow-lg">
                          <img
                            src="/entntlogo.svg"
                            alt=""
                            className="h-4 w-4 brightness-0 invert opacity-85"
                          />
                          <span className="font-display font-bold tracking-[0.2em] text-xs text-white/90">
                            ENTNT
                          </span>
                        </div>
                        <span className="font-mono-tech text-[9px] uppercase tracking-[0.22em] text-white/45">
                          Space Black · Maritime Edition
                        </span>
                      </div>

                      {/* Precision Machined Lid Lip Recess */}
                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-14 h-[2px] rounded-full bg-white/15" />
                    </div>
                  </div>

                  {/* ---------- FRONT LIQUID RETINA XDR BEZEL + LIVE MACOS DISPLAY ---------- */}
                  <div
                    className="relative w-full rounded-[14px] sm:rounded-[18px] p-[1.5px] bg-gradient-to-b from-[#4E5059] via-[#272930] to-[#14151A] shadow-[0_24px_70px_rgba(0,0,0,0.88)]"
                    style={{
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      transform: "translateZ(1.5px)",
                    }}
                  >
                    <div className="relative w-full rounded-[12.5px] sm:rounded-[16.5px] p-[5px] sm:p-[7px] bg-[#040406] ring-1 ring-inset ring-white/[0.08]">
                      {/* MacBook Pro Camera Island Notch dipping cleanly into the Menu Bar center */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-[4px] sm:top-[5px] left-1/2 -translate-x-1/2 z-30 h-[11px] sm:h-[13.5px] w-[58px] sm:w-[70px] rounded-b-[5px] bg-[#040406] flex items-center justify-center gap-1.5"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-[#0F1E34] ring-1 ring-[#3D5B8A]/45" />
                        <span className="h-1 w-1 rounded-full bg-[#27C93F]/65" />
                      </div>

                      {/* Inner Real macOS Retina Screen (Helios Sunburst Wallpaper, Chrome, ShipOps & Cursor) */}
                      <HeroMacbookScreen screenDimRef={screenDimRef} />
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
