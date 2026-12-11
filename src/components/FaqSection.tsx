import React, { useState } from "react";
import { FAQ_ITEMS } from "../data/programmeData";
import { Plus, Minus, HelpCircle } from "lucide-react";

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faqs"
      className="relative bg-white text-[#0B0B14] py-16 md:py-22 overflow-hidden"
    >
      <div className="mx-auto max-w-[1280px] px-5 md:px-10">
        <div data-reveal className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#F4F3EE] border border-[#0B0B14]/10 px-3.5 py-1 font-mono-tech text-xs font-semibold text-[#3B31DE] mb-3">
            <HelpCircle className="h-3.5 w-3.5" /> (09) · Quick Answers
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
                className={`rounded-[18px] border transition-all duration-200 ${
                  isOpen
                    ? "bg-[#F4F3EE] border-[#3B31DE] shadow-sm"
                    : "bg-white border-[#0B0B14]/12 hover:border-[#3B31DE]/50"
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono-tech text-xs font-bold text-[#3B31DE] shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="font-display font-bold text-sm sm:text-base text-[#0B0B14]">
                      {item.q}
                    </span>
                  </div>
                  <span
                    className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      isOpen ? "bg-[#3B31DE] text-white" : "bg-[#F4F3EE] text-[#0B0B14]"
                    }`}
                  >
                    {isOpen ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  </span>
                </button>

                {isOpen && (
                  <div className="px-5 pb-4 pt-0 pl-12 text-xs sm:text-sm text-[#0B0B14]/75 leading-relaxed">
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
