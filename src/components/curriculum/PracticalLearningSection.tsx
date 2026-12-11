import React from "react";
import { PRACTICAL_ACTIVITIES } from "../../data/curriculumData";
import { CheckSquare, Wrench, AlertTriangle, Compass, BookMarked, ArrowRight } from "lucide-react";

const CATEGORY_META = {
  Checkpoint: { icon: CheckSquare, color: "#2563EB", bg: "bg-[#EFF6FF]" },
  "Hands-On Exercise": { icon: Wrench, color: "#0D9488", bg: "bg-[#F0FDFA]" },
  "Case Study": { icon: AlertTriangle, color: "#D97706", bg: "bg-[#FFFBEB]" },
  Capstone: { icon: Compass, color: "#7C3AED", bg: "bg-[#F5F3FF]" },
  Reference: { icon: BookMarked, color: "#0B1F3A", bg: "bg-slate-100" },
};

interface PracticalLearningSectionProps {
  onJumpToPartInExplorer: (partNumber: number) => void;
}

export const PracticalLearningSection: React.FC<PracticalLearningSectionProps> = ({
  onJumpToPartInExplorer,
}) => {
  return (
    <section
      id="practical-learning"
      className="relative bg-white text-[#172033] py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-8 border-b border-slate-200">
          <div>
            <div className="font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] text-[#0D9488]">
              Part 26 · Checks, Practice and Reference
            </div>
            <h2 className="mt-2 font-display font-extrabold text-3xl sm:text-4xl text-[#0B1F3A] tracking-tight">
              Apply every concept on real operational cycles &amp; cases
            </h2>
          </div>
          <p className="text-sm text-[#64748B] max-w-md">
            Knowledge is tested at the end of every part, then consolidated through full maintenance, procurement, and inspection cycles plus real failure case studies.
          </p>
        </div>

        {/* 8 Practical Activity Cards */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {PRACTICAL_ACTIVITIES.map((act) => {
            const meta = CATEGORY_META[act.category];
            const Icon = meta.icon;
            return (
              <div
                key={act.code}
                className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col justify-between hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-mono-tech font-bold ${meta.bg}`}
                      style={{ color: meta.color }}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {act.category}
                    </span>
                    <span className="font-mono-tech text-xs text-[#64748B]">
                      {act.code}
                    </span>
                  </div>

                  <h3 className="mt-3.5 font-display font-bold text-base text-[#0B1F3A] leading-snug">
                    {act.title}
                  </h3>

                  <p className="mt-2 text-xs sm:text-sm text-[#475569] leading-relaxed">
                    {act.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap gap-1.5">
                  {act.linkedParts.map((pNum) => (
                    <button
                      key={pNum}
                      type="button"
                      onClick={() => onJumpToPartInExplorer(pNum)}
                      className="rounded-md bg-[#F7FAFF] hover:bg-[#EFF6FF] border border-slate-200 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-[#2563EB] transition-colors"
                    >
                      Part {pNum}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Reference Materials Strip (26.5 - 26.7) + Visual Maritime Context */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 rounded-[22px] bg-[#0B1F3A] text-white p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <span className="font-mono-tech text-xs uppercase tracking-wider text-[#38BDF8]">
                Topics 26.5 – 26.7 · Built-In Reference Tools
              </span>
              <h3 className="mt-2 font-display font-extrabold text-2xl">
                Glossary, Acronym List &amp; Sources
              </h3>
              <p className="mt-2 text-sm text-blue-100/80 leading-relaxed">
                Shipping runs on precise identifiers and acronyms—LOA, DWT, DWCC, TEU, SFI, IMPA, ISSA, UN/LOCODE, SOLAS, MARPOL, STCW, MLC, ISM, ISPS, SIRE 2.0, CAPA, LOF, and CII. Part 26 packages the full reference library alongside further reading.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { code: "26.5", label: "Glossary" },
                { code: "26.6", label: "Acronym list" },
                { code: "26.7", label: "Sources and further reading" },
              ].map((ref) => (
                <button
                  key={ref.code}
                  type="button"
                  onClick={() => onJumpToPartInExplorer(26)}
                  className="rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 p-3.5 text-left transition-colors"
                >
                  <div className="font-mono-tech text-xs text-[#2DD4BF] font-bold">
                    {ref.code}
                  </div>
                  <div className="mt-1 font-display font-bold text-sm text-white flex items-center justify-between">
                    <span>{ref.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-70" />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-[22px] overflow-hidden border border-slate-200 relative min-h-[240px]">
            <img
              src="/images/ship-engine.jpg"
              alt="Marine engineers inspecting propulsion machinery and digital telemetry panels"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B1F3A]/90 via-[#0B1F3A]/20 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#38BDF8]">
                Capstone · 26.4
              </div>
              <div className="font-display font-bold text-base sm:text-lg mt-0.5">
                Follow one ship through a full month—and explain every operational record it creates.
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
