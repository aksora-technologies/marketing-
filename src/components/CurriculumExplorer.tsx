import React, { useEffect, useMemo, useState, useRef } from "react";
import { gsap } from "gsap";
import { MacBookDevice } from "./MacBookDevice";
import {
  CURRICULUM_SECTIONS,
  CURRICULUM_PARTS,
  CurriculumPart,
} from "../data/curriculumData";
import { VisualsStudio } from "./curriculum/VisualsStudio";
import { CurriculumIndexView } from "./curriculum/CurriculumIndexView";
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
  Apple,
  Wifi,
  BatteryFull,
  Rows2,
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
  const sectionRef = useRef<HTMLElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== "undefined" ? window.matchMedia("(min-width: 1024px)").matches : true
  );

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setIsDesktop(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    if (!selectedPartNum) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedSectionId(null);
        setSelectedPartNum(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedPartNum]);

  // Scroll chaining: when the laptop screen (or its inner panes) can't scroll any further
  // in the wheel direction, hand the wheel over to the page so it never "sticks".
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const canScrollInDir = (node: HTMLElement, dy: number) => {
      const style = getComputedStyle(node);
      if (!/(auto|scroll)/.test(style.overflowY)) return false;
      if (node.scrollHeight <= node.clientHeight + 1) return false;
      return dy < 0 ? node.scrollTop > 0 : node.scrollTop + node.clientHeight < node.scrollHeight - 1;
    };
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      let n = e.target as HTMLElement | null;
      while (n) {
        if (canScrollInDir(n, e.deltaY)) return; // an inner pane can still scroll
        if (n === el) break;
        n = n.parentElement;
      }
      e.preventDefault();
      window.scrollBy({ top: e.deltaY });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [isDesktop]);

  // Animate panel content whenever the tab / drill-down changes
  useEffect(() => {
    const root = sectionRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-tabpanel]", { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, ease: "power3.out", overwrite: true });
      gsap.fromTo("[data-sec-card]", { y: 26, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.6, stagger: 0.08, ease: "back.out(1.5)", delay: 0.1, overwrite: true });
    }, root);
    return () => ctx.revert();
  }, [activeTab]);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root || !selectedPartNum || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-deep]", { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: "power3.out" });
    }, root);
    return () => ctx.revert();
  }, [selectedSectionId]);

  useEffect(() => {
    const root = sectionRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-ctag]", { y: 14, opacity: 0, duration: 0.6, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: "[data-ctag]", start: "top 92%", once: true } });
    }, root);
    return () => ctx.revert();
  }, []);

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

  const windowUI = (
    <div
      className={`flex flex-col bg-white text-navy-900 ${
        isDesktop ? "h-full rounded-[12px] overflow-hidden shadow-[0_30px_70px_-20px_rgba(0,0,0,0.6)] ring-1 ring-black/20" : "rounded-[20px] border border-[#0B0B14]/10 overflow-hidden"
      }`}
    >
      {/* App toolbar */}
      <div className="shrink-0 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#0B0B14]/10 bg-[#F4F3EE] px-4 py-2.5">
        <div className="flex items-center gap-2" role="group" aria-label="Window controls">
          <button
            type="button"
            onClick={() => {
              setSelectedSectionId(null);
              setSelectedPartNum(null);
              setSearchQuery("");
            }}
            title="Close deep view"
            aria-label="Close deep view"
            className="group h-3 w-3 rounded-full bg-[#FF5F56] flex items-center justify-center"
          >
            <span className="opacity-0 group-hover:opacity-100 text-[8px] font-bold text-[#4C0002] leading-none">×</span>
          </button>
          <span className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
          <span className="h-3 w-3 rounded-full bg-[#27C93F]" />
        </div>

        <div className="flex items-center gap-1.5 font-display font-bold text-[13px] text-[#0B0B14]">
          <FolderOpen className="h-4 w-4 text-brand-blue" /> ENTNT Curriculum
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-full bg-[#0B0B14]/[0.06] p-1">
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
                onClick={() => {
                  setActiveTab(tab.id as CurriculumTab);
                  if (tab.id === "index") {
                    setSelectedSectionId(null);
                    setSelectedPartNum(null);
                  }
                }}
                className={`rounded-full px-3 py-1 text-[11px] sm:text-xs font-semibold transition-all ${
                  active ? "bg-white text-[#0B0B14] shadow-sm" : "text-[#0B0B14]/65 hover:text-[#0B0B14]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative ml-auto">
          <Search className="h-3.5 w-3.5 text-navy-900/45 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter topics (e.g., bunker, SFI, law)..."
            aria-label="Search curriculum topics"
            className="rounded-full border border-navy-900/15 bg-white pl-9 pr-8 py-1.5 text-xs text-navy-900 placeholder:text-navy-900/45 focus:outline-none focus:ring-2 focus:ring-brand-blue w-56 sm:w-64"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear topic filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-navy-900/45 hover:text-navy-900"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Scrollable content */}
      <div
        ref={scrollRef}
        data-lenis-prevent
        data-lenis-prevent-wheel
        data-lenis-prevent-touch
        className={isDesktop ? "min-h-0 flex-1 overflow-y-auto curr-scroll" : ""}
      >
        <div className="px-5 pb-2 pt-0">
        {/* SEARCH RESULTS OVERRIDE */}
        {normalizedQuery ? (
          <div className="mt-5 space-y-4">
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
            {/* TAB 1: INDEX (animated section cards) <-> DRILL-DOWN */}
            {activeTab === "index" && (
              <CurriculumIndexView
                activeSection={activeSection}
                activePart={activePart}
                activeSectionParts={activeSectionParts}
                selectedPartNum={selectedPartNum}
                compactTopics={compactTopics}
                setCompactTopics={setCompactTopics}
                onOpenSection={handleOpenSection}
                onJumpToPart={handleJumpToPart}
                onBack={() => {
                  setSelectedSectionId(null);
                  setSelectedPartNum(null);
                }}
                deepDiveRef={deepDiveRef}
              />
            )}

            {/* TAB 2: HOW SHIPPING CONNECTS + 4 KNOWLEDGE MAPS (animated studio) */}
            {activeTab === "visuals" && <VisualsStudio onInspectTopics={() => handleJumpToPart(1)} />}

            {/* TAB 3: 6 PERSONALISED LEARNING PATHS */}
            {activeTab === "paths" && (
              <div data-tabpanel className="mt-4 rounded-[20px] overflow-hidden border border-[#0B0B14]/10">
                <LearningPathsSection onJumpToPartInExplorer={handleJumpToPart} />
              </div>
            )}

            {/* TAB 4: CHECKPOINTS, HANDS-ON EXERCISES, CASE STUDIES & CAPSTONE */}
            {activeTab === "practice" && (
              <div data-tabpanel className="mt-4 rounded-[20px] overflow-hidden border border-[#0B0B14]/10">
                <PracticalLearningSection onJumpToPartInExplorer={handleJumpToPart} />
              </div>
            )}
          </>
        )}
        </div>
      </div>
    </div>
  );

  return (
    <section
      id="curriculum"
      ref={sectionRef}
      className="relative bg-white text-navy-900 py-12 md:py-20 blueprint-grid-y overflow-hidden"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 blueprint-dashed-b">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs font-semibold text-brand-blue tracking-widest uppercase">[06] · What Will You Learn?</span>
            <span data-rule className="h-px w-8 bg-brand-blue/40" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-navy-900/60">Curriculum Index</span>
          </div>
        </div>

        <div className="mt-8 flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8">
          <div>
            <span className="font-mono-tech text-xs font-bold uppercase tracking-[0.14em] text-brand-blue">Curriculum Index</span>
            <h2 data-gsap-words className="mt-1.5 font-display font-extrabold text-3xl sm:text-5xl leading-[1.06] tracking-tight text-navy-900">
              One course, from zero to <span className="text-brand-blue">ship management.</span>
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2 max-w-md">
            {["How Shipping Connects & Knowledge Maps", "6 Learning Paths", "Exercises, Case Studies & Capstone"].map((c) => (
              <span key={c} data-ctag className="rounded-full border border-[#0B0B14]/12 bg-[#F4F3EE] px-3 py-1 font-mono-tech text-[10.5px] font-semibold text-[#0B0B14]/70">
                {c}
              </span>
            ))}
          </div>
        </div>

        {isDesktop ? (
          <MacBookDevice virtualWidth={1180} aspect={1.58}>
            <div className="relative h-full w-full overflow-hidden bg-[linear-gradient(135deg,#1E1880_0%,#3B31DE_55%,#7C6CFF_100%)]">
              <div aria-hidden="true" className="absolute -top-20 -left-16 h-80 w-80 rounded-full bg-[#B9B4FF]/45 blur-[80px]" />
              <div aria-hidden="true" className="absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-[#FFD84D]/25 blur-[90px]" />
              {/* macOS menu bar */}
              <div className="relative z-10 flex h-[26px] items-center justify-between bg-black/25 px-3.5 text-[12px] text-white/95 backdrop-blur-xl select-none">
                <div className="flex items-center gap-5">
                  <Apple className="h-3.5 w-3.5 fill-current" />
                  <span className="font-semibold">ENTNT Curriculum</span>
                  <span>File</span>
                  <span>Edit</span>
                  <span>View</span>
                  <span>Window</span>
                  <span>Help</span>
                </div>
                <div className="flex items-center gap-3.5">
                  <BatteryFull className="h-3.5 w-3.5" />
                  <Wifi className="h-3.5 w-3.5" />
                  <Search className="h-3 w-3" />
                  <span className="font-medium">Tue 10:30 AM</span>
                </div>
              </div>
              <div className="relative h-[calc(100%-26px)] px-5 pb-4 pt-3.5">{windowUI}</div>
            </div>
          </MacBookDevice>
        ) : (
          windowUI
        )}
      </div>
    </section>
  );
};
