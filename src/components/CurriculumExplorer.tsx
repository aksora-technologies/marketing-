import React, { useMemo, useState, useRef } from "react";
import {
  CURRICULUM_SECTIONS,
  CURRICULUM_PARTS,
  CurriculumPart,
} from "../data/curriculumData";
import { ShippingFlowDiagram } from "./curriculum/ShippingFlowDiagram";
import { CurriculumKnowledgeMaps } from "./curriculum/CurriculumKnowledgeMaps";
import { LearningPathsSection } from "./curriculum/LearningPathsSection";
import { PracticalLearningSection } from "./curriculum/PracticalLearningSection";
import {
  Compass,
  Ship,
  Globe2,
  SlidersHorizontal,
  Route,
  Search,
  ChevronRight,
  ChevronLeft,
  Layers,
  X,
  FolderOpen,
  ArrowRight,
} from "lucide-react";

type CurriculumTab = "index" | "visuals" | "paths" | "practice";

const SECTION_STYLE: Record<
  number,
  {
    icon: React.FC<{ className?: string }>;
    cardClass: string;
    titleClass: string;
    subClass: string;
    badgeClass: string;
    chipIdle: string;
    chipActive: string;
    moreClass: string;
    accentHex: string;
  }
> = {
  1: {
    icon: Compass,
    cardClass:
      "bg-[#EEF0FF]/95 backdrop-blur-sm text-[#0B0B14] border-2 border-[#3B31DE]/75 hover:border-[#3B31DE] shadow-[0_12px_28px_-12px_rgba(59,49,222,0.22)]",
    titleClass: "text-[#0B0B14]",
    subClass: "text-[#0B0B14]/70",
    badgeClass: "bg-[#3B31DE] text-white",
    chipIdle: "bg-white hover:bg-white text-[#0B0B14] border-[#3B31DE]/20 hover:border-[#3B31DE]",
    chipActive: "bg-[#3B31DE] text-white border-[#3B31DE] font-semibold shadow-sm",
    moreClass: "text-[#3B31DE] hover:text-[#0B0B14]",
    accentHex: "#3B31DE",
  },
  2: {
    icon: Ship,
    cardClass:
      "bg-[#F1EFFF]/95 backdrop-blur-sm text-[#0B0B14] border-2 border-[#5249F5]/75 hover:border-[#5249F5] shadow-[0_12px_28px_-12px_rgba(82,73,245,0.2)]",
    titleClass: "text-[#0B0B14]",
    subClass: "text-[#0B0B14]/70",
    badgeClass: "bg-[#5249F5] text-white",
    chipIdle: "bg-white hover:bg-white text-[#0B0B14] border-[#5249F5]/20 hover:border-[#5249F5]",
    chipActive: "bg-[#5249F5] text-white border-[#5249F5] font-semibold shadow-sm",
    moreClass: "text-[#5249F5] hover:text-[#0B0B14]",
    accentHex: "#5249F5",
  },
  3: {
    icon: Globe2,
    cardClass:
      "bg-[#ECEBFF]/95 backdrop-blur-sm text-[#0B0B14] border-2 border-[#1E1880]/75 hover:border-[#1E1880] shadow-[0_12px_28px_-12px_rgba(30,24,128,0.2)]",
    titleClass: "text-[#0B0B14]",
    subClass: "text-[#0B0B14]/70",
    badgeClass: "bg-[#1E1880] text-white",
    chipIdle: "bg-white hover:bg-white text-[#0B0B14] border-[#1E1880]/20 hover:border-[#1E1880]",
    chipActive: "bg-[#1E1880] text-white border-[#1E1880] font-semibold shadow-sm",
    moreClass: "text-[#1E1880] hover:text-[#3B31DE]",
    accentHex: "#1E1880",
  },
  4: {
    icon: SlidersHorizontal,
    cardClass:
      "bg-[#F4F3EE]/95 backdrop-blur-sm text-[#0B0B14] border-2 border-[#0B0B14]/70 hover:border-[#3B31DE] shadow-[0_12px_28px_-12px_rgba(11,11,20,0.2)]",
    titleClass: "text-[#0B0B14]",
    subClass: "text-[#0B0B14]/70",
    badgeClass: "bg-[#0B0B14] text-[#B9B4FF]",
    chipIdle: "bg-white hover:bg-white text-[#0B0B14] border-[#0B0B14]/15 hover:border-[#3B31DE]",
    chipActive: "bg-[#0B0B14] text-white border-[#0B0B14] font-semibold shadow-sm",
    moreClass: "text-[#0B0B14] hover:text-[#3B31DE]",
    accentHex: "#0B0B14",
  },
  5: {
    icon: Route,
    cardClass:
      "bg-[#F3F1FF]/95 backdrop-blur-sm text-[#0B0B14] border-2 border-[#7C3AED]/75 hover:border-[#7C3AED] shadow-[0_12px_28px_-12px_rgba(124,58,237,0.2)]",
    titleClass: "text-[#0B0B14]",
    subClass: "text-[#0B0B14]/70",
    badgeClass: "bg-[#7C3AED] text-white",
    chipIdle: "bg-white hover:bg-white text-[#0B0B14] border-[#7C3AED]/20 hover:border-[#7C3AED]",
    chipActive: "bg-[#7C3AED] text-white border-[#7C3AED] font-semibold shadow-sm",
    moreClass: "text-[#7C3AED] hover:text-[#0B0B14]",
    accentHex: "#7C3AED",
  },
};

