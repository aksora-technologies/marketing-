import React, { useMemo, useState, useEffect } from "react";
import { CURRICULUM_PARTS, CURRICULUM_SECTIONS } from "../../data/curriculumData";
import { Search, ChevronDown, BookOpen, Filter, X } from "lucide-react";

interface FullCurriculumExplorerProps {
  focusedPartNumber?: number | null;
}

export const FullCurriculumExplorer: React.FC<FullCurriculumExplorerProps> = ({
  focusedPartNumber,
}) => {
  const [selectedSectionId, setSelectedSectionId] = useState<number | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedParts, setExpandedParts] = useState<number[]>([1, 2, 14]);

  useEffect(() => {
    if (focusedPartNumber) {
      setSelectedSectionId("all");
      setSearchQuery("");
      setExpandedParts((prev) =>
        prev.includes(focusedPartNumber) ? prev : [...prev, focusedPartNumber]
      );
    }
  }, [focusedPartNumber]);

  const togglePart = (partNum: number) => {
    setExpandedParts((prev) =>
      prev.includes(partNum) ? prev.filter((p) => p !== partNum) : [...prev, partNum]
    );
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredParts = useMemo(() => {
    return CURRICULUM_PARTS.filter((part) => {
      if (selectedSectionId !== "all" && part.sectionId !== selectedSectionId) {
        return false;
      }
      if (!normalizedQuery) return true;
      if (
        part.title.toLowerCase().includes(normalizedQuery) ||
        part.summary.toLowerCase().includes(normalizedQuery) ||
        `part ${part.partNumber}`.includes(normalizedQuery)
      ) {
        return true;
      }
      return part.topics.some(
        (t) =>
          t.title.toLowerCase().includes(normalizedQuery) ||
          t.code.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [selectedSectionId, normalizedQuery]);

  const matchingTopicCount = useMemo(() => {
    return filteredParts.reduce((sum, part) => {
      if (!normalizedQuery) return sum + part.topics.length;
      const hits = part.topics.filter(
        (t) =>
          t.title.toLowerCase().includes(normalizedQuery) ||
          t.code.toLowerCase().includes(normalizedQuery) ||
          part.title.toLowerCase().includes(normalizedQuery)
      );
      return sum + hits.length;
    }, 0);
  }, [filteredParts, normalizedQuery]);

  return (
    <section
      id="curriculum-explorer"
      className="relative bg-white text-[#172033] py-16 md:py-24 border-b border-slate-200"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div>
            <div className="font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] text-[#2563EB]">
              Complete Curriculum Explorer · 5 Sections · 26 Parts · 291 Topics
            </div>
            <h2 className="mt-2 font-display font-extrabold text-3xl sm:text-4xl text-[#0B1F3A] tracking-tight">
              Search and inspect every topic in the curriculum
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="h-4 w-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 291 topics (e.g. 14.3, SFI, demurrage)..."
                aria-label="Search all 291 curriculum topics"
                className="w-72 sm:w-80 rounded-xl border border-slate-300 bg-[#F7FAFF] pl-10 pr-9 py-2.5 text-sm text-[#0B1F3A] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0B1F3A]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                setExpandedParts(
                  expandedParts.length === filteredParts.length
                    ? []
                    : filteredParts.map((p) => p.partNumber)
                )
              }
              className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2.5 font-mono-tech text-xs font-semibold text-[#0B1F3A] transition-colors"
            >
              {expandedParts.length === filteredParts.length ? "Collapse All" : "Expand All"}
            </button>
          </div>
        </div>

        {/* Section Filter Pills */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono-tech text-[#64748B] mr-1">
            <Filter className="h-3.5 w-3.5" /> Filter:
          </span>

          <button
            type="button"
            onClick={() => setSelectedSectionId("all")}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all border ${
              selectedSectionId === "all"
                ? "bg-[#0B1F3A] text-white border-[#0B1F3A]"
                : "bg-[#F7FAFF] text-[#172033] border-slate-200 hover:border-slate-300"
            }`}
          >
            All Sections (291)
          </button>

          {CURRICULUM_SECTIONS.map((sec) => {
            const secTopicTotal = CURRICULUM_PARTS.filter((p) => p.sectionId === sec.id).reduce(
              (a, b) => a + b.topicCount,
              0
            );
            const isSel = selectedSectionId === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => setSelectedSectionId(sec.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all border ${
                  isSel
                    ? "text-white shadow-sm"
                    : "bg-[#F7FAFF] text-[#172033] border-slate-200 hover:border-slate-300"
                }`}
                style={{
                  backgroundColor: isSel ? sec.accentHex : undefined,
                  borderColor: isSel ? sec.accentHex : undefined,
                }}
              >
                {sec.id}. {sec.title} ({secTopicTotal})
              </button>
            );
          })}

          <span className="ml-auto font-mono-tech text-xs text-[#64748B]">
            Showing {filteredParts.length} parts · {matchingTopicCount} topics
          </span>
        </div>

        {/* Parts Accordion List */}
        <div className="mt-6 space-y-3">
          {filteredParts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center">
              <BookOpen className="h-8 w-8 text-slate-400 mx-auto mb-2" />
              <div className="font-display font-bold text-lg text-[#0B1F3A]">
                No curriculum topics match &ldquo;{searchQuery}&rdquo;
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedSectionId("all");
                }}
                className="mt-3 text-sm font-semibold text-[#2563EB] hover:underline"
              >
                Reset filters and show all 291 topics
              </button>
            </div>
          ) : (
            filteredParts.map((part) => {
              const sec = CURRICULUM_SECTIONS.find((s) => s.id === part.sectionId)!;
              const isOpen = normalizedQuery ? true : expandedParts.includes(part.partNumber);

              const visibleTopics = normalizedQuery
                ? part.topics.filter(
                    (t) =>
                      t.title.toLowerCase().includes(normalizedQuery) ||
                      t.code.toLowerCase().includes(normalizedQuery) ||
                      part.title.toLowerCase().includes(normalizedQuery)
                  )
                : part.topics;

              return (
                <div
                  key={part.partNumber}
                  id={`part-${part.partNumber}`}
                  className="rounded-2xl border border-slate-200 bg-white overflow-hidden transition-shadow hover:shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => togglePart(part.partNumber)}
                    aria-expanded={isOpen}
                    className="w-full px-5 sm:px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="flex items-start sm:items-center gap-3.5">
                      <span
                        className="rounded-lg px-2.5 py-1 font-mono-tech text-xs font-bold text-white shrink-0"
                        style={{ backgroundColor: sec.accentHex }}
                      >
                        Part {part.partNumber}
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-display font-bold text-base sm:text-lg text-[#0B1F3A]">
                            {part.title}
                          </h3>
                          <span className="font-mono-tech text-[11px] text-[#64748B]">
                            · Section {sec.id}: {sec.title}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs sm:text-sm text-[#64748B]">
                          {part.summary}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="rounded-full bg-[#EFF6FF] px-3 py-1 font-mono-tech text-xs font-semibold text-[#2563EB]">
                        {part.topicCount} topics
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 text-[#64748B] transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-5 sm:px-6 pb-5 pt-2 border-t border-slate-100 bg-[#F7FAFF]/65 space-y-1.5">
                      {visibleTopics.map((topic) => (
                        <div
                          key={topic.code}
                          className={`rounded-xl px-3.5 py-2.5 text-sm flex items-start gap-3 border ${
                            topic.isSubtopic
                              ? "ml-5 sm:ml-8 bg-white/80 border-slate-200/70 text-[#334155]"
                              : "bg-white border-slate-200 text-[#0B1F3A] font-medium"
                          }`}
                        >
                          <span
                            className="font-mono-tech text-xs font-bold shrink-0 mt-0.5 min-w-[3.2rem]"
                            style={{ color: sec.accentHex }}
                          >
                            {topic.code}
                          </span>
                          <span className="leading-snug">{topic.title}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
