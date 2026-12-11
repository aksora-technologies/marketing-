import React from "react";
import { ArrowRight, Mail, Compass } from "lucide-react";
import { NAV_ITEMS, PROGRAMME_CONFIG } from "../data/programmeData";

interface FinalCtaFooterProps {
  onOpenApplyModal: () => void;
}

export const FinalCtaFooter: React.FC<FinalCtaFooterProps> = ({ onOpenApplyModal }) => {
  return (
    <footer className="relative bg-[#0B0B14] text-white overflow-hidden">
      {/* Final Conversion Hero Banner */}
      <div className="relative mx-auto max-w-[1440px] px-5 md:px-10 pt-16 pb-12">
        <div
          data-reveal
          className="relative rounded-[28px] overflow-hidden border border-[#2A2A40] bg-[#15152A] p-8 sm:p-12 md:p-14 shadow-2xl"
        >
          <img
            src="/images/maritime-port.jpg"
            alt="Modern deep-sea container port terminal at blue hour"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-25"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(95deg, #0B0B14 35%, rgba(11,11,20,0.88) 65%, rgba(59,49,222,0.35) 100%)",
            }}
          />

          <div className="relative z-10 max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#B9B4FF]/35 bg-[#3B31DE]/25 px-3.5 py-1 font-mono-tech text-xs text-[#B9B4FF]">
              <Compass className="h-3.5 w-3.5" /> ENTNT × IIT Madras · Proposed Cohort 2027
            </div>

            <h2
              data-gsap-words
              className="font-display font-extrabold text-3xl sm:text-5xl leading-[1.05] tracking-tight text-white"
            >
              Your Next Big Opportunity{" "}
              <span className="text-[#B9B4FF]">Could Start Here.</span>
            </h2>

            <p className="text-sm sm:text-base text-[#8A8AA0] leading-relaxed">
              Explore shipping. Learn from real fleets. Connect engineering with global maritime operations.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a
                href="#six-month-journey"
                className="viewfinder-pill roll-btn bg-[#3B31DE] text-white font-semibold text-sm sm:text-base hover:bg-[#5249F5] shadow-xl shadow-[#3B31DE]/35"
              >
                <span className="roll-track">
                  <span className="roll-primary">
                    Explore the Programme <ArrowRight className="h-4 w-4" />
                  </span>
                  <span className="roll-secondary" aria-hidden="true">
                    Explore the Programme <ArrowRight className="h-4 w-4" />
                  </span>
                </span>
              </a>

              <button
                type="button"
                onClick={onOpenApplyModal}
                className="viewfinder-pill roll-btn border border-[#2A2A40] bg-[#0B0B14]/75 text-white font-semibold text-sm sm:text-base hover:border-[#B9B4FF]"
              >
                <span className="roll-track">
                  <span className="roll-primary">
                    <Mail className="h-4 w-4 text-[#B9B4FF]" /> Contact Programme Team
                  </span>
                  <span className="roll-secondary" aria-hidden="true">
                    <Mail className="h-4 w-4 text-[#B9B4FF]" /> Contact Programme Team
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Architectural Dashed Footer */}
      <div className="border-t border-dashed border-[#2A2A40]">
        <div className="mx-auto max-w-[1440px] px-5 md:px-10 py-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-5 space-y-2.5">
            <img
              src="/entntlogo.svg"
              alt="ENTNT"
              className="h-7 w-auto brightness-0 invert"
            />
            <p className="text-xs text-[#8A8AA0] max-w-md leading-relaxed">
              ENTNT Shipping &amp; Ship Management Training Programme — proposed for 3rd-year Naval Architecture &amp; Ocean Engineering students at IIT Madras.
            </p>
          </div>

          <div className="md:col-span-7 flex flex-wrap md:justify-end gap-x-6 gap-y-2 text-xs font-mono-tech text-[#8A8AA0]">
            {NAV_ITEMS.map((item) => (
              <a key={item.href} href={item.href} className="hover:text-[#B9B4FF] transition-colors">
                {item.label}
              </a>
            ))}
          </div>
        </div>

        <div className="border-t border-dashed border-[#2A2A40]">
          <div className="mx-auto max-w-[1440px] px-5 md:px-10 py-4 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono-tech text-[#8A8AA0]">
            <span>© {new Date().getFullYear()} ENTNT · Remote Teams Made Easy · Member of MARTECMA</span>
            <span>
              Start window: {PROGRAMME_CONFIG.cohortWindow} · {PROGRAMME_CONFIG.contactEmail}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
