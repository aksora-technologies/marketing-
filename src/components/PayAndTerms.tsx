import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Calculator, Clock, Info, LogOut, ShieldCheck, Sun } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

/* Pro-rata calculator and working terms, rendered separately inside the Eligibility section. */
export const PayAndTerms: React.FC<{ part: "calculator" | "terms" }> = ({ part }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const totalRef = useRef<HTMLSpanElement>(null);
  const totalObj = useRef({ v: 1500 });
  const [weeklyHours, setWeeklyHours] = useState<number>(30);

  const monthlyStipend = Math.round(300 * (weeklyHours / 40) * 100) / 100;
  const totalWithMilestone = Math.round((600 + monthlyStipend * 4) * 100) / 100;
  const sliderPct = ((weeklyHours - 10) / 30) * 100;

  useEffect(() => {
    gsap.to(totalObj.current, {
      v: totalWithMilestone,
      duration: 0.6,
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
      gsap.from(root.querySelectorAll("[data-pt-card]"), {
        y: 30,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.12,
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: root, start: "top 82%", toggleActions: "play none none none" },
      });
    });
    return () => mm.revert();
  }, []);

  const terms = [
    { Icon: Sun, node: <><strong>Full-time:</strong> 8 hrs/day, Mon–Fri, overlapping 10:30 AM – 7:30 PM IST.</> },
    { Icon: Clock, node: <><strong>Months 1–2:</strong> Flexible coursework schedule with one fixed daily IST overlap slot.</> },
    { Icon: LogOut, node: <><strong>Exit anytime:</strong> Leave whenever you want with zero penalty.</> },
    { Icon: ShieldCheck, node: <><strong>Escrow option:</strong> Stipends can be secured with the department/escrow upfront.</> },
  ];

  if (part === "calculator") {
    return (
      <div id="stipend-terms" ref={rootRef} className="scroll-mt-24">
        {/* Calculator */}
        <div data-pt-card className="rounded-[22px] bg-[#0B0B14] p-6 text-white">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[#FFD84D]">
              <Calculator className="h-3.5 w-3.5" /> Pro-Rata Stipend Calculator
            </div>
            <span className="font-mono-tech text-[10px] text-white/45">Months 3–6 · selected</span>
          </div>

          <div className="mt-5 flex items-baseline justify-between gap-4">
            <label htmlFor="hours-slider" className="text-sm text-white/75">
              Agreed weekly hours
            </label>
            <span className="font-display text-lg font-extrabold tabular-nums text-[#FFD84D]">
              {weeklyHours}{" "}
              <span className="text-[11px] font-bold text-white/55">hrs/wk · ≈{(weeklyHours / 5).toFixed(1)}/day</span>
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
            className="stipend-range mt-3 w-full cursor-pointer"
            style={{ background: `linear-gradient(to right, #FFD84D ${sliderPct}%, rgba(255,255,255,0.12) ${sliderPct}%)` }}
          />
          <div className="mt-1 flex justify-between font-mono-tech text-[9.5px] text-white/40">
            <span>10h</span>
            <span>20h</span>
            <span>30h</span>
            <span>40h</span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-white/10 px-3 py-2.5">
              <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#B9B4FF]">Monthly stipend</div>
              <div className="font-display text-xl font-extrabold tabular-nums">
                ${monthlyStipend}
                <span className="text-sm text-white/55">/mo</span>
              </div>
              <div className="mt-0.5 font-mono-tech text-[10.5px] text-white/45">$300 × ({weeklyHours} / 40)</div>
            </div>
            <div className="rounded-xl bg-[#FFD84D] px-3 py-2.5 text-[#0B0B14]">
              <div className="font-mono-tech text-[10px] uppercase tracking-wider text-[#0B0B14]/70">6-month earnings</div>
              <div className="font-display text-xl font-extrabold tabular-nums">
                <span ref={totalRef}>${totalWithMilestone.toLocaleString("en-US")}</span>
              </div>
              <div className="mt-0.5 font-mono-tech text-[10.5px] text-[#0B0B14]/70">$600 + 4 × ${monthlyStipend}</div>
            </div>
          </div>
        </div>

      </div>
    );
  }

  return (
    <div ref={rootRef} className="mt-5">
        {/* Terms */}
        <div data-pt-card className="flex flex-col rounded-[22px] border border-[#0B0B14]/10 bg-white p-6">
          <div className="flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-wider text-[#3B31DE]">
            <Clock className="h-3.5 w-3.5" /> Hours &amp; Commitments
          </div>
          <h3 className="mt-1 font-display text-lg font-bold">Fair, Flexible Terms</h3>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {terms.map(({ Icon, node }, i) => (
              <li key={i} className="flex items-start gap-3 text-sm leading-snug text-[#0B0B14]/80">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#3B31DE]/10 text-[#3B31DE]">
                  <Icon className="h-4 w-4" />
                </span>
                <span>{node}</span>
              </li>
            ))}
          </ul>
          <p className="mt-auto flex items-start gap-2 border-t border-[#0B0B14]/10 pt-4 text-xs text-[#0B0B14]/55">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B31DE]" />
            Final-year internship track is separate (interview-based &amp; paid from day one).
          </p>
        </div>
    </div>
  );
};
