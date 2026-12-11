import React, { useState } from "react";
import {
  Play,
  Pause,
  Subtitles,
  Bot,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  BookOpenCheck,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Search,
  Star,
  MoreVertical,
  Plus,
  X,
  Users,
  MapPin,
  Wrench,
} from "lucide-react";

type SceneId = "cast" | "voyage" | "maintenance";

const LESSON_SCENES: {
  id: SceneId;
  time: string;
  label: string;
  caption: string;
}[] = [
  {
    id: "cast",
    time: "01:12",
    label: "01 · Meet the Cast",
    caption: "Shipping is a team sport: owners, managers, charterers, brokers, agents, class, flag, port state, and insurers.",
  },
  {
    id: "voyage",
    time: "03:28",
    label: "02 · Life of a Shipment",
    caption: "One container of sneakers travels from a factory in Vietnam through Singapore and the Suez Canal to Rotterdam (~1 month at sea).",
  },
  {
    id: "maintenance",
    time: "05:04",
    label: "03 · A Day On Board",
    caption: "In the engine room, planned maintenance never stops—some jobs come due every month, others every few thousand running hours.",
  },
];

const QUIZ_OPTIONS = [
  {
    id: "a",
    label: "The Port State Control officer at each harbor",
    correct: false,
    tutorReply:
      "Not quite! Port State Control inspects vessels to enforce international conventions and can detain an unsafe ship—but they don't run day-to-day maintenance. Who manages machinery schedules between ports?",
  },
  {
    id: "b",
    label: "The Ship Manager's technical team & onboard engineers",
    correct: true,
    tutorReply:
      "Spot on! While the shipowner owns the asset and Class verifies rules, the ship manager runs the vessel 24/7—planning overhauls, ordering spares, and tracking running hours in the PMS.",
  },
  {
    id: "c",
    label: "The Charterer who rents the vessel for cargo",
    correct: false,
    tutorReply:
      "Let's look at it another way: the charterer pays to move cargo from A to B (like renting a delivery fleet), while the ship manager keeps the engine room, crew, and Planned Maintenance System compliant.",
  },
];

const PLATFORM_FEATURES = [
  { title: "5–20 min narrated lessons", desc: "Short, focused episodes with captions and custom illustrations." },
  { title: "Videos that pause", desc: "Key checkpoints stop the video to verify understanding before continuing." },
  { title: "AI Tutor that re-explains", desc: "A wrong answer opens a guided explanation from a fresh angle." },
  { title: "26 parts · 291 topics", desc: "Professional shipping-exam level tests, progress tracking & spaced review." },
];

