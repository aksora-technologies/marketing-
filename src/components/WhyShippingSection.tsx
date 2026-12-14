import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Users } from "lucide-react";
import { WHY_SHIPPING_STATS } from "../data/programmeData";

gsap.registerPlugin(ScrollTrigger);

const [SEAFARERS, NA_SALARY, SUPT_PAY] = WHY_SHIPPING_STATS;

const LADDER = [
  { step: "01", role: "PMS Administrator", detail: "Entry role in technical depts" },
  { step: "02", role: "Technical Department", detail: "Maintenance, spares & compliance" },
  { step: "03", role: "Technical Superintendent", detail: "Lead engineer for a fleet" },
];

export const WhyShippingSection: React.FC = () => {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const reveal = (targets: string, trigger: string, vars: gsap.TweenVars = {}) =>
        gsap.from(targets, {
          y: 24,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.1,
          clearProps: "transform,opacity",
          scrollTrigger: { trigger, start: "top 80%", toggleActions: "play none none none" },
          ...vars,
        });

      reveal("[data-ws-head] > *", "[data-ws-head]");

      // A ship's life: chapter 1 is short, chapter 2 stretches out
      gsap.from("[data-ws-ch2]", {
        scaleX: 0,
        duration: 1.4,
        ease: "power2.inOut",
        scrollTrigger: { trigger: "[data-ws-life]", start: "top 82%", toggleActions: "play none none none" },
      });

      reveal("[data-ws-col]", "[data-ws-paths]", { stagger: 0.15 });

      // The ladder climbs one step at a time
      const steps = gsap.utils.toArray<HTMLElement>("[data-ws-step]");
      const tl = gsap.timeline({
        scrollTrigger: { trigger: "[data-ws-ladder]", start: "top 78%", toggleActions: "play none none none" },
      });
      tl.from("[data-ws-rail]", { scaleY: 0, duration: 1.2, ease: "power2.inOut" }, 0);
      steps.forEach((s, i) => {
        tl.from(s, { x: 18, opacity: 0, duration: 0.5, ease: "power3.out", clearProps: "transform,opacity" }, 0.2 + i * 0.35);
      });
      tl.from("[data-ws-pay]", { y: 10, opacity: 0, scale: 0.96, duration: 0.5, ease: "back.out(2)", clearProps: "transform,opacity" }, 1.3);

      reveal("[data-ws-context]", "[data-ws-context]");
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="why-shipping"
      ref={rootRef}
      aria-labelledby="ws-title"
      className="relative overflow-hidden bg-[#F4F3EE] py-20 text-[#0B0B14] md:py-28"
    >
      <div className="mx-auto max-w-[1100px] px-5 md:px-10">
        {/* 1. The one idea */}
        <div data-ws-head className="max-w-[760px]">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#3B31DE]">
            (01) · Why shipping?
          </div>
          <h2
            id="ws-title"
            className="mt-4 font-display text-[34px] font-extrabold leading-[1.06] tracking-tight sm:text-5xl"
          >
            Shipbuilding is chapter one.{" "}
            <span className="text-[#3B31DE]">Ship management runs the next 25 years.</span>
          </h2>
          <p className="mt-5 max-w-[620px] text-base leading-relaxed text-[#0B0B14]/65 sm:text-lg">
            Shore-based technical teams keep global vessels running, compliant, and efficient—opening
            high-impact engineering careers beyond sailing.
          </p>
        </div>

        {/* 2. A ship's life in one bar */}
        <div data-ws-life className="mt-10" aria-label="A ship's life: chapter 1 shipbuilding, chapter 2 ship management for the next 25 years">
          <div className="flex h-14 overflow-hidden rounded-2xl text-sm font-semibold">
            <div className="flex w-[16%] min-w-[92px] items-center justify-center bg-[#0B0B14]/10 px-2 text-center text-[#0B0B14]/70">
              Ch. 1 · Build
            </div>
            <div
              data-ws-ch2
              className="flex flex-1 origin-left items-center justify-between bg-[#3B31DE] px-4 text-white"
            >
              <span>Ch. 2 · Ship management<span className="sm:hidden"> · 25 yrs</span></span>
              <span className="hidden font-mono-tech text-xs text-white/80 sm:inline">next 25 years →</span>
            </div>
          </div>
        </div>

        {/* 3. Two paths for a naval architecture graduate */}
        <div data-ws-paths className="mt-12 grid gap-5 lg:grid-cols-2">
          {/* The path everyone knows */}
          <div data-ws-col className="rounded-[24px] border border-[#0B0B14]/10 bg-white p-6 sm:p-8">
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#0B0B14]/50">
              The path everyone knows
            </div>
            <h3 className="mt-2 font-display text-2xl font-bold">Shipbuilding</h3>
            <div className="mt-6 font-display text-5xl font-extrabold tracking-tight">{NA_SALARY.value}</div>
            <p className="mt-2 text-sm text-[#0B0B14]/70">{NA_SALARY.label}</p>
            <p className="mt-5 border-t border-[#0B0B14]/10 pt-4 text-sm leading-relaxed text-[#0B0B14]/60">
              {NA_SALARY.detail}
            </p>
          </div>

          {/* The path few know */}
          <div
            data-ws-col
            className="rounded-[24px] bg-[#0B0B14] p-6 text-white sm:p-8"
          >
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#FFD84D]">
              The path few students know
            </div>
            <h3 className="mt-2 font-display text-2xl font-bold">Shore-based ship management</h3>

            <ol data-ws-ladder className="relative mt-6 space-y-3 pl-7">
              <span
                data-ws-rail
                aria-hidden="true"
                className="absolute bottom-3 left-[9px] top-3 w-[2px] origin-top rounded-full bg-gradient-to-b from-[#B9B4FF] to-[#FFD84D]"
              />
              {LADDER.map((s, i) => (
                <li key={s.step} data-ws-step className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-7 top-1/2 h-5 w-5 -translate-y-1/2 rounded-full border-2 ${
                      i === LADDER.length - 1 ? "border-[#FFD84D] bg-[#FFD84D]" : "border-[#B9B4FF] bg-[#0B0B14]"
                    }`}
                  />
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-white/[0.06] px-4 py-3">
                    <div>
                      <div className="font-semibold leading-tight">{s.role}</div>
                      <div className="mt-0.5 text-xs text-white/55">{s.detail}</div>
                    </div>
                    <span className="font-mono-tech text-[10px] text-white/40">STEP {s.step}</span>
                  </div>
                </li>
              ))}
            </ol>

            <div data-ws-pay className="mt-5 rounded-xl border border-[#FFD84D]/30 bg-[#FFD84D]/10 px-4 py-3">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-3xl font-extrabold text-[#FFD84D]">{SUPT_PAY.value}</span>
                <ArrowRight className="h-4 w-4 -rotate-45 text-[#FFD84D]" aria-hidden="true" />
              </div>
              <p className="mt-1 text-sm text-white/75">{SUPT_PAY.label}</p>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-white/55">{SUPT_PAY.detail}</p>
          </div>
        </div>

        {/* 4. Context: India's place in shipping */}
        <div
          data-ws-context
          className="mt-5 flex flex-col gap-4 rounded-[24px] border border-[#0B0B14]/10 bg-white p-6 sm:flex-row sm:items-center sm:p-8"
        >
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#3B31DE]/10 text-[#3B31DE]">
            <Users className="h-6 w-6" />
          </span>
          <div className="sm:flex-1">
            <div className="flex flex-wrap items-baseline gap-x-3">
              <span className="font-display text-3xl font-extrabold tracking-tight">{SEAFARERS.value}</span>
              <span className="text-sm font-semibold">{SEAFARERS.label}</span>
            </div>
            <p className="mt-1 text-sm leading-relaxed text-[#0B0B14]/60">{SEAFARERS.detail}</p>
          </div>
        </div>

        <p className="mt-5 font-mono-tech text-[10px] leading-relaxed text-[#0B0B14]/45">
          Sources: {SEAFARERS.source} · {NA_SALARY.source} · {SUPT_PAY.source}
        </p>
      </div>
    </section>
  );
};
