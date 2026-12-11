import React, { useState } from "react";
import { SIX_MONTH_JOURNEY, JourneyMonth } from "../data/programmeData";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  Award,
  Banknote,
  Settings,
  Wrench,
  Briefcase,
  GraduationCap,
  ClipboardCheck,
  ShieldAlert,
} from "lucide-react";

const MONTH_ICON = {
  1: Settings,
  2: ClipboardCheck,
  3: Banknote,
  4: Wrench,
  5: Briefcase,
  6: GraduationCap,
} as const;

const ENTNT_MONTH_COLORS = [
  "#3B31DE", // M01 Learning
  "#7C3AED", // M02 Evaluation
  "#10B981", // M03 Paid Starts (semantic emerald)
  "#3B31DE", // M04 Real Work
  "#1E1880", // M05 Industry
  "#B9B4FF", // M06 Next Chapter
];

export const SixMonthJourney: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const activeMonth: JourneyMonth = SIX_MONTH_JOURNEY[activeIndex];
  const ActiveIcon = MONTH_ICON[activeMonth.month as keyof typeof MONTH_ICON] || Award;
  const activeHex = ENTNT_MONTH_COLORS[activeIndex];
  const dialAngle = activeIndex * 60 - 60;

  return (
    <section
      id="six-month-journey"
      className="relative bg-[#F4F3EE] text-[#0B0B14] py-16 md:py-22 overflow-hidden blueprint-grid-y"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 blueprint-dashed-b">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs font-semibold text-[#3B31DE] tracking-widest uppercase">
              (03)
            </span>
            <span data-rule className="h-px w-8 bg-[#3B31DE]" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-[#0B0B14]/65">
              Six-Month Transformation
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#0B0B14]/80">
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full bg-[#3B31DE]" /> Training
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full bg-[#7C3AED]" /> Eval Gate
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full bg-[#10B981]" /> Paid ($600 + $300/mo)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full bg-[#B9B4FF]" /> Cert &amp; $1,200 PPO
            </span>
          </div>
        </div>

        {/* Header + Interactive Circular Dial */}
        <div data-reveal className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl xl:text-[46px] leading-[1.06] tracking-tight text-[#0B0B14]">
              Six months from{" "}
              <span className="inline-block rounded-xl bg-[#3B31DE] px-2.5 py-0.5 text-white">
                beginner
              </span>{" "}
              to{" "}
              <span className="inline-block rounded-xl bg-[#B9B4FF] px-2.5 py-0.5 text-[#0B0B14]">
                paid shipping talent.
              </span>
            </h2>
            <p className="text-sm sm:text-base text-[#0B0B14]/70 max-w-xl leading-relaxed">
              Everyone starts equal in Month 1. Prove your skills in Months 1–2—top performers unlock paid fleet work from Month 3, while all learners can continue to completion.
            </p>

            {/* Quick Stepper Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {SIX_MONTH_JOURNEY.map((m, i) => {
                const isSelected = i === activeIndex;
                return (
                  <button
                    key={m.code}
                    type="button"
                    onClick={() => setActiveIndex(i)}
                    className={`rounded-full px-3 py-1.5 font-mono-tech text-xs font-semibold transition-all border ${
                      isSelected
                        ? "bg-[#0B0B14] text-white border-[#0B0B14] shadow-sm"
                        : "bg-white text-[#0B0B14]/75 border-[#0B0B14]/12 hover:border-[#3B31DE]"
                    }`}
                  >
                    {m.code} · {m.title.split(" ")[0]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Color-Coded Circular Dial */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative h-60 w-60 sm:h-68 sm:w-68 flex items-center justify-center">
              <svg viewBox="0 0 240 240" className="h-full w-full -rotate-90" aria-hidden="true">
                {SIX_MONTH_JOURNEY.map((m, idx) => {
                  const r = 98;
                  const circ = 2 * Math.PI * r;
                  const segLen = circ / 6 - 10;
                  const offset = -(idx * (circ / 6));
                  const isActive = idx === activeIndex;
                  const color = ENTNT_MONTH_COLORS[idx];
                  return (
                    <circle
                      key={m.code}
                      cx="120"
                      cy="120"
                      r={r}
                      fill="none"
                      stroke={color}
                      strokeWidth={isActive ? 16 : 11}
                      strokeDasharray={`${segLen} ${circ - segLen}`}
                      strokeDashoffset={offset}
                      strokeLinecap="round"
                      opacity={isActive ? 1 : 0.35}
                      className="transition-all duration-500 cursor-pointer"
                      onClick={() => setActiveIndex(idx)}
                    />
                  );
                })}
              </svg>

              <div className="absolute inset-9 rounded-full bg-white shadow-xl border border-[#0B0B14]/10 flex flex-col items-center justify-center p-4 text-center">
                <span
                  className="rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor: activeHex,
                    color: activeIndex === 5 ? "#0B0B14" : "#FFFFFF",
                  }}
                >
                  {activeMonth.code}
                </span>
                <div className="mt-1.5 font-display font-extrabold text-sm sm:text-base text-[#0B0B14] leading-tight">
                  {activeMonth.title}
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveIndex((i) => (i - 1 + 6) % 6)}
                    aria-label="Previous month"
                    className="h-7 w-7 rounded-full border border-[#0B0B14]/15 flex items-center justify-center hover:bg-[#F4F3EE]"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-mono-tech text-[11px] font-semibold text-[#0B0B14]/60">
                    0{activeMonth.month}/06
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((i) => (i + 1) % 6)}
                    aria-label="Next month"
                    className="h-7 w-7 rounded-full border border-[#0B0B14]/15 flex items-center justify-center hover:bg-[#F4F3EE]"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-transform duration-500 ease-out"
                style={{ transform: `rotate(${dialAngle}deg)` }}
              >
                <div className="mx-auto mt-1 h-3.5 w-3.5 rounded-full bg-[#0B0B14] ring-4 ring-white shadow-md" />
              </div>
            </div>
          </div>
        </div>

        {/* 6 Compact Hanging Catenary Rope Cards */}
        <div className="mt-8 relative rounded-[24px] bg-white border border-[#0B0B14]/10 px-4 py-5 sm:px-6 overflow-hidden">
          <svg
            viewBox="0 0 1200 44"
            preserveAspectRatio="none"
            className="hidden lg:block w-full h-9 -mt-1 mb-1 pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M 0 10 Q 600 40 1200 10"
              fill="none"
              stroke="#0B0B14"
              strokeWidth="2"
              strokeOpacity="0.3"
            />
          </svg>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-stretch">
            {SIX_MONTH_JOURNEY.map((m, idx) => {
              const isSelected = idx === activeIndex;
              const tilts = ["-rotate-1", "rotate-1", "-rotate-1", "rotate-1", "-rotate-1", "rotate-1"];
              const CardIcon = MONTH_ICON[m.month as keyof typeof MONTH_ICON] || Settings;
              const isPaidStart = m.month === 3;
              const color = ENTNT_MONTH_COLORS[idx];

              return (
                <div key={m.code} className="relative flex flex-col">
                  <div className="hidden lg:flex justify-center -mt-2.5 mb-2">
                    <span
                      className="h-3 w-3 rounded-full ring-2 ring-white shadow-sm"
                      style={{ backgroundColor: color }}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`group text-left flex-1 rounded-[18px] p-3.5 border transition-all duration-200 flex flex-col justify-between bg-[#F4F3EE]/60 ${
                      isSelected
                        ? "ring-2 ring-[#3B31DE] bg-white shadow-lg rotate-0 border-[#3B31DE]"
                        : `${tilts[idx]} border-[#0B0B14]/12 hover:bg-white hover:rotate-0 hover:shadow-md`
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border ${
                            isPaidStart
                              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                              : "bg-white border-[#0B0B14]/10 text-[#0B0B14]"
                          }`}
                        >
                          <CardIcon className="h-4 w-4" />
                        </span>

                        <span
                          className="rounded-md px-2 py-0.5 font-mono-tech text-[10px] font-bold"
                          style={{
                            backgroundColor: color,
                            color: idx === 5 ? "#0B0B14" : "#FFFFFF",
                          }}
                        >
                          {m.code}
                        </span>
                      </div>

                      {isPaidStart && (
                        <div className="mt-2 inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-emerald-800">
                          <Banknote className="h-3 w-3" /> Paid Starts ($600)
                        </div>
                      )}

                      <h3 className="mt-2 font-display font-bold text-sm text-[#0B0B14] leading-snug">
                        {m.title}
                      </h3>
                      <p className="mt-1 text-[11.5px] text-[#0B0B14]/65 line-clamp-2 leading-snug">
                        {m.highlights[0]}
                      </p>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-dashed border-[#0B0B14]/10 flex items-center justify-between">
                      <span className="font-mono-tech text-[10px] uppercase text-[#0B0B14]/55">
                        {m.phaseType === "paid"
                          ? "Paid"
                          : m.phaseType === "evaluation"
                            ? "Eval"
                            : m.phaseType === "graduation"
                              ? "Cert/PPO"
                              : "Course"}
                      </span>
                      <span className="text-[11px] font-semibold text-[#3B31DE]">
                        View →
                      </span>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Compact Month Inspector Panel (#0B0B14 Dark Card) */}
        <div className="mt-5 rounded-[22px] bg-[#0B0B14] text-white p-5 sm:p-6 shadow-xl border border-[#2A2A40]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-5 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 font-mono-tech text-[11px] font-bold"
                  style={{
                    backgroundColor: activeHex,
                    color: activeIndex === 5 ? "#0B0B14" : "#FFFFFF",
                  }}
                >
                  <ActiveIcon className="h-3.5 w-3.5" />
                  MONTH 0{activeMonth.month} · {activeMonth.phaseLabel}
                </span>
                {activeMonth.milestoneBadge && (
                  <span className="inline-flex items-center rounded-full border border-[#B9B4FF]/40 bg-[#B9B4FF]/15 px-2.5 py-0.5 font-mono-tech text-[11px] font-semibold text-[#B9B4FF]">
                    {activeMonth.milestoneBadge}
                  </span>
                )}
              </div>

              <h3 className="font-display font-extrabold text-xl sm:text-2xl text-white">
                {activeMonth.title}
              </h3>

              <p className="text-xs sm:text-sm text-[#8A8AA0] leading-relaxed">
                {activeMonth.summary}
              </p>

              <div className="rounded-xl bg-[#15152A] border border-[#2A2A40] px-3 py-2 flex items-start gap-2">
                <Clock className="h-3.5 w-3.5 text-[#B9B4FF] shrink-0 mt-0.5" />
                <p className="text-xs text-[#B9B4FF]/90 leading-snug">
                  {activeMonth.scheduleNote}
                </p>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#B9B4FF] mb-2">
                Key Focus in {activeMonth.code}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeMonth.highlights.map((item) => (
                  <div
                    key={item}
                    className="rounded-xl bg-[#15152A] border border-[#2A2A40] px-3 py-2 flex items-start gap-2"
                  >
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0 mt-0.5"
                      style={{ color: activeHex }}
                    />
                    <span className="text-xs text-white/90 leading-snug">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3.5 border-t border-dashed border-[#2A2A40] flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
            <div className="flex items-start gap-2 text-xs text-[#8A8AA0] max-w-3xl">
              <ShieldAlert className="h-4 w-4 text-[#B9B4FF] shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Merit selection:</strong> Paid slots at Month 2 depend on actual performance (not guaranteed to all). Anyone not selected can keep learning free and qualify later.
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                disabled={activeIndex === 0}
                className="rounded-full border border-[#2A2A40] px-3.5 py-1.5 text-xs font-mono-tech disabled:opacity-35 hover:bg-[#15152A]"
              >
                ← Prev
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((i) => Math.min(5, i + 1))}
                disabled={activeIndex === 5}
                className="rounded-full bg-[#3B31DE] px-3.5 py-1.5 text-xs font-mono-tech font-semibold disabled:opacity-35 hover:bg-[#5249F5]"
              >
                Next →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
