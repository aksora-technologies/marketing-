import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { REAL_WORK_TRACKS } from "../data/programmeData";
import { ArrowRight, Briefcase, Check, Layers } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

export const RealWorkShowcase: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const unitsStripRef = useRef<HTMLDivElement>(null);
  const frameRefs = useRef<(HTMLDivElement | null)[]>([]);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const count = REAL_WORK_TRACKS.length; // 4 items -> 3 transitions (0 -> 3)

      const st = ScrollTrigger.create({
        trigger: section,
        start: "top top+=100",
        end: "bottom bottom-=120",
        scrub: true,
        onUpdate: (self) => {
          // Map progress [0, 1] across the 4 items [0 .. 3]
          const continuous = self.progress * (count - 1);
          const current = Math.min(count - 1, Math.round(continuous));
          setActiveIdx(current);

          // 1. Fox Studio Lot Signature: Scrubbed Mechanical Odometer Digit Roll
          if (unitsStripRef.current) {
            // Strip contains digits 1, 2, 3, 4; translateY by -continuous * 25% of strip height
            const pct = -(continuous / count) * 100;
            unitsStripRef.current.style.transform = `translate3d(0, ${pct.toFixed(3)}%, 0)`;
          }

          // 2. Fox Studio Lot Signature: Scroll-Scrubbed clip-path: inset() Aperture Wipe
          frameRefs.current.forEach((frame, idx) => {
            if (!frame) return;
            if (idx === 0) {
              // Base frame stays open and subtly dims as frame 1 covers it
              const cover = Math.max(0, Math.min(1, continuous));
              frame.style.clipPath = "inset(0%)";
              frame.style.opacity = (1 - cover * 0.32).toFixed(3);
              frame.style.zIndex = "1";
              return;
            }
            const enterProgress = Math.max(0, Math.min(1, continuous - (idx - 1)));
            const nextCover = Math.max(0, Math.min(1, continuous - idx));
            // Aperture expands from 36% inset down to 0% inset
            const insetVal = (1 - enterProgress) * 36;
            frame.style.clipPath = `inset(${insetVal.toFixed(2)}% round 20px)`;
            frame.style.opacity = enterProgress > 0.01 ? (1 - nextCover * 0.32).toFixed(3) : "0";
            frame.style.zIndex = String(idx + 1);
          });
        },
      });

      return () => st.kill();
    });

    return () => mm.revert();
  }, []);

  const currentTrack = REAL_WORK_TRACKS[activeIdx];

  return (
    <section
      id="real-work"
      ref={sectionRef}
      className="relative bg-navy-950 text-white py-20 md:py-28 overflow-x-clip"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 blueprint-dashed-dark-b">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs font-semibold text-brand-cyan tracking-widest uppercase">
              [04] · Real-World Work Opportunities
            </span>
            <span className="h-px w-8 bg-brand-cyan/40" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-blue-200/60">
              Technical Department Exposure
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-yellow/35 bg-brand-yellow/10 px-3 py-1 font-mono-tech text-[11px] text-brand-yellow">
            <Briefcase className="h-3.5 w-3.5" /> For selected paid trainees (Months 3–6)
          </span>
        </div>

        {/* Section Title */}
        <div className="mt-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 blueprint-dashed-dark-b">
          <h2 className="font-display font-extrabold text-3xl sm:text-5xl leading-[1.05] tracking-tight max-w-2xl">
            Learn the Industry.{" "}
            <span className="text-brand-cyan">Experience the Work.</span>
          </h2>
          <p className="text-sm sm:text-base text-blue-100/80 max-w-md leading-relaxed">
            Selected trainees step directly into four core functions inside a ship manager&apos;s technical and software ecosystem.
          </p>
        </div>

        {/* FOX STUDIO LOT INSPIRED 3-COLUMN STICKY SPLIT-SCREEN SHOWCASE (Desktop) */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 relative">
          {/* Column 1: Rotated -90deg Mechanical Rolling Odometer */}
          <div className="hidden lg:flex lg:col-span-2 flex-col justify-between pr-6 border-r border-dashed border-white/15">
            <div className="sticky top-28 flex flex-col items-start gap-8">
              <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-blue-200/50">
                WORK TRACK
              </div>

              {/* Rotated -90deg Mechanical Odometer */}
              <div
                className="origin-bottom-left -rotate-90 translate-y-24 flex items-center font-mono-tech font-bold text-5xl xl:text-6xl text-white select-none"
                aria-hidden="true"
              >
                <span className="text-brand-cyan">[</span>
                <span className="odo-digit-col">
                  <span className="odo-digit-strip">
                    <span>0</span>
                  </span>
                </span>
                <span className="odo-digit-col">
                  <span ref={unitsStripRef} className="odo-digit-strip">
                    <span>1</span>
                    <span>2</span>
                    <span>3</span>
                    <span>4</span>
                  </span>
                </span>
                <span className="text-brand-cyan">]</span>
              </div>

              <div className="mt-28 space-y-2">
                {REAL_WORK_TRACKS.map((t, i) => (
                  <button
                    key={t.index}
                    type="button"
                    onClick={() => {
                      setActiveIdx(i);
                      itemRefs.current[i]?.scrollIntoView({ behavior: "smooth", block: "center" });
                    }}
                    className={`flex items-center gap-2 text-left font-mono-tech text-xs transition-colors ${
                      activeIdx === i ? "text-brand-yellow font-semibold" : "text-white/40 hover:text-white/80"
                    }`}
                  >
                    <span>[{t.index}]</span>
                    <span className="truncate max-w-[130px]">{t.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Column 2: 4 Work Tracks (Scrollable on desktop, Interactive selector on mobile) */}
          <div className="lg:col-span-5 lg:px-8 space-y-6 lg:space-y-28 lg:py-8">
            {/* Mobile/Tablet Selector Pills */}
            <div className="flex lg:hidden flex-wrap gap-2">
              {REAL_WORK_TRACKS.map((t, i) => (
                <button
                  key={t.index}
                  type="button"
                  onClick={() => setActiveIdx(i)}
                  className={`rounded-full px-3.5 py-2 font-mono-tech text-xs font-semibold transition-all ${
                    activeIdx === i
                      ? "bg-brand-cyan text-navy-950"
                      : "bg-white/10 text-white/75"
                  }`}
                >
                  [{t.index}] {t.title}
                </button>
              ))}
            </div>

            {REAL_WORK_TRACKS.map((track, idx) => {
              const isCurrent = idx === activeIdx;
              return (
                <article
                  key={track.index}
                  ref={(el) => {
                    itemRefs.current[idx] = el as HTMLDivElement | null;
                  }}
                  onClick={() => setActiveIdx(idx)}
                  className={`rounded-[24px] border p-6 sm:p-7 transition-all duration-300 cursor-pointer ${
                    idx !== activeIdx ? "hidden lg:block" : "block"
                  } ${
                    isCurrent
                      ? "bg-white/10 border-brand-cyan/60 shadow-2xl"
                      : "bg-white/[0.03] border-white/10 opacity-65 hover:opacity-95"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono-tech text-xs font-semibold text-brand-cyan">
                      [{track.index}] · {track.tagline}
                    </span>
                    <Layers className="h-4 w-4 text-white/40" />
                  </div>

                  <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                    {track.title}
                  </h3>

                  <p className="mt-3 text-sm sm:text-base text-blue-100/85 leading-relaxed">
                    {track.description}
                  </p>

                  <ul className="mt-5 pt-4 border-t border-dashed border-white/15 space-y-2.5">
                    {track.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-2.5 text-sm text-blue-50/90">
                        <Check className="h-4 w-4 text-brand-yellow shrink-0 mt-0.5" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>

          {/* Column 3: Sticky Aperture Wipe Visual Stage (clip-path: inset()) */}
          <div className="lg:col-span-5 lg:pl-6">
            <div className="lg:sticky lg:top-24">
              <div className="relative h-[380px] sm:h-[440px] lg:h-[520px] rounded-[26px] overflow-hidden border border-white/15 bg-navy-900 shadow-2xl">
                {REAL_WORK_TRACKS.map((track, idx) => (
                  <div
                    key={track.index}
                    ref={(el) => {
                      frameRefs.current[idx] = el;
                    }}
                    className={`absolute inset-0 transition-opacity duration-300 lg:transition-none ${
                      idx === activeIdx ? "opacity-100 z-10 lg:z-auto" : "opacity-0 lg:opacity-100"
                    }`}
                    style={{
                      clipPath: "inset(0%)",
                    }}
                  >
                    <img
                      src={track.image}
                      alt={track.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/35 to-transparent" />

                    {/* Architectural Floating Telemetry Card */}
                    <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-navy-950/85 backdrop-blur-md border border-white/15 p-4 sm:p-5">
                      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-dashed border-white/15">
                        <span className="font-mono-tech text-[10px] tracking-[0.14em] uppercase text-brand-cyan">
                          [{track.index}] {track.diagramLabel}
                        </span>
                        <span className="h-2 w-2 rounded-full bg-brand-yellow" />
                      </div>
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {track.metrics.map((m) => (
                          <div key={m.label} className="rounded-xl bg-white/5 px-3 py-2">
                            <div className="text-[10px] text-blue-200/70">{m.label}</div>
                            <div className="font-mono-tech text-xs font-semibold text-white mt-0.5">
                              {m.value}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <p className="mt-3 text-center font-mono-tech text-[11px] text-blue-200/60">
                Active preview: [{currentTrack.index}] {currentTrack.title} · Scroll to scrub aperture
              </p>
            </div>
          </div>
        </div>

        {/* Career Progression Pathway Strip (Compact & Single-Line Flow) */}
        <div className="mt-10 rounded-[22px] bg-gradient-to-r from-navy-900 via-[#14346B] to-navy-900 border border-white/15 px-5 py-5 sm:px-7 sm:py-6">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div className="space-y-1 max-w-xl">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-brand-yellow">
                Career Possibilities · Shore-Based Technical Track
              </span>
              <h3 className="font-display font-bold text-lg sm:text-xl text-white leading-snug">
                How practical shipping knowledge connects to technical departments
              </h3>
              <p className="text-xs sm:text-sm text-blue-100/80 leading-relaxed">
                PMS administration is the usual entry point into the technical department of a Greek ship manager.
              </p>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 xl:pb-0 shrink-0">
              <div className="whitespace-nowrap rounded-xl bg-brand-blue px-3.5 py-2 text-white font-display font-bold text-xs sm:text-[13px] shadow-md">
                PMS Administrator
              </div>
              <ArrowRight className="h-4 w-4 text-brand-cyan shrink-0" />
              <div className="whitespace-nowrap rounded-xl bg-white/10 border border-white/20 px-3.5 py-2 text-white font-display font-bold text-xs sm:text-[13px]">
                Technical Department
              </div>
              <ArrowRight className="h-4 w-4 text-brand-cyan shrink-0" />
              <div className="whitespace-nowrap rounded-xl bg-brand-yellow px-3.5 py-2 text-navy-950 font-display font-bold text-xs sm:text-[13px] shadow-md">
                Technical Superintendent
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
