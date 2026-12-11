import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { PRACTICAL_ACTIVITIES } from "../../data/curriculumData";
import { CheckSquare, Wrench, AlertTriangle, Compass, BookMarked, ArrowRight, Layers } from "lucide-react";

const META = {
  Checkpoint: { icon: CheckSquare, tone: "text-[#3B31DE] bg-[#3B31DE]/10", bar: "#3B31DE" },
  "Hands-On Exercise": { icon: Wrench, tone: "text-[#7C3AED] bg-[#7C3AED]/10", bar: "#7C3AED" },
  "Case Study": { icon: AlertTriangle, tone: "text-[#9A6A00] bg-[#FFD84D]/35", bar: "#E0A800" },
  Capstone: { icon: Compass, tone: "text-[#0B0B14] bg-[#B9B4FF]/50", bar: "#0B0B14" },
  Reference: { icon: BookMarked, tone: "text-[#0B0B14] bg-slate-100", bar: "#0B0B14" },
} as const;

const ACRONYMS = ["LOA", "DWT", "DWCC", "TEU", "SFI", "IMPA", "ISSA", "UN/LOCODE", "SOLAS", "MARPOL", "STCW", "MLC", "ISM", "ISPS", "SIRE 2.0", "CAPA", "LOF", "CII"];

interface PracticalLearningSectionProps {
  onJumpToPartInExplorer: (partNumber: number) => void;
}

const PartChip: React.FC<{ n: number; onClick: (n: number) => void }> = ({ n, onClick }) => (
  <button
    type="button"
    onClick={() => onClick(n)}
    className="rounded-md border border-[#0B0B14]/10 bg-white px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-[#3B31DE] transition-colors hover:border-[#3B31DE] hover:bg-[#3B31DE] hover:text-white"
  >
    Part {n}
  </button>
);

