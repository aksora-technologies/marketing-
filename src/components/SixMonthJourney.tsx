import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SIX_MONTH_JOURNEY, MonthPhaseType } from "../data/programmeData";
import { Check, Clock, ShieldCheck } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

/* One colour per phase, so the six months read as three chapters at a glance. */
const PHASE: Record<MonthPhaseType, { dot: string; pill: string; label: string }> = {
  learning: { dot: "#3B31DE", pill: "bg-[#3B31DE]/10 text-[#3B31DE]", label: "Learn" },
  evaluation: { dot: "#7C3AED", pill: "bg-[#7C3AED]/10 text-[#7C3AED]", label: "Learn + evaluation" },
  paid: { dot: "#E0A800", pill: "bg-[#FFD84D]/40 text-[#6B5200]", label: "Paid work" },
  graduation: { dot: "#0B0B14", pill: "bg-[#0B0B14]/10 text-[#0B0B14]", label: "Finish" },
};

/* Stipend tickets pinned to the timeline (from the programme's pay terms). */
type PayTicket = { amount: string; sub: string; bg: string; tilt: number };
const PAY_BY_MONTH: Record<number, PayTicket> = {
  1: { amount: "Free", sub: "Months 1–2 · training & evaluation", bg: "#CFF3DF", tilt: 3 },
  3: { amount: "$300/mo", sub: "Months 3–6 stipend", bg: "#FFF3B0", tilt: -3 },
  6: { amount: "$1,200/mo", sub: "PPO · top performers", bg: "#E6E0FF", tilt: 2.5 },
};
const GATE_TICKET: PayTicket = { amount: "$600", sub: "one-time · Month 2 evaluation", bg: "#FFDCC8", tilt: -2.5 };

// Torn bottom edge: a zig-zag clip path
const TORN = `polygon(0 0, 100% 0, 100% 88%, ${Array.from({ length: 21 }, (_, i) => `${100 - i * 5}% ${i % 2 ? 100 : 88}%`).join(", ")})`;

const Ticket: React.FC<{ t: PayTicket }> = ({ t }) => (
  <div data-sm-ticket className="relative w-[168px] shrink-0" style={{ transform: `rotate(${t.tilt}deg)` }}>
    {/* tape */}
    <span aria-hidden="true" className="absolute -top-2 left-1/2 z-10 h-4 w-12 -translate-x-1/2 rotate-[-4deg] bg-white/70 shadow-sm" />
    <div
      className="relative px-4 pb-6 pt-4 shadow-[0_10px_18px_-10px_rgba(11,11,20,0.45)]"
      style={{ background: t.bg, clipPath: TORN }}
    >
      {/* folded corner */}
      <span
        aria-hidden="true"
        className="absolute right-0 top-0 h-6 w-6"
        style={{ background: "linear-gradient(225deg, #F4F3EE 50%, rgba(11,11,20,0.18) 50%)" }}
      />
      <div className="font-display text-2xl font-extrabold leading-none tracking-tight">{t.amount}</div>
      <div className="mt-1.5 text-[11px] font-medium leading-snug text-[#0B0B14]/65">{t.sub}</div>
    </div>
  </div>
);

