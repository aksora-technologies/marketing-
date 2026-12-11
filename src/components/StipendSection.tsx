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
    accent: "bg-brand-cyan text-navy-950",
    border: "border-brand-cyan/40",
    details: [
      "Open to all enrolled trainees on the exact same footing.",
      "Flexible schedule across coursework and assigned tasks (data population & testing).",
      "At least one fixed daily time slot overlapping 10:30 AM – 7:30 PM IST.",
    ],
  },
  {
    stage: "Stage 02",
    when: "End of Month 2",
    title: "Performance-Based Selection",
    pay: "$600 One-Time",
    accent: "bg-brand-violet text-white",
    border: "border-brand-violet/40",
    details: [
      "Expected ~5 strongest performers—not a fixed limit; more can be paid if justified.",
      "Selected trainees receive a one-time $600 payment for the first two months.",
      "Students not selected at Month 2 can continue and become eligible later if performance improves.",
    ],
  },
  {
    stage: "Stage 03",
    when: "Months 3–6",
    title: "Paid Real-World Work",
    pay: "$300 / month",
    accent: "bg-brand-yellow text-navy-950",
    border: "border-brand-yellow/65",
    details: [
      "Full-time commitment of 40 hours/week (8 hrs/day, Mon–Fri; weekends off).",
      "Same working days and holidays as the ENTNT team while continuing coursework.",
      "Agreed reduced hours adjust proportionally on a pro-rata basis.",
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
      className="relative bg-[#F5F8FF] text-navy-900 py-14 md:py-20 overflow-hidden"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 blueprint-dashed-b">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs font-semibold text-brand-blue tracking-widest uppercase">
              [07] · Stipend &amp; Programme Terms
            </span>
            <span className="h-px w-8 bg-brand-blue/40" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-navy-900/60">
              100% Transparent Structure
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-navy-900/10 px-3 py-1 font-mono-tech text-[11px] font-medium text-navy-900">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Escrow / Department Security Option Available
          </span>
        </div>

        {/* Heading */}
        <div className="mt-7 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl xl:text-[44px] leading-[1.06] tracking-tight text-navy-900 max-w-2xl">
            Training for everyone.{" "}
            <span className="text-brand-blue">Pay for the strongest performance.</span>
          </h2>
          <p className="text-xs sm:text-sm text-navy-900/75 max-w-md leading-relaxed">
            No hidden footnotes. Every hour expectation, selection rule, and pro-rata formula is laid out upfront before you join.
          </p>
        </div>

        {/* Compact 3-Stage Payment Strip */}
        <div className="mt-7 grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          {STAGES.map((s, idx) => (
            <div key={s.stage} className="relative flex items-stretch">
              <article
                className={`w-full rounded-[20px] bg-white border p-5 shadow-2xs flex flex-col justify-between transition-all hover:shadow-md ${s.border}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-navy-900/55">
                      {s.stage} · {s.when}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[11px] font-bold ${s.accent}`}>
                      {s.pay}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display font-extrabold text-lg sm:text-xl text-navy-900 leading-snug">
                    {s.title}
                  </h3>

                  <ul className="mt-3 pt-3 border-t border-dashed border-navy-900/12 space-y-2">
                    {s.details.map((d) => (
                      <li key={d} className="flex items-start gap-2 text-xs sm:text-[13px] text-navy-900/80 leading-snug">
                        <CheckCircle2 className="h-3.5 w-3.5 text-brand-blue shrink-0 mt-0.5" />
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
                  <span className="h-6 w-6 rounded-full bg-white border border-navy-900/15 shadow-sm flex items-center justify-center text-brand-blue">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Compact Pro-Rata Calculator + Working Rules */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Interactive Calculator */}
          <div className="lg:col-span-7 rounded-[22px] bg-navy-950 text-white p-5 sm:p-6 shadow-xl border border-navy-800 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-dashed border-white/15">
                <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-brand-cyan">
                  <Calculator className="h-3.5 w-3.5" /> Interactive Pro-Rata Stipend Calculator
                </div>
                <div className="flex items-center gap-1.5">
                  {[20, 30, 40].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setWeeklyHours(preset)}
                      className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[11px] font-semibold transition-colors ${
                        weeklyHours === preset
                          ? "bg-brand-yellow text-navy-950"
                          : "bg-white/10 text-white/80 hover:bg-white/20"
                      }`}
                    >
                      {preset}h/wk
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-baseline justify-between gap-4">
                  <label htmlFor="hours-slider" className="text-xs sm:text-sm font-medium text-blue-100/85">
                    Agreed weekly commitment (Months 3–6, selected trainees):
                  </label>
                  <span className="font-display font-extrabold text-xl sm:text-2xl text-brand-yellow shrink-0">
                    {weeklyHours} hrs/week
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
                  className="mt-3 w-full accent-brand-yellow cursor-pointer"
                />

                <div className="mt-1.5 flex justify-between font-mono-tech text-[10px] text-blue-200/60">
                  <span>10h/wk</span>
                  <span>20h/wk</span>
                  <span>30h/wk ($225/mo)</span>
                  <span>40h/wk Full-Time ($300/mo)</span>
                </div>
              </div>
            </div>

            {/* Compact Formula Readout */}
            <div className="mt-4 rounded-xl bg-white/5 border border-white/15 p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
              <div className="sm:col-span-2">
                <div className="font-mono-tech text-[10px] uppercase tracking-wider text-brand-cyan">
                  Pro-Rata Calculation
                </div>
                <div className="mt-0.5 font-mono-tech text-xs sm:text-sm text-white">
                  $300 × ({weeklyHours} / 40) ={" "}
                  <strong className="text-brand-yellow text-base sm:text-lg">
                    ${monthlyStipend}/month
                  </strong>
                </div>
                <p className="mt-0.5 text-[11px] text-blue-100/70">
                  Plus $600 one-time Month-2 milestone = ${totalWithMilestone} across Months 1–6 (if selected at Month 2).
                </p>
              </div>
              <div className="rounded-lg bg-brand-blue/25 border border-brand-electric/40 px-3 py-2 text-center">
                <div className="font-mono-tech text-[9.5px] uppercase text-blue-100">
                  Daily Avg (Mon–Fri)
                </div>
                <div className="font-display font-extrabold text-lg text-white">
                  {(weeklyHours / 5).toFixed(1)} hrs/day
                </div>
              </div>
            </div>
          </div>

          {/* Working Hours & Commitments Card */}
          <div className="lg:col-span-5 rounded-[22px] bg-white border border-navy-900/12 p-5 sm:p-6 shadow-2xs flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-brand-blue">
                <Clock className="h-3.5 w-3.5" /> Working Hours &amp; Guarantees
              </div>
              <h3 className="mt-1.5 font-display font-bold text-lg text-navy-900">
                Schedule &amp; Flexibility Rules
              </h3>

              <ul className="mt-3 space-y-2 text-xs sm:text-[13px] text-navy-900/80 leading-snug">
                <li className="flex items-start gap-2">
                  <BadgeDollarSign className="h-3.5 w-3.5 text-brand-blue shrink-0 mt-0.5" />
                  <span>
                    <strong>Full-time baseline:</strong> 8 hrs/day, Mon–Fri (weekends off), overlapping ENTNT hours (<strong>10:30 AM – 7:30 PM IST</strong>).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Clock className="h-3.5 w-3.5 text-brand-cyan shrink-0 mt-0.5" />
                  <span>
                    <strong>Months 1–2 flexibility:</strong> Manage your own schedule, with one fixed daily slot overlapping 10:30 AM – 7:30 PM IST.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Sparkles className="h-3.5 w-3.5 text-brand-violet shrink-0 mt-0.5" />
                  <span>
                    <strong>Leave anytime, no penalty:</strong> No lock-in fees or exit penalties at any point.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Escrow / department deposit:</strong> Stipend can be secured in escrow or with the department before start, if agreed.
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-xl bg-brand-light border border-brand-blue/15 px-3.5 py-2.5 flex items-start gap-2 text-[11.5px] text-navy-900/80">
              <Info className="h-3.5 w-3.5 text-brand-blue shrink-0 mt-0.5" />
              <span>
                Note: ENTNT&apos;s regular internship for final-year students is separate (selected by interview and paid from day one).
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