export const PracticalLearningSection: React.FC<PracticalLearningSectionProps> = ({ onJumpToPartInExplorer }) => {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-pl-tick]", { scaleY: 0 }, { scaleY: 1, transformOrigin: "bottom", duration: 0.4, stagger: 0.025, ease: "back.out(2)" });
      gsap.fromTo("[data-pl-card]", { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, stagger: 0.07, ease: "power3.out", delay: 0.2 });
      gsap.fromTo("[data-pl-acr]", { scale: 0.5, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, stagger: 0.035, ease: "back.out(2)", delay: 0.5 });
      gsap.to("[data-pl-acr]", { y: "random(-4,4)", duration: "random(1.6,2.6)", ease: "sine.inOut", repeat: -1, yoyo: true, stagger: { each: 0.1, from: "random" } });
    }, root);
    return () => ctx.revert();
  }, []);

  const checkpoint = PRACTICAL_ACTIVITIES.find((a) => a.category === "Checkpoint");
  const hands = PRACTICAL_ACTIVITIES.filter((a) => a.category === "Hands-On Exercise");
  const cases = PRACTICAL_ACTIVITIES.filter((a) => a.category === "Case Study");
  const capstone = PRACTICAL_ACTIVITIES.find((a) => a.category === "Capstone");

  const card = (act: (typeof PRACTICAL_ACTIVITIES)[number]) => {
    const m = META[act.category];
    const Icon = m.icon;
    return (
      <article
        key={act.code}
        data-pl-card
        className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#0B0B14]/10 bg-white p-4 transition-shadow duration-300 hover:shadow-[0_18px_40px_-18px_rgba(59,49,222,0.45)]"
      >
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100" style={{ background: m.bar }} />
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[10px] font-mono-tech font-bold ${m.tone}`}>
              <Icon className="h-3.5 w-3.5" /> {act.category}
            </span>
            <span className="font-mono-tech text-[11px] font-bold text-[#6B6B85]">{act.code}</span>
          </div>
          <h3 className="mt-3 font-display font-bold text-[15px] text-[#0B0B14] leading-snug">{act.title}</h3>
          <p className="mt-1.5 text-[12.5px] text-[#4A4A60] leading-relaxed">{act.description}</p>
        </div>
        <div className="mt-3.5 flex flex-wrap gap-1.5 border-t border-dashed border-[#0B0B14]/10 pt-3">
          {act.linkedParts.map((n) => (
            <PartChip key={n} n={n} onClick={onJumpToPartInExplorer} />
          ))}
        </div>
      </article>
    );
  };

  return (
    <section id="practical-learning" ref={rootRef} className="relative bg-[#F7F6FF] text-[#0B0B14] py-8">
      <div className="px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 pb-5 border-b border-[#0B0B14]/10">
          <div>
            <div className="font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] text-[#3B31DE]">Part 26 · Checks, Practice and Reference</div>
            <h2 className="mt-1.5 font-display font-extrabold text-2xl sm:text-[32px] text-[#0B0B14] tracking-tight leading-tight">
              Apply every concept on real operational cycles &amp; cases
            </h2>
          </div>
          <p className="text-[13px] text-[#4A4A60] max-w-md leading-relaxed">
            Knowledge is tested at the end of every part, then consolidated through full maintenance, procurement, and inspection cycles plus real failure case studies.
          </p>
        </div>

        {/* 26.1 checkpoint banner with 26 ticks */}
        {checkpoint && (
          <div data-pl-card className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 rounded-2xl bg-[#3B31DE] p-5 text-white shadow-[0_24px_60px_-24px_rgba(59,49,222,0.8)]">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-2 py-1 font-mono-tech text-[10px] font-bold">
                <CheckSquare className="h-3.5 w-3.5" /> Checkpoint · {checkpoint.code}
              </span>
              <h3 className="mt-2.5 font-display font-extrabold text-xl leading-snug">{checkpoint.title}</h3>
              <p className="mt-1.5 text-[12.5px] text-white/80 leading-relaxed">{checkpoint.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {checkpoint.linkedParts.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => onJumpToPartInExplorer(n)}
                    className="rounded-md bg-white/15 px-2 py-0.5 font-mono-tech text-[10px] font-semibold hover:bg-white hover:text-[#3B31DE] transition-colors"
                  >
                    Part {n}
                  </button>
                ))}
              </div>
            </div>
            <div className="lg:col-span-7 flex flex-col justify-end">
              <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-wider text-white/60 mb-1.5">
                <span className="flex items-center gap-1.5"><Layers className="h-3 w-3" /> 26 parts · 26 checkpoints</span>
                <span>tap a tick to open the part</span>
              </div>
              <div className="grid grid-cols-[repeat(26,minmax(0,1fr))] items-end gap-[3px] h-14">
                {Array.from({ length: 26 }).map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    data-pl-tick
                    title={`Part ${i + 1}`}
                    onClick={() => onJumpToPartInExplorer(i + 1)}
                    className="rounded-sm bg-white/25 hover:bg-[#FFD84D] transition-colors"
                    style={{ height: `${38 + ((i * 7) % 5) * 12}%` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Hands-on */}
        <div className="mt-6 mb-2.5 flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#7C3AED]">
          <Wrench className="h-3.5 w-3.5" /> Hands-On Exercises · 26.2
          <span className="h-px flex-1 bg-[#7C3AED]/25" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">{hands.map(card)}</div>

        {/* Case studies */}
        <div className="mt-6 mb-2.5 flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#9A6A00]">
          <AlertTriangle className="h-3.5 w-3.5" /> Case Studies · 26.3
          <span className="h-px flex-1 bg-[#E0A800]/40" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">{cases.map(card)}</div>

        {/* Capstone */}
        {capstone && (
          <div data-pl-card className="relative mt-6 overflow-hidden rounded-2xl bg-[#0B0B14] text-white">
            <img src="/images/ship-engine.jpg" alt="Marine engineers inspecting propulsion machinery and digital telemetry panels" className="absolute inset-0 h-full w-full object-cover opacity-30" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B14] via-[#0B0B14]/85 to-[#3B31DE]/40" />
            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-4 p-5 sm:p-6">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#FFD84D] px-2 py-1 font-mono-tech text-[10px] font-bold text-[#0B0B14]">
                  <Compass className="h-3.5 w-3.5" /> Capstone · {capstone.code}
                </span>
                <h3 className="mt-2.5 font-display font-extrabold text-xl sm:text-2xl leading-snug">{capstone.title}</h3>
                <p className="mt-1.5 text-[12.5px] text-white/75 leading-relaxed">{capstone.description}</p>
              </div>
              <div className="lg:col-span-5 flex flex-wrap content-end gap-1.5">
                {capstone.linkedParts.map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => onJumpToPartInExplorer(n)}
                    className="rounded-md border border-white/20 bg-white/10 px-2 py-0.5 font-mono-tech text-[10px] font-semibold hover:bg-[#FFD84D] hover:text-[#0B0B14] hover:border-[#FFD84D] transition-colors"
                  >
                    Part {n}
                  </button>
                ))}
              </div>
            </div>
            <div className="relative border-t border-white/10 bg-black/30 px-5 sm:px-6 py-2.5 font-mono-tech text-[11px] text-[#B9B4FF]">
              Follow one ship through a full month—and explain every operational record it creates.
            </div>
          </div>
        )}

        {/* Reference tools */}
        <div data-pl-card className="mt-6 rounded-2xl border border-[#0B0B14]/10 bg-white p-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6">
              <span className="font-mono-tech text-[10.5px] uppercase tracking-wider text-[#3B31DE]">Topics 26.5 – 26.7 · Built-In Reference Tools</span>
              <h3 className="mt-1.5 font-display font-extrabold text-xl">Glossary, Acronym List &amp; Sources</h3>
              <p className="mt-1.5 text-[12.5px] text-[#4A4A60] leading-relaxed">
                Shipping runs on precise identifiers and acronyms—LOA, DWT, DWCC, TEU, SFI, IMPA, ISSA, UN/LOCODE, SOLAS, MARPOL, STCW, MLC, ISM, ISPS, SIRE 2.0, CAPA, LOF, and CII. Part 26 packages the full reference library alongside further reading.
              </p>
              <div className="mt-3.5 grid grid-cols-3 gap-2">
                {[
                  { code: "26.5", label: "Glossary" },
                  { code: "26.6", label: "Acronym list" },
                  { code: "26.7", label: "Sources and further reading" },
                ].map((r) => (
                  <button
                    key={r.code}
                    type="button"
                    onClick={() => onJumpToPartInExplorer(26)}
                    className="rounded-xl border border-[#0B0B14]/10 bg-[#F7F6FF] p-3 text-left transition-all hover:border-[#3B31DE] hover:bg-[#3B31DE] hover:text-white group"
                  >
                    <div className="font-mono-tech text-[11px] font-bold text-[#3B31DE] group-hover:text-[#FFD84D]">{r.code}</div>
                    <div className="mt-0.5 flex items-center justify-between font-display text-[12.5px] font-bold leading-snug">
                      <span>{r.label}</span>
                      <ArrowRight className="h-3.5 w-3.5 opacity-60 shrink-0" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
            <div className="lg:col-span-6 rounded-xl bg-[#0B0B14] p-4">
              <div className="mb-2 font-mono-tech text-[10px] uppercase tracking-wider text-[#8A8AA0]">The shipping alphabet</div>
              <div className="flex flex-wrap gap-1.5">
                {ACRONYMS.map((a, i) => (
                  <span
                    key={a}
                    data-pl-acr
                    className={`rounded-md border px-2 py-1 font-mono-tech text-[11px] font-bold ${
                      i % 5 === 0 ? "border-[#FFD84D]/60 bg-[#FFD84D]/15 text-[#FFD84D]" : "border-[#B9B4FF]/25 bg-white/[0.05] text-[#B9B4FF]"
                    }`}
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
