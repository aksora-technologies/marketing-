import React, { useState } from "react";
import {
  LEARNING_PATHS,
  CURRICULUM_PARTS,
  LearningPathDetail,
} from "../../data/curriculumData";
import { Route, ArrowRight, CheckCircle2, X, BookOpen } from "lucide-react";

interface LearningPathsSectionProps {
  onJumpToPartInExplorer: (partNumber: number) => void;
}

export const LearningPathsSection: React.FC<LearningPathsSectionProps> = ({
  onJumpToPartInExplorer,
}) => {
  const [activePath, setActivePath] = useState<LearningPathDetail>(LEARNING_PATHS[0]);

  const sequenceParts = activePath.partNumbers
    .map((num) => CURRICULUM_PARTS.find((p) => p.partNumber === num))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const totalTopicsInPath = sequenceParts.reduce((sum, p) => sum + p.topicCount, 0);

  return (
    <section
      id="learning-paths"
      className="relative bg-[#F7FAFF] text-[#172033] py-16 md:py-24 border-b border-slate-200"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-8 border-b border-slate-200">
          <div>
            <div className="font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] text-[#7C3AED]">
              Part 25 · Six Personalised Learning Paths
            </div>
            <h2 className="mt-2 font-display font-extrabold text-3xl sm:text-4xl text-[#0B1F3A] tracking-tight">
              Choose the sequence built for your goal
            </h2>
          </div>
          <p className="text-sm text-[#64748B] max-w-md">
            Click &ldquo;Explore Path&rdquo; on any card to inspect its exact recommended sequence of parts and topics from the curriculum.
          </p>
        </div>

        {/* 6 Learning Path Cards */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {LEARNING_PATHS.map((path) => {
            const isSelected = activePath.id === path.id;
            const pathTopics = path.partNumbers.reduce((sum, n) => {
              const p = CURRICULUM_PARTS.find((cp) => cp.partNumber === n);
              return sum + (p ? p.topicCount : 0);
            }, 0);

            return (
              <article
                key={path.id}
                className={`rounded-[22px] bg-white border p-6 flex flex-col justify-between transition-all ${
                  isSelected
                    ? "ring-2 shadow-lg"
                    : "border-slate-200 hover:border-slate-300"
                }`}
                style={{
                  borderColor: isSelected ? path.accentHex : undefined,
                  boxShadow: isSelected ? `0 12px 28px -12px ${path.accentHex}33` : undefined,
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-lg px-2.5 py-1 font-mono-tech text-xs font-bold text-white"
                      style={{ backgroundColor: path.accentHex }}
                    >
                      {path.code}
                    </span>
                    <span className="font-mono-tech text-xs text-[#64748B]">
                      {path.partNumbers.length} parts · {pathTopics} topics
                    </span>
                  </div>

                  <h3 className="mt-4 font-display font-bold text-xl text-[#0B1F3A]">
                    {path.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#475569] leading-relaxed">
                    {path.objective}
                  </p>

                  <div className="mt-4 rounded-xl bg-[#F7FAFF] border border-slate-200/80 p-3 text-xs text-[#334155]">
                    <span className="font-mono-tech font-semibold text-[#0B1F3A]">Sequence: </span>
                    {path.sequenceSummary}
                  </div>

                  <ul className="mt-4 space-y-1.5">
                    {path.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2 text-xs text-[#475569]">
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0 mt-0.5"
                          style={{ color: path.accentHex }}
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => setActivePath(path)}
                  className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl py-2.5 px-4 text-sm font-semibold transition-colors"
                  style={{
                    backgroundColor: isSelected ? path.accentHex : "#EFF6FF",
                    color: isSelected ? "#FFFFFF" : "#0B1F3A",
                  }}
                >
                  <Route className="h-4 w-4" />
                  {isSelected ? "Exploring This Path Below" : "Explore Path"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </article>
            );
          })}
        </div>

        {/* Interactive Selected Path Sequence Panel */}
        <div className="mt-8 rounded-[24px] bg-[#0B1F3A] text-white p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/15">
            <div>
              <div className="font-mono-tech text-xs uppercase tracking-wider text-[#38BDF8]">
                Recommended Sequence · Path {activePath.code}
              </div>
              <h3 className="mt-1 font-display font-extrabold text-2xl">
                {activePath.title} ({sequenceParts.length} Parts · {totalTopicsInPath} Topics)
              </h3>
              <p className="mt-1 text-sm text-blue-100/80">
                {activePath.sequenceSummary}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {sequenceParts.map((part, idx) => (
              <button
                key={part.partNumber}
                type="button"
                onClick={() => onJumpToPartInExplorer(part.partNumber)}
                className="text-left rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 p-4 transition-colors flex items-start justify-between gap-3"
              >
                <div>
                  <div className="font-mono-tech text-[11px] text-[#38BDF8]">
                    Step {String(idx + 1).padStart(2, "0")} · Part {part.partNumber}
                  </div>
                  <div className="mt-1 font-display font-bold text-sm text-white">
                    {part.title}
                  </div>
                  <div className="mt-1 text-xs text-blue-100/75">
                    {part.topicCount} topics
                  </div>
                </div>
                <BookOpen className="h-4 w-4 text-white/60 shrink-0 mt-1" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
