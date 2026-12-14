import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BadgeDollarSign, Calculator, Clock, ShieldCheck, Sparkles, CheckCircle2, Info, Coins, GraduationCap } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const GOLD = "#FFD84D";

type Tone = "free" | "gold" | "ink" | "lilac";

interface PayTicket {
  tone: Tone;
  stub: string; // when, printed on the tear-off stub
  stage: string;
  amount: number | null; // null = no number (free training)
  word?: string;
  suffix?: string;
  sub: string;
  title: string;
  details: string[];
  month: number; // 0-based month the rail coin "punches" this ticket
}

const TICKETS: PayTicket[] = [
  {
    tone: "free",
    stub: "M01–M02",
    stage: "Stage 01",
    amount: null,
    word: "Free",
    sub: "Months 1–2 · training & evaluation",
    title: "Training & Evaluation",
    details: [
      "Everyone starts on the exact same footing.",
      "Flexible hours across coursework & tasks.",
      "1 fixed daily overlap inside 10:30 AM – 7:30 PM IST.",
    ],
    month: 0,
  },
  {
    tone: "gold",
    stub: "END OF M02",
    stage: "Stage 02",
    amount: 600,
    sub: "one-time · Month 2 evaluation",
    title: "Merit Selection Gate",
    details: [
      "~5 strongest performers selected (not a fixed cap).",
      "One-time $600 payout for Months 1–2.",
      "Not selected yet? Keep learning free—qualify later.",
    ],
    month: 1,
  },
  {
    tone: "ink",
    stub: "M03–M06",
    stage: "Stage 03",
    amount: 300,
    suffix: "/mo",
    sub: "Months 3–6 stipend",
    title: "Paid Real Work",
    details: [
      "40 hrs/week full-time (8 hrs/day, Mon–Fri).",
      "Same team holidays while continuing coursework.",
      "Reduced hours adjust proportionally (pro-rata).",
    ],
    month: 2,
  },
  {
    tone: "lilac",
    stub: "AFTER M06",
    stage: "Next step",
    amount: 1200,
    suffix: "/mo",
    sub: "PPO · top performers",
    title: "Pre-Placement Offer",
    details: [
      "Standout performers at Month 6 may receive full-time PPOs at $1,200/month.",
      "Every finisher gets the ENTNT Completion Certificate.",
    ],
    month: 5,
  },
];

const TONE: Record<Tone, { face: string; text: string; sub: string; stub: string; perf: string; check: string; tilt: number; note: string; noteTilt: number }> = {
  free: {
    face: "bg-[#16162B] border border-dashed border-white/30",
    text: "text-white",
    sub: "text-white/60",
    stub: "text-white/55",
    perf: "border-white/25",
    check: "text-[#B9B4FF]",
    tilt: -2.5,
    note: "#CFF3DF",
    noteTilt: 2.5,
  },
  gold: {
    face: "bg-[#F7D964] border border-[#E2BD3E]",
    text: "text-[#0B0B14]",
    sub: "text-[#0B0B14]/70",
    stub: "text-[#0B0B14]/55",
    perf: "border-[#0B0B14]/25",
    check: "text-[#0B0B14]",
    tilt: 2,
    note: "#FFF3B0",
    noteTilt: -2,
  },
  ink: {
    face: "bg-[#0E0E17] border border-white/20",
    text: "text-white",
    sub: "text-white/65",
    stub: "text-white/45",
    perf: "border-white/20",
    check: "text-[#FFD84D]",
    tilt: -1.5,
    note: "#FFDCC8",
    noteTilt: 1.8,
  },
  lilac: {
    face: "bg-[#B9B4FF] border border-[#9B94FF]",
    text: "text-[#0B0B14]",
    sub: "text-[#0B0B14]/65",
    stub: "text-[#0B0B14]/50",
    perf: "border-[#0B0B14]/20",
    check: "text-[#3B31DE]",
    tilt: 2.5,
    note: "#D6E9FF",
    noteTilt: -2.2,
  },
};


const CoinBadge: React.FC = () => (
  <span data-coin className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#FFF1A8] via-[#FFD84D] to-[#B8860B] text-[#0B0B14] shadow-[0_4px_10px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.7)]">
    <Coins className="h-4.5 w-4.5" style={{ width: 18, height: 18 }} />
  </span>
);

