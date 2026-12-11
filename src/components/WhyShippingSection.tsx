import React from "react";
import { WHY_SHIPPING_STATS } from "../data/programmeData";
import { Compass, ArrowRight, TrendingUp, Globe2, Anchor } from "lucide-react";

const CAREER_STEPS = [
  {
    step: "01",
    role: "PMS Administrator",
    detail: "Usual entry point into a ship manager's technical department",
    highlight: false,
  },
  {
    step: "02",
    role: "Technical Department",
    detail: "Fleet maintenance, spares, dry-docking & compliance",
    highlight: false,
  },
  {
    step: "03",
    role: "Technical Superintendent",
    detail: "Senior shore-based engineering lead for a group of vessels",
    highlight: true,
  },
];

export const WhyShippingSection: React.FC = () => {
  return (
    <section
      id="why-shipping"
      className="relative bg-white text-navy-900 py-16 md:py-24 blueprint-grid-y overflow-hidden"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Section Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 blueprint-dashed-b">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs font-semibold text-brand-blue tracking-widest uppercase">
              [01] · The Opportunity
            </span>
            <span className="h-px w-8 bg-brand-blue/40" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-navy-900/60">
              Why Shipping?
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-light px-3 py-1 font-mono-tech text-[11px] text-brand-blue">
            <Globe2 className="h-3.5 w-3.5" /> Naval Architecture → Global Fleet Operations
          </span>
        </div>

        {/* Full-Width Top Editorial Split */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end">
          <div className="lg:col-span-7">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl xl:text-[46px] leading-[1.08] tracking-tight text-navy-900">
              Trained for{" "}
              <span className="text-navy-900/45 line-through decoration-brand-coral/70 decoration-2">
                only shipbuilding
              </span>
              ?{" "}
              <span className="text-brand-blue">
                The global career engine is ship management.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base text-navy-900/75 leading-relaxed">
              Designing and building a hull is only chapter one. For the next{" "}
              <strong className="text-navy-900 font-semibold">25 years</strong> of a vessel&apos;s life,{" "}
              <strong className="text-navy-900 font-semibold">technical ship managers</strong>{" "}
              keep engines running, plan dry-dockings, track fuel and emissions, and pass strict port inspections.
            </p>
          </div>
        </div>

        {/* 3 Compact, Short-Height Stat Cards Across Full Width */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          {WHY_SHIPPING_STATS.map((stat, idx) => {
            const accentMap = {
              cyan: {
                bg: "bg-[#ECFEFF] border-brand-cyan/35",
                badge: "bg-brand-cyan text-navy-950",
              },
              yellow: {
                bg: "bg-[#FFFBEB] border-brand-yellow/60",
                badge: "bg-brand-yellow text-navy-950",
              },
              coral: {
                bg: "bg-[#FFF5F3] border-brand-coral/35",
                badge: "bg-brand-coral text-white",
              },
            }[stat.accent];

            return (
              <article
                key={stat.value}
                className={`rounded-[20px] border px-5 py-4 flex flex-col justify-between transition-transform duration-300 hover:-translate-y-0.5 ${accentMap.bg}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight leading-none text-navy-900">
                      {stat.value}
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold uppercase tracking-wider shrink-0 ${accentMap.badge}`}
                    >
                      <TrendingUp className="h-3 w-3" /> 0{idx + 1}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display font-bold text-sm sm:text-[15px] text-navy-900 leading-snug">
                    {stat.label}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-[13px] text-navy-900/75 leading-relaxed">
                    {stat.detail}
                  </p>
                </div>

                <p className="mt-3 pt-2 border-t border-dashed border-navy-900/15 font-mono-tech text-[10px] text-navy-900/55 truncate">
                  Source: {stat.source}
                </p>
              </article>
            );
          })}
        </div>

        {/* Full-Width Shore-Based Technical Careers Showcase */}
        <div className="mt-6 rounded-[26px] bg-gradient-to-br from-brand-light via-[#F5F9FF] to-white border border-brand-blue/20 p-6 sm:p-8 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-5 space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-brand-blue/20 px-3 py-1 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-brand-blue">
                <Compass className="h-3.5 w-3.5" /> Beyond Onboard Sailing
              </div>

              <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-navy-900 leading-tight">
                Shore-Based Technical Careers
              </h3>

              <p className="text-sm sm:text-[15px] text-navy-900/80 leading-relaxed">
                Shipping offers major engineering careers beyond working onboard ships. The usual entry point into a ship manager&apos;s technical department starts with shore-based{" "}
                <strong className="text-navy-900 font-semibold">
                  Planned Maintenance System (PMS) administration
                </strong>
                —a core pathway few engineering students know exists.
              </p>
            </div>

            {/* Right Full-Span Career Progression Track */}
            <div className="lg:col-span-7">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
                {CAREER_STEPS.map((item, i) => (
                  <div key={item.step} className="relative flex items-stretch">
                    <div
                      className={`w-full rounded-2xl p-4 border flex flex-col justify-between transition-all ${
                        item.highlight
                          ? "bg-navy-900 text-white border-navy-900 shadow-lg"
                          : "bg-white text-navy-900 border-navy-900/12 shadow-2xs"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-mono-tech text-[11px] font-bold px-2 py-0.5 rounded-md ${
                            item.highlight
                              ? "bg-brand-yellow text-navy-950"
                              : "bg-brand-light text-brand-blue"
                          }`}
                        >
                          STEP {item.step}
                        </span>
                        {item.highlight ? (
                          <Anchor className="h-4 w-4 text-brand-cyan" />
                        ) : (
                          <ArrowRight className="h-4 w-4 text-brand-blue/60 hidden sm:block" />
                        )}
                      </div>

                      <div className="mt-3">
                        <div className="font-display font-bold text-base leading-snug">
                          {item.role}
                        </div>
                        <p
                          className={`mt-1 text-xs leading-relaxed ${
                            item.highlight ? "text-blue-100/80" : "text-navy-900/65"
                          }`}
                        >
                          {item.detail}
                        </p>
                      </div>
                    </div>

                    {i < CAREER_STEPS.length - 1 && (
                      <div
                        aria-hidden="true"
                        className="flex sm:hidden justify-center w-full py-1 text-brand-blue"
                      >
                        <ArrowRight className="h-4 w-4 rotate-90" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
