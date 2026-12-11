import React from "react";
import { ArrowRight, Mail, Compass } from "lucide-react";
import { NAV_ITEMS, PROGRAMME_CONFIG } from "../data/programmeData";

interface FinalCtaFooterProps {
  onOpenApplyModal: () => void;
}

export const FinalCtaFooter: React.FC<FinalCtaFooterProps> = ({ onOpenApplyModal }) => {
  return (
    <footer className="relative bg-navy-950 text-white overflow-hidden">
      {/* Final Conversion Hero Banner */}
      <div className="relative mx-auto max-w-[1440px] px-5 md:px-10 pt-20 pb-16">
        <div className="relative rounded-[32px] overflow-hidden border border-white/15 bg-navy-900 p-8 sm:p-14 md:p-16 shadow-2xl">
          <img
            src="/images/maritime-port.jpg"
            alt="Modern deep-sea container port terminal at blue hour"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/90 to-navy-900/70"
          />

          <div className="relative z-10 max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-cyan/40 bg-brand-cyan/15 px-3.5 py-1 font-mono-tech text-xs text-brand-cyan">
              <Compass className="h-3.5 w-3.5" /> ENTNT × IIT Madras · Proposed Cohort 2027
            </div>

            <h2 className="font-display font-extrabold text-3xl sm:text-5xl leading-[1.06] tracking-tight text-white">
              Your Next Big Opportunity{" "}
              <span className="text-brand-yellow">Could Start Here.</span>
            </h2>

            <p className="text-base sm:text-lg text-blue-100/85 leading-relaxed">
              Explore shipping. Learn from industry experience. Build skills that connect engineering with the real world.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#six-month-journey"
                className="viewfinder-pill roll-btn bg-brand-blue text-white font-semibold text-sm sm:text-base hover:bg-brand-electric shadow-xl shadow-brand-blue/30"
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
                className="viewfinder-pill roll-btn border border-white/25 bg-white/10 text-white font-semibold text-sm sm:text-base hover:bg-white/20"
              >
                <span className="roll-track">
                  <span className="roll-primary">
                    <Mail className="h-4 w-4 text-brand-yellow" /> Contact the Programme Team
                  </span>
                  <span className="roll-secondary" aria-hidden="true">
                    <Mail className="h-4 w-4 text-brand-yellow" /> Contact the Programme Team
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Architectural Dashed Footer */}
      <div className="border-t border-dashed border-white/15">
        <div className="mx-auto max-w-[1440px] px-5 md:px-10 py-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-5 space-y-3">
            <img
              src="/entntlogo.svg"
              alt="ENTNT"
              className="h-8 w-auto brightness-0 invert"
            />
            <p className="text-xs sm:text-sm text-blue-200/70 max-w-md leading-relaxed">
              ENTNT Shipping &amp; Ship Management Training Programme — proposed for third-year Naval Architecture &amp; Ocean Engineering students at IIT Madras.
            </p>
          </div>

          <div className="md:col-span-7 flex flex-wrap md:justify-end gap-x-6 gap-y-2 text-xs font-mono-tech text-blue-200/75">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="hover:text-white transition-colors"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>

        <div className="border-t border-dashed border-white/10">
          <div className="mx-auto max-w-[1440px] px-5 md:px-10 py-5 flex flex-wrap items-center justify-between gap-3 text-[11px] font-mono-tech text-blue-200/55">
            <span>© {new Date().getFullYear()} ENTNT · Remote Teams Made Easy · Member of MARTECMA</span>
            <span>
              Start window: {PROGRAMME_CONFIG.cohortWindow} · Contact: {PROGRAMME_CONFIG.contactEmail}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
