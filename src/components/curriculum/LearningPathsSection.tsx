import React, { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { LEARNING_PATHS, CURRICULUM_PARTS, LearningPathDetail } from "../../data/curriculumData";
import { ArrowRight, CheckCircle2, Route, Flag } from "lucide-react";

interface LearningPathsSectionProps {
  onJumpToPartInExplorer: (partNumber: number) => void;
}

const PATH_COLORS = ["#7C6CFF", "#5CE1FF", "#B9B4FF", "#FF9F43", "#FF8A80", "#7CF5B8"];
const GOLD = "#FFD84D";

export const LearningPathsSection: React.FC<LearningPathsSectionProps> = ({ onJumpToPartInExplorer }) => {
  const rootRef = useRef<HTMLElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [auto, setAuto] = useState(true);
  const activePath: LearningPathDetail = LEARNING_PATHS[activeIdx];
  const color = PATH_COLORS[activeIdx % PATH_COLORS.length];

  const sequenceParts = useMemo(
    () =>
      activePath.partNumbers
        .map((num) => CURRICULUM_PARTS.find((p) => p.partNumber === num))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [activePath]
  );
  const totalTopicsInPath = sequenceParts.reduce((sum, p) => sum + p.topicCount, 0);
  const topicsFor = (path: LearningPathDetail) =>
    path.partNumbers.reduce((sum, n) => sum + (CURRICULUM_PARTS.find((cp) => cp.partNumber === n)?.topicCount ?? 0), 0);

  // one-time entrance
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-ticket]", { x: -40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: "power3.out", clearProps: "transform,opacity" });
    }, root);
    return () => ctx.revert();
  }, []);

  // route animation whenever the selected path changes: stops pop in, a gold "train" runs the route on loop
  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-hd] > *", { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.07, ease: "power3.out" });
      gsap.fromTo("[data-stop]", { y: 22, opacity: 0, scale: 0.85 }, { y: 0, opacity: 1, scale: 1, duration: 0.45, stagger: 0.04, ease: "back.out(1.8)", delay: 0.1 });
      const cnt = { p: 0, t: 0 };
      gsap.to(cnt, {
        p: sequenceParts.length,
        t: totalTopicsInPath,
        duration: 0.9,
        ease: "power2.out",
        onUpdate: () => {
          const a = root.querySelector<HTMLElement>("[data-cnt-parts]");
          const b = root.querySelector<HTMLElement>("[data-cnt-topics]");
          if (a) a.textContent = String(Math.round(cnt.p));
          if (b) b.textContent = String(Math.round(cnt.t));
        },
      });
      const stops = gsap.utils.toArray<HTMLElement>("[data-stop]");
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.2, delay: 1.1 });
      stops.forEach((s, i) => {
        tl.to(s, { borderColor: GOLD, boxShadow: "0 0 22px rgba(255,216,77,0.55)", y: -3, duration: 0.2 }, i * 0.18).to(s, { borderColor: "rgba(255,255,255,0.12)", boxShadow: "0 0 0 rgba(0,0,0,0)", y: 0, duration: 0.35 }, i * 0.18 + 0.2);
      });
      gsap.fromTo("[data-route-line]", { scaleX: 0 }, { scaleX: 1, transformOrigin: "left center", duration: 1, ease: "power2.out" });
    }, root);
    return () => ctx.revert();
  }, [activeIdx, sequenceParts.length, totalTopicsInPath]);

  // auto tour
  useEffect(() => {
    if (!auto) return;
    const iv = setInterval(() => setActiveIdx((i) => (i + 1) % LEARNING_PATHS.length), 6500);
    return () => clearInterval(iv);
  }, [auto]);

  return (
    <section id="learning-paths" ref={rootRef} className="relative bg-[#F7F6FF] text-[#0B0B14] py-0.5">
      <div className="px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 pb-3">
          <div>
            <div className="font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] text-[#7C3AED]">Part 25 · Six Personalised Learning Paths</div>
            <h2 className="mt-1 font-display font-extrabold text-2xl sm:text-[27px] text-[#0B0B14] tracking-tight leading-tight">Choose the sequence built for your goal</h2>
          </div>
          <p className="text-[12.5px] text-[#4A4A60] max-w-md leading-relaxed">
            Click &ldquo;Explore Path&rdquo; on any card to inspect its exact recommended sequence of parts and topics from the curriculum.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Path tickets */}
          <div className="lg:col-span-5 space-y-2">
            {LEARNING_PATHS.map((path, i) => {
              const on = i === activeIdx;
              const c = PATH_COLORS[i % PATH_COLORS.length];
              return (
                <button
                  key={path.id}
                  type="button"
                  data-ticket
                  onClick={() => {
                    setAuto(false);
                    setActiveIdx(i);
                  }}
                  className={`group relative w-full overflow-hidden rounded-2xl border text-left transition-[background-color,border-color,box-shadow,color] duration-300 ${
                    on ? "border-[#0B0B14] bg-[#0B0B14] text-white shadow-[0_18px_40px_-18px_rgba(30,24,128,0.7)]" : "border-[#0B0B14]/10 bg-white text-[#0B0B14] hover:border-[#3B31DE]/40"
                  }`}
                >
                  <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5" style={{ background: c }} />
                  <div className="grid h-[58px] grid-cols-[46px_minmax(0,1fr)_84px_16px] items-center gap-3 pl-5 pr-3">
                    <span className="rounded-md py-0.5 text-center font-mono-tech text-[11px] font-extrabold text-[#0B0B14]" style={{ background: c }}>
                      {path.code}
                    </span>
                    <div className="min-w-0">
                      <div className="line-clamp-2 font-display text-[13.5px] font-bold leading-tight">{path.title}</div>
                      <div className={`mt-0.5 font-mono-tech text-[10px] leading-none ${on ? "text-white/60" : "text-[#6B6B85]"}`}>
                        {path.partNumbers.length} parts · {topicsFor(path)} topics
                      </div>
                    </div>
                    <div className="grid grid-cols-[repeat(9,6px)] content-center justify-end gap-[3px]" aria-hidden="true">
                      {path.partNumbers.slice(0, 18).map((n) => (
                        <i key={n} className="h-1.5 w-1.5 rounded-full" style={{ background: on ? c : `${c}99` }} />
                      ))}
                    </div>
                    <ArrowRight className={`h-4 w-4 justify-self-end transition-transform ${on ? "translate-x-0.5 text-[#FFD84D]" : "opacity-30 group-hover:opacity-70"}`} />
                  </div>
                  {/* auto-tour progress */}
                  {on && auto && <span key={activeIdx} aria-hidden="true" className="absolute bottom-0 left-0 h-[2px] bg-[#FFD84D]" style={{ animation: "ptour 6.5s linear forwards" }} />}
                </button>
              );
            })}
          </div>

          {/* Route panel */}
          <div className="lg:col-span-7 relative overflow-hidden rounded-[22px] border border-[#2A2A40] bg-[#0B0B14] p-5 text-white shadow-[0_26px_60px_-30px_rgba(30,24,128,0.9)]">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_100%_0%,rgba(59,49,222,0.4),transparent_70%)]" />
            <div className="relative">
              <div data-hd>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10.5px] uppercase tracking-wider" style={{ color }}>
                    <Route className="h-3.5 w-3.5" /> Recommended Sequence · Path {activePath.code}
                  </span>
                  <div className="flex items-center gap-2 font-mono-tech text-[10.5px]">
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5"><b data-cnt-parts className="text-white">{sequenceParts.length}</b> parts</span>
                    <span className="rounded-full px-2.5 py-0.5 font-bold text-[#0B0B14]" style={{ background: GOLD }}><b data-cnt-topics>{totalTopicsInPath}</b> topics</span>
                  </div>
                </div>
                <h3 className="mt-1.5 font-display font-extrabold text-[26px] leading-tight">{activePath.title}</h3>
                <p className="mt-1 text-[12.5px] leading-relaxed text-white/70">{activePath.objective}</p>
                <div className="mt-2 flex items-start gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-[11.5px] text-white/80">
                  <Flag className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color }} />
                  <span><b className="font-mono-tech text-white">Sequence: </b>{activePath.sequenceSummary}</span>
                </div>
              </div>

              <div className="relative mt-3">
                <div data-route-line aria-hidden="true" className="absolute left-0 right-0 top-1/2 h-px bg-gradient-to-r from-transparent via-[#7C6CFF]/40 to-transparent" />
                <div data-lenis-prevent className="relative grid max-h-[200px] grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-4 route-scroll">
                  {sequenceParts.map((part, idx) => (
                    <button
                      key={part.partNumber}
                      type="button"
                      data-stop
                      onClick={() => onJumpToPartInExplorer(part.partNumber)}
                      className="group flex items-start gap-2 rounded-xl border border-white/12 bg-[#15152A]/90 p-2 text-left transition-colors hover:bg-[#1E1E3C]"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono-tech text-[10px] font-extrabold text-[#0B0B14]" style={{ background: color }}>
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-mono-tech text-[9px] text-white/50">Part {part.partNumber} · {part.topicCount}t</span>
                        <span className="line-clamp-2 block text-[10.5px] font-semibold leading-snug text-white">{part.title}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5">
                {activePath.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-[11.5px] text-white/75">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color }} />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
