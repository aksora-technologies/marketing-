import React from "react";
import { Award, GraduationCap, Calendar, Users, Sparkles, CheckCircle2, Info } from "lucide-react";

const ELIGIBILITY_ITEMS = [
  "Interested 3rd-year students (Naval Arch & Ocean Eng.)",
  "Ideal cohort: 10–15 trainees",
  "Zero interviews or shortlisting",
  "Everyone starts on the same footing",
  "Merit decided on actual Month 1–2 work",
  "6-month remote format (6th semester)",
];

export const EligibilityCertificateSection: React.FC = () => {
  return (
    <section
      id="eligibility"
      className="relative bg-[#F4F3EE] text-[#0B0B14] py-16 md:py-22 blueprint-grid-y overflow-hidden"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 blueprint-dashed-b">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs font-semibold text-[#3B31DE] tracking-widest uppercase">
              (08)
            </span>
            <span data-rule className="h-px w-8 bg-[#3B31DE]" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-[#0B0B14]/65">
              Certificate &amp; Eligibility
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#0B0B14]/10 px-3 py-1 font-mono-tech text-[11px] font-semibold text-[#0B0B14]">
            <Calendar className="h-3.5 w-3.5 text-[#3B31DE]" /> Expected Start: Jan / Feb 2027
          </span>
        </div>

        <div data-bento-grid className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Certificate & Future Opportunities */}
          <div
            data-bento-card
            className="lg:col-span-6 rounded-[24px] bg-[#0B0B14] text-white p-6 sm:p-7 shadow-xl flex flex-col justify-between border border-[#2A2A40]"
          >
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#3B31DE]/25 border border-[#3B31DE] px-3 py-0.5 font-mono-tech text-[11px] text-[#B9B4FF]">
                <Award className="h-3.5 w-3.5" /> Completion &amp; Next Steps
              </div>

              <h2 className="mt-3.5 font-display font-extrabold text-2xl sm:text-3xl leading-tight">
                Certificates &amp; PPOs
              </h2>

              <div className="mt-5 space-y-3">
                <div className="rounded-xl bg-[#15152A] border border-[#2A2A40] p-4">
                  <div className="flex items-center gap-2 font-display font-bold text-base text-white">
                    <GraduationCap className="h-4 w-4 text-[#B9B4FF] shrink-0" />
                    ENTNT Completion Certificate
                  </div>
                  <p className="mt-1 text-xs sm:text-[13px] text-[#8A8AA0] leading-relaxed">
                    Awarded to every student who completes the full 6-month training programme.
                  </p>
                </div>

                <div className="rounded-xl bg-[#3B31DE] border border-[#3B31DE] p-4 shadow-lg">
                  <div className="flex items-center gap-2 font-display font-bold text-base text-white">
                    <Sparkles className="h-4 w-4 text-[#B9B4FF] shrink-0" />
                    $1,200/month Pre-Placement Offers
                  </div>
                  <p className="mt-1 text-xs sm:text-[13px] text-[#B9B4FF] leading-relaxed">
                    Standout performers at Month 6 may receive full-time PPOs at $1,200/month.
                  </p>
                </div>

                <div className="rounded-xl bg-[#15152A]/60 border border-dashed border-[#2A2A40] p-4">
                  <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[#B9B4FF]">
                    <Info className="h-3.5 w-3.5 shrink-0" />
                    IIT Madras Certificate Note
                  </div>
                  <p className="mt-1 text-xs text-[#8A8AA0] leading-relaxed">
                    ENTNT aims to collaborate toward an IIT Madras certificate for next year&apos;s cohort (subject to department/CODE agreement; not guaranteed for this first cohort).
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Who Can Apply */}
          <div
            data-bento-card
            className="lg:col-span-6 rounded-[24px] bg-white border border-[#0B0B14]/10 p-6 sm:p-7 flex flex-col justify-between shadow-sm"
          >
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#3B31DE]/10 px-3 py-0.5 font-mono-tech text-[11px] font-semibold text-[#3B31DE]">
                <Users className="h-3.5 w-3.5" /> Who Can Join?
              </div>

              <h2 className="mt-3.5 font-display font-extrabold text-2xl sm:text-3xl text-[#0B0B14] leading-tight">
                Show up curious.{" "}
                <span className="text-[#3B31DE]">Let your work speak.</span>
              </h2>

              <p className="mt-2 text-xs sm:text-sm text-[#0B0B14]/70 leading-relaxed">
                No resume screening or interviews—interested third-year students join directly and earn selection through real Month 1–2 output.
              </p>

              <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ELIGIBILITY_ITEMS.map((item) => (
                  <li
                    key={item}
                    className="rounded-xl bg-[#F4F3EE] border border-[#0B0B14]/8 px-3.5 py-2.5 flex items-start gap-2 text-xs sm:text-[13px] font-medium text-[#0B0B14] leading-snug"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#3B31DE] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 pt-4 border-t border-dashed border-[#0B0B14]/12 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#F4F3EE] px-3.5 py-2.5">
                <div className="font-mono-tech text-[10px] uppercase text-[#8A8AA0]">
                  Duration
                </div>
                <div className="font-display font-bold text-base sm:text-lg text-[#0B0B14]">
                  6 Months
                </div>
              </div>
              <div className="rounded-xl bg-[#F4F3EE] px-3.5 py-2.5">
                <div className="font-mono-tech text-[10px] uppercase text-[#8A8AA0]">
                  Start
                </div>
                <div className="font-display font-bold text-base sm:text-lg text-[#0B0B14]">
                  Jan / Feb 2027
                </div>
              </div>
              <div className="rounded-xl bg-[#3B31DE] px-3.5 py-2.5 text-white">
                <div className="font-mono-tech text-[10px] uppercase text-[#B9B4FF]">
                  Fee
                </div>
                <div className="font-display font-bold text-base sm:text-lg">
                  Free (₹0)
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
