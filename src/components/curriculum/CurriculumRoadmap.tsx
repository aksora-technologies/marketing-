import React, { useState } from "react";
import {
  CURRICULUM_SECTIONS,
  CURRICULUM_PARTS,
  CurriculumPart,
} from "../../data/curriculumData";
import {
  Compass,
  Ship,
  Globe2,
  SlidersHorizontal,
  Route,
  ChevronRight,
  BookOpen,
  ArrowRight,
  X,
} from "lucide-react";

const SECTION_ICONS = {
  1: Compass,
  2: Ship,
  3: Globe2,
  4: SlidersHorizontal,
  5: Route,
};

interface CurriculumRoadmapProps {
  onJumpToPartInExplorer: (partNumber: number) => void;
}

export const CurriculumRoadmap: React.FC<CurriculumRoadmapProps> = ({
  onJumpToPartInExplorer,
}) => {
  const [selectedSectionId, setSelectedSectionId] = useState<number>(1);
  const [selectedPart, setSelectedPart] = useState<CurriculumPart>(CURRICULUM_PARTS[1]);

  const activeSection =
    CURRICULUM_SECTIONS.find((s) => s.id === selectedSectionId) ||
    CURRICULUM_SECTIONS[0];

  const sectionParts = CURRICULUM_PARTS.filter(
    (p) => p.sectionId === activeSection.id
  );

  const handleSelectSection = (id: number) => {
    setSelectedSectionId(id);
    const firstPart = CURRICULUM_PARTS.find((p) => p.sectionId === id);
    if (firstPart) setSelectedPart(firstPart);
  };

  return (
    <section
      id="curriculum-roadmap"
      className="relative bg-[#F7FAFF] text-[#172033] py-16 md:py-24 border-b border-slate-200"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-8 border-b border-slate-200">
          <div>
            <div className="font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">
              Interactive Curriculum Roadmap · 5 Stages → 26 Parts
            </div>
            <h2 className="mt-2 font-display font-extrabold text-3xl sm:text-4xl text-[#0B1F3A] tracking-tight">
              Five interconnected stages from zero to fleet management
            </h2>
          </div>
          <p className="text-sm text-[#64748B] max-w-md">
            Select any stage below to reveal its parts, then click any part to inspect all its numbered topics and subtopics.
          </p>
        </div>

        {/* 5-Stage Interconnected Horizontal Stepper (Vertical on Mobile) */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-5 gap-3 relative">
          {CURRICULUM_SECTIONS.map((sec, idx) => {
            const Icon = SECTION_ICONS[sec.id as keyof typeof SECTION_ICONS] || Compass;
            const parts = CURRICULUM_PARTS.filter((p) => p.sectionId === sec.id);
            const totalTopics = parts.reduce((sum, p) => sum + p.topicCount, 0);
            const isSelected = sec.id === selectedSectionId;

            return (
              <div key={sec.id} className="relative flex items-stretch">
                <button
                  type="button"
                  onClick={() => handleSelectSection(sec.id)}
                  className={`w-full text-left rounded-2xl p-4 sm:p-5 border transition-all flex flex-col justify-between ${
                    isSelected
                      ? "bg-white shadow-lg ring-2"
                      : "bg-white/80 border-slate-200 hover:bg-white hover:border-slate-300"
                  }`}
                  style={{
                    borderColor: isSelected ? sec.accentHex : undefined,
                    boxShadow: isSelected ? `0 12px 28px -10px ${sec.accentHex}33` : undefined,
                    outlineColor: sec.accentHex,
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-white text-xs font-bold"
                        style={{ backgroundColor: sec.accentHex }}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="font-mono-tech text-[11px] font-semibold text-[#64748B]">
                        Stage 0{sec.id}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display font-bold text-base sm:text-lg text-[#0B1F3A]">
                      {sec.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                      {sec.subtitle}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between font-mono-tech text-[11px]">
                    <span className="font-semibold text-[#172033]">
                      {parts.length} {parts.length === 1 ? "part" : "parts"}
                    </span>
                    <span
                      className="rounded-full px-2 py-0.5 font-semibold"
                      style={{
                        backgroundColor: `${sec.accentHex}18`,
                        color: sec.accentHex,
                      }}
                    >
                      {totalTopics} topics
                    </span>
                  </div>
                </button>

                {/* Directional Arrow Connector on Desktop */}
                {idx < CURRICULUM_SECTIONS.length - 1 && (
                  <div
                    aria-hidden="true"
                    className="hidden md:flex items-center justify-center -mx-2.5 z-10 pointer-events-none"
                  >
                    <span className="h-6 w-6 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-[#64748B]">
                      <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Active Stage Parts + Interactive Part Detail Panel */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Parts in Selected Stage */}
          <div className="lg:col-span-6 space-y-3">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2.5">
                <span
                  className="inline-flex h-6 px-2.5 items-center rounded-full font-mono-tech text-[11px] font-bold text-white"
                  style={{ backgroundColor: activeSection.accentHex }}
                >
                  SECTION {activeSection.id}
                </span>
                <h3 className="font-display font-bold text-lg text-[#0B1F3A]">
                  {activeSection.title}
                </h3>
              </div>
              <span className="font-mono-tech text-xs text-[#64748B]">
                Click a part to inspect
              </span>
            </div>

            <div className="space-y-2.5">
              {sectionParts.map((part) => {
                const isPartActive = selectedPart.partNumber === part.partNumber;
                return (
                  <button
                    key={part.partNumber}
                    type="button"
                    onClick={() => setSelectedPart(part)}
                    className={`w-full text-left rounded-2xl border p-4 transition-all flex items-center justify-between gap-4 ${
                      isPartActive
                        ? "bg-white shadow-md"
                        : "bg-white/75 border-slate-200 hover:bg-white hover:border-slate-300"
                    }`}
                    style={{
                      borderColor: isPartActive ? activeSection.accentHex : undefined,
                    }}
                  >
                    <div className="flex items-start gap-3.5">
                      <span
                        className="font-mono-tech text-xs font-bold rounded-lg px-2.5 py-1 shrink-0 mt-0.5"
                        style={{
                          backgroundColor: isPartActive
                            ? activeSection.accentHex
                            : `${activeSection.accentHex}15`,
                          color: isPartActive ? "#FFFFFF" : activeSection.accentHex,
                        }}
                      >
                        Part {part.partNumber}
                      </span>
                      <div>
                        <div className="font-display font-bold text-base text-[#0B1F3A]">
                          {part.title}
                        </div>
                        <p className="mt-0.5 text-xs text-[#64748B] line-clamp-2">
                          {part.summary}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono-tech text-xs font-semibold text-[#172033]">
                        {part.topicCount}
                      </span>
                      <ChevronRight
                        className={`h-4 w-4 transition-transform ${
                          isPartActive ? "translate-x-0.5" : "text-slate-400"
                        }`}
                        style={{ color: isPartActive ? activeSection.accentHex : undefined }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Interactive Part Detail View */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 rounded-[22px] bg-white border border-slate-200 shadow-lg overflow-hidden">
            <div
              className="px-6 py-5 border-b border-slate-100 flex items-start justify-between gap-4"
              style={{ backgroundColor: `${activeSection.accentHex}0D` }}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="font-mono-tech text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full text-white"
                    style={{ backgroundColor: activeSection.accentHex }}
                  >
                    Part {selectedPart.partNumber}
                  </span>
                  <span className="font-mono-tech text-xs text-[#64748B]">
                    {selectedPart.topicCount} topics
                  </span>
                </div>
                <h4 className="mt-2 font-display font-extrabold text-xl sm:text-2xl text-[#0B1F3A]">
                  {selectedPart.title}
                </h4>
                <p className="mt-1 text-sm text-[#64748B]">
                  {selectedPart.summary}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onJumpToPartInExplorer(selectedPart.partNumber)}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] hover:bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white transition-colors"
              >
                <BookOpen className="h-3.5 w-3.5" /> Open in Explorer
              </button>
            </div>

            <div className="p-6 max-h-[500px] overflow-y-auto space-y-2">
              {selectedPart.topics.map((topic) => (
                <div
                  key={topic.code}
                  className={`rounded-xl border px-3.5 py-2.5 text-sm flex items-start gap-3 ${
                    topic.isSubtopic
                      ? "ml-6 bg-[#F7FAFF] border-slate-200/80 text-[#334155]"
                      : "bg-white border-slate-200 font-medium text-[#0B1F3A]"
                  }`}
                >
                  <span
                    className="font-mono-tech text-xs font-semibold shrink-0 mt-0.5"
                    style={{ color: activeSection.accentHex }}
                  >
                    {topic.code}
                  </span>
                  <span className="leading-snug">{topic.title}</span>
                </div>
              ))}
            </div>

            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-[#64748B]">
              <span>Numbering format: part.topic.subtopic</span>
              <a
                href="#curriculum-explorer"
                onClick={() => onJumpToPartInExplorer(selectedPart.partNumber)}
                className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
              >
                Search all 291 topics <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
