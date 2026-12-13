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
  X,
  FolderOpen,
  RotateCw,
  Lock,
  Star,
  MoreVertical,
  Plus,
} from "lucide-react";
import {
  AppleGlyph,
  BatteryGlyph,
  CalendarIcon,
  ChromeIcon,
  ControlCenterGlyph,
  FinderIcon,
  MailIcon,
  MessagesIcon,
  MusicIcon,
  NotesIcon,
  SafariIcon,
  SettingsIcon,
  SpotlightGlyph,
  TrashIcon,
  WifiGlyph,
} from "./platform/MacIcons";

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
  const macWindowRef = useRef<HTMLDivElement>(null);
  const [screenUnlocked, setScreenUnlocked] = useState(false);
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== "undefined" ? window.matchMedia("(min-width: 1024px)").matches : true
  );
  const [clock, setClock] = useState("");
  const [today, setToday] = useState({ day: 13, dow: "Sun" });

  useEffect(() => {
    const tick = () => {
      const d = new Date();
      const dow = d.toLocaleDateString("en-US", { weekday: "short" });
      const date = d.toLocaleDateString("en-US", { day: "numeric", month: "short" });
      const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
      setClock(`${dow} ${date}  ${time}`);
      setToday({ day: d.getDate(), dow });
    };
    tick();
    const iv = setInterval(tick, 15000);
    return () => clearInterval(iv);
  }, []);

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

  // Click-to-scroll lock: keep laptop screen wheel passive until clicked; relock when clicking outside or leaving section
  useEffect(() => {
    const onDocDown = (e: PointerEvent) => {
      if (macWindowRef.current && !macWindowRef.current.contains(e.target as Node)) {
        setScreenUnlocked(false);
      }
    };
    document.addEventListener("pointerdown", onDocDown);
    const sec = sectionRef.current;
    let io: IntersectionObserver | null = null;
    if (sec && "IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          if (entries[0] && !entries[0].isIntersecting) setScreenUnlocked(false);
        },
        { threshold: 0.02 }
      );
      io.observe(sec);
    }
    return () => {
      document.removeEventListener("pointerdown", onDocDown);
      io?.disconnect();
    };
  }, []);

  // Scroll chaining: only intercept wheel inside the laptop after user clicks inside; hand back cleanly at ends
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || !isDesktop || !screenUnlocked) return;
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
        if (canScrollInDir(n, e.deltaY)) return; // pane inside laptop still has room
        if (n === el) break;
        n = n.parentElement;
      }
      e.preventDefault();
      window.scrollBy({ top: e.deltaY });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [isDesktop, screenUnlocked]);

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

  const activeUrl = normalizedQuery
    ? `learn.entnt.com/curriculum/search?q=${encodeURIComponent(searchQuery.trim())}`
    : activePart
      ? `learn.entnt.com/curriculum/part-${activePart.partNumber}`
      : activeTab === "index"
        ? "learn.entnt.com/curriculum/index"
        : activeTab === "visuals"
          ? "learn.entnt.com/curriculum/knowledge-maps"
          : activeTab === "paths"
            ? "learn.entnt.com/curriculum/learning-paths"
            : "learn.entnt.com/curriculum/capstone-practice";

  const windowUI = (
    <div
      ref={macWindowRef}
      onPointerDownCapture={() => !screenUnlocked && setScreenUnlocked(true)}
      className={`flex flex-col ${
        isDesktop
          ? "h-full rounded-[12px] overflow-hidden bg-[#202124] ring-1 ring-white/25 border border-[#3C4043] shadow-[0_32px_80px_-18px_rgba(0,0,0,0.68)]"
          : "rounded-[20px] border border-white/10 overflow-hidden bg-[#070B16]"
      }`}
    >
      {/* Real Chrome Tab Strip on Desktop / Clean Mobile Header */}
      {isDesktop ? (
        <>
          <div className="shrink-0 flex items-end gap-2 bg-[#202124] px-3 pt-2 select-none">
            <div className="flex items-center gap-2 pb-2.5 pr-1.5 shrink-0" role="group" aria-label="Window controls">
              <button
                type="button"
                onClick={() => {
                  setSelectedSectionId(null);
                  setSelectedPartNum(null);
                  setSearchQuery("");
                  setActiveTab("index");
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

            {/* 4 Chrome Curriculum Browser Tabs */}
            <div className="flex flex-1 items-end gap-1 min-w-0">
              {[
                { id: "index", label: "Curriculum Index", dot: "#7C6CFF" },
                { id: "visuals", label: "Knowledge Maps", dot: "#20C5D5" },
                { id: "paths", label: "6 Learning Paths", dot: "#FFD84D" },
                { id: "practice", label: "Exercises & Capstone", dot: "#6EE787" },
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
                    className={`flex items-center justify-between gap-2 rounded-t-[10px] px-3 py-1.5 text-[11px] font-medium transition-colors min-w-0 ${
                      active
                        ? "bg-[#35363A] text-white border-t border-x border-white/10 max-w-[235px]"
                        : "text-white/60 hover:bg-white/[0.06] hover:text-white/90 max-w-[200px]"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: tab.dot }} />
                      <span className="truncate">{tab.label}</span>
                    </span>
                    <X className="h-3 w-3 opacity-50 shrink-0" />
                  </button>
                );
              })}
              <span className="mb-1.5 ml-1 text-white/50" aria-hidden="true">
                <Plus className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>

          {/* Chrome Address Omnibox & Filter Bar */}
          <div className="shrink-0 flex items-center gap-2.5 bg-[#35363A] border-b border-black/35 px-3 py-1.5 text-white/80">
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                disabled={!selectedPartNum && !normalizedQuery}
                onClick={() => {
                  if (normalizedQuery) setSearchQuery("");
                  else {
                    setSelectedSectionId(null);
                    setSelectedPartNum(null);
                  }
                }}
                aria-label="Back to index"
                className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white/10 disabled:opacity-35"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="flex h-6 w-6 items-center justify-center rounded-full opacity-40" aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5" />
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full opacity-75" aria-hidden="true">
                <RotateCw className="h-3 w-3" />
              </span>
            </div>

            {/* Pill URL Bar */}
            <div className="flex-1 flex items-center justify-between gap-3 rounded-full bg-[#202124] border border-white/10 px-3 py-1 text-[11px] min-w-0">
              <div className="flex items-center gap-2 truncate">
                <Lock className="h-3 w-3 text-[#6EE787] shrink-0" />
                <span className="font-mono-tech text-white/90 truncate">{activeUrl}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`rounded-full px-2 py-[1px] font-mono-tech text-[9.5px] border ${
                    screenUnlocked
                      ? "border-[#6EE787]/40 bg-[#6EE787]/10 text-[#6EE787]"
                      : "border-white/15 bg-white/[0.05] text-white/55"
                  }`}
                >
                  {screenUnlocked ? "● Inner Scroll Unlocked" : "Click screen to scroll inside"}
                </span>
                <span className="font-mono-tech text-[10px] text-[#B9B4FF]">26 Parts · 291 Topics</span>
                <Star className="h-3 w-3 text-white/45" />
              </div>
            </div>

            {/* Search Filter Input */}
            <div className="relative shrink-0">
              <Search className="h-3.5 w-3.5 text-white/45 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter 291 topics (bunker, SFI)..."
                aria-label="Search curriculum topics"
                className="rounded-full border border-white/15 bg-[#202124] pl-8 pr-7 py-1 text-[11px] text-white placeholder:text-white/45 focus:outline-none focus:ring-2 focus:ring-[#B9B4FF]/60 w-56"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear topic filter"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            <MoreVertical className="h-3.5 w-3.5 text-white/60 shrink-0" aria-hidden="true" />
          </div>
        </>
      ) : (
        <div className="shrink-0 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#0B0B14]/10 bg-[#F4F3EE] px-4 py-2.5 text-[#0B0B14]">
          <div className="flex items-center gap-1.5 font-display font-bold text-[13px]">
            <FolderOpen className="h-4 w-4 text-brand-blue" /> ENTNT Curriculum
          </div>
          <div className="flex flex-wrap items-center gap-1 rounded-full bg-[#0B0B14]/[0.06] p-1">
            {[
              { id: "index", label: "Curriculum Index" },
              { id: "visuals", label: "Knowledge Maps" },
              { id: "paths", label: "6 Learning Paths" },
              { id: "practice", label: "Exercises & Capstone" },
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
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
                    active ? "bg-white text-[#0B0B14] shadow-sm" : "text-[#0B0B14]/65"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <div className="relative ml-auto w-full sm:w-56">
            <Search className="h-3.5 w-3.5 text-navy-900/45 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter topics (e.g., bunker, SFI)..."
              aria-label="Search curriculum topics"
              className="w-full rounded-full border border-navy-900/15 bg-white pl-9 pr-8 py-1.5 text-xs text-navy-900"
            />
          </div>
        </div>
      )}

      {/* Scrollable content (locked to normal page wheel until clicked inside on desktop) */}
      <div
        ref={scrollRef}
        {...(isDesktop && screenUnlocked
          ? {
              "data-lenis-prevent": "",
              "data-lenis-prevent-wheel": "",
              "data-lenis-prevent-touch": "",
            }
          : {})}
        className={
          isDesktop
            ? `min-h-0 flex-1 bg-[#070B16] text-white ${screenUnlocked ? "overflow-y-auto curr-scroll" : "overflow-y-hidden"}`
            : "bg-[#070B16] text-white"
        }
      >
        <div className="px-4 pb-3 pt-3">
        {/* SEARCH RESULTS OVERRIDE */}
        {normalizedQuery ? (
          <div className="mt-2 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#10152D] px-4 py-3">
              <span className="font-mono-tech text-xs font-semibold text-white">
                Found {totalSearchTopics} matching topics across {searchResults.length} parts for &ldquo;{searchQuery}&rdquo;
              </span>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-xs font-semibold text-[#FFD84D] hover:underline"
              >
                Clear search and return to Index
              </button>
            </div>

            {searchResults.length === 0 ? (
              <div className="rounded-[20px] border border-dashed border-white/15 bg-[#0D1226] p-10 text-center">
                <p className="font-display font-bold text-lg text-white">
                  No matching topics found.
                </p>
                <p className="mt-1 text-sm text-[#9CA3C8]">
                  Try terms like &ldquo;bunker&rdquo;, &ldquo;PMS&rdquo;, &ldquo;SOLAS&rdquo;, &ldquo;charter&rdquo;, or &ldquo;IMO&rdquo;.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {searchResults.map(({ part, matchingTopics }) => {
                  const style = SECTION_STYLE[part.sectionId];
                  return (
                    <div
                      key={part.partNumber}
                      className="rounded-[18px] border border-white/10 bg-[#10152D] p-4 space-y-2.5"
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
                          className="text-xs font-semibold text-[#B9B4FF] hover:text-white hover:underline"
                        >
                          Open Full Part →
                        </button>
                      </div>
                      <h3 className="font-display font-bold text-base text-white">
                        {part.title}
                      </h3>
                      <div className="space-y-1.5">
                        {matchingTopics.map((t) => (
                          <div
                            key={t.code}
                            className={`rounded-xl bg-[#070B16] border border-white/10 px-3 py-2 text-xs flex items-start gap-2.5 ${
                              t.isSubtopic ? "ml-4 text-white/75" : "font-medium text-white"
                            }`}
                          >
                            <span
                              className="font-mono-tech font-bold shrink-0"
                              style={{ color: "#B9B4FF" }}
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
              <div data-tabpanel className="mt-2 rounded-[18px] overflow-hidden border border-white/10">
                <LearningPathsSection onJumpToPartInExplorer={handleJumpToPart} />
              </div>
            )}

            {/* TAB 4: CHECKPOINTS, HANDS-ON EXERCISES, CASE STUDIES & CAPSTONE */}
            {activeTab === "practice" && (
              <div data-tabpanel className="mt-2 rounded-[18px] overflow-hidden border border-white/10 bg-[#F4F3EE] text-[#0B0B14]">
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
          <MacBookDevice virtualWidth={1180} aspect={1.57}>
            <div className="relative h-full w-full overflow-hidden bg-[linear-gradient(135deg,#1E1880_0%,#3B31DE_50%,#7C6CFF_100%)]">
              <div aria-hidden="true" className="absolute -top-24 -left-20 h-96 w-96 rounded-full bg-[#B9B4FF]/45 blur-[90px]" />
              <div aria-hidden="true" className="absolute -bottom-28 right-0 h-[400px] w-[400px] rounded-full bg-[#FFD84D]/30 blur-[100px]" />
              <div aria-hidden="true" className="absolute top-1/3 left-1/2 h-72 w-72 rounded-full bg-[#5CE1FF]/25 blur-[90px]" />

              {/* Authentic macOS Menu Bar matching PlatformShowcase */}
              <div className="relative z-20 flex h-[26px] items-center justify-between gap-4 whitespace-nowrap bg-black/30 px-3.5 text-[12px] text-white backdrop-blur-2xl select-none [text-shadow:0_1px_1px_rgba(0,0,0,0.25)]">
                <div className="flex items-center gap-[18px]">
                  <AppleGlyph className="h-[14px] w-[14px] -mt-px" />
                  <span className="font-bold tracking-[-0.01em]">Chrome</span>
                  {["File", "Edit", "View", "History", "Bookmarks", "Profiles", "Tab", "Window", "Help"].map((m) => (
                    <span key={m} className="font-medium">
                      {m}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-[14px]">
                  <span className="flex items-center gap-1 whitespace-nowrap rounded bg-white/15 px-1.5 py-px font-mono-tech text-[10px]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#6EE787]" /> 291 Topics
                  </span>
                  <span className="flex items-center gap-1 text-[11px] font-medium">
                    86% <BatteryGlyph className="h-[11px] w-[24px]" />
                  </span>
                  <WifiGlyph className="h-[12px] w-[15px]" />
                  <SpotlightGlyph className="h-[13px] w-[13px]" />
                  <ControlCenterGlyph className="h-[14px] w-[14px]" />
                  <span className="whitespace-nowrap font-medium tabular-nums">{clock}</span>
                </div>
              </div>

              {/* Chrome App Window Inset */}
              <div className="relative z-10 h-[calc(100%-26px)] px-4 pt-3 pb-[62px]">
                {windowUI}
              </div>

              {/* Authentic Frosted macOS Dock at bottom of Curriculum MacBook Screen */}
              <div className="absolute bottom-2 left-1/2 z-30 -translate-x-1/2">
                <div className="relative flex items-end gap-2 rounded-[20px] border border-white/30 bg-white/20 px-2.5 pb-1 pt-1.5 backdrop-blur-2xl shadow-[0_20px_50px_-10px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.35)]">
                  {[
                    { k: "Finder", el: <FinderIcon />, run: true },
                    { k: "Safari", el: <SafariIcon /> },
                    { k: "Google Chrome", el: <ChromeIcon />, run: true },
                    { k: "Mail", el: <MailIcon /> },
                    { k: "Calendar", el: <CalendarIcon day={today.day} dow={today.dow} /> },
                    { k: "Notes", el: <NotesIcon />, run: true },
                    { k: "Messages", el: <MessagesIcon /> },
                    { k: "Music", el: <MusicIcon /> },
                    { k: "System Settings", el: <SettingsIcon /> },
                  ].map((d) => (
                    <span key={d.k} className="group relative flex flex-col items-center">
                      <span className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-md border border-white/20 bg-[#2B2B30]/90 px-2 py-0.5 text-[11px] text-white opacity-0 shadow-lg backdrop-blur transition-opacity group-hover:opacity-100">
                        {d.k}
                      </span>
                      <span className="block h-9 w-9 origin-bottom transition-transform duration-200 group-hover:scale-115 group-hover:-translate-y-1">
                        {d.el}
                      </span>
                      <span className={`mt-[2px] h-[3px] w-[3px] rounded-full ${d.run ? "bg-white/90" : "bg-transparent"}`} />
                    </span>
                  ))}
                  <span className="group relative flex flex-col items-center">
                    <span className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-md border border-white/20 bg-[#2B2B30]/90 px-2 py-0.5 text-[11px] text-white opacity-0 shadow-lg backdrop-blur transition-opacity group-hover:opacity-100">
                      ENTNT Curriculum
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-gradient-to-br from-[#3B31DE] to-[#14104F] shadow-[0_4px_6px_rgba(0,0,0,0.35)] ring-1 ring-white/25 transition-transform duration-200 group-hover:scale-115 group-hover:-translate-y-1">
                      <img src="/entntlogo.svg" alt="" className="h-5 w-5 brightness-0 invert" />
                    </span>
                    <span className="mt-[2px] h-[3px] w-[3px] rounded-full bg-white/90" />
                  </span>
                  <span className="mx-0.5 mb-1.5 h-8 w-px self-end bg-white/35" />
                  <span className="group relative flex flex-col items-center">
                    <span className="pointer-events-none absolute -top-9 whitespace-nowrap rounded-md border border-white/20 bg-[#2B2B30]/90 px-2 py-0.5 text-[11px] text-white opacity-0 shadow-lg backdrop-blur transition-opacity group-hover:opacity-100">
                      Trash
                    </span>
                    <span className="block h-9 w-9 origin-bottom transition-transform duration-200 group-hover:scale-115 group-hover:-translate-y-1">
                      <TrashIcon />
                    </span>
                    <span className="mt-[2px] h-[3px] w-[3px]" />
                  </span>
                </div>
              </div>
            </div>
          </MacBookDevice>
        ) : (
          windowUI
        )}
      </div>
    </section>
  );
};
