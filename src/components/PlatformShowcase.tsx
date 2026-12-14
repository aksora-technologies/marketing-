import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Bot, Check, Languages, PauseCircle, PlayCircle, RotateCcw, X } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

/* How one lesson runs, in four plain steps. */
const STEPS = [
  { icon: PlayCircle, k: "Watch", t: "A short narrated episode", d: "5–20 min, captioned, illustrated scene by scene." },
  { icon: PauseCircle, k: "Pause", t: "The video stops itself", d: "At a checkpoint you must answer before it continues." },
  { icon: Bot, k: "Re-explain", t: "The AI tutor steps in", d: "A miss opens a fresh explanation, not the same line again." },
  { icon: RotateCcw, k: "Continue", t: "Progress is saved", d: "The episode resumes; the topic counts toward 291." },
];

/* A real checkpoint from the "Shipping in One Hour" episode. */
const QUESTION = "Who maintains the Planned Maintenance System (PMS) and runs the vessel day to day?";
const OPTIONS = [
  { id: "A", label: "The Port State Control officer at each harbor", state: "idle" as const },
  { id: "B", label: "The Ship Manager's technical team & onboard engineers", state: "right" as const },
  { id: "C", label: "The Charterer who rents the vessel for cargo", state: "wrong" as const },
];
const TUTOR_REPLY =
  "Let's look at it another way: the charterer pays to move cargo from A to B (like renting a delivery fleet), while the ship manager keeps the engine room, crew, and Planned Maintenance System compliant.";

const STATS = [
  { n: "05", l: "Sections" },
  { n: "26", l: "Parts" },
  { n: "291", l: "Topics" },
];

