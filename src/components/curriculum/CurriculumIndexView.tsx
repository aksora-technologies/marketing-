import React, { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import {
  CURRICULUM_SECTIONS,
  CURRICULUM_PARTS,
  CurriculumPart,
  CurriculumSection,
} from "../../data/curriculumData";
import { Compass, Ship, Globe2, SlidersHorizontal, Route, ArrowRight, ChevronLeft, ChevronRight, FolderOpen, Layers, Rows2 } from "lucide-react";

const SEC_COLOR: Record<number, string> = { 1: "#7C6CFF", 2: "#5CE1FF", 3: "#FFD84D", 4: "#B9B4FF", 5: "#FF8A80" };
const SEC_ICON: Record<number, React.FC<{ className?: string }>> = { 1: Compass, 2: Ship, 3: Globe2, 4: SlidersHorizontal, 5: Route };
const GOLD = "#FFD84D";

interface Props {
  activeSection: CurriculumSection | null;
  activePart: CurriculumPart | null;
  activeSectionParts: CurriculumPart[];
  selectedPartNum: number | null;
  compactTopics: boolean;
  setCompactTopics: React.Dispatch<React.SetStateAction<boolean>>;
  onOpenSection: (sectionId: number, partNumber?: number) => void;
  onJumpToPart: (partNumber: number) => void;
  onBack: () => void;
  deepDiveRef: React.RefObject<HTMLDivElement>;
}

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const CurriculumIndexView: React.FC<Props> = ({
  activeSection,
  activePart,
  activeSectionParts,
  selectedPartNum,
  compactTopics,
  setCompactTopics,
  onOpenSection,
  onJumpToPart,
  onBack,
  deepDiveRef,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [hoverSec, setHoverSec] = useState<number | null>(null);
  const deep = Boolean(activeSection && activePart);

  const totals = useMemo(
    () =>
      CURRICULUM_SECTIONS.map((s) => {
        const parts = CURRICULUM_PARTS.filter((p) => p.sectionId === s.id);
        return { section: s, parts, topics: parts.reduce((a, p) => a + p.topicCount, 0) };
      }),
    []
  );
  const grand = totals.reduce((a, t) => a + t.topics, 0);
  const maxTopics = Math.max(...CURRICULUM_PARTS.map((p) => p.topicCount));

  // ---- index entrance + idle ----
  useEffect(() => {
    const root = rootRef.current;
    if (!root || deep || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-ix-card]", { y: 34, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, duration: 0.7, stagger: 0.1, ease: "back.out(1.5)" });
      gsap.fromTo("[data-ix-num]", { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: "power3.out", delay: 0.2 });
      gsap.fromTo("[data-ix-chip]", { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, stagger: 0.02, ease: "back.out(2.2)", delay: 0.4 });
      gsap.fromTo("[data-kseg]", { scaleX: 0 }, { scaleX: 1, transformOrigin: "left center", duration: 0.9, stagger: 0.1, ease: "power3.out" });
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const target = Number(el.dataset.count);
        const o = { v: 0 };
        gsap.to(o, { v: target, duration: 1.3, ease: "power2.out", onUpdate: () => (el.textContent = String(Math.round(o.v)).padStart(el.dataset.pad ? 2 : 1, "0")) });
      });
      gsap.to("[data-orb]", { x: "random(-24,24)", y: "random(-18,18)", duration: 5, ease: "sine.inOut", repeat: -1, yoyo: true, stagger: 0.7 });
      gsap.to("[data-ix-scan]", { xPercent: 600, duration: 3.2, ease: "power1.inOut", repeat: -1, repeatDelay: 1.8 });
    }, root);
    return () => ctx.revert();
  }, [deep]);

  // ---- deep dive entrance / part switch ----
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !deep || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-dd-hero] > *", { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.07, ease: "power3.out", overwrite: true });
      gsap.fromTo("[data-topic]", { x: 28, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, stagger: 0.045, ease: "power3.out", delay: 0.1, overwrite: true });
      gsap.fromTo("[data-tline]", { scaleY: 0 }, { scaleY: 1, transformOrigin: "top", duration: 0.9, ease: "power2.out", overwrite: true });
      gsap.fromTo("[data-dd-bar]", { scaleX: 0 }, { scaleX: 1, transformOrigin: "left", duration: 0.7, ease: "power3.out", overwrite: true });
    }, root);
    return () => ctx.revert();
  }, [deep, selectedPartNum, compactTopics]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !deep || reduced()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-dd-part]", { x: -24, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, stagger: 0.06, ease: "power3.out" });
    }, root);
    return () => ctx.revert();
  }, [deep, activeSection?.id]);

  const spot = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const k = r.width / e.currentTarget.offsetWidth || 1;
    e.currentTarget.style.setProperty("--mx", `${(e.clientX - r.left) / k}px`);
    e.currentTarget.style.setProperty("--my", `${(e.clientY - r.top) / k}px`);
  };

  /* ------------------------------ INDEX ------------------------------ */
  const indexUI = (
    <>
      <div className="relative mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-wider text-navy-900/55">
          <Layers className="h-3.5 w-3.5 text-brand-blue" /> Five sections · tap any module to open it
        </div>
        <div className="flex items-center gap-1.5 font-mono-tech text-[10px] font-bold">
          <span className="rounded-full bg-brand-blue px-2.5 py-0.5 text-white"><b data-count="5" data-pad="1">05</b> Sections</span>
          <span className="rounded-full border border-navy-900/15 bg-white px-2.5 py-0.5 text-brand-blue"><b data-count="26">26</b> Parts</span>
          <span className="rounded-full bg-navy-900 px-2.5 py-0.5 text-[#B9B4FF]"><b data-count="291">291</b> Topics</span>
        </div>
      </div>

      {/* knowledge bar: share of topics per section */}
      <div className="mb-1.5 flex h-1.5 w-full gap-[3px] overflow-hidden rounded-full">
        {totals.map((t) => (
          <button
            key={t.section.id}
            type="button"
            data-kseg
            aria-label={`${t.section.title}: ${t.topics} topics`}
            title={`${t.section.title} · ${t.topics} topics`}
            onMouseEnter={() => setHoverSec(t.section.id)}
            onMouseLeave={() => setHoverSec(null)}
            onClick={() => onOpenSection(t.section.id)}
            className="relative h-full overflow-hidden rounded-full transition-opacity"
            style={{ flex: t.topics, background: SEC_COLOR[t.section.id], opacity: hoverSec && hoverSec !== t.section.id ? 0.3 : 1 }}
          >
            <span data-ix-scan className="absolute inset-y-0 -left-1/3 w-1/4 -skew-x-12 bg-white/60 blur-[2px]" />
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-1.5 md:grid-cols-2 lg:grid-cols-6">
        {totals.map(({ section: sec, parts: secParts, topics }) => {
          const color = SEC_COLOR[sec.id];
          const Icon = SEC_ICON[sec.id];
          const span = sec.id === 4 ? "md:col-span-2 lg:col-span-4" : "lg:col-span-2";
          const dim = hoverSec && hoverSec !== sec.id;
          return (
            <div
              key={sec.id}
              data-ix-card
              onMouseMove={spot}
              onMouseEnter={() => setHoverSec(sec.id)}
              onMouseLeave={() => setHoverSec(null)}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-[14px] border border-white/10 bg-[#0E0E22] p-2 text-white transition-[opacity,box-shadow,border-color] duration-300 ${span}`}
              style={{
                opacity: dim ? 0.55 : 1,
                boxShadow: hoverSec === sec.id ? `0 22px 50px -22px ${color}aa, inset 0 0 0 1px ${color}66` : "0 18px 40px -26px rgba(11,11,20,0.9)",
              }}
            >
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: `radial-gradient(240px circle at var(--mx,50%) var(--my,0%), ${color}2e, transparent 65%)` }} />
              <div data-orb aria-hidden="true" className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full blur-2xl" style={{ background: `${color}33` }} />
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }} />
              <span
                data-ix-num
                aria-hidden="true"
                className="pointer-events-none absolute right-3 -top-1 select-none font-display text-[62px] font-extrabold leading-none text-transparent"
                style={{ WebkitTextStroke: `1.2px ${color}44` }}
              >
                0{sec.id}
              </span>

              <div className="relative">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg" style={{ background: `${color}22`, color }}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-white/55">
                    0{sec.id} · {secParts.length} {secParts.length === 1 ? "Module" : "Modules"}
                  </span>
                </div>
                <h3 className="mt-1 font-display text-[15px] font-extrabold leading-tight">{sec.title}</h3>
                <p className="mt-0.5 line-clamp-1 text-[10.5px] leading-snug text-white/55">{sec.subtitle}</p>

                <div className="mt-1.5 flex flex-wrap gap-[3px] border-t border-white/10 pt-1.5">
                  {secParts.map((part, idx) => (
                    <button
                      key={part.partNumber}
                      type="button"
                      data-ix-chip
                      onClick={() => onOpenSection(sec.id, part.partNumber)}
                      className="flex items-center gap-1 rounded-md border border-white/12 bg-white/[0.06] px-1.5 py-[1px] text-[9.5px] leading-tight font-medium text-white/85 transition-[background-color,border-color,color] hover:border-transparent hover:text-[#0B0B14]"
                      onMouseEnter={(e) => (e.currentTarget.style.background = color)}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "")}
                    >
                      <span className="font-mono-tech text-[8.5px] opacity-70">0{sec.id}.{idx + 1}</span>
                      <span>{part.title}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative mt-1.5 flex items-center justify-between pb-1">
                <span className="font-mono-tech text-[10px] text-white/45">
                  Parts {secParts[0].partNumber}
                  {secParts.length > 1 ? `–${secParts[secParts.length - 1].partNumber}` : ""} · <b style={{ color }}>{topics}</b> topics
                </span>
                <button type="button" onClick={() => onOpenSection(sec.id)} className="inline-flex items-center gap-1 text-[11px] font-bold transition-transform group-hover:translate-x-0.5" style={{ color }}>
                  Open <ArrowRight className="h-3 w-3" />
                </button>
              </div>
              {/* share meter */}
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[3px] bg-white/5">
                <span className="block h-full origin-left" style={{ width: `${(topics / grand) * 100 * 2.2}%`, maxWidth: "100%", background: color }} />
              </span>
            </div>
          );
        })}
      </div>
    </>
  );

  /* ------------------------------ DEEP DIVE ------------------------------ */
  let deepUI: React.ReactNode = null;
  if (activeSection && activePart) {
    const color = SEC_COLOR[activeSection.id];
    const prev = CURRICULUM_PARTS.find((p) => p.partNumber === activePart.partNumber - 1);
    const next = CURRICULUM_PARTS.find((p) => p.partNumber === activePart.partNumber + 1);
    deepUI = (
      <div data-deep className="pt-1 pb-3">
        <div className="relative flex h-[485px] flex-col overflow-hidden rounded-2xl border border-[#2A2A40] bg-[#0B0B14] text-white shadow-[0_30px_60px_-28px_rgba(30,24,128,0.7)]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: `radial-gradient(50% 55% at 100% 0%, ${color}22, transparent 70%), radial-gradient(40% 50% at 0% 100%, rgba(59,49,222,0.25), transparent 70%)` }} />

          {/* header */}
          <div className="relative shrink-0 border-b border-white/10 bg-[#0C1030]/80 px-4 py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#0B0B14] shadow-sm transition-transform hover:-translate-x-0.5 hover:bg-[#FFD84D]">
                  <ChevronLeft className="h-3.5 w-3.5" /> Back to Index
                </button>
                <div className="flex flex-wrap items-center gap-1.5 font-mono-tech text-[11px]">
                  <button type="button" onClick={onBack} className="text-white/55 hover:text-white">Curriculum Index</button>
                  <ChevronRight className="h-3 w-3 text-white/30" />
                  <span className="font-semibold" style={{ color }}>0{activeSection.id}. {activeSection.title}</span>
                  <ChevronRight className="h-3 w-3 text-white/30" />
                  <span className="font-semibold text-white">Part {activePart.partNumber}: {activePart.title}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => setCompactTopics((v) => !v)} title="Toggle 2-column compact topic layout" className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] transition-colors ${compactTopics ? "border-[#FFD84D] bg-[#FFD84D]/15 text-[#FFD84D]" : "border-white/20 text-white/60 hover:text-white"}`}>
                  <Rows2 className="h-3 w-3" /> 2-col
                </button>
                <span className="hidden font-mono-tech text-[10px] uppercase tracking-wider text-white/45 sm:inline">{activePart.topicCount} Topics</span>
              </div>
            </div>
            <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-white/10">
              <div data-dd-bar className="h-full rounded-full" style={{ width: `${(activePart.partNumber / 26) * 100}%`, background: `linear-gradient(90deg, #7C6CFF, ${GOLD})` }} />
            </div>
          </div>

          <div className="relative grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-12">
            {/* parts list */}
            <div data-lenis-prevent className="min-h-0 space-y-1.5 overflow-y-auto border-white/10 p-3 lg:col-span-4 lg:border-r route-scroll">
              <div className="mb-1 flex items-center justify-between px-1 font-mono-tech text-[10px] uppercase tracking-wider">
                <span className="flex items-center gap-1.5" style={{ color }}><Layers className="h-3 w-3" /> Parts in {activeSection.title}</span>
                <span className="text-white/45">{activeSectionParts.length} parts</span>
              </div>
              {activeSectionParts.map((part) => {
                const on = part.partNumber === activePart.partNumber;
                return (
                  <button
                    key={part.partNumber}
                    type="button"
                    data-dd-part
                    onClick={() => onJumpToPart(part.partNumber)}
                    className={`group relative w-full overflow-hidden rounded-xl border px-3 py-2 text-left transition-[background-color,border-color,box-shadow] ${on ? "border-transparent bg-white/10 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.8)]" : "border-white/10 bg-white/[0.03] hover:bg-white/[0.07]"}`}
                    style={on ? { boxShadow: `inset 0 0 0 1px ${color}88, 0 12px 30px -14px ${color}88` } : undefined}
                  >
                    <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 transition-opacity" style={{ background: color, opacity: on ? 1 : 0.35 }} />
                    <div className="flex items-center justify-between gap-2 pl-1.5">
                      <span className="rounded-md px-1.5 py-0.5 font-mono-tech text-[9.5px] font-extrabold text-[#0B0B14]" style={{ background: on ? GOLD : color }}>
                        Part {part.partNumber}
                      </span>
                      <span className="font-mono-tech text-[10px] text-white/60">{part.topicCount} topics</span>
                    </div>
                    <div className="mt-1 pl-1.5 font-display text-[12.5px] font-semibold leading-snug text-white">{part.title}</div>
                    <div className="mt-1.5 ml-1.5 h-[3px] overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full" style={{ width: `${(part.topicCount / maxTopics) * 100}%`, background: color }} />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* part detail */}
            <div className="flex min-h-0 flex-col lg:col-span-8">
              <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5 route-scroll">
                <div data-dd-hero className="relative mb-3 overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] p-4">
                  <span aria-hidden="true" className="pointer-events-none absolute -right-1 -top-4 select-none font-display text-[88px] font-extrabold leading-none text-transparent" style={{ WebkitTextStroke: `1.4px ${color}55` }}>
                    {String(activePart.partNumber).padStart(2, "0")}
                  </span>
                  <div className="relative flex flex-wrap items-center gap-1.5 font-mono-tech text-[10px] font-bold">
                    <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[#0B0B14]" style={{ background: color }}>
                      <FolderOpen className="h-3 w-3" /> Part {activePart.partNumber} · {activePart.topicCount} Topics
                    </span>
                    <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-white/65">Section 0{activeSection.id}</span>
                    <span className="rounded-full border border-white/15 px-2.5 py-0.5 text-white/65">{activePart.partNumber} of 26</span>
                  </div>
                  <h4 className="relative mt-2 font-display text-[26px] font-extrabold leading-tight">{activePart.title}</h4>
                  <p className="relative mt-1 max-w-xl text-[12.5px] leading-relaxed text-white/70">{activePart.summary}</p>
                </div>

                <div className="relative">
                  <span data-tline aria-hidden="true" className="absolute bottom-2 left-[19px] top-2 w-px" style={{ background: `linear-gradient(to bottom, ${color}, transparent)` }} />
                  <div className={`grid gap-1.5 ${compactTopics ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"}`}>
                    {activePart.topics.map((topic) => (
                      <div
                        key={topic.code}
                        data-topic
                        className={`group relative flex items-start gap-3 rounded-xl border px-3 py-2 text-[12px] transition-colors ${
                          topic.isSubtopic ? `${compactTopics ? "ml-2" : "ml-6"} border-white/8 bg-white/[0.03] text-white/75 hover:bg-white/[0.07]` : "border-white/12 bg-white/[0.07] font-medium text-white hover:bg-white/[0.12]"
                        }`}
                      >
                        <span className="relative z-10 mt-px min-w-[2.4rem] rounded-md px-1.5 py-0.5 text-center font-mono-tech text-[10.5px] font-extrabold text-[#0B0B14]" style={{ background: topic.isSubtopic ? "rgba(255,255,255,0.75)" : color }}>
                          {topic.code}
                        </span>
                        <span className="leading-snug">{topic.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* footer: prev / dots / next */}
              <div className="shrink-0 border-t border-white/10 bg-[#0C1030]/80 px-4 py-2.5">
                <div className="flex items-center justify-between gap-3">
                  <button type="button" disabled={!prev} onClick={() => prev && onJumpToPart(prev.partNumber)} className="group inline-flex max-w-[34%] items-center gap-1.5 rounded-full border border-white/20 px-3 py-1 text-left text-[11px] font-mono-tech text-white/80 transition-colors hover:bg-white/10 disabled:opacity-30">
                    <ChevronLeft className="h-3 w-3 shrink-0" /> <span className="truncate">{prev ? `Part ${prev.partNumber} · ${prev.title}` : "Prev Part"}</span>
                  </button>
                  <div className="hidden flex-1 flex-nowrap items-center justify-center gap-[2px] sm:flex">
                    {CURRICULUM_PARTS.map((p) => (
                      <button
                        key={p.partNumber}
                        type="button"
                        title={`Part ${p.partNumber}: ${p.title}`}
                        aria-label={`Go to part ${p.partNumber}`}
                        onClick={() => onJumpToPart(p.partNumber)}
                        className="h-1.5 rounded-full transition-all hover:opacity-100"
                        style={{ width: p.partNumber === activePart.partNumber ? 14 : 4, background: p.partNumber === activePart.partNumber ? GOLD : SEC_COLOR[p.sectionId], opacity: p.partNumber === activePart.partNumber ? 1 : 0.4 }}
                      />
                    ))}
                  </div>
                  <button type="button" disabled={!next} onClick={() => next && onJumpToPart(next.partNumber)} className="inline-flex max-w-[34%] items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-mono-tech font-bold text-[#0B0B14] transition-colors hover:brightness-110 disabled:opacity-30" style={{ background: GOLD }}>
                    <span className="truncate">{next ? `Part ${next.partNumber} · ${next.title}` : "Next Part"}</span> <ChevronRight className="h-3 w-3 shrink-0" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={rootRef} data-tabpanel className="mt-2">
      {!deep && indexUI}
      <div ref={deepDiveRef}>{deepUI}</div>
    </div>
  );
};
