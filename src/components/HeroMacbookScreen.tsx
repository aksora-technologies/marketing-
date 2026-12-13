import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  CheckCircle2,
  ChevronRight,
  Globe,
  LayoutDashboard,
  Lock,
  Play,
  Plus,
  RotateCw,
  Search,
  Sparkles,
  Wrench,
  X,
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

type BrowserTabId = "dashboard" | "fleet" | "tutor" | "curriculum";
type WindowId = "chrome" | "shipops";

interface HeroMacbookScreenProps {
  screenDimRef: React.RefObject<HTMLDivElement>;
}

const VIRTUAL_W = 960;
const VIRTUAL_H = 600;

const TABS: Array<{
  id: BrowserTabId;
  label: string;
  url: string;
  dotColor: string;
}> = [
  {
    id: "dashboard",
    label: "Cadet Dashboard",
    url: "learn.entnt.in/cadet/dashboard",
    dotColor: "#27C93F",
  },
  {
    id: "fleet",
    label: "Fleet Route · Suez",
    url: "learn.entnt.in/fleet/rotterdam",
    dotColor: "#20C5D5",
  },
  {
    id: "tutor",
    label: "AI Tutor · PMS Check",
    url: "learn.entnt.in/tutor/check",
    dotColor: "#B9B4FF",
  },
  {
    id: "curriculum",
    label: "26 Parts · Syllabus",
    url: "learn.entnt.in/curriculum",
    dotColor: "#FBBF24",
  },
];