export const StipendSection: React.FC = () => {
  const rootRef = useRef<HTMLElement>(null);
  const totalRef = useRef<HTMLSpanElement>(null);
  const totalObj = useRef({ v: 1500 });
  const [weeklyHours, setWeeklyHours] = useState<number>(30);

  const monthlyStipend = Math.round(300 * (weeklyHours / 40) * 100) / 100;
  const totalWithMilestone = Math.round((600 + monthlyStipend * 4) * 100) / 100;

  // Rolling total whenever hours change
  useEffect(() => {
    gsap.to(totalObj.current, {
      v: totalWithMilestone,
      duration: 0.7,
      ease: "power3.out",
      onUpdate: () => {
        if (totalRef.current) totalRef.current.textContent = `$${Math.round(totalObj.current.v).toLocaleString("en-US")}`;
      },
    });
  }, [totalWithMilestone]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        // ---- Tickets drop in with a bounce, numbers count up, then each sticky note slides out from behind ----
        const tickets = gsap.utils.toArray<HTMLElement>("[data-ticket]");
        const notes = gsap.utils.toArray<HTMLElement>("[data-note]");
        gsap.set(notes, { yPercent: -88, opacity: 0, rotation: 0 });
        const drop = gsap.timeline({ scrollTrigger: { trigger: "[data-tickets]", start: "top 82%", toggleActions: "play none none none" } });
        tickets.forEach((t, i) => {
          const tilt = Number(t.dataset.tilt || 0);
          drop.fromTo(t, { y: -220, opacity: 0, rotation: tilt - 16 }, { y: 0, opacity: 1, rotation: tilt, duration: 1.1, ease: "bounce.out" }, i * 0.16);
          const num = t.querySelector<HTMLElement>("[data-amount]");
          if (num) {
            const target = Number(num.dataset.amount);
            const o = { v: 0 };
            drop.to(o, { v: target, duration: 1.3, ease: "power2.out", onUpdate: () => (num.textContent = Math.round(o.v).toLocaleString("en-US")) }, i * 0.16 + 0.35);
          }
        });
        notes.forEach((n, i) => {
          const tilt = Number(n.dataset.tilt || 0);
          drop
            .to(n, { opacity: 1, duration: 0.01 }, 1.1 + i * 0.18)
            .to(n, { yPercent: 0, rotation: tilt, duration: 0.85, ease: "back.out(1.5)" }, 1.1 + i * 0.18)
            .fromTo(n.querySelectorAll("[data-note-li]"), { x: -10, opacity: 0 }, { x: 0, opacity: 1, duration: 0.35, stagger: 0.08, ease: "power2.out" }, 1.7 + i * 0.18);
        });
        // Hover a ticket: it lifts and its note gives a little tug
        tickets.forEach((t, i) => {
          const tilt = Number(t.dataset.tilt || 0);
          const n = notes[i];
          const nt = Number(n?.dataset.tilt || 0);
          t.parentElement?.addEventListener("pointerenter", () => {
            gsap.to(t, { rotation: 0, y: -8, scale: 1.02, duration: 0.4, ease: "power3.out", overwrite: "auto" });
            if (n) gsap.to(n, { y: 6, rotation: 0, duration: 0.4, ease: "power3.out", overwrite: "auto" });
          });
          t.parentElement?.addEventListener("pointerleave", () => {
            gsap.to(t, { rotation: tilt, y: 0, scale: 1, duration: 0.8, ease: "elastic.out(1,0.5)", overwrite: "auto" });
            if (n) gsap.to(n, { y: 0, rotation: nt, duration: 0.8, ease: "elastic.out(1,0.5)", overwrite: "auto" });
          });
        });
        gsap.to("[data-coin]", { rotationY: 360, duration: 3.2, ease: "none", repeat: -1, transformPerspective: 400, stagger: 0.5 });

        // ---- Calculator + terms ----
        gsap.from("[data-calc]", { y: 40, opacity: 0, duration: 0.8, ease: "power3.out", clearProps: "transform,opacity", scrollTrigger: { trigger: "[data-calc]", start: "top 88%", toggleActions: "play none none none" } });
        gsap.from("[data-term]", { x: 40, opacity: 0, duration: 0.6, stagger: 0.12, ease: "power3.out", clearProps: "transform,opacity", scrollTrigger: { trigger: "[data-terms]", start: "top 85%", toggleActions: "play none none none" } });
        gsap.to("[data-shield]", { scale: 1.12, duration: 1.2, repeat: -1, yoyo: true, ease: "sine.inOut" });

        gsap.utils.toArray<HTMLElement>("[data-dust]").forEach((d, i) => {
          gsap.fromTo(d, { y: 40, opacity: 0 }, { y: -140 - i * 14, opacity: 0.7, duration: 5 + (i % 4), ease: "sine.inOut", repeat: -1, delay: i * 0.5, yoyo: true });
        });
      }, root);
      return () => ctx.revert();
    });
    return () => {
      mm.revert();
    };
  }, []);

  const sliderPct = ((weeklyHours - 10) / 30) * 100;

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

        {/* Pay tickets, each with its sticky note tucked behind */}
        <div data-tickets className="mt-10 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-x-5 gap-y-8">
          {TICKETS.map((tk, i) => {
            const t = TONE[tk.tone];
            return (
              <div key={tk.title} className="relative flex flex-col">
                {/* TICKET */}
                <div
                  data-ticket
                  data-tilt={t.tilt}
                  className={`relative z-10 flex h-[180px] overflow-hidden rounded-[22px] shadow-[0_26px_50px_-22px_rgba(0,0,0,0.85)] ${t.face}`}
                  style={{ transform: `rotate(${t.tilt}deg)` }}
                >
                  <div className={`relative flex w-10 shrink-0 items-center justify-center border-r-2 border-dashed ${t.perf}`}>
                    <span className={`font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] [writing-mode:vertical-rl] rotate-180 ${t.stub}`}>{tk.stub}</span>
                    <span aria-hidden="true" className="absolute -right-[9px] -top-[9px] h-4 w-4 rounded-full bg-[#0B0B14]" />
                    <span aria-hidden="true" className="absolute -right-[9px] -bottom-[9px] h-4 w-4 rounded-full bg-[#0B0B14]" />
                  </div>
                  <div className="relative flex min-w-0 flex-1 flex-col justify-between p-5">
                    <div className="flex items-start justify-between">
                      {tk.amount === null ? (
                        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-dashed border-white/40 text-[#B9B4FF]">
                          <GraduationCap className="h-4 w-4" />
                        </span>
                      ) : (
                        <CoinBadge />
                      )}
                      <span className={`font-mono-tech text-[10px] font-semibold uppercase tracking-[0.16em] ${t.sub}`}>{tk.stage}</span>
                    </div>
                    <div>
                      <div className={`font-display font-extrabold leading-none tabular-nums whitespace-nowrap text-[40px] sm:text-[44px] ${t.text}`}>
                        {tk.amount === null ? (
                          tk.word
                        ) : (
                          <>
                            $<span data-amount={tk.amount}>{tk.amount.toLocaleString("en-US")}</span>
                            {tk.suffix && <span className="ml-0.5 text-[18px] font-bold">{tk.suffix}</span>}
                          </>
                        )}
                      </div>
                      <div className={`mt-2 text-[14px] ${t.sub}`}>{tk.sub}</div>
                    </div>
                  </div>
                </div>

                {/* STICKY NOTE: slides out from behind the ticket */}
                <div
                  data-note
                  data-tilt={t.noteTilt}
                  className="relative z-0 mx-3 -mt-5 rounded-[4px] px-4 pb-4 pt-8 text-[#0B0B14] shadow-[0_18px_30px_-16px_rgba(0,0,0,0.8)]"
                  style={{ background: t.note, transform: `rotate(${t.noteTilt}deg)` }}
                >
                  <span aria-hidden="true" className="absolute bottom-0 left-0 h-5 w-5" style={{ background: "linear-gradient(225deg, transparent 50%, rgba(11,11,20,0.14) 50%)" }} />
                  <div className="font-mono-tech text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#0B0B14]/55">{tk.stage} · {tk.stub}</div>
                  <h3 className="mt-1 font-display text-[17px] font-extrabold leading-tight">{tk.title}</h3>
                  <ul className="mt-2 space-y-1.5">
                    {tk.details.map((d) => (
                      <li key={d} data-note-li className="flex items-start gap-2 text-[12.5px] leading-snug text-[#0B0B14]/85">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B31DE]" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        {/* Calculator + terms */}
        <div className="mt-9 grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
          <div data-calc className="lg:col-span-5 rounded-[18px] border border-[#2A2A40] bg-[#15152A] p-4 flex flex-col justify-between gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[#FFD84D]">
                <Calculator className="h-3.5 w-3.5" /> Pro-Rata Stipend Calculator
              </div>
              <span className="font-mono-tech text-[10px] text-[#8A8AA0]">Months 3–6 · selected</span>
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-4">
                <label htmlFor="hours-slider" className="text-[12px] font-medium text-white/80">
                  Agreed weekly hours
                </label>
                <span className="font-display font-extrabold text-lg text-[#FFD84D] tabular-nums">
                  {weeklyHours} <span className="text-[11px] font-bold text-white/60">hrs/wk · ≈{(weeklyHours / 5).toFixed(1)}/day</span>
                </span>
              </div>
              <input
                id="hours-slider"
                type="range"
                min={10}
                max={40}
                step={2}
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(Number(e.target.value))}
                className="stipend-range mt-2 w-full cursor-pointer"
                style={{ background: `linear-gradient(to right, #FFD84D ${sliderPct}%, rgba(255,255,255,0.12) ${sliderPct}%)` }}
              />
              <div className="mt-1 flex justify-between font-mono-tech text-[9.5px] text-[#8A8AA0]">
                <span>10h</span>
                <span>20h</span>
                <span>30h</span>
                <span>40h</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-[#0B0B14] border border-[#2A2A40] px-3 py-2">
                <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#B9B4FF]">Monthly stipend</div>
                <div className="font-display text-xl font-extrabold text-white tabular-nums">${monthlyStipend}<span className="text-sm text-white/60">/mo</span></div>
                <div className="mt-0.5 font-mono-tech text-[10.5px] text-[#8A8AA0]">$300 × ({weeklyHours} / 40)</div>
              </div>
              <div className="rounded-xl bg-[#FFD84D] px-3 py-2 text-[#0B0B14]">
                <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-wider text-[#0B0B14]/70">
                  6-month earnings <Sparkles className="h-3 w-3" />
                </div>
                <div className="font-display text-xl font-extrabold tabular-nums">
                  <span ref={totalRef}>${totalWithMilestone.toLocaleString("en-US")}</span>
                </div>
                <div className="mt-0.5 font-mono-tech text-[10.5px] text-[#0B0B14]/70">$600 + 4 × ${monthlyStipend}</div>
              </div>
            </div>
          </div>

          <div data-terms className="lg:col-span-7 rounded-[18px] border border-[#2A2A40] bg-[#15152A] p-4 flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[#FFD84D]">
                <Clock className="h-3.5 w-3.5" /> Hours &amp; Commitments
              </div>
              <h3 className="mt-1 font-display font-bold text-base text-white">Fair, Flexible Terms</h3>
              <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { Icon: BadgeDollarSign, node: <><strong>Full-time:</strong> 8 hrs/day, Mon–Fri, overlapping <strong>10:30 AM – 7:30 PM IST</strong>.</> },
                  { Icon: Clock, node: <><strong>Months 1–2:</strong> Flexible coursework schedule with one fixed daily IST overlap slot.</> },
                  { Icon: Sparkles, node: <><strong>Exit anytime:</strong> Leave whenever you want with zero penalty.</> },
                  { Icon: ShieldCheck, node: <><strong>Escrow option:</strong> Stipends can be secured with the department/escrow upfront.</>, green: true },
                ].map(({ Icon, node, green }, i) => (
                  <li key={i} data-term className="flex items-start gap-2 rounded-lg border border-[#2A2A40] bg-[#0B0B14]/60 px-2.5 py-2 text-[11.5px] text-white/85 leading-snug">
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md ${green ? "bg-emerald-400/15 text-emerald-300" : "bg-[#FFD84D]/15 text-[#FFD84D]"}`}>
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span>{node}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg bg-[#0B0B14] border border-[#2A2A40] px-3 py-1.5 flex items-start gap-2 text-[10.5px] text-[#8A8AA0]">
              <Info className="h-3.5 w-3.5 text-[#B9B4FF] shrink-0 mt-0.5" />
              <span>Final-year internship track is separate (interview-based &amp; paid from day one).</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
