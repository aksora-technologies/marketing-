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
      const count = REAL_WORK_TRACKS.length;

      const st = ScrollTrigger.create({
        trigger: section,
        start: "top top+=100",
        end: "bottom bottom-=120",
        scrub: true,
        onUpdate: (self) => {
          const continuous = self.progress * (count - 1);
          const current = Math.min(count - 1, Math.round(continuous));
          setActiveIdx(current);

          if (unitsStripRef.current) {
            const pct = -(continuous / count) * 100;
            unitsStripRef.current.style.transform = `translate3d(0, ${pct.toFixed(3)}%, 0)`;
          }

          frameRefs.current.forEach((frame, idx) => {
            if (!frame) return;
            if (idx === 0) {
              const cover = Math.max(0, Math.min(1, continuous));
              frame.style.clipPath = "inset(0%)";
              frame.style.opacity = (1 - cover * 0.32).toFixed(3);
              frame.style.zIndex = "1";
              return;
            }
            const enterProgress = Math.max(0, Math.min(1, continuous - (idx - 1)));
            const nextCover = Math.max(0, Math.min(1, continuous - idx));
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
      className="relative bg-[#0B0B14] text-white py-16 md:py-22 overflow-x-clip"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 blueprint-dashed-dark-b">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs font-semibold text-[#B9B4FF] tracking-widest uppercase">
              (04)
            </span>
            <span data-rule className="h-px w-8 bg-[#B9B4FF]" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-[#8A8AA0]">
              Real-World Work
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3B31DE] bg-[#3B31DE]/25 px-3 py-1 font-mono-tech text-[11px] text-[#B9B4FF]">
            <Briefcase className="h-3.5 w-3.5" /> Selected Paid Trainees (Months 3–6)
          </span>
        </div>

        {/* Heading */}
        <div className="mt-8 flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-7 blueprint-dashed-dark-b">
          <h2
            data-gsap-words
            className="font-display font-extrabold text-3xl sm:text-4xl xl:text-[46px] leading-[1.06] tracking-tight max-w-2xl"
          >
            Learn the Industry.{" "}
            <span className="text-[#B9B4FF]">Experience the Work.</span>
          </h2>
          <p
            data-scrub-words
            className="text-xs sm:text-sm text-white/90 max-w-md leading-relaxed"
          >
            Work inside four live ship-management desks alongside ENTNT&apos;s engineering team.
          </p>
        </div>

        {/* FOX STUDIO LOT 3-COLUMN SHOWCASE */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 relative">
          {/* Column 1: Rotated -90deg Mechanical Rolling Odometer */}
          <div className="hidden lg:flex lg:col-span-2 flex-col justify-between pr-6 border-r border-dashed border-[#2A2A40]">
            <div className="sticky top-28 flex flex-col items-start gap-8">
              <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#8A8AA0]">
                WORK TRACK
              </div>

              <div
                className="origin-bottom-left -rotate-90 translate-y-24 flex items-center font-mono-tech font-bold text-5xl xl:text-6xl text-white select-none"
                aria-hidden="true"
              >
                <span className="text-[#B9B4FF]">[</span>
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
                <span className="text-[#B9B4FF]">]</span>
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
                      activeIdx === i ? "text-[#B9B4FF] font-semibold" : "text-white/40 hover:text-white/80"
                    }`}
                  >
                    <span>[{t.index}]</span>
                    <span className="truncate max-w-[130px]">{t.title}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Column 2: 4 Compact Work Tracks */}
          <div className="lg:col-span-5 lg:px-8 space-y-6 lg:space-y-24 lg:py-6">
            <div className="flex lg:hidden flex-wrap gap-2">
              {REAL_WORK_TRACKS.map((t, i) => (
                <button
                  key={t.index}
                  type="button"
                  onClick={() => setActiveIdx(i)}
                  className={`rounded-full px-3.5 py-2 font-mono-tech text-xs font-semibold transition-all ${
                    activeIdx === i
                      ? "bg-[#3B31DE] text-white"
                      : "bg-[#15152A] text-white/75"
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
                  className={`rounded-[22px] border p-5 sm:p-6 transition-all duration-300 cursor-pointer ${
                    idx !== activeIdx ? "hidden lg:block" : "block"
                  } ${
                    isCurrent
                      ? "bg-[#15152A] border-[#3B31DE] shadow-2xl"
                      : "bg-[#15152A]/45 border-[#2A2A40] opacity-60 hover:opacity-95"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <span className="font-mono-tech text-xs font-semibold text-[#B9B4FF]">
                      [{track.index}] · {track.tagline}
                    </span>
                    <Layers className="h-4 w-4 text-white/40" />
                  </div>

                  <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white">
                    {track.title}
                  </h3>

                  <p className="mt-2 text-xs sm:text-sm text-[#8A8AA0] leading-relaxed">
                    {track.description}
                  </p>

                  <ul className="mt-4 pt-3 border-t border-dashed border-[#2A2A40] space-y-2">
                    {track.deliverables.slice(0, 2).map((d) => (
                      <li key={d} className="flex items-start gap-2 text-xs sm:text-[13px] text-white/90">
                        <Check className="h-3.5 w-3.5 text-[#B9B4FF] shrink-0 mt-0.5" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>

          {/* Column 3: Sticky Aperture Wipe Visual Stage */}
          <div className="lg:col-span-5 lg:pl-6">
            <div className="lg:sticky lg:top-24">
              <div className="relative h-[360px] sm:h-[420px] lg:h-[480px] rounded-[24px] overflow-hidden border border-[#2A2A40] bg-[#15152A] shadow-2xl">
                {REAL_WORK_TRACKS.map((track, idx) => (
                  <div
                    key={track.index}
                    ref={(el) => {
                      frameRefs.current[idx] = el;
                    }}
                    className={`absolute inset-0 transition-opacity duration-300 lg:transition-none ${
                      idx === activeIdx ? "opacity-100 z-10 lg:z-auto" : "opacity-0 lg:opacity-100"
                    }`}
                    style={{ clipPath: "inset(0%)" }}
                  >
                    <img
                      src={track.image}
                      alt={track.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B14] via-[#0B0B14]/40 to-transparent" />

                    <div className="absolute bottom-4 left-4 right-4 rounded-2xl bg-[#0B0B14]/88 backdrop-blur-md border border-[#2A2A40] p-4">
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-dashed border-[#2A2A40]">
                        <span className="font-mono-tech text-[10px] tracking-[0.14em] uppercase text-[#B9B4FF]">
                          [{track.index}] {track.diagramLabel}
                        </span>
                        <span className="h-2 w-2 rounded-full bg-[#3B31DE]" />
                      </div>
                      <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {track.metrics.map((m) => (
                          <div key={m.label} className="rounded-xl bg-[#15152A] px-3 py-2">
                            <div className="text-[10px] text-[#8A8AA0]">{m.label}</div>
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

              <p className="mt-2.5 text-center font-mono-tech text-[11px] text-[#8A8AA0]">
                Active: [{currentTrack.index}] {currentTrack.title} · Scroll to scrub aperture
              </p>
            </div>
          </div>
        </div>

        {/* Compact Single-Line Career Pathway Strip */}
        <div
          data-reveal
          className="mt-10 rounded-[22px] bg-[#15152A] border border-[#2A2A40] px-5 py-5 sm:px-7 sm:py-6"
        >
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div className="space-y-1 max-w-xl">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#B9B4FF]">
                Career Path · Shore-Based Technical Track
              </span>
              <h3 className="font-display font-bold text-lg sm:text-xl text-white">
                How practical shipping skills lead to technical departments
              </h3>
              <p className="text-xs sm:text-sm text-[#8A8AA0]">
                PMS administration is the usual entry point into a Greek ship manager&apos;s technical team.
              </p>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 xl:pb-0 shrink-0">
              <div className="whitespace-nowrap rounded-xl bg-[#3B31DE] px-3.5 py-2 text-white font-display font-bold text-xs sm:text-[13px] shadow-md">
                PMS Administrator
              </div>
              <ArrowRight className="h-4 w-4 text-[#B9B4FF] shrink-0" />
              <div className="whitespace-nowrap rounded-xl bg-[#0B0B14] border border-[#2A2A40] px-3.5 py-2 text-white font-display font-bold text-xs sm:text-[13px]">
                Technical Department
              </div>
              <ArrowRight className="h-4 w-4 text-[#B9B4FF] shrink-0" />
              <div className="whitespace-nowrap rounded-xl bg-[#B9B4FF] px-3.5 py-2 text-[#0B0B14] font-display font-bold text-xs sm:text-[13px] shadow-md">
                Technical Superintendent
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
