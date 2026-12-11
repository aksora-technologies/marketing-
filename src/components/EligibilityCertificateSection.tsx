import React from "react";
import { Award, GraduationCap, Calendar, Users, Sparkles, CheckCircle2, Info } from "lucide-react";

const ELIGIBILITY_ITEMS = [
  "Interested 3rd-year students (Naval Architecture & Ocean Engineering)",
  "Ideal cohort size: 10–15 students",
  "No interviews, no shortlisting, no preparation required",
  "Everyone starts on the exact same footing",
  "Actual work & performance determines paid selection",
  "Six-month remote training (during 6th semester)",
];

export const EligibilityCertificateSection: React.FC = () => {
  return (
    <section
      id="eligibility"
      className="relative bg-white text-navy-900 py-14 md:py-20 blueprint-grid-y overflow-hidden"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 blueprint-dashed-b">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs font-semibold text-brand-blue tracking-widest uppercase">
              [08] · Certificate &amp; Eligibility
            </span>
            <span className="h-px w-8 bg-brand-blue/40" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-navy-900/60">
              Who Can Join &amp; What You Earn
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-yellow/25 px-3 py-1 font-mono-tech text-[11px] font-semibold text-navy-900">
            <Calendar className="h-3.5 w-3.5 text-navy-900" /> Expected Start: January or February 2027
          </span>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Certificate & Future Opportunities (Compact) */}
          <div className="lg:col-span-6 rounded-[24px] bg-navy-950 text-white p-6 sm:p-7 shadow-xl flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-brand-cyan/15 border border-brand-cyan/35 px-3 py-0.5 font-mono-tech text-[11px] text-brand-cyan">
                <Award className="h-3.5 w-3.5" /> Completion &amp; Next Steps
              </div>

              <h2 className="mt-3.5 font-display font-extrabold text-2xl sm:text-3xl leading-tight">
                Certificates &amp; Future Opportunities
              </h2>

              <div className="mt-5 space-y-3">
                <div className="rounded-xl bg-white/10 border border-white/15 p-4">
                  <div className="flex items-center gap-2 font-display font-bold text-base text-white">
                    <GraduationCap className="h-4 w-4 text-brand-cyan shrink-0" />
                    ENTNT Completion Certificate
                  </div>
                  <p className="mt-1.5 text-xs sm:text-[13px] text-blue-100/85 leading-relaxed">
                    Every student who completes the six-month programme receives an{" "}
                    <strong className="text-white">ENTNT certificate</strong> recognizing their ship-management training and practical exposure.
                  </p>
                </div>

                <div className="rounded-xl bg-brand-yellow/15 border border-brand-yellow/40 p-4">
                  <div className="flex items-center gap-2 font-display font-bold text-base text-brand-yellow">
                    <Sparkles className="h-4 w-4 shrink-0" />
                    $1,200/month Pre-Placement Offers
                  </div>
                  <p className="mt-1.5 text-xs sm:text-[13px] text-blue-50/90 leading-relaxed">
                    Strong performers at the end of the programme may receive{" "}
                    <strong className="text-white">pre-placement offers (PPO) at $1,200/month</strong>.
                  </p>
                </div>

                <div className="rounded-xl bg-white/5 border border-dashed border-white/25 p-4">
                  <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-blue-200">
                    <Info className="h-3.5 w-3.5 text-brand-coral shrink-0" />
                    Note on IIT Madras Certificate Route
                  </div>
                  <p className="mt-1.5 text-xs text-blue-100/80 leading-relaxed">
                    ENTNT would like to work with IIT Madras towards an{" "}
                    <strong className="text-white">IIT Madras certificate for next year&apos;s cohort</strong>{" "}
                    (through the department or CODE), subject to agreement with the university—it is not advertised as already guaranteed for this initial cohort.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Who Can Apply (Compact) */}
          <div className="lg:col-span-6 rounded-[24px] bg-[#EAF3FF] border border-brand-blue/15 p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-brand-blue/20 px-3 py-0.5 font-mono-tech text-[11px] font-semibold text-brand-blue">
                <Users className="h-3.5 w-3.5" /> Who Can Apply?
              </div>

              <h2 className="mt-3.5 font-display font-extrabold text-2xl sm:text-3xl text-navy-900 leading-tight">
                Show up curious.{" "}
                <span className="text-brand-blue">Let your actual work speak.</span>
              </h2>

              <p className="mt-2 text-xs sm:text-sm text-navy-900/75 leading-relaxed">
                Instead of filtering students out with a single interview, we welcome interested third-year students onto the platform and evaluate performance fairly over two months.
              </p>

              <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ELIGIBILITY_ITEMS.map((item) => (
                  <li
                    key={item}
                    className="rounded-xl bg-white border border-navy-900/10 px-3.5 py-3 flex items-start gap-2 text-xs sm:text-[13px] font-medium text-navy-900 shadow-2xs leading-snug"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-brand-blue shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 pt-4 border-t border-dashed border-navy-900/15 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-white/80 px-3.5 py-2.5 border border-navy-900/8">
                <div className="font-mono-tech text-[10px] uppercase text-navy-900/55">
                  Duration
                </div>
                <div className="font-display font-bold text-base sm:text-lg text-navy-900">
                  6 Months
                </div>
              </div>
              <div className="rounded-xl bg-white/80 px-3.5 py-2.5 border border-navy-900/8">
                <div className="font-mono-tech text-[10px] uppercase text-navy-900/55">
                  Expected Start
                </div>
                <div className="font-display font-bold text-base sm:text-lg text-navy-900">
                  Jan / Feb 2027
                </div>
              </div>
              <div className="rounded-xl bg-white/80 px-3.5 py-2.5 border border-navy-900/8">
                <div className="font-mono-tech text-[10px] uppercase text-navy-900/55">
                  Cost to Student
                </div>
                <div className="font-display font-bold text-base sm:text-lg text-brand-blue">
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