/* externalShip: the page-wide voyage ship sails down this rail, so the rail's own fill is hidden */
export const SixMonthJourney: React.FC<{ externalShip?: boolean }> = ({ externalShip = false }) => {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-sm-head] > *", {
        y: 22,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.1,
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: "[data-sm-head]", start: "top 82%", toggleActions: "play none none none" },
      });

      // The rail fills as you read down the six months
      gsap.fromTo(
        "[data-sm-fill]",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: "[data-sm-list]", start: "top 60%", end: "bottom 60%", scrub: true },
        }
      );

      // Each month fades in and its dot fills when it reaches the reading line
      gsap.utils.toArray<HTMLElement>("[data-sm-row]").forEach((row, i) => {
        // Cards slide in from alternating sides: left, right, left…
        gsap.from(row.querySelector("[data-sm-card]"), {
          x: i % 2 ? 70 : -70,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: row, start: "top 82%", toggleActions: "play none none none" },
        });
        const ticket = row.querySelector("[data-sm-ticket]");
        if (ticket) {
          gsap.from(ticket, {
            y: -40,
            opacity: 0,
            duration: 0.6,
            delay: 0.35,
            ease: "back.out(1.8)",
            scrollTrigger: { trigger: row, start: "top 82%", toggleActions: "play none none none" },
          });
        }
        const dot = row.querySelector<HTMLElement>("[data-sm-dot]");
        if (dot) {
          gsap.fromTo(
            dot,
            { backgroundColor: "#F4F3EE", scale: 1 },
            {
              backgroundColor: dot.dataset.color,
              scale: 1.15,
              duration: 0.3,
              ease: "power2.out",
              scrollTrigger: { trigger: row, start: "top 60%", toggleActions: "play none none reverse" },
            }
          );
        }
      });

      gsap.from("[data-sm-gate]", {
        x: 70,
        opacity: 0,
        duration: 0.6,
        ease: "back.out(1.6)",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: "[data-sm-gate]", start: "top 82%", toggleActions: "play none none none" },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="six-month-journey"
      ref={rootRef}
      aria-labelledby="sm-title"
      className="relative overflow-x-clip bg-[#F4F3EE] py-20 text-[#0B0B14] md:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-5 md:px-10">
        {/* Header */}
        <div data-sm-head>
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#3B31DE]">
            (02) · Your 6 months
          </div>
          <h2
            id="sm-title"
            className="mt-4 font-display text-[34px] font-extrabold leading-[1.06] tracking-tight sm:text-5xl"
          >
            Six months from beginner to <span className="text-[#3B31DE]">paid shipping talent.</span>
          </h2>
          <p className="mt-5 max-w-[640px] text-base leading-relaxed text-[#0B0B14]/65 sm:text-lg">
            Everyone starts equal in Month 1. Prove your skills in Months 1–2—top performers unlock paid fleet work
            from Month 3, while all learners can continue to completion.
          </p>

          {/* The whole flow in one line */}
          <ol className="mt-8 flex flex-wrap items-center gap-2 text-sm font-semibold">
            <li className="rounded-full bg-[#3B31DE]/10 px-3.5 py-1.5 text-[#3B31DE]">Months 1–2 · Learn</li>
            <li aria-hidden="true" className="text-[#0B0B14]/30">→</li>
            <li className="rounded-full bg-[#7C3AED]/10 px-3.5 py-1.5 text-[#7C3AED]">End of Month 2 · Selection</li>
            <li aria-hidden="true" className="text-[#0B0B14]/30">→</li>
            <li className="rounded-full bg-[#FFD84D]/40 px-3.5 py-1.5 text-[#6B5200]">Months 3–6 · Paid work</li>
            <li aria-hidden="true" className="text-[#0B0B14]/30">→</li>
            <li className="rounded-full bg-[#0B0B14]/10 px-3.5 py-1.5">Month 6 · Certificate</li>
          </ol>
        </div>

        {/* Month-by-month timeline */}
        <ol data-sm-list className="relative mt-14">
          <span
            aria-hidden="true"
            className="absolute bottom-6 left-[19px] top-6 w-[2px] rounded-full bg-[#0B0B14]/10 lg:left-1/2 lg:-ml-px"
          />
          <span
            data-sm-fill
            aria-hidden="true"
            style={externalShip ? { visibility: "hidden" } : undefined}
            className="absolute bottom-6 left-[19px] top-6 w-[2px] origin-top rounded-full bg-gradient-to-b from-[#3B31DE] via-[#7C3AED] to-[#E0A800] lg:left-1/2 lg:-ml-px"
          />

          {SIX_MONTH_JOURNEY.map((m, idx) => {
            const ph = PHASE[m.phaseType];
            const onLeft = idx % 2 === 0;
            return (
              <React.Fragment key={m.code}>
                {/* Selection gate sits between Month 2 and Month 3 */}
                {m.month === 3 && (
                  <li data-sm-gate className="relative z-10 mb-10 pl-14 lg:mx-auto lg:max-w-[680px] lg:pl-0">
                    <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-[#7C3AED]/50 bg-[#EFEAF8] p-4 sm:flex-row sm:items-center sm:p-5">
                      <div className="flex flex-1 items-start gap-3">
                        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#7C3AED]" aria-hidden="true" />
                        <p className="text-sm leading-relaxed">
                          <strong>Merit selection:</strong> Paid slots at Month 2 depend on actual performance (not
                          guaranteed to all). Anyone not selected can keep learning free and qualify later.
                        </p>
                      </div>
                      <Ticket t={GATE_TICKET} />
                    </div>
                  </li>
                )}

                <li
                  data-sm-row
                  className={`relative mb-10 grid grid-cols-[40px_1fr] gap-4 lg:grid-cols-[1fr_34px_1fr] lg:gap-0 ${
                    idx > 0 && m.month !== 3 ? "lg:-mt-40" : ""
                  }`}
                >
                  {/* Centre column: dot on the rail + month number (desktop) */}
                  <div className="relative flex flex-col items-center pt-3 lg:col-start-2 lg:row-start-1">
                    <span
                      data-sm-dot
                      data-color={ph.dot}
                      className="relative z-10 h-4 w-4 rounded-full border-[3px] bg-[#F4F3EE]"
                      style={{ borderColor: ph.dot }}
                    />
                    <div className="relative z-10 mt-2 hidden bg-[#F4F3EE] py-1 text-center lg:block">
                      <div className="font-mono-tech text-[7.5px] uppercase text-[#0B0B14]/45">Mon</div>
                      <div className="font-display text-lg font-extrabold leading-none">{String(m.month).padStart(2, "0")}</div>
                    </div>
                  </div>

                  {/* Card */}
                  <article
                    data-sm-card
                    className={`relative rounded-[22px] border border-[#0B0B14]/10 bg-white p-5 sm:p-7 lg:row-start-1 ${
                      onLeft ? "lg:col-start-1" : "lg:col-start-3"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0B0B14]/55 lg:hidden">
                        Month {String(m.month).padStart(2, "0")}
                      </span>
                      <span className={`rounded-full px-2.5 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-[0.12em] ${ph.pill}`}>
                        {ph.label}
                      </span>
                      {m.milestoneBadge && (
                        <span className="rounded-full bg-[#0B0B14] px-2.5 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-[0.12em] text-[#FFD84D]">
                          {m.milestoneBadge}
                        </span>
                      )}
                    </div>
                    {PAY_BY_MONTH[m.month] && (
                      <div className={`absolute -top-7 z-10 hidden sm:block ${onLeft ? "-right-4 lg:-left-8 lg:right-auto" : "-right-4 lg:-right-8"}`}>
                        <Ticket t={PAY_BY_MONTH[m.month]} />
                      </div>
                    )}
                    </div>
                    {PAY_BY_MONTH[m.month] && (
                      <div className="mt-4 sm:hidden">
                        <Ticket t={PAY_BY_MONTH[m.month]} />
                      </div>
                    )}
                    <h3 className="mt-3 font-display text-2xl font-bold leading-tight">{m.title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-[#0B0B14]/65">{m.summary}</p>

                    <ul className="mt-5 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                      {m.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2 text-sm leading-snug">
                          <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: ph.dot }} aria-hidden="true" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>

                    {m.scheduleNote && (
                      <p className="mt-5 flex items-start gap-2 border-t border-[#0B0B14]/10 pt-4 text-xs leading-relaxed text-[#0B0B14]/55">
                        <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {m.scheduleNote}
                      </p>
                    )}
                  </article>
                </li>
              </React.Fragment>
            );
          })}
        </ol>
      </div>
    </section>
  );
};
