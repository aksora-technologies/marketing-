import React from "react";
import { WHY_SHIPPING_STATS } from "../data/programmeData";
import { Compass, ArrowRight, TrendingUp, Globe2, Anchor } from "lucide-react";

const CAREER_STEPS = [
  {
    step: "01",
    role: "PMS Administrator",
    detail: "Entry role in technical depts",
    highlight: false,
  },
  {
    step: "02",
    role: "Technical Department",
    detail: "Maintenance, spares & compliance",
    highlight: false,
  },
  {
    step: "03",
    role: "Technical Superintendent",
    detail: "Lead engineer for a fleet",
    highlight: true,
  },
];

export const WhyShippingSection: React.FC = () => {
  return (
    <section
      id="why-shipping"
      className="relative bg-[#F4F3EE] text-[#0B0B14] py-16 md:py-22 blueprint-grid-y overflow-hidden"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 blueprint-dashed-b">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs font-semibold text-[#3B31DE] tracking-widest uppercase">
              (01)
            </span>
            <span data-rule className="h-px w-8 bg-[#3B31DE]" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-[#0B0B14]/65">
              Why Shipping?
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#0B0B14]/10 px-3 py-1 font-mono-tech text-[11px] text-[#3B31DE] font-semibold">
            <Globe2 className="h-3.5 w-3.5" /> Naval Arch → Global Fleet Ops
          </span>
        </div>

        {/* Concise Student-Friendly Header with GSAP Kinetic Words + Scroll-Scrubbed Copy */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
          <div className="lg:col-span-7">
            <h2
              data-gsap-words
              className="font-display font-extrabold text-3xl sm:text-4xl xl:text-[46px] leading-[1.06] tracking-tight text-[#0B0B14]"
            >
              Shipbuilding is chapter one.{" "}
              <span className="text-[#3B31DE]">
                Ship management runs the next 25 years.
              </span>
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p
              data-scrub-words
              className="text-sm sm:text-base font-medium text-[#0B0B14] leading-relaxed"
            >
              Shore-based technical teams keep global vessels running, compliant, and efficient—opening high-impact engineering careers beyond sailing.
            </p>
          </div>
        </div>

        {/* 3 Sleek Bento Stat Cards (GSAP Counter on 312,000 + 3D Tilt Hover) */}
        <div data-bento-grid className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          {WHY_SHIPPING_STATS.map((stat, idx) => {
            const isDark = idx === 2;
            return (
              <article
                key={stat.value}
                data-bento-card
                data-tilt-card
                className={`rounded-[20px] border p-5 flex flex-col justify-between transition-transform duration-300 ${
                  isDark
                    ? "bg-[#0B0B14] text-white border-[#2A2A40] shadow-lg"
                    : "bg-white text-[#0B0B14] border-[#0B0B14]/10 shadow-2xs"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    {idx === 0 ? (
                      <div
                        data-count="312000"
                        className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight leading-none"
                      >
                        {stat.value}
                      </div>
                    ) : (
                      <div className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight leading-none">
                        {stat.value}
                      </div>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono-tech text-[10px] font-bold uppercase ${
                        isDark
                          ? "bg-[#B9B4FF] text-[#0B0B14]"
                          : "bg-[#3B31DE]/10 text-[#3B31DE]"
                      }`}
                    >
                      <TrendingUp className="h-3 w-3" /> 0{idx + 1}
                    </span>
                  </div>

                  <h3 className="mt-2.5 font-display font-bold text-sm sm:text-[15px] leading-snug">
                    {stat.label}
                  </h3>
                  <p
                    className={`mt-1.5 text-xs sm:text-[13px] leading-relaxed ${
                      isDark ? "text-[#B9B4FF]/80" : "text-[#0B0B14]/65"
                    }`}
                  >
                    {stat.detail}
                  </p>
                </div>

                <p
                  className={`mt-3 pt-2 border-t border-dashed font-mono-tech text-[10px] truncate ${
                    isDark
                      ? "border-[#2A2A40] text-[#8A8AA0]"
                      : "border-[#0B0B14]/10 text-[#8A8AA0]"
                  }`}
                >
                  Source: {stat.source}
                </p>
              </article>
            );
          })}
        </div>

        {/* Full-Width Shore-Based Career Strip */}
        <div
          data-reveal
          className="mt-5 rounded-[24px] bg-white border border-[#0B0B14]/10 p-5 sm:p-7 shadow-sm"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
            <div className="lg:col-span-5 space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#3B31DE]/10 px-3 py-1 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#3B31DE]">
                <Compass className="h-3.5 w-3.5" /> Shore-Based Track
              </div>

              <h3 className="font-display font-extrabold text-xl sm:text-2xl text-[#0B0B14]">
                Careers beyond onboard sailing
              </h3>

              <p className="text-xs sm:text-sm text-[#0B0B14]/70 leading-relaxed">
                PMS administration is the usual shore-side entry point into a ship manager&apos;s technical department—a core path few students know exists.
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {CAREER_STEPS.map((item) => (
                <div
                  key={item.step}
                  className={`rounded-2xl p-4 border flex flex-col justify-between ${
                    item.highlight
                      ? "bg-[#3B31DE] text-white border-[#3B31DE] shadow-lg"
                      : "bg-[#F4F3EE] text-[#0B0B14] border-[#0B0B14]/10"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        item.highlight
                          ? "bg-[#B9B4FF] text-[#0B0B14]"
                          : "bg-white text-[#3B31DE]"
                      }`}
                    >
                      STEP {item.step}
                    </span>
                    {item.highlight ? (
                      <Anchor className="h-4 w-4 text-[#B9B4FF]" />
                    ) : (
                      <ArrowRight className="h-3.5 w-3.5 text-[#3B31DE] hidden sm:block" />
                    )}
                  </div>

                  <div className="mt-2.5">
                    <div className="font-display font-bold text-sm sm:text-[15px] leading-snug">
                      {item.role}
                    </div>
                    <p
                      className={`mt-0.5 text-[11.5px] ${
                        item.highlight ? "text-[#B9B4FF]" : "text-[#0B0B14]/65"
                      }`}
                    >
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