export const PlatformShowcase: React.FC = () => {
  const [scene, setScene] = useState<SceneId>("voyage");
  const [playing, setPlaying] = useState(true);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const activeScene = LESSON_SCENES.find((s) => s.id === scene) || LESSON_SCENES[1];
  const chosen = QUIZ_OPTIONS.find((o) => o.id === selectedOption);
  const progressPct = chosen?.correct ? 100 : selectedOption ? 72 : 58;

  return (
    <section
      id="learning-platform"
      className="relative bg-[#F4F3EE] text-[#0B0B14] py-16 md:py-22 overflow-hidden"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 blueprint-dashed-b">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs font-semibold text-[#3B31DE] tracking-widest uppercase">
              (05)
            </span>
            <span data-rule className="h-px w-8 bg-[#3B31DE]" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-[#0B0B14]/65">
              How Learning Works
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 font-mono-tech text-[11px] font-medium text-[#0B0B14] border border-[#0B0B14]/10">
            <BookOpenCheck className="h-3.5 w-3.5 text-[#3B31DE]" /> Interactive Platform Preview
          </span>
        </div>

        {/* Heading + 3 Course Scale Tags + Thinking Bubble */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7 space-y-4">
            <h2
              data-gsap-words
              className="font-display font-extrabold text-3xl sm:text-4xl xl:text-[46px] leading-[1.06] tracking-tight text-[#0B0B14]"
            >
              A private tutor,{" "}
              <span className="text-[#3B31DE]">not a passive lecture.</span>
            </h2>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#3B31DE] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm">
                <span className="font-mono-tech font-bold">05</span>
                <span>Sections</span>
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-white border border-[#0B0B14]/15 px-3.5 py-1.5 text-xs font-semibold text-[#0B0B14] shadow-2xs">
                <span className="font-mono-tech font-bold text-[#3B31DE]">26</span>
                <span>Parts</span>
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#0B0B14] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm">
                <span className="font-mono-tech font-bold text-[#B9B4FF]">291</span>
                <span>Topics</span>
              </span>
            </div>
          </div>
          <div className="lg:col-span-5 relative">
            {/* Thinking Bubble Callout Box */}
            <div className="relative rounded-[24px] bg-white border-2 border-[#3B31DE]/30 px-5 py-4 shadow-lg shadow-[#3B31DE]/10">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="h-2 w-2 rounded-full bg-[#3B31DE]" />
                <span className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.14em] text-[#3B31DE]">
                  Same Interactive Format · Shipping English
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#0B0B14]/85 leading-relaxed font-medium">
                Shipping English (calls, emails, reports, and meetings) is taught the exact same way—through short narrated episodes, interactive pauses, and an AI tutor.
              </p>

              {/* Thought-bubble trailing dots + curved thinking arrow pointing to video screen */}
              <div
                aria-hidden="true"
                className="hidden lg:flex items-start gap-2 absolute -bottom-8 left-8 pointer-events-none select-none"
              >
                <div className="flex flex-col items-center gap-1 -mt-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-white border-2 border-[#3B31DE]/45 shadow-2xs" />
                  <span className="h-1.5 w-1.5 rounded-full bg-white border border-[#3B31DE]/45 -ml-2" />
                </div>
                <svg
                  width="72"
                  height="38"
                  viewBox="0 0 72 38"
                  fill="none"
                  className="text-[#3B31DE] -ml-1 -mt-1"
                >
                  <path
                    d="M 10 2 C 22 14, 20 24, 8 33"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeDasharray="4 4"
                  />
                  <path
                    d="M 5 25 L 7 34 L 16 32"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* CRISP HD DARK BROWSER WINDOW FRAME (Inspired by uploaded browser reference) */}
        <div className="mt-7 lg:mt-8 mx-auto max-w-[1220px]">
          <div className="rounded-[14px] sm:rounded-[18px] overflow-hidden bg-[#202124] shadow-[0_32px_70px_-15px_rgba(7,22,48,0.48)] ring-1 ring-white/15 border border-[#3C4043]">
            {/* Browser Top Tab Strip (Traffic Lights + Active Tab + Plus) */}
            <div className="flex items-end gap-3 px-4 pt-2.5 bg-[#202124] select-none">
              {/* 3-Color macOS Traffic Lights */}
              <div className="flex items-center gap-2 pb-2.5 shrink-0" aria-hidden="true">
                <span className="h-3 w-3 rounded-full bg-[#FF5F56]" />
                <span className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
                <span className="h-3 w-3 rounded-full bg-[#27C93F]" />
              </div>

              {/* Active Browser Tab */}
              <div className="flex items-center justify-between gap-4 rounded-t-xl bg-[#35363A] px-3.5 py-2 text-xs text-white min-w-[210px] sm:min-w-[270px] border-t border-x border-white/10">
                <div className="flex items-center gap-2 truncate">
                  <span className="h-2 w-2 rounded-full bg-brand-cyan shrink-0" />
                  <span className="font-medium truncate">
                    Part 02 · Lesson 1: Shipping in One Hour
                  </span>
                </div>
                <X className="h-3.5 w-3.5 text-white/55 shrink-0" />
              </div>

              <div className="pb-2 text-white/60" aria-hidden="true">
                <Plus className="h-4 w-4" />
              </div>
            </div>

            {/* Browser Address / Navigation Toolbar */}
            <div className="flex items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-2 bg-[#35363A] border-b border-black/35 text-white/75">
              <div className="hidden sm:flex items-center gap-1.5 shrink-0" aria-hidden="true">
                <span className="p-1 rounded hover:bg-white/10">
                  <ChevronLeft className="h-4 w-4" />
                </span>
                <span className="p-1 rounded hover:bg-white/10 opacity-50">
                  <ChevronRight className="h-4 w-4" />
                </span>
                <span className="p-1 rounded hover:bg-white/10">
                  <RotateCw className="h-3.5 w-3.5" />
                </span>
              </div>

              {/* Omnibox URL Pill + Lesson Progress */}
              <div className="flex-1 flex items-center justify-between gap-3 rounded-full bg-[#202124] px-3.5 py-1.5 border border-white/10 text-xs">
                <div className="flex items-center gap-2.5 truncate">
                  <Search className="h-3.5 w-3.5 text-white/55 shrink-0" />
                  <span className="font-mono-tech text-[11px] text-white/90 truncate">
                    learn.entnt.com/shipping-in-one-hour
                  </span>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="font-mono-tech text-[10px] text-brand-cyan hidden md:inline">
                    {progressPct}% · {chosen?.correct ? "Checkpoint Complete" : "Paused at Check"}
                  </span>
                  <div className="w-16 sm:w-20 h-1.5 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-cyan to-emerald-400 transition-all duration-500"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <Star className="h-3.5 w-3.5 text-white/55 hidden sm:block" />
                </div>
              </div>

              <div className="p-1 text-white/65 shrink-0" aria-hidden="true">
                <MoreVertical className="h-4 w-4" />
              </div>
            </div>

            {/* INNER HD PLATFORM VIEWPORT */}
            <div className="bg-[#091224] text-white">
              {/* Split-View Workspace: Video Player (Left) + Quiz & AI Tutor (Right) */}
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* LEFT: Interactive Video Stage */}
                <div className="lg:col-span-7 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col justify-between bg-[#071123]">
                  {/* Interactive Chapter Switcher Pills */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex flex-wrap gap-1.5">
                      {LESSON_SCENES.map((s) => {
                        const isActive = s.id === scene;
                        return (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => setScene(s.id)}
                            className={`rounded-full px-3 py-1 text-[11px] font-medium transition-all ${
                              isActive
                                ? "bg-white text-navy-950 font-semibold shadow-sm"
                                : "bg-white/10 text-blue-100/80 hover:bg-white/15"
                            }`}
                          >
                            {s.label}
                          </button>
                        );
                      })}
                    </div>
                    <span className="font-mono-tech text-[10px] text-blue-200/60">
                      6-min episode
                    </span>
                  </div>

                  {/* Crisp Illustrated Video Canvas */}
                  <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#0B234A] via-[#0F3168] to-[#081A38] border border-white/10 aspect-[16/10] p-4 sm:p-5 flex flex-col justify-between">
                    {/* SCENE 1: MEET THE CAST */}
                    {scene === "cast" && (
                      <div className="flex-1 flex flex-col justify-between">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-cyan/20 border border-brand-cyan/35 px-2.5 py-0.5 font-mono-tech text-[10px] text-brand-cyan">
                            <Users className="h-3 w-3" /> Shipping is a team sport
                          </span>
                          <span className="rounded-full bg-brand-coral px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-white">
                            Our software lives with Ship Manager
                          </span>
                        </div>

                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 my-2">
                          {[
                            { name: "Shipowner", desc: "Owns the ship", hi: false },
                            { name: "Ship manager", desc: "Runs it day to day", hi: true },
                            { name: "Charterer", desc: "Rents the ship", hi: false },
                            { name: "Shipper", desc: "Sends cargo", hi: false },
                            { name: "Receiver", desc: "Collects cargo", hi: false },
                            { name: "Port agent", desc: "Port care", hi: false },
                            { name: "Flag state", desc: "Registry", hi: false },
                            { name: "Class society", desc: "Build & rules", hi: false },
                            { name: "Port control", desc: "Inspections", hi: false },
                            { name: "Insurer", desc: "Covers risk", hi: false },
                          ].map((actor) => (
                            <div
                              key={actor.name}
                              className={`rounded-xl p-2 border text-center ${
                                actor.hi
                                  ? "bg-brand-blue border-brand-cyan shadow-md"
                                  : "bg-white/10 border-white/10"
                              }`}
                            >
                              <div className="font-display font-bold text-[10.5px] sm:text-xs text-white truncate">
                                {actor.name}
                              </div>
                              <div className="text-[9px] sm:text-[10px] text-blue-100/75 truncate">
                                {actor.desc}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* SCENE 2: LIFE OF A SHIPMENT */}
                    {scene === "voyage" && (
                      <div className="flex-1 flex flex-col justify-between">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-yellow px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-navy-950">
                            <MapPin className="h-3 w-3" /> Life of a Shipment
                          </span>
                          <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono-tech text-[10px] text-white">
                            1 container · Vietnam → Rotterdam (~1 mo)
                          </span>
                        </div>

                        <svg
                          viewBox="0 0 640 210"
                          className="w-full h-auto my-1"
                          aria-label="Container route from Vietnam to Rotterdam"
                        >
                          <path d="M 30 60 Q 120 35 200 85 T 335 105 L 335 190 L 30 190 Z" fill="#17448A" opacity="0.45" />
                          <path d="M 380 35 Q 480 25 590 65 L 590 190 L 380 190 Z" fill="#17448A" opacity="0.45" />
                          <path
                            d="M 545 128 Q 410 170 320 86 Q 230 32 92 50"
                            fill="none"
                            stroke="#FF715B"
                            strokeWidth="3.5"
                            className={playing ? "animate-route-flow" : ""}
                          />
                          {playing && (
                            <circle r="5" fill="#FFFFFF">
                              <animateMotion
                                dur="6s"
                                repeatCount="indefinite"
                                path="M 545 128 Q 410 170 320 86 Q 230 32 92 50"
                              />
                            </circle>
                          )}
                          <circle cx="545" cy="128" r="5.5" fill="#FFD84D" />
                          <text x="468" y="150" fill="#FFFFFF" fontSize="11" fontFamily="JetBrains Mono, monospace">
                            Ho Chi Minh
                          </text>
                          <circle cx="426" cy="147" r="4.5" fill="#20C5D5" />
                          <text x="400" y="166" fill="#EAF3FF" fontSize="10" fontFamily="JetBrains Mono, monospace">
                            Singapore
                          </text>
                          <circle cx="320" cy="86" r="5.5" fill="#20C5D5" />
                          <text x="285" y="73" fill="#FFFFFF" fontSize="11" fontFamily="JetBrains Mono, monospace">
                            Suez Canal
                          </text>
                          <circle cx="92" cy="50" r="6" fill="#FF715B" />
                          <text x="68" y="34" fill="#FFFFFF" fontSize="11" fontWeight="bold" fontFamily="JetBrains Mono, monospace">
                            Rotterdam
                          </text>
                        </svg>
                      </div>
                    )}

                    {/* SCENE 3: A DAY ON BOARD */}
                    {scene === "maintenance" && (
                      <div className="flex-1 flex flex-col justify-between">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-cyan/20 border border-brand-cyan/35 px-2.5 py-0.5 font-mono-tech text-[10px] text-brand-cyan">
                            <Wrench className="h-3 w-3" /> Life on board, 24/7
                          </span>
                          <span className="font-mono-tech text-[10px] text-blue-100/75">
                            Main Engine · Generators · Pumps · Purifiers
                          </span>
                        </div>

                        <div className="rounded-xl bg-navy-950/75 border border-white/15 p-3.5 space-y-2.5 my-2">
                          <div className="font-display font-bold text-xs text-white">
                            Planned Maintenance Schedule
                          </div>
                          {[
                            { job: "Main engine overhaul", interval: "Every 16,000 h", pct: "84%", color: "bg-brand-cyan" },
                            { job: "Generator 2 check", interval: "Every month", pct: "62%", color: "bg-brand-yellow" },
                            { job: "Fuel purifier clean", interval: "Every 2,000 h", pct: "91%", color: "bg-emerald-400" },
                          ].map((row) => (
                            <div key={row.job} className="space-y-1">
                              <div className="flex justify-between text-[11px]">
                                <span className="text-white font-medium">{row.job}</span>
                                <span className="font-mono-tech text-blue-200/80">{row.interval}</span>
                              </div>
                              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                                <div className={`h-full rounded-full ${row.color}`} style={{ width: row.pct }} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Apple-Style Frosted Captions Pill */}
                    {captionsOn && (
                      <div className="mx-auto max-w-lg rounded-xl bg-black/70 backdrop-blur-md px-3.5 py-1.5 text-center text-[11px] sm:text-xs text-white/95 border border-white/10">
                        {activeScene.caption}
                      </div>
                    )}
                  </div>

                  {/* Apple Media Controls Scrubber Bar */}
                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5 rounded-2xl bg-white/5 border border-white/10 px-3.5 py-2.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPlaying((p) => !p)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white text-navy-950 hover:bg-brand-light px-3.5 py-1.5 text-xs font-semibold transition-colors"
                      >
                        {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        {playing ? "Pause" : "Play"}
                      </button>

                      <button
                        type="button"
                        onClick={() => setCaptionsOn((c) => !c)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                          captionsOn
                            ? "bg-brand-blue text-white"
                            : "bg-white/10 text-white/65 hover:bg-white/15"
                        }`}
                      >
                        <Subtitles className="h-3.5 w-3.5" />
                        CC
                      </button>
                    </div>

                    <div className="font-mono-tech text-[11px] text-blue-200/75">
                      {activeScene.time} / 06:00 · Rebuilt from script
                    </div>
                  </div>
                </div>

                {/* RIGHT: iPadOS Side-by-Side Checkpoint Quiz & AI Tutor */}
                <div className="lg:col-span-5 p-4 sm:p-6 flex flex-col justify-between bg-[#0C172E]">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-violet/20 border border-brand-violet/45 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-brand-violet">
                        <Sparkles className="h-3 w-3" /> Video Paused · Checkpoint
                      </span>
                      {selectedOption && (
                        <button
                          type="button"
                          onClick={() => setSelectedOption(null)}
                          className="inline-flex items-center gap-1 text-[11px] font-mono-tech text-blue-200/70 hover:text-white"
                        >
                          <RotateCcw className="h-3 w-3" /> Reset
                        </button>
                      )}
                    </div>

                    <h3 className="font-display font-bold text-base sm:text-lg text-white leading-snug">
                      Who maintains the Planned Maintenance System (PMS) and runs the vessel day to day?
                    </h3>

                    <div className="mt-3.5 space-y-2">
                      {QUIZ_OPTIONS.map((opt) => {
                        const isPicked = selectedOption === opt.id;
                        let cls = "border-white/12 bg-white/[0.04] hover:bg-white/10 text-blue-50";
                        if (isPicked) {
                          cls = opt.correct
                            ? "border-emerald-400 bg-emerald-500/20 text-white"
                            : "border-brand-coral bg-brand-coral/20 text-white";
                        }
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setSelectedOption(opt.id)}
                            className={`w-full text-left rounded-xl border p-3 text-xs sm:text-[13px] transition-all flex items-start justify-between gap-2.5 ${cls}`}
                          >
                            <span>{opt.label}</span>
                            {isPicked &&
                              (opt.correct ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
                              ) : (
                                <XCircle className="h-4 w-4 text-brand-coral shrink-0 mt-0.5" />
                              ))}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Native-Feeling AI Tutor Conversation Bubble */}
                  <div className="mt-4 rounded-2xl border border-brand-cyan/30 bg-[#071123] p-3.5">
                    <div className="flex items-center gap-2 font-mono-tech text-[10.5px] uppercase tracking-wider text-brand-cyan mb-1.5">
                      <Bot className="h-3.5 w-3.5" /> ENTNT AI Tutor
                    </div>
                    <p className="text-xs sm:text-[13px] text-blue-100/90 leading-relaxed">
                      {chosen
                        ? chosen.tutorReply
                        : "Tap any option above to see how the AI Tutor explains a concept another way when a checkpoint answer is missed."}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Compact 4 Platform Feature Cards */}
        <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 max-w-[1220px] mx-auto">
          {PLATFORM_FEATURES.map((f, i) => (
            <div
              key={f.title}
              className="rounded-[18px] bg-white border border-navy-900/10 px-4 py-4 shadow-2xs"
            >
              <span className="font-mono-tech text-[11px] font-bold text-brand-blue">
                0{i + 1}
              </span>
              <h3 className="mt-1 font-display font-bold text-sm sm:text-base text-navy-900">
                {f.title}
              </h3>
              <p className="mt-1 text-xs sm:text-[13px] text-navy-900/70 leading-relaxed">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
