import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PayAndTerms } from "./PayAndTerms";

gsap.registerPlugin(ScrollTrigger);

const ELIGIBILITY_ITEMS = [
  "Interested 3rd-year students (Naval Arch & Ocean Eng.)",
  "Ideal cohort: 10–15 trainees",
  "Zero interviews or shortlisting",
  "Everyone starts on the same footing",
  "Merit decided on actual Month 1–2 work",
  "6-month remote training format",
];

export const EligibilityCertificateSection: React.FC = () => {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        const ppo = root.querySelector<HTMLElement>("[data-ppo]");
        if (ppo) {
          const o = { v: 0 };
          gsap.to(o, {
            v: 1200,
            duration: 1.4,
            ease: "power3.out",
            scrollTrigger: { trigger: ppo, start: "top 88%", toggleActions: "play none none none" },
            onUpdate: () => (ppo.textContent = Math.round(o.v).toLocaleString("en-US")),
          });
        }
        gsap.from("[data-note]", {
          y: 20,
          opacity: 0,
          duration: 0.6,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: "[data-notes]", start: "top 88%", toggleActions: "play none none none" },
        });

        gsap.from("[data-join-head] > *", {
          y: 16,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: "[data-join]", start: "top 82%", toggleActions: "play none none none" },
        });

        const items = gsap.utils.toArray<HTMLElement>("[data-elig]");
        gsap.from(items, {
          x: -16,
          opacity: 0,
          duration: 0.45,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: "[data-elig-list]", start: "top 85%", toggleActions: "play none none none" },
        });

        const stub = gsap.timeline({ scrollTrigger: { trigger: "[data-stub]", start: "top 90%", toggleActions: "play none none none" } });
        stub
          .from("[data-stub]", { y: 20, opacity: 0, duration: 0.6, ease: "power3.out", clearProps: "transform,opacity" })
          .from("[data-stub-cell]", { y: 10, opacity: 0, duration: 0.35, stagger: 0.08, clearProps: "transform,opacity" }, 0.25);
      }, root);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="eligibility" ref={rootRef} className="relative bg-white text-[#0B0B14] py-16 md:py-20 blueprint-grid-y overflow-hidden">
      <div className="relative mx-auto max-w-[1200px] px-5 md:px-10">
        {/* Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 blueprint-dashed-b">
          <div className="flex items-center gap-3">
            <span data-rule className="h-px w-8 bg-[#3B31DE]" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-[#5D5D6E]">Who can join · Pay</span>
          </div>
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.1em] text-[#5D5D6E]">
            Expected Start: Jan / Feb 2027
          </span>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* RIGHT: PPO, then the stipend calculator */}
          <div className="flex flex-col gap-5 lg:order-2 lg:col-span-5">
            <div className="relative overflow-hidden rounded-xl bg-[#0B0B14] text-white p-6 sm:p-7 border border-[#2A2A40]">
              <div className="relative">
                <div className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#B9B4FF]">
                  After Month 6
                </div>
                <h2 className="mt-2 font-display font-extrabold text-2xl sm:text-3xl leading-tight">
                  A full-time offer for the best.
                </h2>

                {/* PPO */}
                <div data-notes className="mt-5">
                  <div data-note className="relative overflow-hidden rounded-lg bg-[#3B31DE] p-4 sm:p-5">
                    <div className="font-mono-tech text-[11px] uppercase tracking-[0.12em] text-white/85">
                      Pre-Placement Offers
                    </div>
                    <div className="mt-2 font-display font-extrabold text-4xl text-white tabular-nums leading-none">
                      $<span data-ppo>1,200</span>
                      <span className="ml-1 text-base text-white/80">/month</span>
                    </div>
                    <p className="mt-2 text-[13px] text-white/85 leading-relaxed">
                      Standout performers at Month 6 may receive full-time PPOs.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <PayAndTerms part="calculator" />
          </div>

          {/* LEFT: who can join */}
          <div data-join className="lg:col-span-7 lg:order-1 rounded-xl bg-[#F4F3EE] border border-[#0B0B14]/12 p-6 sm:p-8 flex flex-col">
            <div data-join-head>
              <div className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3B31DE]">
                Who Can Join
              </div>
              <h2 className="mt-2 font-display font-extrabold text-2xl sm:text-3xl text-[#0B0B14] leading-tight">
                Show up curious. <span className="text-[#3B31DE]">Let your work speak.</span>
              </h2>
              <p className="mt-2 text-sm text-[#5D5D6E] leading-relaxed">
                No resume screening, no interviews. Interested third-year students join directly and earn selection through their Month 1–2 work.
              </p>
            </div>

            <ul data-elig-list className="mt-5 space-y-2">
              {ELIGIBILITY_ITEMS.map((item) => (
                <li key={item} data-elig className="flex items-center gap-3 rounded-lg border border-[#0B0B14]/10 bg-white px-4 py-2.5 text-[13.5px] font-medium text-[#0B0B14] leading-snug">
                  <span data-tickbg className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3B31DE]">
                    <svg viewBox="0 0 16 16" className="h-3 w-3" aria-hidden="true">
                      <path data-tick d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {/* Programme summary grid */}
            <div data-stub className="mt-6 overflow-hidden rounded-lg bg-[#0B0B14] text-white">
              <div className="grid grid-cols-3 divide-x divide-[#2A2A40]">
                <div data-stub-cell className="px-4 py-4">
                  <div className="font-mono-tech text-[11px] uppercase text-[#8A8AA0]">Duration</div>
                  <div className="mt-0.5 font-display font-extrabold text-lg">6 Months</div>
                </div>
                <div data-stub-cell className="px-4 py-4">
                  <div className="font-mono-tech text-[11px] uppercase text-[#8A8AA0]">Start</div>
                  <div className="mt-0.5 font-display font-extrabold text-lg">Jan / Feb 2027</div>
                </div>
                <div data-stub-cell className="px-4 py-4 bg-[#3B31DE]">
                  <div className="font-mono-tech text-[11px] uppercase text-white/85">Fee</div>
                  <div className="mt-0.5 font-display font-extrabold text-lg">Free (₹0)</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <PayAndTerms part="terms" />
      </div>
    </section>
  );
};
