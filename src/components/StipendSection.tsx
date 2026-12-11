import React, { useState } from "react";
import {
  BadgeDollarSign,
  Calculator,
  Clock,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Info,
  ArrowRight,
} from "lucide-react";

const STAGES = [
  {
    stage: "Stage 01",
    when: "Months 1–2",
    title: "Training & Evaluation",
    pay: "Unpaid",
    highlight: false,
    details: [
      "Everyone starts on the exact same footing.",
      "Flexible hours across coursework & tasks.",
      "1 fixed daily overlap inside 10:30 AM – 7:30 PM IST.",
    ],
  },
  {
    stage: "Stage 02",
    when: "End of Month 2",
    title: "Merit Selection Gate",
    pay: "$600 One-Time",
    highlight: false,
    details: [
      "~5 strongest performers selected (not a fixed cap).",
      "One-time $600 payout for Months 1–2.",
      "Not selected yet? Keep learning free—qualify later.",
    ],
  },
  {
    stage: "Stage 03",
    when: "Months 3–6",
    title: "Paid Real Work",
    pay: "$300 / month",
    highlight: true,
    details: [
      "40 hrs/week full-time (8 hrs/day, Mon–Fri).",
      "Same team holidays while continuing coursework.",
      "Reduced hours adjust proportionally (pro-rata).",
    ],
  },
];

