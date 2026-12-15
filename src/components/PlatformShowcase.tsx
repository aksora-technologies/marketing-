import React, { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Languages } from "lucide-react";
import { LessonDemo, Phase } from "./learning/LessonDemo";
import { CURRICULUM_PARTS, CURRICULUM_SECTIONS } from "../data/curriculumData";

gsap.registerPlugin(ScrollTrigger);

/* How one lesson runs. Each step lights up as the demo player reaches it,
   and choosing a step moves the player there. */
const STEPS: Array<{ k: string; t: string; d: string; phases: Phase[]; go: Phase }> = [
  {
    k: "Watch",
    t: "A short narrated episode",
    d: "5–20 min, captioned, illustrated scene by scene.",
    phases: ["playing"],
    go: "playing",
  },
  {
    k: "Pause",
    t: "The video stops itself",
    d: "At a checkpoint you must answer before it continues.",
    phases: ["checkpoint"],
    go: "checkpoint",
  },
  {
    k: "Re-explain",
    t: "The AI tutor steps in",
    d: "A miss opens a fresh explanation, not the same line again.",
    phases: ["wrong"],
    go: "wrong",
  },
  {
    k: "Continue",
    t: "Progress is saved",
    d: "The episode resumes; the topic counts toward 291.",
    phases: ["right", "resumed", "saved"],
    go: "saved",
  },
];

const JOURNEY = [
  { k: "Watch", href: "#lw-lesson" },
  { k: "Answer", href: "#lw-lesson" },
  { k: "Get help", href: "#lw-lesson" },
  { k: "Continue", href: "#lw-progress" },
];

/* Example learner for the progress view: Part 1 done, six topics into Part 2 */
const DONE = 12;
const EXAMPLE_SECTION_DONE: Record<number, number> = { 1: DONE };

const Eyebrow: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#3B31DE]">{children}</div>
);

