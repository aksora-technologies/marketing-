import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SIX_MONTH_JOURNEY, MonthPhaseType } from "../data/programmeData";
import { Check, Clock, ShieldCheck } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

/* One restrained phase hierarchy using ENTNT neutral/blue palette. */
const PHASE: Record<MonthPhaseType, { dot: string; pill: string; label: string }> = {
  learning: { dot: "#3B31DE", pill: "border border-[#3B31DE]/35 bg-white text-[#3B31DE]", label: "Learn" },
  evaluation: { dot: "#0B0B14", pill: "border border-[#0B0B14]/25 bg-[#F4F3EE] text-[#0B0B14]", label: "Learn + evaluation" },
  paid: { dot: "#3B31DE", pill: "bg-[#3B31DE] text-white", label: "Paid work" },
  graduation: { dot: "#0B0B14", pill: "bg-[#0B0B14] text-white", label: "Finish" },
};

/* Cut paper tickets pinned to the timeline (from the programme's pay terms). */
type PayTicket = { amount: string; sub: string; bg: string; fold: string; ink: string; subInk: string; border?: string; tilt: number };
const PAY_BY_MONTH: Record<number, PayTicket> = {
  1: { amount: "Free", sub: "Months 1–2 · training & evaluation", bg: "#FFFFFF", fold: "#DDDCDA", ink: "#0B0B14", subInk: "text-[#5D5D6E]", border: "1px solid rgba(11,11,20,0.14)", tilt: 3 },
  3: { amount: "$300/mo", sub: "Months 3–6 stipend", bg: "#3B31DE", fold: "#1E1880", ink: "#FFFFFF", subInk: "text-white/85", tilt: -3 },
  6: { amount: "$1,200/mo", sub: "PPO · top performers", bg: "#B9B4FF", fold: "#8A8AA0", ink: "#0B0B14", subInk: "text-[#2C2C38]", tilt: 2.5 },
};
const GATE_TICKET: PayTicket = { amount: "$600", sub: "one-time · Month 2 evaluation", bg: "#0B0B14", fold: "#2A2A40", ink: "#FFFFFF", subInk: "text-[#B9B4FF]", tilt: -2.5 };

// Torn bottom edge: a zig-zag clip path
const TORN = `polygon(0 0, 100% 0, 100% 88%, ${Array.from({ length: 21 }, (_, i) => `${100 - i * 5}% ${i % 2 ? 100 : 88}%`).join(", ")})`;

const Ticket: React.FC<{ t: PayTicket; cornerBg?: string }> = ({ t, cornerBg = "#F4F3EE" }) => (
  <div data-sm-ticket className="relative w-[168px] shrink-0" style={{ transform: `rotate(${t.tilt}deg)` }}>
    {/* tape */}
    <span aria-hidden="true" className="absolute -top-2 left-1/2 z-10 h-4 w-12 -translate-x-1/2 rotate-[-4deg] bg-[#DDDCDA]" />
    <div
      className="relative px-4 pb-6 pt-4"
      style={{ background: t.bg, color: t.ink, border: t.border, clipPath: TORN }}
    >
      {/* solid folded corner */}
      <svg aria-hidden="true" viewBox="0 0 24 24" className="absolute right-0 top-0 h-6 w-6">
        <polygon points="0,0 24,0 24,24" fill={cornerBg} />
        <polygon points="0,0 24,24 0,24" fill={t.fold} />
      </svg>
      <div className="font-display text-2xl font-extrabold leading-none tracking-tight">{t.amount}</div>
      <div className={`mt-1.5 text-[11px] font-medium leading-snug ${t.subInk}`}>{t.sub}</div>
    </div>
  </div>
);