export const CurriculumExplorer: React.FC = () => {
  const [activeTab, setActiveTab] = useState<CurriculumTab>("index");
  const [selectedSectionId, setSelectedSectionId] = useState<number | null>(null);
  const [selectedPartNum, setSelectedPartNum] = useState<number | null>(null);
  const [compactTopics, setCompactTopics] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const deepDiveRef = useRef<HTMLDivElement>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const handleOpenSection = (sectionId: number, partNumber?: number) => {
    setActiveTab("index");
    setSelectedSectionId(sectionId);
    const sectionParts = CURRICULUM_PARTS.filter((p) => p.sectionId === sectionId);
    const targetPart =
      partNumber ?? (sectionParts.length > 0 ? sectionParts[0].partNumber : null);
    setSelectedPartNum(targetPart);
    setTimeout(() => {
      deepDiveRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 60);
  };

  const handleJumpToPart = (partNumber: number) => {
    const part = CURRICULUM_PARTS.find((p) => p.partNumber === partNumber);
    if (!part) return;
    handleOpenSection(part.sectionId, part.partNumber);
  };

  const activeSection = useMemo(
    () => CURRICULUM_SECTIONS.find((s) => s.id === selectedSectionId) ?? null,
    [selectedSectionId]
  );

  const activeSectionParts = useMemo(
    () =>
      selectedSectionId
        ? CURRICULUM_PARTS.filter((p) => p.sectionId === selectedSectionId)
        : [],
    [selectedSectionId]
  );

  const activePart: CurriculumPart | null = useMemo(() => {
    if (!selectedPartNum) return null;
    return CURRICULUM_PARTS.find((p) => p.partNumber === selectedPartNum) ?? null;
  }, [selectedPartNum]);

  const searchResults = useMemo(() => {
    if (!normalizedQuery) return [];
    return CURRICULUM_PARTS.map((part) => {
      const partHit =
        part.title.toLowerCase().includes(normalizedQuery) ||
        part.summary.toLowerCase().includes(normalizedQuery) ||
        `part ${part.partNumber}`.includes(normalizedQuery);
      const matchingTopics = part.topics.filter(
        (t) =>
          partHit ||
          t.title.toLowerCase().includes(normalizedQuery) ||
          t.code.toLowerCase().includes(normalizedQuery)
      );
      return { part, matchingTopics };
    }).filter((entry) => entry.matchingTopics.length > 0);
  }, [normalizedQuery]);

  const totalSearchTopics = useMemo(
    () => searchResults.reduce((acc, r) => acc + r.matchingTopics.length, 0),
    [searchResults]
  );

  return (
    <section
      id="curriculum"
      className="relative bg-white text-navy-900 py-16 md:py-24 blueprint-grid-y overflow-hidden"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 blueprint-dashed-b">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs font-semibold text-brand-blue tracking-widest uppercase">
              [06] · What Will You Learn?
            </span>
            <span className="h-px w-8 bg-brand-blue/40" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-navy-900/60">
              Curriculum Index
            </span>
          </div>
        </div>

        {/* Clean Title + Search Bar */}
        <div className="mt-8 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <span className="font-mono-tech text-xs font-bold uppercase tracking-[0.14em] text-brand-blue">
              Curriculum Index
            </span>
            <h2
              data-gsap-words
              className="mt-1.5 font-display font-extrabold text-3xl sm:text-5xl leading-[1.06] tracking-tight text-navy-900"
            >
              One course, from zero to{" "}
              <span className="text-brand-blue">ship management.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="h-4 w-4 text-navy-900/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter topics (e.g., bunker, SFI, law)..."
                aria-label="Search curriculum topics"
                className="rounded-full border border-navy-900/15 bg-[#F7F9FD] pl-10 pr-9 py-2.5 text-sm text-navy-900 placeholder:text-navy-900/45 focus:outline-none focus:ring-2 focus:ring-brand-blue w-64 sm:w-72"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear topic filter"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-navy-900/45 hover:text-navy-900"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Clean Inline Tabs */}
        <div className="mt-7 flex flex-wrap items-center gap-2 pb-5 border-b border-dashed border-navy-900/15">
          {[
            { id: "index", label: "Curriculum Index" },
            { id: "visuals", label: "How Shipping Connects & Knowledge Maps" },
            { id: "paths", label: "6 Learning Paths" },
            { id: "practice", label: "Exercises, Case Studies & Capstone" },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as CurriculumTab)}
                className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-all border ${
                  active
                    ? "bg-navy-900 text-white border-navy-900 shadow-sm"
                    : "bg-[#F7F9FD] text-navy-900/80 border-navy-900/10 hover:border-brand-blue/40 hover:text-navy-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* SEARCH RESULTS OVERRIDE */}
        {normalizedQuery ? (
          <div className="mt-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-light px-5 py-3.5">
              <span className="font-mono-tech text-xs font-semibold text-navy-900">
                Found {totalSearchTopics} matching topics across {searchResults.length} parts for &ldquo;{searchQuery}&rdquo;
              </span>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-xs font-semibold text-brand-blue hover:underline"
              >
                Clear search and return to Index
              </button>
            </div>

            {searchResults.length === 0 ? (
              <div className="rounded-[24px] border border-dashed border-navy-900/20 p-10 text-center">
                <p className="font-display font-bold text-lg text-navy-900">
                  No matching topics found.
                </p>
                <p className="mt-1 text-sm text-navy-900/65">
                  Try terms like &ldquo;bunker&rdquo;, &ldquo;PMS&rdquo;, &ldquo;SOLAS&rdquo;, &ldquo;charter&rdquo;, or &ldquo;IMO&rdquo;.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {searchResults.map(({ part, matchingTopics }) => {
                  const style = SECTION_STYLE[part.sectionId];
                  return (
                    <div
                      key={part.partNumber}
                      className="rounded-[22px] border border-navy-900/12 bg-[#F9FBFF] p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="rounded-lg px-2.5 py-1 font-mono-tech text-xs font-bold text-white"
                          style={{ backgroundColor: style.accentHex }}
                        >
                          Part {part.partNumber}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery("");
                            handleJumpToPart(part.partNumber);
                          }}
                          className="text-xs font-semibold text-brand-blue hover:underline"
                        >
                          Open Full Part →
                        </button>
                      </div>
                      <h3 className="font-display font-bold text-lg text-navy-900">
                        {part.title}
                      </h3>
                      <div className="space-y-1.5">
                        {matchingTopics.map((t) => (
                          <div
                            key={t.code}
                            className={`rounded-xl bg-white border border-navy-900/10 px-3 py-2 text-xs sm:text-sm flex items-start gap-2.5 ${
                              t.isSubtopic ? "ml-4 text-navy-900/80" : "font-medium text-navy-900"
                            }`}
                          >
                            <span
                              className="font-mono-tech font-bold shrink-0"
                              style={{ color: style.accentHex }}
                            >
                              {t.code}
                            </span>
                            <span>{t.title}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* TAB 1: COMPACT COLORFUL INDEX + THICK WINDING BLUE BACKGROUND PATH + PROGRESSIVE DRILL-DOWN */}
            {activeTab === "index" && (
              <div className="mt-10 space-y-8">
                {/* Relative Stage holding the winding thick blue path behind the 5 compact colored cards */}
                <div className="relative py-4 lg:px-12">
                  {/* THICK DARK BLUE WINDING PATH WITH CRISP WHITE DOTS BEHIND WHITE CARDS (Desktop) */}
                  <svg
                    viewBox="0 0 1200 620"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="hidden lg:block pointer-events-none absolute inset-0 w-full h-full z-0"
                  >
                    <defs>
                      <linearGradient id="curriculumFlowDarkBlue" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#0B0B14" />
                        <stop offset="50%" stopColor="#1E1880" />
                        <stop offset="100%" stopColor="#3B31DE" />
                      </linearGradient>
                    </defs>

                    {/* Thick dark blue winding ribbon going 01 -> 02 -> 03, curving smoothly into 04 -> 05 */}
                    <path
                      d="M 70 145 L 1060 145 C 1175 145, 1175 340, 1060 340 L 140 340 C 28 340, 28 485, 140 485 L 1118 485"
                      fill="none"
                      stroke="url(#curriculumFlowDarkBlue)"
                      strokeWidth="36"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Crisp white dotted centerline inside the dark blue track */}
                    <path
                      d="M 70 145 L 1060 145 C 1175 145, 1175 340, 1060 340 L 140 340 C 28 340, 28 485, 140 485 L 1118 485"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeOpacity="0.92"
                      strokeWidth="4.5"
                      strokeDasharray="1 16"
                      strokeLinecap="round"
                    />

                    {/* Bold Dark Blue Arrowhead at End (Card 05) */}
                    <path
                      d="M 1094 452 L 1144 485 L 1094 518"
                      fill="none"
                      stroke="#1E1880"
                      strokeWidth="14"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Crisp White Inner Arrow Accent */}
                    <path
                      d="M 1098 460 L 1136 485 L 1098 510"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeOpacity="0.9"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>

                  {/* 5 COMPACT COLOR-CATCHY SECTION CARDS (z-10 above blue background arrow) */}
                  <div data-bento-grid className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 items-stretch">
                    {CURRICULUM_SECTIONS.map((sec) => {
                      const style = SECTION_STYLE[sec.id];
                      const Icon = style.icon;
                      const secParts = CURRICULUM_PARTS.filter((p) => p.sectionId === sec.id);
                      const isSectionOpen = selectedSectionId === sec.id;
                      // Row 1: Cards 1, 2, 3 (2 cols each = 6 cols). Row 2: Card 4 (4 cols), Card 5 (2 cols), shifted down 52px on desktop.
                      const spanClass =
                        sec.id === 4
                          ? "md:col-span-2 lg:col-span-4 lg:mt-[52px]"
                          : sec.id === 5
                            ? "lg:col-span-2 lg:mt-[52px]"
                            : "lg:col-span-2";

                      return (
                        <div
                          key={sec.id}
                          data-bento-card
                          className={`rounded-[18px] border p-3.5 sm:p-4 transition-all duration-300 flex flex-col justify-between ${spanClass} ${style.cardClass} ${
                            isSectionOpen ? "ring-4 ring-navy-900/20 scale-[1.01]" : "hover:-translate-y-0.5"
                          }`}
                        >
                          <div>
                            {/* Compact Top Row */}
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${style.badgeClass}`}
                                >
                                  <Icon className="h-3.5 w-3.5" />
                                </span>
                                <span className={`font-mono-tech text-[10.5px] font-bold uppercase tracking-wider ${style.subClass}`}>
                                  0{sec.id} · {secParts.length} {secParts.length === 1 ? "Module" : "Modules"}
                                </span>
                              </div>
                            </div>

                            {/* Title & Compact Subtitle */}
                            <h3 className={`mt-2 font-display font-extrabold text-base sm:text-lg leading-tight ${style.titleClass}`}>
                              {sec.title}
                            </h3>
                            <p className={`mt-0.5 text-[11.5px] leading-snug line-clamp-1 ${style.subClass}`}>
                              {sec.subtitle}
                            </p>

                            {/* Sleek Compact Module Chips */}
                            <div className="mt-2.5 pt-2.5 border-t border-navy-900/10 flex flex-wrap gap-1">
                              {secParts.map((part, idx) => {
                                const isPartActive = selectedPartNum === part.partNumber;
                                return (
                                  <button
                                    key={part.partNumber}
                                    type="button"
                                    onClick={() => handleOpenSection(sec.id, part.partNumber)}
                                    className={`rounded-md border px-2 py-0.5 text-[10.5px] sm:text-[11px] font-medium transition-all flex items-center gap-1 ${
                                      isPartActive ? style.chipActive : style.chipIdle
                                    }`}
                                  >
                                    <span className="font-mono-tech text-[9.5px] opacity-75">
                                      0{sec.id}.{idx + 1}
                                    </span>
                                    <span>{part.title}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Compact Footer Action -> "More →" */}
                          <div className="mt-3 pt-2 border-t border-navy-900/10 flex items-center justify-between">
                            <span className={`font-mono-tech text-[10px] opacity-80 ${style.subClass}`}>
                              Parts {secParts[0].partNumber}
                              {secParts.length > 1 ? `–${secParts[secParts.length - 1].partNumber}` : ""}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleOpenSection(sec.id)}
                              className={`inline-flex items-center gap-1 text-[11px] font-bold transition-transform hover:translate-x-0.5 ${style.moreClass}`}
                            >
                              More <ArrowRight className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* LEVEL 2 & LEVEL 3: MACBOOK PRO HARDWARE FRAME WITH 3-COLOR MACOS TRAFFIC LIGHTS */}
                <div ref={deepDiveRef}>
                  {activeSection && activePart && (
                    <div className="mx-auto max-w-[1210px] pt-2 pb-4 px-6 sm:px-11">
                      {/* MacBook Display Lid */}
                      <div className="relative rounded-t-[24px] sm:rounded-t-[32px] bg-[#0F1116] p-2.5 sm:p-4 pt-5 sm:pt-6 border border-slate-700/80 shadow-2xl">
                        {/* Centered FaceTime Webcam Dot */}
                        <div
                          aria-hidden="true"
                          className="absolute top-2 sm:top-2.5 left-1/2 -translate-x-1/2 h-2 w-2 rounded-full bg-[#1C222D] ring-1 ring-white/10"
                        />

                        {/* Inner MacBook Screen (Fixed Laptop Proportion + Lenis-Safe Scrollable Panes) */}
                        <div className="rounded-[12px] sm:rounded-[16px] overflow-hidden bg-navy-950 text-white border border-white/10 flex flex-col h-[625px] lg:h-[645px]">
                          {/* macOS Title Bar with 3-Color Traffic Light Controls */}
                          <div className="shrink-0 px-4 sm:px-5 py-2.5 bg-[#0C1933] border-b border-dashed border-white/15 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-4">
                              {/* 3-Color macOS Window Buttons */}
                              <div className="flex items-center gap-2" role="group" aria-label="Window controls">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedSectionId(null);
                                    setSelectedPartNum(null);
                                  }}
                                  title="Close"
                                  aria-label="Close deep view"
                                  className="group h-3.5 w-3.5 rounded-full bg-[#FF5F56] hover:brightness-110 flex items-center justify-center transition-all"
                                >
                                  <span className="opacity-0 group-hover:opacity-100 text-[9px] font-bold text-[#4C0002] leading-none">
                                    ×
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedSectionId(null);
                                    setSelectedPartNum(null);
                                  }}
                                  title="Minimize to Index"
                                  aria-label="Minimize to curriculum index"
                                  className="group h-3.5 w-3.5 rounded-full bg-[#FFBD2E] hover:brightness-110 flex items-center justify-center transition-all"
                                >
                                  <span className="opacity-0 group-hover:opacity-100 text-[10px] font-bold text-[#5C3D00] leading-none">
                                    −
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setCompactTopics((v) => !v)}
                                  title="Toggle 2-column compact topic layout"
                                  aria-label="Toggle compact topic grid"
                                  className="group h-3.5 w-3.5 rounded-full bg-[#27C93F] hover:brightness-110 flex items-center justify-center transition-all"
                                >
                                  <span className="opacity-0 group-hover:opacity-100 text-[8px] font-bold text-[#004D0F] leading-none">
                                    +
                                  </span>
                                </button>
                              </div>

                              {/* Breadcrumb */}
                              <div className="flex flex-wrap items-center gap-1.5 font-mono-tech text-[11px] sm:text-xs">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedSectionId(null);
                                    setSelectedPartNum(null);
                                  }}
                                  className="text-blue-200/70 hover:text-white transition-colors"
                                >
                                  Curriculum Index
                                </button>
                                <ChevronRight className="h-3 w-3 text-white/40" />
                                <span className="text-brand-cyan font-semibold">
                                  0{activeSection.id}. {activeSection.title}
                                </span>
                                <ChevronRight className="h-3 w-3 text-white/40" />
                                <span className="text-white font-semibold">
                                  Part {activePart.partNumber}: {activePart.title}
                                </span>
                              </div>
                            </div>

                            <span className="hidden sm:inline font-mono-tech text-[10px] uppercase tracking-wider text-blue-200/55">
                              {activePart.topicCount} Topics
                            </span>
                          </div>

                          {/* Fixed-Height Two-Pane Drill-Down Body with Smooth Inner Scroll (data-lenis-prevent fixes wheel hijack) */}
                          <div className="min-h-0 flex-1 grid grid-cols-1 lg:grid-cols-12">
                            {/* Level 2: Parts inside Section */}
                            <div
                              data-lenis-prevent
                              data-lenis-prevent-wheel
                              data-lenis-prevent-touch
                              className="lg:col-span-4 max-h-44 lg:max-h-none lg:h-full overflow-y-auto overscroll-contain p-3.5 sm:p-4 border-b lg:border-b-0 lg:border-r border-dashed border-white/15 space-y-1.5 bg-[#081329]"
                            >
                              <div className="flex items-center justify-between mb-1.5">
                                <span className="font-mono-tech text-[10px] uppercase tracking-wider text-brand-cyan flex items-center gap-1.5">
                                  <Layers className="h-3 w-3" /> Parts in {activeSection.title}
                                </span>
                                <span className="font-mono-tech text-[10px] text-blue-200/60">
                                  {activeSectionParts.length} parts
                                </span>
                              </div>

                              {activeSectionParts.map((part) => {
                                const isSelected = part.partNumber === activePart.partNumber;
                                return (
                                  <button
                                    key={part.partNumber}
                                    type="button"
                                    onClick={() => setSelectedPartNum(part.partNumber)}
                                    className={`w-full text-left rounded-lg border px-3 py-2 transition-all ${
                                      isSelected
                                        ? "bg-white/12 border-brand-cyan shadow-sm"
                                        : "bg-white/[0.03] border-white/10 hover:bg-white/[0.07]"
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span
                                        className="rounded px-1.5 py-0.5 font-mono-tech text-[9.5px] font-bold"
                                        style={{
                                          backgroundColor: isSelected
                                            ? "#20C5D5"
                                            : SECTION_STYLE[activeSection.id].accentHex,
                                          color: isSelected ? "#071630" : "#FFFFFF",
                                        }}
                                      >
                                        Part {part.partNumber}
                                      </span>
                                      <span className="font-mono-tech text-[10px] text-blue-200/70">
                                        {part.topicCount} topics
                                      </span>
                                    </div>
                                    <div className="mt-1 font-display font-semibold text-xs text-white leading-snug">
                                      {part.title}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>

                            {/* Level 3: Full Verbatim Numbered Topics & Subtopics */}
                            <div className="lg:col-span-8 min-h-0 flex-1 h-full flex flex-col justify-between bg-navy-950">
                              <div
                                data-lenis-prevent
                                data-lenis-prevent-wheel
                                data-lenis-prevent-touch
                                className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5"
                              >
                                <div className="pb-2.5 mb-2.5 border-b border-dashed border-white/15">
                                  <div className="font-mono-tech text-[10px] uppercase tracking-wider text-brand-yellow flex items-center gap-1.5">
                                    <FolderOpen className="h-3 w-3" /> Part {activePart.partNumber} · {activePart.topicCount} Topics
                                  </div>
                                  <h4 className="mt-0.5 font-display font-bold text-base sm:text-lg text-white">
                                    {activePart.title}
                                  </h4>
                                  <p className="mt-0.5 text-xs text-blue-100/75 leading-relaxed">
                                    {activePart.summary}
                                  </p>
                                </div>

                                <div
                                  className={`grid gap-1.5 ${
                                    compactTopics ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
                                  }`}
                                >
                                  {activePart.topics.map((topic) => (
                                    <div
                                      key={topic.code}
                                      className={`rounded-lg border px-3 py-1.5 text-xs flex items-start gap-2.5 ${
                                        topic.isSubtopic
                                          ? `${
                                              compactTopics ? "ml-2.5" : "ml-4 sm:ml-5"
                                            } bg-white/[0.04] border-white/10 text-blue-100/85`
                                          : "bg-white/[0.08] border-white/15 text-white font-medium"
                                      }`}
                                    >
                                      <span className="font-mono-tech text-[11px] font-bold text-brand-cyan shrink-0 mt-0.5 min-w-[2.5rem]">
                                        {topic.code}
                                      </span>
                                      <span className="leading-snug">{topic.title}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Fixed Bottom Prev / Next Bar inside MacBook Screen */}
                              <div className="shrink-0 px-4 sm:px-5 py-2.5 border-t border-dashed border-white/15 bg-[#081329] flex items-center justify-between gap-3">
                                <button
                                  type="button"
                                  disabled={activePart.partNumber <= 1}
                                  onClick={() => handleJumpToPart(activePart.partNumber - 1)}
                                  className="inline-flex items-center gap-1 rounded-full border border-white/20 px-3 py-1 text-[11px] font-mono-tech disabled:opacity-35 hover:bg-white/10 transition-colors"
                                >
                                  <ChevronLeft className="h-3 w-3" /> Prev Part
                                </button>

                                <span className="font-mono-tech text-[10.5px] text-blue-200/60">
                                  Part {activePart.partNumber} of 26
                                </span>

                                <button
                                  type="button"
                                  disabled={activePart.partNumber >= 26}
                                  onClick={() => handleJumpToPart(activePart.partNumber + 1)}
                                  className="inline-flex items-center gap-1 rounded-full bg-brand-blue px-3 py-1 text-[11px] font-mono-tech font-semibold disabled:opacity-35 hover:bg-brand-electric transition-colors"
                                >
                                  Next Part <ChevronRight className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* MacBook Silver Aluminum Unibody Base + Center Thumb Notch */}
                      <div
                        aria-hidden="true"
                        className="relative -mx-2 sm:-mx-5 h-5 sm:h-6 rounded-b-[16px] sm:rounded-b-[20px] bg-gradient-to-b from-[#E2E6ED] via-[#CBD2DC] to-[#98A2B3] shadow-[0_18px_36px_-10px_rgba(7,22,48,0.45)] flex justify-center items-start border-t border-white/60"
                      >
                        <div className="w-20 sm:w-32 h-2 sm:h-2.5 rounded-b-lg bg-gradient-to-b from-[#8F99AA] to-[#B6BFCB] border-x border-b border-black/10" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 2: HOW SHIPPING CONNECTS + 4 KNOWLEDGE MAPS */}
            {activeTab === "visuals" && (
              <div className="mt-6 rounded-[28px] overflow-hidden border border-navy-900/10 shadow-sm">
                <ShippingFlowDiagram onInspectTopics={() => handleJumpToPart(1)} />
                <CurriculumKnowledgeMaps />
              </div>
            )}

            {/* TAB 3: 6 PERSONALISED LEARNING PATHS */}
            {activeTab === "paths" && (
              <div className="mt-6 rounded-[28px] overflow-hidden border border-navy-900/10 shadow-sm">
                <LearningPathsSection onJumpToPartInExplorer={handleJumpToPart} />
              </div>
            )}

            {/* TAB 4: CHECKPOINTS, HANDS-ON EXERCISES, CASE STUDIES & CAPSTONE */}
            {activeTab === "practice" && (
              <div className="mt-6 rounded-[28px] overflow-hidden border border-navy-900/10 shadow-sm">
                <PracticalLearningSection onJumpToPartInExplorer={handleJumpToPart} />
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};