export const PlatformShowcase: React.FC<{ tint?: string }> = ({ tint }) => {
  const rootRef = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<Phase>("playing");

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>("[data-lw-reveal]", root).forEach((el) => {
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: el, start: "top 84%", toggleActions: "play none none none" },
        });
      });
      // Topic squares fill in reading order, like progress being recorded
      gsap.from("[data-lw-cell='done']", {
        scale: 0,
        duration: 0.35,
        ease: "back.out(2)",
        stagger: 0.04,
        scrollTrigger: { trigger: "[data-lw-grid]", start: "top 80%", toggleActions: "play none none none" },
      });
    });
    return () => mm.revert();
  }, []);

  const activeStep = STEPS.findIndex((s) => s.phases.includes(phase));

  return (
    <section
      id="learning-platform"
      ref={rootRef}
      aria-labelledby="lw-title"
      className="relative -mt-px bg-white py-20 text-[#0B0B14] md:py-28"
      style={tint ? { background: tint } : undefined}
    >
      <div className="mx-auto max-w-[1200px] px-5 md:px-10">
        {/* Header */}
        <header data-lw-reveal className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow>How learning works</Eyebrow>
            <h2 id="lw-title" className="mt-4 font-display text-[36px] font-semibold leading-[1.04] tracking-tight sm:text-[52px]">
              A private tutor, <span className="text-[#3B31DE]">not a passive lecture.</span>
            </h2>
            <p className="mt-5 max-w-[560px] text-[16.5px] leading-relaxed text-[#5D5D6E]">
              Every topic is a short narrated episode that stops to check you've understood it. Miss a question and an AI
              tutor explains the idea again, a different way, before the video carries on.
            </p>
          </div>
          <nav aria-label="The learning journey" className="lg:col-span-5 lg:justify-self-end">
            <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#8A8AA0]">The whole loop</div>
            <ol className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-2 text-[15px]">
              {JOURNEY.map((j, i) => (
                <li key={j.k} className="flex items-center gap-2.5">
                  <a
                    href={j.href}
                    className="font-semibold text-[#0B0B14] underline decoration-[#0B0B14]/20 underline-offset-[6px] transition-colors hover:text-[#3B31DE] hover:decoration-[#3B31DE]"
                  >
                    {j.k}
                  </a>
                  {i < JOURNEY.length - 1 && <ArrowRight className="h-3.5 w-3.5 text-[#8A8AA0]" aria-hidden="true" />}
                </li>
              ))}
            </ol>
          </nav>
        </header>

        {/* Watch → Answer → Get help → Continue */}
        <div id="lw-lesson" className="mt-20 scroll-mt-24 border-t border-[#0B0B14]/10 pt-12">
          <div data-lw-reveal className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <Eyebrow>How one lesson runs</Eyebrow>
              <h3 className="mt-3 font-display text-[28px] font-semibold leading-tight sm:text-[32px]">
                The video waits for you to understand.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5D5D6E]">
                Every lesson: one idea, one picture, the real terms, a worked example, a 3-question check.
              </p>
            </div>
            <span className="self-start rounded-full bg-[#F4F3EE] px-2.5 py-1 text-[11px] font-medium text-[#5D5D6E] lg:self-auto">
              Interactive demo, not a real lesson · Shipping in One Hour
            </span>
          </div>

          {/* Steps: light up as the player reaches them; tap one to jump there */}
          <ol data-lw-reveal className="mt-8 grid grid-cols-2 gap-x-6 gap-y-2 lg:grid-cols-4" aria-label="Lesson steps">
            {STEPS.map((s, i) => {
              const active = i === activeStep;
              const done = i < activeStep;
              return (
                <li key={s.k}>
                  <button
                    type="button"
                    onClick={() => setPhase(s.go)}
                    aria-current={active ? "step" : undefined}
                    className="group block h-full w-full pb-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B31DE]"
                  >
                    <span className="block h-[3px] w-full overflow-hidden rounded-full bg-[#0B0B14]/10">
                      <span
                        className={`block h-full rounded-full transition-all duration-500 ${
                          active ? "w-full bg-[#3B31DE]" : done ? "w-full bg-[#3B31DE]/35" : "w-0 bg-[#3B31DE]"
                        }`}
                      />
                    </span>
                    <span
                      className={`mt-3 block font-mono-tech text-[10.5px] uppercase tracking-[0.14em] ${
                        active ? "text-[#3B31DE]" : "text-[#8A8AA0]"
                      }`}
                    >
                      {s.k}
                    </span>
                    <span className={`mt-1 block text-[15.5px] font-semibold ${active ? "text-[#0B0B14]" : "text-[#2C2C38] group-hover:text-[#0B0B14]"}`}>
                      {s.t}
                    </span>
                    <span className="mt-0.5 block text-[13.5px] leading-snug text-[#5D5D6E]">{s.d}</span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div data-lw-reveal className="mt-6">
            <LessonDemo phase={phase} setPhase={setPhase} />
            <p className="mt-3 text-xs text-[#8A8AA0]">Tap a step above to jump the player there, or answer the checkpoint yourself.</p>
          </div>
        </div>

        {/* Continue: progress */}
        <div id="lw-progress" className="mt-24 grid scroll-mt-24 gap-10 border-t border-[#0B0B14]/10 pt-12 lg:grid-cols-12 lg:gap-12">
          <div data-lw-reveal className="order-2 lg:order-1 lg:col-span-6">
            <div className="rounded-2xl border border-[#0B0B14]/12 bg-[#F4F3EE] p-4 sm:p-5">
              {/* Continue watching */}
              <div className="flex items-center gap-4 rounded-xl bg-white p-3 pr-4">
                <div className="relative grid h-11 w-[76px] shrink-0 place-items-center overflow-hidden rounded-lg bg-[#101026]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B9B4FF]" />
                  <span className="absolute inset-x-0 bottom-0 h-1 bg-white/15">
                    <span className="block h-full w-[63%] bg-[#B9B4FF]" />
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-medium text-[#8A8AA0]">Continue watching</div>
                  <div className="truncate text-[15px] font-semibold">Shipping in One Hour</div>
                  <div className="text-xs text-[#5D5D6E]">Resume from 03:48 · Start over</div>
                </div>
                <span className="hidden rounded-full bg-[#0B0B14] px-3.5 py-1.5 text-xs font-semibold text-white sm:inline">Resume</span>
              </div>

              {/* Topic grid: one square per topic */}
              <div className="mt-4 flex items-baseline justify-between gap-3">
                <span className="text-sm font-semibold">
                  {DONE} <span className="font-normal text-[#5D5D6E]">of 291 topics complete</span>
                </span>
                <span className="text-[11px] text-[#8A8AA0]">Each square is one topic</span>
              </div>
              <div data-lw-grid className="mt-3 space-y-2">
                {CURRICULUM_SECTIONS.map((sec) => {
                  const count = CURRICULUM_PARTS.filter((p) => p.sectionId === sec.id).reduce((a, p) => a + p.topicCount, 0);
                  const done = EXAMPLE_SECTION_DONE[sec.id] ?? 0;
                  return (
                    <div key={sec.id} className="flex items-start gap-3">
                      <span className="w-24 shrink-0 pt-px text-[11.5px] leading-tight text-[#5D5D6E] sm:w-40">{sec.title}</span>
                      <div
                        role="img"
                        className="flex flex-1 flex-wrap gap-[2.5px]"
                        aria-label={`${sec.title}: ${done} of ${count} topics complete`}
                      >
                        {Array.from({ length: count }, (_, i) => (
                          <span
                            key={i}
                            data-lw-cell={i < done ? "done" : undefined}
                            className={`h-[7px] w-[7px] rounded-[1.5px] ${i < done ? "bg-[#3B31DE]" : "bg-[#0B0B14]/10"}`}
                          />
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="mt-4 text-[11px] text-[#8A8AA0]">Example learner, early in Month 1.</p>
            </div>
          </div>

          <div data-lw-reveal className="order-1 lg:order-2 lg:col-span-5 lg:col-start-8">
            <Eyebrow>Continue</Eyebrow>
            <h3 className="mt-3 font-display text-[28px] font-semibold leading-tight sm:text-[32px]">
              Pick up exactly where you stopped.
            </h3>
            <ul className="mt-6 space-y-4 text-[15.5px] leading-relaxed text-[#2C2C38]">
              <li className="border-l-2 border-[#3B31DE] pl-4">
                <span className="font-semibold text-[#0B0B14]">Progress saves itself.</span> No button to press.
              </li>
              <li className="border-l-2 border-[#0B0B14]/15 pl-4">
                <span className="font-semibold text-[#0B0B14]">An episode resumes</span> from the moment you left it.
              </li>
              <li className="border-l-2 border-[#0B0B14]/15 pl-4">
                <span className="font-semibold text-[#0B0B14]">Every finished topic is counted</span> toward the 291, section by section.
              </li>
            </ul>
          </div>
        </div>

        {/* Shipping English */}
        <div data-lw-reveal className="mt-16 flex items-start gap-3 border-t border-[#0B0B14]/10 pt-8">
          <Languages className="mt-0.5 h-5 w-5 shrink-0 text-[#3B31DE]" aria-hidden="true" />
          <p className="max-w-[760px] text-[15px] leading-relaxed text-[#2C2C38]">
            <strong className="text-[#0B0B14]">Shipping English</strong> (calls, emails, reports, and meetings) is taught the
            same way: narrated episodes that pause for checkpoints, with the AI tutor stepping in.
          </p>
        </div>
      </div>
    </section>
  );
};