export const PlatformShowcase: React.FC<{ tint?: string }> = ({ tint }) => {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-lw-head] > *", {
        y: 22,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.1,
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: "[data-lw-head]", start: "top 82%", toggleActions: "play none none none" },
      });

      gsap.from("[data-lw-step]", {
        x: -18,
        opacity: 0,
        duration: 0.6,
        ease: "power3.out",
        stagger: 0.12,
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: "[data-lw-steps]", start: "top 78%", toggleActions: "play none none none" },
      });

      // The example plays out once: wrong pick → tutor re-explains → right answer
      const tl = gsap.timeline({
        scrollTrigger: { trigger: "[data-lw-example]", start: "top 72%", toggleActions: "play none none none" },
      });
      tl.from("[data-lw-example]", { y: 30, opacity: 0, duration: 0.7, ease: "power3.out", clearProps: "transform,opacity" })
        .from("[data-lw-mark='wrong']", { scale: 0, duration: 0.3, ease: "back.out(2)" }, 0.9)
        .from("[data-lw-tutor]", { height: 0, opacity: 0, duration: 0.6, ease: "power2.out", clearProps: "height,opacity" }, 1.3)
        .from("[data-lw-mark='right']", { scale: 0, duration: 0.3, ease: "back.out(2)" }, 2.4)
        .from("[data-lw-resume]", { opacity: 0, y: 6, duration: 0.4 }, 2.7);
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="learning-platform"
      ref={rootRef}
      aria-labelledby="lw-title"
      className="relative -mt-px bg-[#F4F3EE] py-20 text-[#0B0B14] md:py-24"
      style={tint ? { background: tint } : undefined}
    >
      <div className="mx-auto max-w-[1200px] px-5 md:px-10">
        {/* Header */}
        <div data-lw-head className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#3B31DE]">
              (03) · How learning works
            </div>
            <h2
              id="lw-title"
              className="mt-4 font-display text-[34px] font-extrabold leading-[1.06] tracking-tight sm:text-5xl"
            >
              A private tutor, <span className="text-[#3B31DE]">not a passive lecture.</span>
            </h2>
          </div>
          <dl className="flex gap-6">
            {STATS.map((s) => (
              <div key={s.l}>
                <dt className="sr-only">{s.l}</dt>
                <dd>
                  <div className="font-display text-3xl font-extrabold leading-none">{s.n}</div>
                  <div className="mt-1 text-xs text-[#0B0B14]/55">{s.l}</div>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: the four steps */}
          <div className="lg:col-span-5">
            <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#0B0B14]/45">
              How one lesson runs
            </div>
            <ol data-lw-steps className="mt-4 space-y-3">
              {STEPS.map((s, i) => {
                const Icon = s.icon;
                return (
                  <li key={s.k} data-lw-step className="flex gap-4 rounded-2xl bg-white p-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#3B31DE]/10 text-[#3B31DE]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono-tech text-[10px] text-[#0B0B14]/40">0{i + 1}</span>
                        <span className="font-semibold">{s.t}</span>
                      </div>
                      <p className="mt-0.5 text-sm leading-snug text-[#0B0B14]/60">{s.d}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Right: one real checkpoint, played out */}
          <div className="lg:col-span-7">
            <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#0B0B14]/45">
              Example checkpoint · Shipping in One Hour
            </div>
            <div data-lw-example className="mt-4 overflow-hidden rounded-[24px] bg-[#0B0B14] p-6 text-white sm:p-7">
              <div className="flex items-center gap-3">
                <PauseCircle className="h-5 w-5 text-[#B9B4FF]" aria-hidden="true" />
                <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#B9B4FF]">
                  Video paused · Checkpoint
                </span>
                <div className="ml-auto h-1 w-24 overflow-hidden rounded-full bg-white/10 sm:w-40">
                  <div className="h-full w-[58%] rounded-full bg-[#B9B4FF]" />
                </div>
              </div>

              <p className="mt-5 font-display text-lg font-bold leading-snug sm:text-xl">{QUESTION}</p>

              <ul className="mt-5 space-y-2">
                {OPTIONS.map((o) => (
                  <li
                    key={o.id}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm ${
                      o.state === "right"
                        ? "border-[#B9B4FF]/60 bg-[#3B31DE]/30"
                        : o.state === "wrong"
                          ? "border-white/15 bg-white/[0.04] text-white/60"
                          : "border-white/10 bg-white/[0.02] text-white/60"
                    }`}
                  >
                    <span className="font-mono-tech text-xs text-white/45">{o.id}</span>
                    <span className="flex-1">{o.label}</span>
                    {o.state === "right" && (
                      <span data-lw-mark="right" className="grid h-6 w-6 place-items-center rounded-full bg-[#B9B4FF] text-[#0B0B14]">
                        <Check className="h-4 w-4" aria-label="Correct" />
                      </span>
                    )}
                    {o.state === "wrong" && (
                      <span data-lw-mark="wrong" className="grid h-6 w-6 place-items-center rounded-full bg-white/15">
                        <X className="h-4 w-4" aria-label="First try, missed" />
                      </span>
                    )}
                  </li>
                ))}
              </ul>

              <div data-lw-tutor className="overflow-hidden">
                <div className="mt-4 flex gap-3 rounded-xl bg-white p-4 text-[#0B0B14]">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#3B31DE] text-white">
                    <Bot className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="text-xs font-semibold text-[#3B31DE]">ENTNT AI Tutor</div>
                    <p className="mt-1 text-sm leading-relaxed text-[#0B0B14]/80">{TUTOR_REPLY}</p>
                  </div>
                </div>
              </div>

              <div data-lw-resume className="mt-4 flex items-center gap-2 text-xs text-white/55">
                <PlayCircle className="h-4 w-4 text-[#B9B4FF]" aria-hidden="true" />
                Correct on the second try → the video resumes.
              </div>
            </div>
          </div>
        </div>

        {/* Shipping English */}
        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-[#0B0B14]/10 bg-white p-5">
          <Languages className="mt-0.5 h-5 w-5 shrink-0 text-[#3B31DE]" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-[#0B0B14]/75">
            <strong className="text-[#0B0B14]">Shipping English</strong> (calls, emails, reports, and meetings) is
            taught the exact same way—through short narrated episodes, interactive pauses, and an AI tutor.
          </p>
        </div>
      </div>
    </section>
  );
};