export const HeroMacbookScreen: React.FC<HeroMacbookScreenProps> = ({ screenDimRef }) => {
  const screenRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const rippleRef = useRef<HTMLDivElement>(null);
  const demoTlRef = useRef<gsap.core.Timeline | null>(null);

  const [scale, setScale] = useState(0.56);
  const [activeTab, setActiveTab] = useState<BrowserTabId>("dashboard");
  const [activeWindow, setActiveWindow] = useState<WindowId>("chrome");
  const [cursorMode, setCursorMode] = useState<"arrow" | "pointer">("arrow");
  const [dockHover, setDockHover] = useState<WindowId | null>(null);
  const [hoverElement, setHoverElement] = useState<string | null>(null);
  const [suezOpen, setSuezOpen] = useState(false);
  const [tutorAnswered, setTutorAnswered] = useState(false);
  const [curriculumExpanded, setCurriculumExpanded] = useState(false);
  const [pmsVerified, setPmsVerified] = useState(false);
  const [pageLoading, setPageLoading] = useState(false);
  const [manualOverride, setManualOverride] = useState(false);

  const [clock, setClock] = useState("Sun 8:42 PM");
  const [today, setToday] = useState({ day: 13, dow: "Sun" });
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      const dow = d.toLocaleDateString("en-US", { weekday: "short" });
      const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
      setClock(`${dow} ${time}`);
      setToday({ day: d.getDate(), dow });
    };
    tick();
    const iv = setInterval(tick, 15000);
    return () => clearInterval(iv);
  }, []);

  // Fit 960x600 Retina desktop smoothly inside MacBook screen at any viewport width
  useLayoutEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / VIRTUAL_W);
    };
    const ro = new ResizeObserver(update);
    ro.observe(el);
    update();
    return () => ro.disconnect();
  }, []);

  const triggerTabSwitch = (tab: BrowserTabId) => {
    setPageLoading(true);
    setActiveWindow("chrome");
    setActiveTab(tab);
    window.setTimeout(() => setPageLoading(false), 320);
  };

  // Seamless 16-second automated macOS video-style workflow loop
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cursorEl = cursorRef.current;
    const rippleEl = rippleRef.current;
    if (!cursorEl || !rippleEl || prefersReduced || manualOverride) return;

    const pulseClick = (x: number, y: number) => {
      gsap.set(rippleEl, { x, y, scale: 0.25, opacity: 0.95 });
      gsap.to(rippleEl, {
        scale: 1.85,
        opacity: 0,
        duration: 0.48,
        ease: "power2.out",
      });
    };

    const resetCycleState = () => {
      setActiveWindow("chrome");
      setActiveTab("dashboard");
      setCursorMode("arrow");
      setDockHover(null);
      setHoverElement(null);
      setSuezOpen(false);
      setTutorAnswered(false);
      setCurriculumExpanded(false);
      setPmsVerified(false);
      setPageLoading(false);
    };

    resetCycleState();
    gsap.set(cursorEl, { x: 280, y: 290, opacity: 1, scale: 1 });

    const tl = gsap.timeline({
      repeat: -1,
      repeatDelay: 0.35,
      onRepeat: resetCycleState,
    });
    demoTlRef.current = tl;

    // 0.0s -> 1.8s: Cruise across Dashboard KPI cards and hover "Resume Part 14" CTA
    tl.to(cursorEl, { x: 620, y: 245, duration: 0.9, ease: "power2.inOut" })
      .to(cursorEl, { x: 818, y: 146, duration: 0.72, ease: "power2.inOut" })
      .call(() => {
        setCursorMode("pointer");
        setHoverElement("resume");
      })
      .to({}, { duration: 0.45 })
      // Glide up to Chrome Tab 2 (Fleet Route · Suez)
      .call(() => {
        setHoverElement(null);
      })
      .to(cursorEl, { x: 393, y: 56, duration: 0.78, ease: "power2.inOut" })
      .call(() => {
        pulseClick(393, 56);
        triggerTabSwitch("fleet");
        setCursorMode("arrow");
      })
      .to({}, { duration: 0.45 })
      // Glide onto Live Vessel Map -> hover Suez Canal waypoint and click
      .to(cursorEl, { x: 375, y: 290, duration: 0.95, ease: "power2.inOut" })
      .call(() => setCursorMode("pointer"))
      .to({}, { duration: 0.25 })
      .call(() => {
        pulseClick(375, 290);
        setSuezOpen(true);
      })
      .to({}, { duration: 1.5 })
      // Glide up to Chrome Tab 3 (AI Tutor · PMS Check)
      .call(() => setCursorMode("pointer"))
      .to(cursorEl, { x: 573, y: 56, duration: 0.8, ease: "power2.inOut" })
      .call(() => {
        pulseClick(573, 56);
        triggerTabSwitch("tutor");
        setCursorMode("arrow");
      })
      .to({}, { duration: 0.5 })
      // Move cursor to Quiz Option B inside AI Tutor and click -> AI Tutor celebrates & answers
      .to(cursorEl, { x: 696, y: 274, duration: 0.85, ease: "power2.inOut" })
      .call(() => {
        setCursorMode("pointer");
        setHoverElement("quizB");
      })
      .to({}, { duration: 0.35 })
      .call(() => {
        pulseClick(696, 274);
        setTutorAnswered(true);
        setHoverElement(null);
      })
      .to({}, { duration: 1.55 })
      // Glide up to Chrome Tab 4 (26 Parts · Syllabus)
      .to(cursorEl, { x: 753, y: 56, duration: 0.78, ease: "power2.inOut" })
      .call(() => {
        pulseClick(753, 56);
        triggerTabSwitch("curriculum");
        setCursorMode("arrow");
      })
      .to({}, { duration: 0.45 })
      // Click Part 04 (Ship Management) row inside Syllabus tab to expand PMS topics
      .to(cursorEl, { x: 272, y: 408, duration: 0.82, ease: "power2.inOut" })
      .call(() => setCursorMode("pointer"))
      .to({}, { duration: 0.25 })
      .call(() => {
        pulseClick(272, 408);
        setCurriculumExpanded(true);
      })
      .to({}, { duration: 1.1 })
      // Move down to macOS Dock -> hover ShipOps Studio app icon (exact X center = 621)
      .to(cursorEl, { x: 621, y: 570, duration: 0.9, ease: "power2.inOut" })
      .call(() => setDockHover("shipops"))
      .to({}, { duration: 0.32 })
      .call(() => {
        pulseClick(621, 570);
        setDockHover(null);
        setActiveWindow("shipops");
        setCursorMode("arrow");
      })
      .to({}, { duration: 0.55 })
      // Inside ShipOps Desktop App: click "Verify PMS Record" button
      .to(cursorEl, { x: 750, y: 405, duration: 0.8, ease: "power2.inOut" })
      .call(() => {
        setCursorMode("pointer");
        setHoverElement("verifyPms");
      })
      .to({}, { duration: 0.28 })
      .call(() => {
        pulseClick(750, 405);
        setPmsVerified(true);
        setHoverElement(null);
      })
      .to({}, { duration: 1.25 })
      // Return to macOS Dock -> hover & click Google Chrome icon (exact X center = 369)
      .to(cursorEl, { x: 369, y: 570, duration: 0.85, ease: "power2.inOut" })
      .call(() => setDockHover("chrome"))
      .to({}, { duration: 0.28 })
      .call(() => {
        pulseClick(369, 570);
        setDockHover(null);
        triggerTabSwitch("dashboard");
        setCursorMode("arrow");
      })
      .to(cursorEl, { x: 280, y: 290, duration: 0.75, ease: "power2.inOut" });

    return () => {
      tl.kill();
      demoTlRef.current = null;
    };
  }, [manualOverride]);

  const handleManualTab = (id: BrowserTabId) => {
    setManualOverride(true);
    triggerTabSwitch(id);
  };

  const handleManualWindow = (win: WindowId) => {
    setManualOverride(true);
    setActiveWindow(win);
  };

  const currentTabMeta = TABS.find((t) => t.id === activeTab) ?? TABS[0];

  return (
    <div
      ref={screenRef}
      className="relative w-full aspect-[16/10] overflow-hidden rounded-[7px] sm:rounded-[8px] bg-[#060812] select-none"
    >
      {/* Scaled Virtual 960x600 Retina macOS Desktop */}
      <div
        className="relative origin-top-left overflow-hidden bg-[#060812]"
        style={{
          width: VIRTUAL_W,
          height: VIRTUAL_H,
          transform: `scale(${scale})`,
        }}
      >
        {/* Authentic Radiant Silk Sunburst macOS Wallpaper (matching Space Black MacBook Pro showcase photo) */}
        <svg
          viewBox="0 0 960 600"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full pointer-events-none"
        >
          <defs>
            <linearGradient id="wpBase" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1B1CFF" />
              <stop offset="35%" stopColor="#2A0FFF" />
              <stop offset="68%" stopColor="#A618D8" />
              <stop offset="100%" stopColor="#FF5277" />
            </linearGradient>
            <linearGradient id="wpBeamLeft" x1="55%" y1="0%" x2="10%" y2="100%">
              <stop offset="0%" stopColor="#FF88D1" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#7C2BFF" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#0814BB" stopOpacity="0.1" />
            </linearGradient>
            <linearGradient id="wpBeamCenter" x1="50%" y1="0%" x2="55%" y2="100%">
              <stop offset="0%" stopColor="#FFE1C4" stopOpacity="0.96" />
              <stop offset="35%" stopColor="#FF7A59" stopOpacity="0.88" />
              <stop offset="80%" stopColor="#E1288E" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#921299" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id="wpBeamRight" x1="45%" y1="0%" x2="96%" y2="95%">
              <stop offset="0%" stopColor="#FFD2A6" stopOpacity="0.9" />
              <stop offset="45%" stopColor="#FF5F6D" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#C1219B" stopOpacity="0.7" />
            </linearGradient>
            <linearGradient id="wpBeamViolet" x1="48%" y1="0%" x2="36%" y2="100%">
              <stop offset="0%" stopColor="#FF6EDB" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#861BFF" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#171BFF" stopOpacity="0.65" />
            </linearGradient>
          </defs>
          <rect width="960" height="600" fill="url(#wpBase)" />
          {/* Left sweeping deep blue-magenta rays */}
          <polygon points="480,-10 0,145 0,40" fill="url(#wpBeamLeft)" opacity="0.75" />
          <polygon points="480,-10 0,340 0,155" fill="url(#wpBeamLeft)" opacity="0.55" />
          <polygon points="480,-10 210,610 15,610" fill="url(#wpBeamViolet)" opacity="0.68" />
          {/* Center-left glowing violet silk fold */}
          <polygon points="485,-10 385,610 235,610" fill="url(#wpBeamViolet)" opacity="0.9" />
          {/* Warm glowing coral-peach primary beam */}
          <polygon points="485,-10 535,610 395,610" fill="url(#wpBeamCenter)" />
          <polygon points="495,-10 745,610 548,610" fill="url(#wpBeamCenter)" opacity="0.92" />
          {/* Right warm rose-magenta fan rays */}
          <polygon points="495,-10 960,520 765,610" fill="url(#wpBeamRight)" opacity="0.88" />
          <polygon points="495,-10 960,260 960,490" fill="url(#wpBeamRight)" opacity="0.72" />
          {/* Soft top light bloom */}
          <ellipse cx="485" cy="18" rx="220" ry="70" fill="rgba(255,215,190,0.42)" />
        </svg>

        {/* ==================== 1. REAL MACOS MENU BAR (Top 26px) ==================== */}
        <div className="relative z-30 flex h-[26px] w-full items-center justify-between gap-4 bg-black/28 backdrop-blur-2xl px-3.5 text-[11.5px] text-white [text-shadow:0_1px_1px_rgba(0,0,0,0.3)]">
          <div className="flex items-center gap-[15px]">
            <AppleGlyph className="h-[13.5px] w-[13.5px] -mt-px" />
            <span className="font-bold tracking-[-0.01em]">
              {activeWindow === "chrome" ? "Google Chrome" : "ShipOps Studio"}
            </span>
            <div className="flex items-center gap-[13px] text-white/90 font-medium">
              <span>File</span>
              <span>Edit</span>
              <span>View</span>
              <span>History</span>
              <span>Bookmarks</span>
              <span>Window</span>
            </div>
          </div>

          <div className="flex items-center gap-[12px] text-[11px] font-medium text-white">
            <span className="flex items-center gap-1">
              94% <BatteryGlyph className="h-[10.5px] w-[22px]" />
            </span>
            <WifiGlyph className="h-[11.5px] w-[14px]" />
            <SpotlightGlyph className="h-[12px] w-[12px]" />
            <ControlCenterGlyph className="h-[13px] w-[13px]" />
            <span className="whitespace-nowrap tabular-nums">{clock}</span>
          </div>
        </div>

        {/* ==================== 2. WINDOW A: REAL MACOS GOOGLE CHROME (Inset cleanly to frame wallpaper) ==================== */}
        <div
          onClick={() => activeWindow !== "chrome" && handleManualWindow("chrome")}
          className={`absolute left-[48px] top-[34px] w-[864px] h-[498px] rounded-[12px] border overflow-hidden flex flex-col transition-all duration-300 ease-out ${
            activeWindow === "chrome"
              ? "z-20 border-white/25 bg-[#121322] shadow-[0_24px_65px_rgba(0,0,0,0.75)] scale-100 opacity-100"
              : "z-10 border-white/15 bg-[#10111E] shadow-lg scale-[0.96] -translate-x-2 -translate-y-1 opacity-60 cursor-pointer"
          }`}
        >
          {/* Chrome Tab Bar (Height: 38px) */}
          <div className="flex h-[38px] items-end gap-1.5 bg-[#161724] px-3 pt-1.5 shrink-0">
            {/* macOS Window Traffic Lights */}
            <div className="flex items-center gap-[7px] pb-2.5 pr-3 shrink-0">
              <span className="h-[11px] w-[11px] rounded-full bg-[#FF5F56] ring-1 ring-black/20" />
              <span className="h-[11px] w-[11px] rounded-full bg-[#FFBD2E] ring-1 ring-black/20" />
              <span className="h-[11px] w-[11px] rounded-full bg-[#27C93F] ring-1 ring-black/20" />
            </div>

            {/* 4 Real Chrome Browser Tabs (Fixed 176px width each for exact cursor targeting) */}
            <div className="flex items-end gap-[4px]">
              {TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleManualTab(tab.id);
                    }}
                    className={`group relative flex h-[31px] w-[176px] items-center justify-between gap-2 rounded-t-[9px] px-2.5 text-left text-[11px] font-medium transition-colors ${
                      isActive
                        ? "bg-[#24263D] text-white shadow-[0_-1px_0_rgba(255,255,255,0.1)]"
                        : "bg-transparent text-[#9B9DB8] hover:bg-white/[0.06] hover:text-white/95"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: tab.dotColor }}
                      />
                      <span className="truncate">{tab.label}</span>
                    </div>
                    <X className="h-3 w-3 shrink-0 opacity-50 group-hover:opacity-90" />
                  </button>
                );
              })}
              <button
                type="button"
                aria-label="New tab"
                onClick={(e) => {
                  e.stopPropagation();
                  handleManualTab("fleet");
                }}
                className="mb-1 flex h-6 w-6 items-center justify-center rounded-full text-[#9B9DB8] hover:bg-white/10 hover:text-white"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Chrome Omnibox Toolbar (Height: 36px) */}
          <div className="relative flex h-[36px] items-center gap-2.5 bg-[#24263D] border-b border-[#343754] px-3 shrink-0">
            <div className="flex items-center gap-1.5 text-[#A5A7C2]">
              <span className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white/10">
                <ArrowLeft className="h-3.5 w-3.5" />
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full opacity-45">
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white/10">
                <RotateCw className={`h-3.5 w-3.5 ${pageLoading ? "animate-spin text-[#B9B4FF]" : ""}`} />
              </span>
            </div>

            {/* Real Pill Omnibox */}
            <div className="flex flex-1 h-[25px] items-center justify-between rounded-full bg-[#111222] border border-[#323554] px-3 text-[11px]">
              <div className="flex items-center gap-2 min-w-0">
                <Lock className="h-3 w-3 text-[#27C93F] shrink-0" />
                <span className="font-mono-tech text-white/90 truncate">
                  https://{currentTabMeta.url}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {manualOverride && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setManualOverride(false);
                    }}
                    className="rounded-full bg-[#3B31DE] px-2 py-[1px] text-[10px] font-semibold text-white hover:bg-[#5249F5]"
                  >
                    Resume Demo Loop
                  </button>
                )}
                <span className="font-mono-tech text-[9.5px] text-[#8A8AA8]">ENTNT SSL</span>
              </div>
            </div>

            {/* Profile & Extensions */}
            <div className="flex items-center gap-2">
              <div className="flex h-6 items-center gap-1.5 rounded-full bg-[#15172E] border border-white/15 px-2 text-[10px] text-[#B9B4FF]">
                <Sparkles className="h-3 w-3" />
                <span>IITM</span>
              </div>
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#3B31DE] to-[#B9B4FF] text-[10px] font-bold text-white">
                C3
              </div>
            </div>

            {pageLoading && (
              <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#5CE1FF] animate-pulse" />
            )}
          </div>

          {/* ================= CHROME WEBSITE VIEWPORT (864 x 424) ================= */}
          <div className="relative flex-1 overflow-hidden bg-[#0B0B14]">
            {/* ---------------- WEBSITE TAB 1: CADET LMS DASHBOARD ---------------- */}
            {activeTab === "dashboard" && (
              <div className="flex h-full w-full bg-[#0B0B14]">
                <aside className="flex w-[158px] shrink-0 flex-col border-r border-[#1F2138] bg-[#0E0F1F] p-2.5">
                  <div className="flex items-center gap-2 px-1.5 py-1 mb-2.5">
                    <img src="/entntlogo.svg" alt="" className="h-4 w-4 brightness-0 invert" />
                    <span className="font-display font-bold text-xs tracking-[0.15em] text-white">
                      ENTNT LMS
                    </span>
                  </div>
                  <div className="space-y-1">
                    {[
                      { icon: LayoutDashboard, label: "Cadet Home", id: "dashboard" as BrowserTabId, active: true },
                      { icon: Globe, label: "Fleet Routes", id: "fleet" as BrowserTabId, active: false },
                      { icon: Bot, label: "AI Tutor", id: "tutor" as BrowserTabId, active: false },
                      { icon: BookOpen, label: "26-Part Course", id: "curriculum" as BrowserTabId, active: false },
                    ].map(({ icon: Icon, label, id, active }) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => handleManualTab(id)}
                        className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] font-medium transition-colors ${
                          active
                            ? "bg-[#3B31DE]/25 text-white border border-[#3B31DE]/40"
                            : "text-[#8E90B0] hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <Icon className={`h-3.5 w-3.5 ${active ? "text-[#B9B4FF]" : ""}`} />
                        <span>{label}</span>
                      </button>
                    ))}
                    <div className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[11px] font-medium text-[#8E90B0]">
                      <Award className="h-3.5 w-3.5" />
                      <span>Merit &amp; Cert</span>
                    </div>
                  </div>

                  <div className="mt-auto rounded-xl border border-[#262845] bg-[#15172E] p-2.5">
                    <div className="flex items-center justify-between text-[9.5px] text-[#8E90B0]">
                      <span>Month 2 Eval</span>
                      <span className="text-[#27C93F] font-semibold">On Track</span>
                    </div>
                    <div className="mt-1 font-display font-bold text-[11.5px] text-white">
                      Merit Stipend Ready
                    </div>
                    <div className="mt-1.5 h-1.5 rounded-full bg-[#242642]">
                      <div className="h-1.5 w-[76%] rounded-full bg-gradient-to-r from-[#3B31DE] to-[#B9B4FF]" />
                    </div>
                  </div>
                </aside>

                <div className="flex flex-1 flex-col gap-2.5 p-3.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-tech text-[9.5px] uppercase tracking-[0.14em] text-[#B9B4FF]">
                          IIT MADRAS COHORT · SEM 6
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#27C93F]/15 border border-[#27C93F]/30 px-2 py-0.5 text-[9.5px] font-medium text-[#6EE787]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#27C93F] animate-pulse" />
                          AI Tutor Online
                        </span>
                      </div>
                      <h3 className="mt-0.5 font-display font-bold text-[17.5px] text-white">
                        Welcome back, Cadet · Shipping in Practice
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleManualTab("tutor")}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-[11.5px] font-semibold text-white transition-all shadow-lg ${
                        hoverElement === "resume"
                          ? "bg-[#5249F5] scale-[1.03] ring-2 ring-[#B9B4FF]/60"
                          : "bg-[#3B31DE] hover:bg-[#5249F5]"
                      }`}
                    >
                      <Play className="h-3 w-3 fill-current" />
                      <span>Resume Part 14</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      { k: "Course Completion", v: "68%", sub: "+12% this week · 18/26 parts", pct: 68 },
                      { k: "Topics Mastered", v: "198 / 291", sub: "291 total structured topics", pct: 68 },
                      { k: "Hands-On Ship Lab", v: "21 Days", sub: "Active daily IST overlap", pct: 86 },
                    ].map((stat) => (
                      <div key={stat.k} className="rounded-xl border border-[#232540] bg-[#12132A] p-2.5">
                        <div className="text-[10.5px] text-[#8E90B0]">{stat.k}</div>
                        <div className="mt-0.5 font-display font-extrabold text-[20px] leading-tight text-white">
                          {stat.v}
                        </div>
                        <div className="mt-0.5 text-[10px] text-[#6EE787]">{stat.sub}</div>
                        <div className="mt-1.5 h-1.5 rounded-full bg-[#232540]">
                          <div
                            className="h-1.5 rounded-full bg-gradient-to-r from-[#3B31DE] to-[#B9B4FF]"
                            style={{ width: `${stat.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid flex-1 grid-cols-12 gap-2.5 min-h-0">
                    <div className="col-span-7 flex flex-col rounded-xl border border-[#232540] bg-[#12132A] p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-display font-bold text-xs text-white">
                            Weekly Study &amp; ERP Lab Hours
                          </div>
                          <div className="text-[10px] text-[#8E90B0]">
                            Coursework + Planned Maintenance Exercises
                          </div>
                        </div>
                        <span className="rounded-md bg-[#3B31DE]/25 border border-[#3B31DE]/40 px-2 py-0.5 font-mono-tech text-[10.5px] text-[#B9B4FF]">
                          12.4 hrs / wk
                        </span>
                      </div>
                      <svg viewBox="0 0 360 95" preserveAspectRatio="none" className="mt-1.5 flex-1 w-full">
                        <defs>
                          <linearGradient id="macChartGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#6C63FF" stopOpacity="0.55" />
                            <stop offset="100%" stopColor="#3B31DE" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        {[24, 48, 72].map((y) => (
                          <line key={y} x1="0" x2="360" y1={y} y2={y} stroke="#232540" strokeDasharray="4 4" />
                        ))}
                        <path
                          d="M0 78 C36 72, 54 58, 90 60 C126 62, 144 40, 180 38 C216 36, 234 48, 270 30 C306 14, 332 10, 360 8 L360 95 L0 95 Z"
                          fill="url(#macChartGrad)"
                        />
                        <path
                          d="M0 78 C36 72, 54 58, 90 60 C126 62, 144 40, 180 38 C216 36, 234 48, 270 30 C306 14, 332 10, 360 8"
                          fill="none"
                          stroke="#B9B4FF"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                        />
                        <circle cx="270" cy="30" r="4.5" fill="#FFFFFF" stroke="#3B31DE" strokeWidth="2" />
                      </svg>
                      <div className="mt-1 flex justify-between font-mono-tech text-[9.5px] text-[#7D7FA0]">
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                          <span key={d}>{d}</span>
                        ))}
                      </div>
                    </div>

                    <div
                      onClick={() => handleManualTab("fleet")}
                      className="relative col-span-5 overflow-hidden rounded-xl border border-[#232540] cursor-pointer group"
                    >
                      <img
                        src="/images/hero-vessel.jpg"
                        alt="Active fleet trade route"
                        className="absolute inset-0 h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B14] via-[#0B0B14]/45 to-[#0B0B14]/20" />
                      <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#0B0B14]/85 border border-white/15 px-2 py-0.5 text-[9.5px] font-mono-tech text-[#B9B4FF]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#20C5D5] animate-pulse" />
                        Live Case Study
                      </div>
                      <div className="absolute bottom-2.5 left-2.5 right-2.5">
                        <div className="font-display font-bold text-xs text-white">
                          Vietnam → Suez → Rotterdam
                        </div>
                        <div className="mt-0.5 flex items-center justify-between text-[10.5px] text-[#B9B4FF]/90">
                          <span>18-Day Voyage Log</span>
                          <span className="inline-flex items-center gap-1 text-white font-semibold">
                            Inspect <ChevronRight className="h-3 w-3" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ---------------- WEBSITE TAB 2: LIVE FLEET & VOYAGE ROUTE ---------------- */}
            {activeTab === "fleet" && (
              <div className="flex h-full w-full bg-[#0B0B14] p-3.5 gap-3">
                <div className="relative flex-1 overflow-hidden rounded-2xl border border-[#262945]">
                  <img
                    src="/images/hero-vessel.jpg"
                    alt="Container carrier on Asia to Europe route"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B14] via-[#0B0B14]/30 to-[#0B0B14]/40" />

                  <div className="absolute top-3 left-3 inline-flex items-center gap-2 rounded-full bg-[#0B0B14]/85 backdrop-blur-md border border-[#2A2A40] px-2.5 py-0.5">
                    <span className="h-2 w-2 rounded-full bg-[#20C5D5] animate-pulse" />
                    <span className="font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#B9B4FF]">
                      Live Trade Route · Asia → Europe
                    </span>
                  </div>

                  <svg viewBox="0 0 600 390" className="absolute inset-0 h-full w-full pointer-events-none">
                    <defs>
                      <linearGradient id="macRouteGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#B9B4FF" />
                        <stop offset="50%" stopColor="#FFFFFF" />
                        <stop offset="100%" stopColor="#20C5D5" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 55 245 C 125 160, 200 175, 290 148 C 365 126, 445 86, 535 66"
                      fill="none"
                      stroke="rgba(185,180,255,0.28)"
                      strokeWidth="4"
                    />
                    <path
                      d="M 55 245 C 125 160, 200 175, 290 148 C 365 126, 445 86, 535 66"
                      fill="none"
                      stroke="url(#macRouteGrad)"
                      strokeWidth="2.5"
                      strokeDasharray="6 6"
                      className="animate-route-flow"
                    />
                    <circle r="5" fill="#FFFFFF">
                      <animateMotion
                        dur="6s"
                        repeatCount="indefinite"
                        path="M 55 245 C 125 160, 200 175, 290 148 C 365 126, 445 86, 535 66"
                      />
                    </circle>
                    <circle cx="55" cy="245" r="4.5" fill="#B9B4FF" />
                    <circle cx="290" cy="148" r="5" fill="#20C5D5" stroke="#FFFFFF" strokeWidth="1.5" />
                    <circle cx="535" cy="66" r="5" fill="#3B31DE" stroke="#FFFFFF" strokeWidth="1.5" />
                  </svg>

                  <button
                    type="button"
                    onClick={() => setSuezOpen((v) => !v)}
                    className={`absolute left-[248px] top-[152px] rounded-lg px-2.5 py-1 font-mono-tech text-[10px] font-semibold border transition-all ${
                      suezOpen
                        ? "bg-[#3B31DE] text-white border-white shadow-lg scale-105"
                        : "bg-[#0B0B14]/90 text-[#B9B4FF] border-[#B9B4FF]/40 hover:border-white"
                    }`}
                  >
                    SUEZ CANAL · DAY 11
                  </button>

                  {suezOpen && (
                    <div className="absolute left-[220px] top-[188px] z-20 w-[215px] rounded-xl border border-[#B9B4FF]/35 bg-[#0D0F22]/95 backdrop-blur-md p-2.5 shadow-2xl">
                      <div className="flex items-center justify-between text-[9.5px] font-mono-tech text-[#20C5D5]">
                        <span>CANAL CONVOY TELEMETRY</span>
                        <span className="h-1.5 w-1.5 rounded-full bg-[#27C93F]" />
                      </div>
                      <div className="mt-1 font-display font-bold text-xs text-white">
                        Main Engine · 74 RPM · 14.2m Draft
                      </div>
                      <div className="mt-0.5 text-[10px] text-[#9B9DBB]">
                        VLSFO burn: 38.4 mt/day · CII Rating: B
                      </div>
                    </div>
                  )}

                  <div className="absolute bottom-2.5 left-2.5 right-2.5 rounded-xl bg-[#0B0B14]/88 backdrop-blur-md border border-[#2A2D4A] grid grid-cols-3 divide-x divide-dashed divide-[#2A2D4A]">
                    <div className="px-3 py-2">
                      <div className="font-mono-tech text-[9px] uppercase text-[#B9B4FF]">Duration</div>
                      <div className="font-display font-extrabold text-sm text-white">6 Months</div>
                      <div className="text-[9.5px] text-[#8E90B0]">6th Sem · Remote</div>
                    </div>
                    <div className="px-3 py-2">
                      <div className="font-mono-tech text-[9px] uppercase text-white/80">Cohort</div>
                      <div className="font-display font-extrabold text-sm text-white">10–15</div>
                      <div className="text-[9.5px] text-[#8E90B0]">3rd-Year IITM</div>
                    </div>
                    <div className="px-3 py-2">
                      <div className="font-mono-tech text-[9px] uppercase text-[#B9B4FF]">Curriculum</div>
                      <div className="font-display font-extrabold text-sm text-white">26 Parts</div>
                      <div className="text-[9.5px] text-[#8E90B0]">291 Topics + AI Tutor</div>
                    </div>
                  </div>
                </div>

                <div className="w-[232px] shrink-0 flex flex-col gap-2.5">
                  <div className="rounded-xl border border-[#262945] bg-[#12132A] p-3">
                    <div className="font-mono-tech text-[9.5px] uppercase tracking-wider text-[#B9B4FF]">
                      Industry Fleet Exposure
                    </div>
                    <div className="mt-1 font-display font-bold text-[13px] text-white">
                      Real Ship-Manager Operations
                    </div>
                    <div className="mt-2 space-y-1.5">
                      {[
                        { stat: "~100", label: "Capital Maritime Group" },
                        { stat: "~130", label: "TMS Group" },
                        { stat: "~20", label: "Greek & German Owners" },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between rounded-lg bg-[#0B0B14] border border-[#232540] px-2 py-1.5"
                        >
                          <span className="text-[10.5px] text-white/85">{row.label}</span>
                          <span className="font-display font-bold text-xs text-[#B9B4FF]">{row.stat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex-1 rounded-xl border border-[#262945] bg-[#12132A] p-3 flex flex-col justify-between">
                    <div>
                      <div className="text-[11px] font-semibold text-white">Vessel Categories Covered</div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {["Container", "LNG Carrier", "Tankers", "Bulk", "Chemical", "Reefer"].map((v) => (
                          <span
                            key={v}
                            className="rounded-md bg-[#1D2040] border border-[#2F335C] px-2 py-0.5 text-[9.5px] text-[#B9B4FF]"
                          >
                            {v}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="text-[9.5px] text-[#8E90B0] pt-2 border-t border-[#232540]">
                      Trainees learn directly from fleet operational cases &amp; real ERP records.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ---------------- WEBSITE TAB 3: PAUSED VIDEO LESSON & AI TUTOR ---------------- */}
            {activeTab === "tutor" && (
              <div className="grid h-full w-full grid-cols-12 gap-3 bg-[#0B0B14] p-3.5">
                <div className="col-span-6 flex flex-col rounded-xl border border-[#262945] bg-[#111226] overflow-hidden">
                  <div className="flex items-center justify-between px-3 py-2 border-b border-[#232540] text-[10.5px]">
                    <span className="font-semibold text-white">Part 02 · Meet the Shipping Cast</span>
                    <span className="rounded bg-[#FBBF24]/20 text-[#FBBF24] px-2 py-0.5 font-mono-tech text-[9.5px]">
                      PAUSED AT 03:28
                    </span>
                  </div>
                  <div className="relative flex-1 overflow-hidden">
                    <img src="/images/maritime-port.jpg" alt="Shipping port episode frame" className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B14] via-transparent to-[#0B0B14]/30" />
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 rounded-lg bg-[#0B0B14]/90 border border-white/15 px-3 py-2">
                      <div className="font-mono-tech text-[9px] text-[#20C5D5] uppercase">
                        Closed Captions · Rebuilt From Script
                      </div>
                      <div className="mt-0.5 text-[11px] text-white leading-snug">
                        &ldquo;Owner owns the hull, charterer rents cargo space, and the ship manager runs it daily.&rdquo;
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-span-6 flex flex-col justify-between rounded-xl border border-[#262945] bg-[#12132A] p-3">
                  <div>
                    <span className="font-mono-tech text-[9.5px] uppercase tracking-wider text-[#B9B4FF]">
                      Interactive Understanding Check
                    </span>
                    <h4 className="mt-1 font-display font-bold text-[13px] text-white leading-snug">
                      Who maintains the Planned Maintenance System (PMS) and runs the vessel day to day?
                    </h4>

                    <div className="mt-2.5 space-y-1.5">
                      {[
                        { id: "a", text: "Port State Control officer at each harbor" },
                        { id: "b", text: "Ship Manager's technical team & onboard engineers" },
                        { id: "c", text: "Charterer who rents cargo space" },
                      ].map((opt) => {
                        const isSelected = tutorAnswered && opt.id === "b";
                        const isHovered = hoverElement === "quizB" && opt.id === "b";
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setManualOverride(true);
                              if (opt.id === "b") setTutorAnswered(true);
                            }}
                            className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-[11px] transition-all ${
                              isSelected
                                ? "border-[#27C93F] bg-[#27C93F]/15 text-white font-semibold"
                                : isHovered
                                  ? "border-[#B9B4FF] bg-[#3B31DE]/25 text-white"
                                  : "border-[#262945] bg-[#0B0B14] text-white/85 hover:border-white/25"
                            }`}
                          >
                            <span>{opt.text}</span>
                            {isSelected && <CheckCircle2 className="h-4 w-4 text-[#27C93F] shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div
                    className={`rounded-xl border p-2.5 transition-all duration-300 ${
                      tutorAnswered
                        ? "border-[#27C93F]/45 bg-[#102620]/70"
                        : "border-[#3B31DE]/40 bg-[#181A38]"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-[10.5px] font-bold text-[#B9B4FF]">
                      <Bot className="h-3.5 w-3.5" />
                      <span>ENTNT AI Tutor</span>
                    </div>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-white/90">
                      {tutorAnswered
                        ? "Exact match! Technical superintendents & chief engineers log every PMS interval inside the ship-management ERP. Video resuming..."
                        : "Miss a checkpoint? AI Tutor pauses and re-explains the maritime concept from a real operational angle before moving forward."}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ---------------- WEBSITE TAB 4: 26-PART CURRICULUM ---------------- */}
            {activeTab === "curriculum" && (
              <div className="flex h-full w-full flex-col gap-2.5 bg-[#0B0B14] p-3.5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-mono-tech text-[9.5px] uppercase tracking-wider text-[#B9B4FF]">
                      Structured Maritime Curriculum
                    </div>
                    <h4 className="font-display font-bold text-base text-white">
                      5 Sections · 26 Parts · 291 Numbered Topics
                    </h4>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-[#262945] bg-[#12132A] px-2.5 py-1 text-[10.5px] text-[#8E90B0]">
                    <Search className="h-3 w-3 text-[#B9B4FF]" />
                    <span>Filter: planned maintenance, SFI...</span>
                  </div>
                </div>

                <div className="grid flex-1 grid-cols-12 gap-2.5 min-h-0">
                  <div className="col-span-6 space-y-1.5 overflow-hidden">
                    {[
                      { num: "01", title: "Start Here", meta: "2 Parts · 15 Topics" },
                      { num: "02", title: "The Ship & Machinery", meta: "5 Parts · 80 Topics" },
                      { num: "03", title: "The Global Industry", meta: "6 Parts · 86 Topics" },
                      {
                        num: "04",
                        title: "Ship Management in Practice",
                        meta: "11 Parts · 97 Topics",
                        highlight: true,
                      },
                    ].map((sec) => (
                      <div
                        key={sec.num}
                        onClick={() => {
                          setManualOverride(true);
                          setCurriculumExpanded(true);
                        }}
                        className={`flex items-center justify-between rounded-xl border p-2.5 cursor-pointer transition-all ${
                          sec.highlight && curriculumExpanded
                            ? "border-[#B9B4FF] bg-[#3B31DE]/25"
                            : "border-[#232540] bg-[#12132A]"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#3B31DE]/30 font-mono-tech text-[10px] text-[#B9B4FF]">
                            {sec.num}
                          </span>
                          <div>
                            <div className="font-display font-semibold text-xs text-white">{sec.title}</div>
                            <div className="text-[9.5px] text-[#8E90B0]">{sec.meta}</div>
                          </div>
                        </div>
                        <ChevronRight className="h-3.5 w-3.5 text-[#8E90B0]" />
                      </div>
                    ))}
                  </div>

                  <div className="col-span-6 rounded-xl border border-[#262945] bg-[#12132A] p-3 flex flex-col justify-between">
                    <div>
                      <span className="rounded bg-[#3B31DE]/30 px-2 py-0.5 font-mono-tech text-[9.5px] text-[#B9B4FF]">
                        {curriculumExpanded ? "PART 14 · EXPANDED" : "SELECT MODULE"}
                      </span>
                      <h5 className="mt-1.5 font-display font-bold text-[13px] text-white">
                        14 · Technical Management &amp; Planned Maintenance
                      </h5>
                      <div className="mt-2 space-y-1 text-[10.5px]">
                        {[
                          "14.1 Why a Planned Maintenance System Exists",
                          "14.2 Maintenance Strategies (Time vs Running Hours)",
                          "14.3 Equipment Hierarchy & SFI Coding",
                          "14.4 Critical Equipment & Critical Spares",
                          "14.5 Jobs, Intervals & Survey Due Dates",
                        ].map((topic) => (
                          <div
                            key={topic}
                            className={`flex items-center gap-2 rounded-lg px-2 py-1 ${
                              curriculumExpanded
                                ? "bg-[#0B0B14] border border-[#2A2D4A] text-white"
                                : "text-[#8E90B0]"
                            }`}
                          >
                            <CheckCircle2 className="h-3 w-3 text-[#20C5D5] shrink-0" />
                            <span className="truncate">{topic}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="text-[9.5px] text-[#8E90B0] pt-1.5 border-t border-[#232540]">
                      Followed by Part 15 Procurement · Part 20 Performance &amp; CII
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ==================== 3. WINDOW B: NATIVE MACOS "SHIPOPS STUDIO" APP ==================== */}
        <div
          onClick={() => activeWindow !== "shipops" && handleManualWindow("shipops")}
          className={`absolute left-[64px] top-[46px] w-[832px] h-[476px] rounded-[12px] border overflow-hidden flex flex-col transition-all duration-300 ease-out ${
            activeWindow === "shipops"
              ? "z-20 border-[#B9B4FF]/35 bg-[#0D0E1B] shadow-[0_28px_70px_rgba(0,0,0,0.9)] scale-100 opacity-100 pointer-events-auto"
              : "z-[5] border-white/10 bg-[#0D0E1B] scale-[0.94] opacity-0 pointer-events-none"
          }`}
        >
          <div className="flex h-[36px] items-center justify-between bg-[#15172B] border-b border-[#272947] px-3.5">
            <div className="flex items-center gap-[7px]">
              <span className="h-[11px] w-[11px] rounded-full bg-[#FF5F56]" />
              <span className="h-[11px] w-[11px] rounded-full bg-[#FFBD2E]" />
              <span className="h-[11px] w-[11px] rounded-full bg-[#27C93F]" />
            </div>
            <div className="flex items-center gap-2 font-mono-tech text-[11px] text-white/90">
              <Wrench className="h-3.5 w-3.5 text-[#20C5D5]" />
              <span>ShipOps Studio — M/V Aegean Horizon · PMS &amp; SFI Workbench</span>
            </div>
            <span className="rounded-md bg-[#3B31DE]/25 border border-[#3B31DE]/40 px-2 py-0.5 text-[10px] text-[#B9B4FF]">
              Offline Vessel Sync
            </span>
          </div>

          <div className="grid flex-1 grid-cols-12 gap-4 p-4 bg-[#0A0B16]">
            <div className="col-span-5 rounded-xl border border-[#232540] bg-[#111328] p-3.5 flex flex-col gap-2">
              <div className="font-mono-tech text-[10px] uppercase text-[#B9B4FF]">
                SFI Vessel Hierarchy · Live ERP Data
              </div>
              <div className="space-y-1.5 text-xs">
                {[
                  { code: "601", name: "Main Diesel Propulsion (MAN 6G70ME)", active: true },
                  { code: "651", name: "Diesel Generators (3× Aux Sets)" },
                  { code: "711", name: "HFO / VLSFO Purifier & Fuel Treatment" },
                  { code: "802", name: "Steering Gear & Electro-Hydraulic Pumps" },
                  { code: "401", name: "Bridge Radar, ECDIS & AIS Navigation" },
                ].map((eq) => (
                  <div
                    key={eq.code}
                    className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 ${
                      eq.active
                        ? "border-[#B9B4FF]/50 bg-[#3B31DE]/20 text-white"
                        : "border-[#232540] bg-[#0B0C18] text-[#9B9DBB]"
                    }`}
                  >
                    <span className="font-mono-tech text-[10px] text-[#20C5D5]">{eq.code}</span>
                    <span className="truncate">{eq.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-span-7 flex flex-col justify-between rounded-xl border border-[#232540] bg-[#111328] p-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono-tech text-[10px] uppercase text-[#20C5D5]">
                    JOB 601.02 · RUNNING-HOUR TRIGGER
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      pmsVerified
                        ? "bg-[#27C93F]/20 text-[#6EE787] border border-[#27C93F]/40"
                        : "bg-[#FBBF24]/20 text-[#FBBF24] border border-[#FBBF24]/30"
                    }`}
                  >
                    {pmsVerified ? "Verified in ERP ✓" : "Awaiting Trainee Check"}
                  </span>
                </div>
                <h4 className="mt-1.5 font-display font-bold text-lg text-white">
                  Cylinder Liner &amp; Piston Ring Overhaul
                </h4>
                <p className="mt-1 text-xs text-[#9B9DBB]">
                  Interval: 12,000 hrs · Required Spares: Piston Ring Set (2), O-Ring Kit, Cylinder Gasket.
                </p>

                <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                  <img
                    src="/images/ship-engine.jpg"
                    alt="Ship main engine room"
                    className="h-[135px] w-full rounded-xl object-cover border border-white/10"
                  />
                  <div className="rounded-xl border border-[#232540] bg-[#0B0C18] p-3 flex flex-col justify-between">
                    <div>
                      <div className="text-[10.5px] text-[#8E90B0]">Spare ROB Inventory</div>
                      <div className="mt-1 font-display font-bold text-base text-white">
                        6 Sets Onboard
                      </div>
                      <div className="mt-1 text-[10.5px] text-[#6EE787]">
                        Linked to Requisition #REQ-408
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setManualOverride(true);
                        setPmsVerified(true);
                      }}
                      className={`mt-2 w-full rounded-lg py-2 text-xs font-semibold text-white transition-all ${
                        pmsVerified
                          ? "bg-[#27C93F] text-[#08120B]"
                          : hoverElement === "verifyPms"
                            ? "bg-[#5249F5] scale-[1.03] ring-2 ring-[#B9B4FF]"
                            : "bg-[#3B31DE] hover:bg-[#5249F5]"
                      }`}
                    >
                      {pmsVerified ? "Job Verified ✓" : "Verify PMS Record"}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#8E90B0] pt-3 border-t border-[#232540]">
                <span>Month 3–6 Paid Trainees · Real Technical Workflows</span>
                <span className="font-mono-tech text-[#B9B4FF]">ENTNT Shipping ERP v4.2</span>
              </div>
            </div>
          </div>
        </div>

        {/* ==================== 4. REAL COLORFUL MACOS DOCK AT BOTTOM ==================== */}
        <div className="absolute bottom-[7px] left-1/2 z-30 -translate-x-1/2 flex items-end gap-[6px] rounded-[16px] border border-white/35 bg-white/20 backdrop-blur-2xl px-[10px] pb-[5px] pt-[6px] shadow-[0_18px_40px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.4)]">
          {/* 0. Finder */}
          <div className="relative flex flex-col items-center">
            <span className="block h-[30px] w-[30px]">
              <FinderIcon />
            </span>
            <span className="mt-[2px] h-[3px] w-[3px] rounded-full bg-white/90" />
          </div>

          {/* 1. Safari */}
          <div className="relative flex flex-col items-center">
            <span className="block h-[30px] w-[30px]">
              <SafariIcon />
            </span>
            <span className="mt-[2px] h-[3px] w-[3px] rounded-full bg-transparent" />
          </div>

          {/* 2. Google Chrome (Clickable Window Switcher! Center X = 369) */}
          <button
            type="button"
            onClick={() => handleManualWindow("chrome")}
            className="relative flex flex-col items-center group"
            title="Google Chrome"
          >
            {dockHover === "chrome" && (
              <span className="absolute -top-7 whitespace-nowrap rounded-md bg-[#1D1E32]/95 border border-white/20 px-2 py-0.5 text-[10px] font-medium text-white shadow-lg">
                Google Chrome
              </span>
            )}
            <span
              className={`block h-[30px] w-[30px] origin-bottom transition-transform duration-200 ${
                dockHover === "chrome" ? "scale-125 -translate-y-1.5" : "group-hover:scale-110"
              }`}
            >
              <ChromeIcon />
            </span>
            <span
              className={`mt-[2px] h-[3px] w-[3px] rounded-full ${
                activeWindow === "chrome" ? "bg-white" : "bg-white/55"
              }`}
            />
          </button>

          {/* 3. Mail */}
          <div className="relative flex flex-col items-center">
            <span className="block h-[30px] w-[30px]">
              <MailIcon />
            </span>
            <span className="mt-[2px] h-[3px] w-[3px] rounded-full bg-transparent" />
          </div>

          {/* 4. Calendar */}
          <div className="relative flex flex-col items-center">
            <span className="block h-[30px] w-[30px]">
              <CalendarIcon day={today.day} dow={today.dow} />
            </span>
            <span className="mt-[2px] h-[3px] w-[3px] rounded-full bg-transparent" />
          </div>

          {/* 5. Notes */}
          <div className="relative flex flex-col items-center">
            <span className="block h-[30px] w-[30px]">
              <NotesIcon />
            </span>
            <span className="mt-[2px] h-[3px] w-[3px] rounded-full bg-white/80" />
          </div>

          {/* 6. Messages */}
          <div className="relative flex flex-col items-center">
            <span className="block h-[30px] w-[30px]">
              <MessagesIcon />
            </span>
            <span className="mt-[2px] h-[3px] w-[3px] rounded-full bg-transparent" />
          </div>

          {/* 7. Music */}
          <div className="relative flex flex-col items-center">
            <span className="block h-[30px] w-[30px]">
              <MusicIcon />
            </span>
            <span className="mt-[2px] h-[3px] w-[3px] rounded-full bg-transparent" />
          </div>

          {/* 8. System Settings */}
          <div className="relative flex flex-col items-center">
            <span className="block h-[30px] w-[30px]">
              <SettingsIcon />
            </span>
            <span className="mt-[2px] h-[3px] w-[3px] rounded-full bg-transparent" />
          </div>

          {/* 9. ShipOps Studio (Clickable Window Switcher! Center X = 621) */}
          <button
            type="button"
            onClick={() => handleManualWindow("shipops")}
            className="relative flex flex-col items-center group"
            title="ShipOps Studio"
          >
            {dockHover === "shipops" && (
              <span className="absolute -top-7 whitespace-nowrap rounded-md bg-[#1D1E32]/95 border border-white/20 px-2 py-0.5 text-[10px] font-medium text-white shadow-lg">
                ShipOps Studio
              </span>
            )}
            <span
              className={`flex h-[30px] w-[30px] origin-bottom items-center justify-center rounded-[7px] bg-gradient-to-br from-[#3B31DE] to-[#14104F] ring-1 ring-white/30 shadow-md transition-transform duration-200 ${
                dockHover === "shipops" ? "scale-125 -translate-y-1.5" : "group-hover:scale-110"
              }`}
            >
              <img src="/entntlogo.svg" alt="" className="h-4 w-4 brightness-0 invert" />
            </span>
            <span
              className={`mt-[2px] h-[3px] w-[3px] rounded-full ${
                activeWindow === "shipops" ? "bg-white" : "bg-white/55"
              }`}
            />
          </button>

          {/* 10. Dock Divider */}
          <div className="h-[24px] w-[1px] bg-white/35 self-center" />

          {/* 11. Trash */}
          <div className="relative flex flex-col items-center">
            <span className="block h-[30px] w-[30px]">
              <TrashIcon />
            </span>
            <span className="mt-[2px] h-[3px] w-[3px] rounded-full bg-transparent" />
          </div>
        </div>

        {/* ==================== 5. ANIMATED MACOS MOUSE CURSOR & CLICK RIPPLE ==================== */}
        {!manualOverride && (
          <>
            <div
              ref={rippleRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 z-50 -ml-4 -mt-4 h-8 w-8 rounded-full border-2 border-[#FFFFFF] bg-[#FFD84D]/35 opacity-0"
            />
            <div
              ref={cursorRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 z-50 will-change-transform drop-shadow-[0_3px_6px_rgba(0,0,0,0.75)]"
            >
              {cursorMode === "pointer" ? (
                <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] -ml-1.5 -mt-0.5">
                  <path
                    d="M9 2.5a1.5 1.5 0 0 1 3 0V9h1a1.5 1.5 0 0 1 1.5 1.5V11h1a1.5 1.5 0 0 1 1.5 1.5V13h1a1.5 1.5 0 0 1 1.5 1.5v3.2a5.3 5.3 0 0 1-5.3 5.3H11a4.5 4.5 0 0 1-3.6-1.8L4.7 17.5a1.4 1.4 0 0 1 2-1.9L9 17.5V2.5z"
                    fill="#FFFFFF"
                    stroke="#0B0B14"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <svg viewBox="0 0 20 24" className="h-[21px] w-[18px]">
                  <path
                    d="M2 1.5L2 19.5L6.6 14.9L9.8 21.8L12.5 20.5L9.3 13.7L15.8 13.7L2 1.5Z"
                    fill="#0B0B14"
                    stroke="#FFFFFF"
                    strokeWidth="1.65"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            </div>
          </>
        )}

        {/* Display Anti-Glare Diagonal Highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 bg-[linear-gradient(122deg,rgba(255,255,255,0.06)_0%,transparent_34%,transparent_72%,rgba(255,255,255,0.04)_100%)]"
        />

        {/* OLED Auto-Sleep Screen Power-Off Overlay during Lid Closure */}
        <div
          ref={screenDimRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[60] bg-[#020305] opacity-0"
        />
      </div>
    </div>
  );
};
