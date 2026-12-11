import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BadgeDollarSign, Calculator, Clock, ShieldCheck, Sparkles, CheckCircle2, Info, Lock, Unlock, Coins } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const GOLD = "#FFD84D";

const STAGES = [
  {
    stage: "Stage 01",
    when: "Months 1–2",
    title: "Training & Evaluation",
    pay: "Unpaid",
    kind: "unpaid" as const,
    details: [
      "Everyone starts on the exact same footing.",
      "Flexible hours across coursework & tasks.",
      "1 fixed daily overlap inside 10:30 AM – 7:30 PM IST.",
    ],
  },
  {
    stage: "Stage 02",
    when: "End of Month 2",
    title: "Merit Selection Gate",
    pay: "$600 One-Time",
    kind: "gate" as const,
    details: [
      "~5 strongest performers selected (not a fixed cap).",
      "One-time $600 payout for Months 1–2.",
      "Not selected yet? Keep learning free—qualify later.",
    ],
  },
  {
    stage: "Stage 03",
    when: "Months 3–6",
    title: "Paid Real Work",
    pay: "$300 / month",
    kind: "paid" as const,
    details: [
      "40 hrs/week full-time (8 hrs/day, Mon–Fri).",
      "Same team holidays while continuing coursework.",
      "Reduced hours adjust proportionally (pro-rata).",
    ],
  },
];

const MONTHS = ["M01", "M02", "M03", "M04", "M05", "M06"];

