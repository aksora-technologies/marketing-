import React, { useState } from "react";
import { FAQ_ITEMS } from "../data/programmeData";
import { Plus, Minus, HelpCircle } from "lucide-react";

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faqs"
      className="relative bg-[#F7F9FD] text-navy-900 py-20 md:py-28 overflow-hidden"
    >
      <div className="mx-auto max-w-[1120px] px-5 md:px-10">
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full bg-white border border-navy-900/10 px-3.5 py-1 font-mono-tech text-xs font-semibold text-brand-blue mb-4">
            <HelpCircle className="h-3.5 w-3.5" /> [09] · Frequently Asked Questions
          </div>
          <h2 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-navy-900">
            Clear answers, zero guesswork.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-navy-900/70">
            Everything you need to know about eligibility, hours, evaluation, stipends, and certificates.
          </p>
        </div>

        <div className="mt-12 space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className={`rounded-[20px] border transition-all duration-200 ${
                  isOpen
                    ? "bg-white border-brand-blue/40 shadow-md"
                    : "bg-white/80 border-navy-900/10 hover:border-navy-900/25"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-5 text-left flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="font-mono-tech text-xs font-bold text-brand-blue shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="font-display font-bold text-base sm:text-lg text-navy-900">
                      {item.q}
                    </span>
                  </div>
                  <span
                    className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      isOpen ? "bg-brand-blue text-white" : "bg-brand-light text-navy-900"
                    }`}
                  >
                    {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </span>
                </button>

                {isOpen && (
                  <div className="px-6 pb-5 pt-0 pl-14 text-sm sm:text-base text-navy-900/75 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
