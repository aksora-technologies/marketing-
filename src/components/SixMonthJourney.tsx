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

export const SixMonthJourney: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const activeMonth: JourneyMonth = SIX_MONTH_JOURNEY[activeIndex];
  const ActiveIcon = MONTH_ICON[activeMonth.month as keyof typeof MONTH_ICON] || Award;

  const dialAngle = activeIndex * 60 - 60;

  return (
    <section
      id="six-month-journey"
      className="relative bg-white text-navy-900 py-14 md:py-20 overflow-hidden blueprint-grid-y"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 blueprint-dashed-b">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs font-semibold text-brand-blue tracking-widest uppercase">
              [03] · The Six-Month Transformation
            </span>
            <span className="h-px w-8 bg-brand-blue/40" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-navy-900/60">
              Month 01 → Month 06
            </span>
          </div>

          {/* Clean Color Legend */}
          <div className="flex flex-wrap items-center gap-3.5 text-xs font-medium text-navy-900/80">
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full bg-brand-cyan" /> Learning
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full bg-brand-violet" /> Evaluation
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full bg-brand-yellow" /> Paid Work ($600 + $300/mo)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full bg-brand-coral" /> Completion &amp; PPO
            </span>
          </div>
        </div>

        {/* Header + Compact Interactive Circular Dial */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl xl:text-[46px] leading-[1.08] tracking-tight text-navy-900">
              Six months from{" "}
              <span className="inline-block rounded-xl bg-brand-cyan/20 px-2.5 py-0.5 text-navy-900">
                curious student
              </span>{" "}
              to{" "}
              <span className="inline-block rounded-xl bg-brand-yellow px-2.5 py-0.5 text-navy-950">
                industry-ready
              </span>{" "}
              contributor.
            </h2>
            <p className="text-sm sm:text-base text-navy-900/75 max-w-xl leading-relaxed">
              Everyone starts on the exact same footing in Month 1. At the end of Month 2, the strongest performers unlock paid real-world work alongside ENTNT&apos;s team—while everyone can continue learning toward completion.
            </p>

            {/* Quick Month Stepper Pills */}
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
                        ? "bg-navy-900 text-white border-navy-900 shadow-sm"
                        : "bg-[#F4F7FC] text-navy-900/75 border-navy-900/10 hover:border-brand-blue/40 hover:text-navy-900"
                    }`}
                  >
                    {m.code} · {m.title.split(" ")[0]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Color-Coded Circular 6-Month Dial */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative h-64 w-64 sm:h-72 sm:w-72 flex items-center justify-center">
              <svg viewBox="0 0 240 240" className="h-full w-full -rotate-90" aria-hidden="true">
                {SIX_MONTH_JOURNEY.map((m, idx) => {
                  const r = 98;
                  const circ = 2 * Math.PI * r;
                  const segLen = circ / 6 - 10;
                  const offset = -(idx * (circ / 6));
                  const isActive = idx === activeIndex;
                  return (
                    <circle
                      key={m.code}
                      cx="120"
                      cy="120"
                      r={r}
                      fill="none"
                      stroke={m.accentHex}
                      strokeWidth={isActive ? 16 : 11}
                      strokeDasharray={`${segLen} ${circ - segLen}`}
                      strokeDashoffset={offset}
                      strokeLinecap="round"
                      opacity={isActive ? 1 : 0.42}
                      className="transition-all duration-500 cursor-pointer"
                      onClick={() => setActiveIndex(idx)}
                    />
                  );
                })}
              </svg>

              {/* Center Dial Face */}
              <div className="absolute inset-9 rounded-full bg-white shadow-xl border border-navy-900/10 flex flex-col items-center justify-center p-4 text-center">
                <span
                  className="rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-navy-950"
                  style={{ backgroundColor: activeMonth.accentHex }}
                >
                  {activeMonth.code}
                </span>
                <div className="mt-1.5 font-display font-extrabold text-base sm:text-lg text-navy-900 leading-tight">
                  {activeMonth.title}
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveIndex((i) => (i - 1 + 6) % 6)}
                    aria-label="Previous month"
                    className="h-7 w-7 rounded-full border border-navy-900/15 flex items-center justify-center hover:bg-brand-light transition-colors"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-mono-tech text-[11px] font-semibold text-navy-900/60">
                    0{activeMonth.month} / 06
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((i) => (i + 1) % 6)}
                    aria-label="Next month"
                    className="h-7 w-7 rounded-full border border-navy-900/15 flex items-center justify-center hover:bg-brand-light transition-colors"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Orbiting Pointer Dot */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-transform duration-500 ease-out"
                style={{ transform: `rotate(${dialAngle}deg)` }}
              >
                <div className="mx-auto mt-1 h-3.5 w-3.5 rounded-full bg-navy-900 ring-4 ring-white shadow-md" />
              </div>
            </div>
          </div>
        </div>

        {/* Hanging Catenary Rope Cards (Clean, Tactile, Meaningful Icons — Zero AI Clutter) */}
        <div className="mt-8 relative rounded-[24px] bg-[#F6F8FC] border border-navy-900/10 px-4 py-5 sm:px-6 sm:py-6 overflow-hidden">
          <svg
            viewBox="0 0 1200 44"
            preserveAspectRatio="none"
            className="hidden lg:block w-full h-9 -mt-1 mb-1 pointer-events-none"
            aria-hidden="true"
          >
            <path
              d="M 0 10 Q 600 40 1200 10"
              fill="none"
              stroke="#102A56"
              strokeWidth="2"
              strokeOpacity="0.45"
            />
          </svg>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5 items-stretch">
            {SIX_MONTH_JOURNEY.map((m, idx) => {
              const isSelected = idx === activeIndex;
              const tilts = ["-rotate-1", "rotate-1", "-rotate-1", "rotate-1", "-rotate-1", "rotate-1"];
              const CardIcon = MONTH_ICON[m.month as keyof typeof MONTH_ICON] || Settings;
              const isPaidStart = m.month === 3;

              return (
                <div key={m.code} className="relative flex flex-col">
                  {/* Pin dot on rope */}
                  <div className="hidden lg:flex justify-center -mt-2.5 mb-2">
                    <span
                      className="h-3 w-3 rounded-full ring-2 ring-white shadow-sm"
                      style={{ backgroundColor: m.accentHex }}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`group text-left flex-1 rounded-[18px] p-4 border transition-all duration-200 flex flex-col justify-between bg-white ${
                      isSelected
                        ? "ring-2 ring-brand-blue shadow-lg rotate-0 border-brand-blue"
                        : `${tilts[idx]} border-navy-900/12 shadow-2xs hover:rotate-0 hover:shadow-md hover:border-navy-900/30`
                    }`}
                  >
                    <div>
                      {/* Top Header: Icon Badge + Month Code */}
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border ${
                            isPaidStart
                              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                              : "bg-slate-50 border-slate-200 text-navy-900"
                          }`}
                        >
                          <CardIcon className="h-4 w-4" />
                        </span>

                        <span
                          className="rounded-md px-2 py-0.5 font-mono-tech text-[10px] font-bold text-navy-950"
                          style={{ backgroundColor: m.accentHex }}
                        >
                          {m.code}
                        </span>
                      </div>

                      {isPaidStart && (
                        <div className="mt-2.5 inline-flex items-center gap-1 rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-emerald-800">
                          <Banknote className="h-3 w-3" /> Paid Starts ($600)
                        </div>
                      )}

                      <h3 className="mt-2.5 font-display font-bold text-[15px] text-navy-900 leading-snug">
                        {m.title}
                      </h3>
                      <p className="mt-1 text-xs text-navy-900/65 line-clamp-2 leading-relaxed">
                        {m.highlights[0]}
                      </p>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-dashed border-navy-900/10 flex items-center justify-between">
                      <span className="font-mono-tech text-[10px] uppercase tracking-wider text-navy-900/55">
                        {m.phaseType === "paid"
                          ? "Paid Track"
                          : m.phaseType === "evaluation"
                            ? "Eval Gate"
                            : m.phaseType === "graduation"
                              ? "Cert & PPO"
                              : "Training"}
                      </span>
                      <span className="text-[11px] font-semibold text-brand-blue group-hover:translate-x-0.5 transition-transform">
                        Inspect →
                      </span>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Compact Active Month Inspector Panel */}
        <div className="mt-6 rounded-[22px] bg-navy-950 text-white p-5 sm:p-7 shadow-xl border border-navy-800">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Summary Column */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono-tech text-[11px] font-bold text-navy-950"
                  style={{ backgroundColor: activeMonth.accentHex }}
                >
                  <ActiveIcon className="h-3.5 w-3.5" />
                  MONTH 0{activeMonth.month} · {activeMonth.phaseLabel}
                </span>
                {activeMonth.milestoneBadge && (
                  <span className="inline-flex items-center rounded-full border border-brand-yellow/40 bg-brand-yellow/15 px-2.5 py-0.5 font-mono-tech text-[11px] font-semibold text-brand-yellow">
                    {activeMonth.milestoneBadge}
                  </span>
                )}
              </div>

              <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-white leading-tight">
                {activeMonth.title}
              </h3>

              <p className="text-xs sm:text-sm text-blue-100/85 leading-relaxed">
                {activeMonth.summary}
              </p>

              <div className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 flex items-start gap-2.5">
                <Clock className="h-4 w-4 text-brand-cyan shrink-0 mt-0.5" />
                <p className="text-xs text-blue-100/85 leading-relaxed">
                  {activeMonth.scheduleNote}
                </p>
              </div>
            </div>

            {/* Right Checklist Column */}
            <div className="lg:col-span-7">
              <div className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-brand-cyan mb-2.5">
                What Happens in {activeMonth.code}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {activeMonth.highlights.map((item) => (
                  <div
                    key={item}
                    className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 flex items-start gap-2.5"
                  >
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0 mt-0.5"
                      style={{ color: activeMonth.accentHex }}
                    />
                    <span className="text-xs sm:text-[13px] text-white/90 leading-snug">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Slim Footer Bar: Fairness Note + Prev / Next */}
          <div className="mt-5 pt-4 border-t border-dashed border-white/15 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs text-blue-100/80 max-w-3xl">
              <ShieldAlert className="h-4 w-4 text-brand-yellow shrink-0 mt-0.5" />
              <span>
                <strong className="text-white">Fair, performance-based selection:</strong> Paid selection at Month 2 is based on actual performance—not guaranteed for every enrollee. Students not selected at Month 2 can continue free of cost and become eligible for paid work later if performance improves.
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                disabled={activeIndex === 0}
                className="rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-mono-tech disabled:opacity-35 hover:bg-white/10 transition-colors"
              >
                ← Prev Month
              </button>
              <button
                type="button"
                onClick={() => setActiveIndex((i) => Math.min(5, i + 1))}
                disabled={activeIndex === 5}
                className="rounded-full bg-brand-blue px-3.5 py-1.5 text-xs font-mono-tech font-semibold disabled:opacity-35 hover:bg-brand-electric transition-colors"
              >
                Next Month →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
