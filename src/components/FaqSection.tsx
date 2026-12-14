import React, { useState } from "react";
import { FAQ_ITEMS } from "../data/programmeData";
import { Plus, Minus } from "lucide-react";

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faqs"
      className="relative bg-[#F4F3EE] text-[#0B0B14] py-16 md:py-22 overflow-hidden"
    >
      <div className="mx-auto max-w-[1200px] px-5 md:px-10">
        <div data-reveal className="text-center max-w-2xl mx-auto">
          <div className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-[#3B31DE] mb-3">
            Quick answers
          </div>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl xl:text-[44px] tracking-tight text-[#0B0B14]">
            Questions, answered cleanly.
          </h2>
        </div>

        {/* Clean 2-Column Compact FAQ Grid */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-3 items-start">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className={`rounded-xl border transition-colors duration-200 bg-white ${
                  isOpen
                    ? "border-[#3B31DE]"
                    : "border-[#0B0B14]/12 hover:border-[#3B31DE]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-display font-bold text-sm sm:text-base text-[#0B0B14]">
                      {item.q}
                    </span>
                  </div>
                  <span
                    className={`shrink-0 transition-colors ${
                      isOpen ? "text-[#3B31DE]" : "text-[#5D5D6E]"
                    }`}
                  >
                    {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                  </span>
                </button>

                {isOpen && (
                  <div className="px-5 pb-4 pt-0 text-xs sm:text-sm text-[#2C2C38] leading-relaxed">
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