/* externalShip: the page-wide voyage ship sails down this rail, so the rail's own fill is hidden */
export const SixMonthJourney: React.FC<{ externalShip?: boolean }> = ({ externalShip = false }) => {
  const rootRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);

  /* Desktop: pack the zig-zag like a two-column masonry. Each month starts a
     short step below the previous one, but never before its own column is free,
     so neither side is left with a tall empty gap. */
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const GAP = 28;
    const STEP = 40;
    const mq = window.matchMedia("(min-width: 1024px)");
    let raf = 0;

    const layout = () => {
      const items = Array.from(list.children).filter(
        (el): el is HTMLElement => el instanceof HTMLElement && (el.hasAttribute("data-sm-row") || el.hasAttribute("data-sm-gate"))
      );
      if (!mq.matches) {
        items.forEach((el) => { el.style.marginTop = ""; el.style.marginBottom = ""; });
        list.style.paddingBottom = "";
        return;
      }
      const col = [-GAP, -GAP];
      const colGate = [true, true];
      let prevTop = -Infinity;
      let flowBottom = 0;
      let side = 0;
      items.forEach((el, k) => {
        el.style.marginBottom = "0px";
        const h = el.offsetHeight;
        let top: number;
        if (el.hasAttribute("data-sm-gate")) {
          top = Math.max(col[0], col[1]) + GAP;
          col[0] = col[1] = top + h;
          colGate[0] = colGate[1] = true;
          prevTop = -Infinity;
        } else {
          // A pay ticket sticks ~80px above its card: keep it clear of the card above it
          const lift = el.querySelector("[data-sm-card] [data-sm-ticket]") && !colGate[side] ? 56 : 0;
          top = k === 0 ? 0 : Math.max(col[side] + GAP + lift, prevTop + STEP);
          colGate[side] = false;
          col[side] = top + h;
          prevTop = top;
          side = 1 - side;
        }
        el.style.marginTop = `${top - flowBottom}px`;
        flowBottom = top + h;
      });
      list.style.paddingBottom = `${Math.max(0, Math.max(col[0], col[1]) - flowBottom)}px`;
    };
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        layout();
        ScrollTrigger.refresh();
      });
    };

    layout();
    const ro = new ResizeObserver(schedule);
    Array.from(list.children).forEach((el) => ro.observe(el));
    mq.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mq.removeEventListener("change", schedule);
    };
  }, []);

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

      // The rail fills as you read down the six months (skipped when page-wide ship draws the rail)
      if (!externalShip) {
        gsap.fromTo(
          "[data-sm-fill]",
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: { trigger: "[data-sm-list]", start: "top 60%", end: "bottom 60%", scrub: true },
          }
        );
      }

      // Each month fades in smoothly and its dot fills when it reaches the reading line
      gsap.utils.toArray<HTMLElement>("[data-sm-row]").forEach((row, i) => {
        gsap.from(row.querySelector("[data-sm-card]"), {
          x: i % 2 ? 28 : -28,
          opacity: 0,
          duration: 0.6,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: row, start: "top 82%", toggleActions: "play none none none" },
        });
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
        y: 18,
        opacity: 0,
        duration: 0.55,
        ease: "power3.out",
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: "[data-sm-gate]", start: "top 82%", toggleActions: "play none none none" },
      });
    });

    return () => mm.revert();
  }, [externalShip]);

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
            Your 6 months
          </div>
          <h2
            id="sm-title"
            className="mt-4 font-display text-[34px] font-extrabold leading-[1.06] tracking-tight sm:text-5xl"
          >
            Six months from beginner to <span className="text-[#3B31DE]">paid shipping talent.</span>
          </h2>
          <p className="mt-5 max-w-[640px] text-base leading-relaxed text-[#5D5D6E] sm:text-lg">
            Everyone starts equal in Month 1. Prove your skills in Months 1–2. Top performers unlock paid fleet work
            from Month 3, and everyone else can keep learning to the end.
          </p>

          {/* Structured timeline summary */}
          <ol className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-[#0B0B14]/12 py-3 text-xs font-medium text-[#2C2C38] sm:text-sm">
            <li><span className="font-semibold text-[#3B31DE]">Months 1–2</span> · Learn &amp; build foundation</li>
            <li aria-hidden="true" className="text-[#8A8AA0]">/</li>
            <li><span className="font-semibold text-[#0B0B14]">End of Month 2</span> · Performance evaluation</li>
            <li aria-hidden="true" className="text-[#8A8AA0]">/</li>
            <li><span className="font-semibold text-[#3B31DE]">Months 3–6</span> · Paid work</li>
            <li aria-hidden="true" className="text-[#8A8AA0]">/</li>
            <li><span className="font-semibold text-[#0B0B14]">Month 6</span> · Certificate &amp; PPO track</li>
          </ol>
        </div>

        {/* Month-by-month timeline */}
        <ol ref={listRef} data-sm-list className="relative mt-14 lg:mt-24">
          <span
            aria-hidden="true"
            className="absolute bottom-6 left-[19px] top-6 w-[2px] rounded-full bg-[#0B0B14]/15 lg:left-1/2 lg:-ml-px"
          />
          <span
            data-sm-fill
            aria-hidden="true"
            style={externalShip ? { visibility: "hidden" } : undefined}
            className="absolute bottom-6 left-[19px] top-6 w-[2px] origin-top rounded-full bg-[#3B31DE] lg:left-1/2 lg:-ml-px"
          />

          {SIX_MONTH_JOURNEY.map((m, idx) => {
            const ph = PHASE[m.phaseType];
            const onLeft = idx % 2 === 0;
            return (
              <React.Fragment key={m.code}>
                {/* Selection gate sits between Month 2 and Month 3 */}
                {m.month === 3 && (
                  <li data-sm-gate className="relative z-20 mb-10 pl-14 lg:mx-auto lg:max-w-[680px] lg:pl-0">
                    <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#0B0B14]/12 border-l-4 border-l-[#3B31DE] bg-white p-5 sm:flex-row sm:items-center">
                      <div className="flex flex-1 items-start gap-3">
                        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#3B31DE]" aria-hidden="true" />
                        <p className="text-sm leading-relaxed text-[#2C2C38]">
                          <strong className="text-[#0B0B14]">Merit selection:</strong> Paid slots at Month 2 depend on actual performance (not
                          guaranteed to all). Anyone not selected can keep learning free and qualify later.
                        </p>
                      </div>
                      <Ticket t={GATE_TICKET} cornerBg="#FFFFFF" />
                    </div>
                  </li>
                )}

                <li
                  data-sm-row
                  className="relative mb-10 grid grid-cols-[40px_1fr] gap-4 lg:grid-cols-[1fr_34px_1fr] lg:gap-0"
                >
                  {/* Centre column: dot on the rail */}
                  <div className="relative flex flex-col items-center pt-3 lg:col-start-2 lg:row-start-1">
                    <span
                      data-sm-dot
                      data-color={ph.dot}
                      className="relative z-10 h-4 w-4 rounded-full border-[3px] bg-[#F4F3EE]"
                      style={{ borderColor: ph.dot }}
                    />
                  </div>

                  {/* Card */}
                  <article
                    data-sm-card
                    className={`relative rounded-xl border border-[#0B0B14]/12 bg-white p-5 sm:p-7 lg:row-start-1 ${
                      onLeft ? "lg:col-start-1" : "lg:col-start-3"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5D5D6E] lg:hidden">
                          Month {String(m.month).padStart(2, "0")}
                        </span>
                        <span className={`rounded-md px-2.5 py-1 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.1em] ${ph.pill}`}>
                          {ph.label}
                        </span>
                        {m.milestoneBadge && (
                          <span className="rounded-md bg-[#0B0B14] px-2.5 py-1 font-mono-tech text-[11px] font-semibold uppercase tracking-[0.1em] text-[#B9B4FF]">
                            {m.milestoneBadge}
                          </span>
                        )}
                      </div>
                      {PAY_BY_MONTH[m.month] && (
                        <div className={`absolute -top-7 z-10 hidden sm:block lg:-top-20 ${onLeft ? "-right-4 lg:-left-8 lg:right-auto" : "-right-4 lg:-right-8"}`}>
                          <Ticket t={PAY_BY_MONTH[m.month]} />
                        </div>
                      )}
                    </div>
                    {PAY_BY_MONTH[m.month] && (
                      <div className="mt-4 sm:hidden">
                        <Ticket t={PAY_BY_MONTH[m.month]} />
                      </div>
                    )}
                    <h3 className="mt-4 font-display text-2xl font-bold leading-tight">{m.title}</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-[#5D5D6E]">{m.summary}</p>

                    <ul className="mt-5 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
                      {m.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2 text-sm leading-snug text-[#2C2C38]">
                          <Check className="mt-0.5 h-4 w-4 shrink-0" style={{ color: ph.dot }} aria-hidden="true" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>

                    {m.scheduleNote && (
                      <p className="mt-5 flex items-start gap-2 border-t border-[#0B0B14]/12 pt-4 text-xs leading-relaxed text-[#5D5D6E]">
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