export const StipendSection: React.FC = () => {
  const rootRef = useRef<HTMLElement>(null);
  const totalRef = useRef<HTMLSpanElement>(null);
  const totalObj = useRef({ v: 1500 });
  const [weeklyHours, setWeeklyHours] = useState<number>(30);

  const monthlyStipend = Math.round(300 * (weeklyHours / 40) * 100) / 100;
  const fourMonthTotal = Math.round(monthlyStipend * 4 * 100) / 100;
  const totalWithMilestone = Math.round((600 + fourMonthTotal) * 100) / 100;

  // Rolling total + bar growth whenever hours change
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    gsap.to(totalObj.current, {
      v: totalWithMilestone,
      duration: 0.7,
      ease: "power3.out",
      onUpdate: () => {
        if (totalRef.current) totalRef.current.textContent = `$${Math.round(totalObj.current.v * 100) / 100}`;
      },
    });
  }, [weeklyHours, monthlyStipend, totalWithMilestone]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        // Pay rail: a gold coin travels the timeline as you scroll, igniting each month
        const rail = root.querySelector<HTMLElement>("[data-rail]");
        if (rail) {
          const months = gsap.utils.toArray<HTMLElement>("[data-month]");
          const nodes = gsap.utils.toArray<HTMLElement>("[data-node]");
          const chips = gsap.utils.toArray<HTMLElement>("[data-coin-drop]");
          gsap.set(chips, { opacity: 0.18, y: 10, scale: 0.85 });
          gsap.set(nodes, { opacity: 0.45, scale: 0.9 });
          gsap.from("[data-rail]", { y: 40, opacity: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: rail, start: "top 90%", once: true } });

          const burst = (host: HTMLElement) => {
            for (let i = 0; i < 16; i++) {
              const c = document.createElement("span");
              const sz = 7 + Math.random() * 7;
              c.className = "absolute left-1/2 top-1/2 block rounded-full";
              c.style.cssText = `width:${sz}px;height:${sz}px;background:radial-gradient(circle at 30% 30%,#FFF1A8,#FFD84D 60%,#C99A06);box-shadow:0 0 10px rgba(255,216,77,.8)`;
              host.appendChild(c);
              const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
              const dist = 50 + Math.random() * 90;
              gsap.fromTo(
                c,
                { x: 0, y: 0, opacity: 1, scale: 0.5 },
                { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist + 60, rotation: Math.random() * 540, opacity: 0, scale: 1, duration: 1.1 + Math.random() * 0.5, ease: "power2.out", onComplete: () => c.remove() }
              );
            }
          };

          const tl = gsap.timeline({
            scrollTrigger: { trigger: rail, start: "top 78%", end: "bottom 42%", scrub: 0.7 },
          });
          tl.fromTo("[data-rail-fill]", { width: "0%" }, { width: "83.34%", duration: 5, ease: "none" }, 0);
          months.forEach((m, i) => {
            const t = i; // one unit per month along the 5-unit line
            const node = nodes[i];
            const chip = chips[i];
            tl.fromTo(node, { opacity: 0.45, scale: 0.9 }, { opacity: 1, scale: 1.18, duration: 0.2, ease: "power2.out" }, t === 0 ? 0 : t - 0.1)
              .to(node, { scale: 1, duration: 0.25, ease: "back.out(3)" }, (t === 0 ? 0 : t - 0.1) + 0.2);
            if (chip) tl.fromTo(chip, { opacity: 0.18, y: 10, scale: 0.85 }, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: "back.out(2.4)" }, t === 0 ? 0.05 : t - 0.05);
          });
          // Gate: lock shakes, opens, coins burst (only when scrolling forward)
          tl.fromTo("[data-gate-lock]", { rotation: -12 }, { rotation: 12, duration: 0.05, repeat: 7, yoyo: true, ease: "none" }, 0.7)
            .add(() => {
              const lock = root.querySelector("[data-gate-lock]");
              const unlock = root.querySelector("[data-gate-unlock]");
              const open = (tl.scrollTrigger?.direction ?? 1) >= 0 && tl.time() >= 1.15;
              lock?.classList.toggle("hidden", open);
              unlock?.classList.toggle("hidden", !open);
              if (open && (tl.scrollTrigger?.direction ?? 1) === 1) {
                const host = root.querySelector<HTMLElement>("[data-burst-host]");
                if (host) burst(host);
              }
            }, 1.15);
          tl.to({}, { duration: 0.3 });

          // idle: the travelling coin spins, shimmer slides along the line
          gsap.to("[data-traveler]", { rotationY: 360, duration: 1.6, ease: "none", repeat: -1, transformPerspective: 300 });
          gsap.to("[data-shimmer]", { xPercent: 400, duration: 2.6, ease: "power1.inOut", repeat: -1, repeatDelay: 0.8 });
        }

        // Stage cards
        gsap.from("[data-stagecard]", {
          y: 50,
          opacity: 0,
          rotateY: -28,
          transformPerspective: 900,
          duration: 0.9,
          stagger: 0.16,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-stages]", start: "top 85%", once: true },
        });
        gsap.to("[data-pulse]", { boxShadow: "0 0 0 10px rgba(255,216,77,0)", duration: 1.6, repeat: -1, ease: "power1.out" });

        // Calculator + terms entrance
        gsap.from("[data-calc]", { y: 40, opacity: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: "[data-calc]", start: "top 88%", once: true } });
        gsap.from("[data-term]", {
          x: 40,
          opacity: 0,
          duration: 0.6,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: { trigger: "[data-terms]", start: "top 85%", once: true },
        });
        gsap.to("[data-shield]", { scale: 1.12, duration: 1.2, repeat: -1, yoyo: true, ease: "sine.inOut" });

        // Floating gold dust
        gsap.utils.toArray<HTMLElement>("[data-dust]").forEach((d, i) => {
          gsap.fromTo(
            d,
            { y: 40, opacity: 0 },
            { y: -140 - i * 14, opacity: 0.7, duration: 5 + (i % 4), ease: "sine.inOut", repeat: -1, delay: i * 0.5, yoyo: true }
          );
        });
      }, root);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, []);

  const barH = (m: number) => {
    if (m < 1) return 0;
    if (m === 1) return 120; // $600 one-time (scale max)
    return (monthlyStipend / 600) * 120;
  };

  return (
    <section id="stipend-terms" ref={rootRef} className="relative bg-[#0B0B14] text-white py-12 md:py-16 overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute -top-32 right-0 h-[420px] w-[520px] rounded-full bg-[#FFD84D]/10 blur-[110px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-24 h-[420px] w-[520px] rounded-full bg-[#3B31DE]/30 blur-[120px]" />
      {Array.from({ length: 10 }).map((_, i) => (
        <span
          key={i}
          data-dust
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 h-1.5 w-1.5 rounded-full bg-[#FFD84D] opacity-0 shadow-[0_0_10px_2px_rgba(255,216,77,0.6)]"
          style={{ left: `${6 + i * 9.5}%` }}
        />
      ))}

      <div className="relative mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 blueprint-dashed-dark-b">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs font-semibold text-[#FFD84D] tracking-widest uppercase">(07)</span>
            <span data-rule className="h-px w-8 bg-[#FFD84D]" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-[#8A8AA0]">Stipend &amp; Terms</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#15152A] border border-[#2A2A40] px-3 py-1 font-mono-tech text-[11px] font-medium text-[#B9B4FF]">
            <ShieldCheck data-shield className="h-3.5 w-3.5 text-emerald-400" /> Escrow / Dept Deposit Option
          </span>
        </div>

        {/* Heading */}
        <div className="mt-7 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <h2 data-gsap-words className="font-display font-extrabold text-3xl sm:text-4xl xl:text-[46px] leading-[1.06] tracking-tight max-w-2xl">
            Training for everyone.{" "}
            <span className="rounded-xl px-2 text-[#0B0B14]" style={{ background: GOLD }}>
              Pay for strong performance.
            </span>
          </h2>
          <p data-scrub-words className="text-xs sm:text-sm text-white/90 max-w-md leading-relaxed">
            Zero hidden footnotes—clear pay milestones, working hours, and pro-rata math upfront.
          </p>
        </div>

        {/* Pay rail */}
        <div data-rail className="relative mt-9 rounded-[24px] border border-[#2A2A40] bg-[#12122A]/80 px-4 sm:px-6 pt-7 pb-5">
          <div className="relative grid grid-cols-6 gap-2 sm:gap-3">
            <div aria-hidden="true" className="absolute left-[8.33%] right-[8.33%] top-[22px] h-[3px] overflow-hidden rounded-full bg-white/12">
              <span data-shimmer className="absolute inset-y-0 left-0 w-1/5 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent" />
            </div>
            <div aria-hidden="true" className="absolute left-[8.33%] right-[8.33%] top-[22px] h-[3px]">
              <div data-rail-fill className="relative h-full rounded-full bg-gradient-to-r from-[#3B31DE] via-[#7C6CFF] to-[#FFD84D] shadow-[0_0_14px_rgba(255,216,77,0.55)]" style={{ width: "0%" }}>
                <span data-traveler className="absolute -right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-br from-[#FFF1A8] to-[#C99A06] text-[#0B0B14] shadow-[0_0_18px_4px_rgba(255,216,77,0.8)]">
                  <Coins className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
            <div data-burst-host aria-hidden="true" className="pointer-events-none absolute left-[25%] top-[22px] z-30 h-0 w-0" />
            {MONTHS.map((m, i) => {
              const paid = i >= 2;
              const gate = i === 1;
              return (
                <div key={m} data-month className="relative flex flex-col items-center">
                  <div
                    data-node
                    className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-full border-2 font-mono-tech text-[11px] font-bold ${
                      paid
                        ? "border-[#FFD84D] bg-[#FFD84D] text-[#0B0B14] shadow-[0_0_24px_rgba(255,216,77,0.45)]"
                        : "border-[#3B31DE] bg-[#15152A] text-[#B9B4FF]"
                    }`}
                    {...(i === 2 ? { "data-pulse": "" } : {})}
                  >
                    {m}
                  </div>
                  <div className="mt-2.5 flex h-[54px] flex-col items-center justify-start text-center">
                    {gate ? (
                      <>
                        <span data-coin-drop className="inline-flex items-center gap-1 rounded-full bg-[#FFD84D] px-2 py-0.5 font-mono-tech text-[10px] font-extrabold text-[#0B0B14]">
                          <Coins className="h-3 w-3" /> $600
                        </span>
                        <span className="mt-1 text-[10px] text-[#8A8AA0] leading-tight">one-time · end of M2</span>
                      </>
                    ) : paid ? (
                      <>
                        <span data-coin-drop className="inline-flex items-center gap-1 rounded-full border border-[#FFD84D]/60 bg-[#FFD84D]/10 px-2 py-0.5 font-mono-tech text-[10px] font-bold text-[#FFD84D]">
                          $300/mo
                        </span>
                        <span className="mt-1 text-[10px] text-[#8A8AA0] leading-tight">paid real work</span>
                      </>
                    ) : (
                      <>
                        <span className="inline-flex items-center rounded-full border border-dashed border-white/20 px-2 py-0.5 font-mono-tech text-[10px] text-[#8A8AA0]">unpaid</span>
                        <span className="mt-1 text-[10px] text-[#8A8AA0] leading-tight">training</span>
                      </>
                    )}
                  </div>
                  {gate && (
                    <span className="absolute -right-[18px] sm:-right-[26px] top-[7px] z-20 flex h-7 w-7 items-center justify-center rounded-full bg-[#0B0B14] border-2 border-[#FFD84D] text-[#FFD84D]">
                      <Lock data-gate-lock className="h-3.5 w-3.5" />
                      <Unlock data-gate-unlock className="hidden h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 3 stage cards */}
        <div data-stages className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          {STAGES.map((s) => {
            const paid = s.kind === "paid";
            return (
              <article
                key={s.stage}
                data-stagecard
                className={`relative flex flex-col overflow-hidden rounded-[20px] border p-5 ${
                  paid
                    ? "border-[#FFD84D]/50 bg-gradient-to-br from-[#2B2562] via-[#1E1880] to-[#14124A] shadow-[0_24px_60px_-24px_rgba(255,216,77,0.35)]"
                    : "border-[#2A2A40] bg-[#15152A]"
                }`}
              >
                {paid && <span aria-hidden="true" className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#FFD84D]/25 blur-2xl" />}
                <div className="relative flex flex-wrap items-center justify-between gap-2">
                  <span className={`font-mono-tech text-[11px] font-semibold uppercase tracking-wider ${paid ? "text-[#FFD84D]" : "text-[#8A8AA0]"}`}>
                    {s.stage} · {s.when}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[11px] font-extrabold ${
                      paid
                        ? "bg-[#FFD84D] text-[#0B0B14]"
                        : s.kind === "gate"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                          : "bg-[#0B0B14] text-[#B9B4FF] border border-[#2A2A40]"
                    }`}
                  >
                    {s.pay}
                  </span>
                </div>
                <h3 className="relative mt-3 font-display font-extrabold text-xl leading-snug">{s.title}</h3>
                <ul className={`relative mt-3 space-y-2 border-t border-dashed pt-3 ${paid ? "border-white/20" : "border-[#2A2A40]"}`}>
                  {s.details.map((d) => (
                    <li key={d} className="flex items-start gap-2 text-[13px] leading-snug text-white/90">
                      <CheckCircle2 className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${paid ? "text-[#FFD84D]" : "text-[#B9B4FF]"}`} />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        {/* Calculator + terms */}
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div data-calc className="lg:col-span-7 rounded-[22px] border border-[#2A2A40] bg-[#15152A] p-5 sm:p-6 flex flex-col">
            <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-dashed border-[#2A2A40]">
              <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[#FFD84D]">
                <Calculator className="h-3.5 w-3.5" /> Pro-Rata Stipend Calculator
              </div>
              <div className="flex items-center gap-1.5">
                {[20, 30, 40].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setWeeklyHours(preset)}
                    className={`rounded-full px-2.5 py-0.5 font-mono-tech text-[11px] font-semibold transition-colors ${
                      weeklyHours === preset ? "bg-[#FFD84D] text-[#0B0B14]" : "bg-[#0B0B14] text-white/80 hover:bg-[#3B31DE]"
                    }`}
                  >
                    {preset}h/wk
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-5 gap-5">
              <div className="sm:col-span-3">
                <div className="flex items-baseline justify-between gap-4">
                  <label htmlFor="hours-slider" className="text-xs sm:text-[13px] font-medium text-[#8A8AA0]">
                    Agreed weekly hours (Months 3–6, selected trainees):
                  </label>
                  <span className="font-display font-extrabold text-xl sm:text-2xl text-[#FFD84D] shrink-0 tabular-nums">{weeklyHours} hrs/wk</span>
                </div>
                <input
                  id="hours-slider"
                  type="range"
                  min={10}
                  max={40}
                  step={2}
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(Number(e.target.value))}
                  className="mt-3 w-full cursor-pointer accent-[#FFD84D]"
                />
                <div className="mt-1.5 flex justify-between font-mono-tech text-[10px] text-[#8A8AA0]">
                  <span>10h/wk</span>
                  <span>20h/wk</span>
                  <span>30h/wk ($225/mo)</span>
                  <span>40h/wk ($300/mo)</span>
                </div>

                <div className="mt-4 rounded-xl bg-[#0B0B14] border border-[#2A2A40] p-3.5 grid grid-cols-3 gap-3 items-center">
                  <div className="col-span-2">
                    <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#B9B4FF]">Pro-Rata Math</div>
                    <div className="mt-0.5 font-mono-tech text-xs sm:text-sm text-white">
                      $300 × ({weeklyHours} / 40) = <strong className="text-[#FFD84D] text-base sm:text-lg">${monthlyStipend}/mo</strong>
                    </div>
                    <p className="mt-0.5 text-[11px] text-[#8A8AA0]">+${600} Month-2 reward = ${totalWithMilestone} over 6 months.</p>
                  </div>
                  <div className="rounded-lg bg-[#3B31DE]/25 border border-[#3B31DE] px-2 py-2 text-center">
                    <div className="font-mono-tech text-[9.5px] uppercase text-[#B9B4FF]">Mon–Fri Avg</div>
                    <div className="font-display font-extrabold text-base text-white leading-tight">{(weeklyHours / 5).toFixed(1)} hrs/day</div>
                  </div>
                </div>
              </div>

              {/* Earnings tower */}
              <div className="sm:col-span-2 rounded-xl border border-[#2A2A40] bg-[#0B0B14] p-3.5 flex flex-col">
                <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-wider text-[#8A8AA0]">
                  <span>6-month earnings</span>
                  <Sparkles className="h-3 w-3 text-[#FFD84D]" />
                </div>
                <div className="mt-1 font-display font-extrabold text-3xl text-[#FFD84D] tabular-nums leading-none">
                  <span ref={totalRef}>${totalWithMilestone}</span>
                </div>
                <div className="mt-3 flex h-[132px] items-end gap-1.5">
                  {MONTHS.map((m, i) => (
                    <div key={m} className="flex flex-1 flex-col items-center justify-end gap-1">
                      <div
                        data-paybar={i >= 2 ? 1 : 0}
                        className="w-full rounded-t-md transition-[height] duration-500 ease-out"
                        style={{
                          height: i < 1 ? 6 : barH(i),
                          background:
                            i < 1
                              ? "repeating-linear-gradient(45deg, rgba(255,255,255,0.12) 0 4px, transparent 4px 8px)"
                              : i === 1
                                ? "linear-gradient(to top, #E0A800, #FFD84D)"
                                : "linear-gradient(to top, #7C73FF, #FFD84D)",
                          minHeight: 6,
                        }}
                      />
                      <span className="font-mono-tech text-[8.5px] text-[#8A8AA0]">{m}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-1 flex justify-between font-mono-tech text-[8.5px] text-[#8A8AA0]">
                  <span>M2: $600 one-time</span>
                  <span>M3–M6: ${monthlyStipend}/mo</span>
                </div>
              </div>
            </div>
          </div>

          <div data-terms className="lg:col-span-5 rounded-[22px] border border-[#2A2A40] bg-[#15152A] p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[#FFD84D]">
                <Clock className="h-3.5 w-3.5" /> Hours &amp; Commitments
              </div>
              <h3 className="mt-1.5 font-display font-bold text-xl text-white">Fair, Flexible Terms</h3>
              <ul className="mt-3 space-y-2.5">
                {[
                  { Icon: BadgeDollarSign, node: <><strong>Full-time:</strong> 8 hrs/day, Mon–Fri, overlapping <strong>10:30 AM – 7:30 PM IST</strong>.</> },
                  { Icon: Clock, node: <><strong>Months 1–2:</strong> Flexible coursework schedule with one fixed daily IST overlap slot.</> },
                  { Icon: Sparkles, node: <><strong>Exit anytime:</strong> Leave whenever you want with zero penalty.</> },
                  { Icon: ShieldCheck, node: <><strong>Escrow option:</strong> Stipends can be secured with the department/escrow upfront.</>, green: true },
                ].map(({ Icon, node, green }, i) => (
                  <li key={i} data-term className="flex items-start gap-3 rounded-xl border border-[#2A2A40] bg-[#0B0B14]/60 px-3 py-2.5 text-[12.5px] text-white/85 leading-snug">
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${green ? "bg-emerald-400/15 text-emerald-300" : "bg-[#FFD84D]/15 text-[#FFD84D]"}`}>
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span>{node}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-[#0B0B14] border border-[#2A2A40] px-3.5 py-2.5 flex items-start gap-2 text-[11px] text-[#8A8AA0]">
              <Info className="h-3.5 w-3.5 text-[#B9B4FF] shrink-0 mt-0.5" />
              <span>Final-year internship track is separate (interview-based &amp; paid from day one).</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