export const StipendSection: React.FC = () => {
  const [weeklyHours, setWeeklyHours] = useState<number>(30);
  const monthlyStipend = Math.round(300 * (weeklyHours / 40) * 100) / 100;
  const fourMonthTotal = Math.round(monthlyStipend * 4 * 100) / 100;
  const totalWithMilestone = Math.round((600 + fourMonthTotal) * 100) / 100;

  return (
    <section
      id="stipend-terms"
      className="relative bg-[#0B0B14] text-white py-16 md:py-22 overflow-hidden"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 blueprint-dashed-dark-b">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs font-semibold text-[#B9B4FF] tracking-widest uppercase">
              (07)
            </span>
            <span data-rule className="h-px w-8 bg-[#B9B4FF]" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-[#8A8AA0]">
              Stipend &amp; Terms
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#15152A] border border-[#2A2A40] px-3 py-1 font-mono-tech text-[11px] font-medium text-[#B9B4FF]">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Escrow / Dept Deposit Option
          </span>
        </div>

        {/* Heading */}
        <div className="mt-7 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <h2
            data-gsap-words
            className="font-display font-extrabold text-3xl sm:text-4xl xl:text-[44px] leading-[1.06] tracking-tight max-w-2xl"
          >
            Training for everyone.{" "}
            <span className="text-[#B9B4FF]">Pay for strong performance.</span>
          </h2>
          <p
            data-scrub-words
            className="text-xs sm:text-sm text-white/90 max-w-md leading-relaxed"
          >
            Zero hidden footnotes—clear pay milestones, working hours, and pro-rata math upfront.
          </p>
        </div>

        {/* 3-Stage Payment Strip */}
        <div data-bento-grid className="mt-7 grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          {STAGES.map((s, idx) => (
            <div key={s.stage} data-bento-card className="relative flex items-stretch">
              <article
                className={`w-full rounded-[20px] border p-5 flex flex-col justify-between transition-all ${
                  s.highlight
                    ? "bg-[#3B31DE] border-[#3B31DE] text-white shadow-xl"
                    : "bg-[#15152A] border-[#2A2A40] text-white"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono-tech text-[11px] font-semibold uppercase tracking-wider ${
                        s.highlight ? "text-[#B9B4FF]" : "text-[#8A8AA0]"
                      }`}
                    >
                      {s.stage} · {s.when}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[11px] font-bold ${
                        s.highlight
                          ? "bg-[#B9B4FF] text-[#0B0B14]"
                          : idx === 1
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                            : "bg-[#0B0B14] text-[#B9B4FF] border border-[#2A2A40]"
                      }`}
                    >
                      {s.pay}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display font-extrabold text-lg sm:text-xl leading-snug">
                    {s.title}
                  </h3>

                  <ul
                    className={`mt-3 pt-3 border-t border-dashed space-y-2 ${
                      s.highlight ? "border-white/20" : "border-[#2A2A40]"
                    }`}
                  >
                    {s.details.map((d) => (
                      <li key={d} className="flex items-start gap-2 text-xs sm:text-[13px] text-white/90 leading-snug">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#B9B4FF] shrink-0 mt-0.5" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>

              {idx < STAGES.length - 1 && (
                <div
                  aria-hidden="true"
                  className="hidden lg:flex items-center justify-center -mx-3 z-10 pointer-events-none"
                >
                  <span className="h-6 w-6 rounded-full bg-[#0B0B14] border border-[#2A2A40] flex items-center justify-center text-[#B9B4FF]">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Pro-Rata Calculator + Working Rules */}
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-7 rounded-[22px] bg-[#15152A] text-white p-5 sm:p-6 border border-[#2A2A40] flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-dashed border-[#2A2A40]">
                <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[#B9B4FF]">
                  <Calculator className="h-3.5 w-3.5" /> Pro-Rata Stipend Calculator
                </div>
                <div className="flex items-center gap-1.5">
                  {[20, 30, 40].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setWeeklyHours(preset)}
                      className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[11px] font-semibold transition-colors ${
                        weeklyHours === preset
                          ? "bg-[#B9B4FF] text-[#0B0B14]"
                          : "bg-[#0B0B14] text-white/80 hover:bg-[#3B31DE]"
                      }`}
                    >
                      {preset}h/wk
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-baseline justify-between gap-4">
                  <label htmlFor="hours-slider" className="text-xs sm:text-sm font-medium text-[#8A8AA0]">
                    Agreed weekly hours (Months 3–6, selected trainees):
                  </label>
                  <span className="font-display font-extrabold text-xl sm:text-2xl text-[#B9B4FF] shrink-0">
                    {weeklyHours} hrs/wk
                  </span>
                </div>

                <input
                  id="hours-slider"
                  type="range"
                  min={10}
                  max={40}
                  step={2}
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(Number(e.target.value))}
                  className="mt-3 w-full accent-[#B9B4FF] cursor-pointer"
                />

                <div className="mt-1.5 flex justify-between font-mono-tech text-[10px] text-[#8A8AA0]">
                  <span>10h/wk</span>
                  <span>20h/wk</span>
                  <span>30h/wk ($225/mo)</span>
                  <span>40h/wk ($300/mo)</span>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-[#0B0B14] border border-[#2A2A40] p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <div className="sm:col-span-2">
                <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#B9B4FF]">
                  Pro-Rata Math
                </div>
                <div className="mt-0.5 font-mono-tech text-xs sm:text-sm text-white">
                  $300 × ({weeklyHours} / 40) ={" "}
                  <strong className="text-[#B9B4FF] text-base sm:text-lg">
                    ${monthlyStipend}/mo
                  </strong>
                </div>
                <p className="mt-0.5 text-[11px] text-[#8A8AA0]">
                  +${600} Month-2 reward = ${totalWithMilestone} over 6 months.
                </p>
              </div>
              <div className="rounded-lg bg-[#3B31DE]/25 border border-[#3B31DE] px-3 py-2 text-center">
                <div className="font-mono-tech text-[9.5px] uppercase text-[#B9B4FF]">
                  Mon–Fri Avg
                </div>
                <div className="font-display font-extrabold text-lg text-white">
                  {(weeklyHours / 5).toFixed(1)} hrs/day
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-[22px] bg-[#15152A] border border-[#2A2A40] p-5 sm:p-6 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[#B9B4FF]">
                <Clock className="h-3.5 w-3.5" /> Hours &amp; Commitments
              </div>
              <h3 className="mt-1.5 font-display font-bold text-lg text-white">
                Fair, Flexible Terms
              </h3>

              <ul className="mt-3 space-y-2 text-xs sm:text-[13px] text-white/85 leading-snug">
                <li className="flex items-start gap-2">
                  <BadgeDollarSign className="h-3.5 w-3.5 text-[#B9B4FF] shrink-0 mt-0.5" />
                  <span>
                    <strong>Full-time:</strong> 8 hrs/day, Mon–Fri, overlapping <strong>10:30 AM – 7:30 PM IST</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Clock className="h-3.5 w-3.5 text-[#B9B4FF] shrink-0 mt-0.5" />
                  <span>
                    <strong>Months 1–2:</strong> Flexible coursework schedule with one fixed daily IST overlap slot.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Sparkles className="h-3.5 w-3.5 text-[#B9B4FF] shrink-0 mt-0.5" />
                  <span>
                    <strong>Exit anytime:</strong> Leave whenever you want with zero penalty.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Escrow option:</strong> Stipends can be secured with the department/escrow upfront.
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-xl bg-[#0B0B14] border border-[#2A2A40] px-3.5 py-2.5 flex items-start gap-2 text-[11px] text-[#8A8AA0]">
              <Info className="h-3.5 w-3.5 text-[#B9B4FF] shrink-0 mt-0.5" />
              <span>
                Final-year internship track is separate (interview-based &amp; paid from day one).
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
