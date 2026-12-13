import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import {
  CURRICULUM_SECTIONS,
  CURRICULUM_PARTS,
  CurriculumPart,
  CurriculumSection,
} from "../../data/curriculumData";
import {
  Compass,
  Ship,
  Globe2,
  SlidersHorizontal,
  Route,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Layers,
  Rows2,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Bot,
  X,
  SkipForward,
  Sparkles,
} from "lucide-react";

const SEC_COLOR: Record<number, string> = { 1: "#7C6CFF", 2: "#5CE1FF", 3: "#FFD84D", 4: "#B9B4FF", 5: "#FF8A80" };
const SEC_ICON: Record<number, React.FC<{ className?: string }>> = { 1: Compass, 2: Ship, 3: Globe2, 4: SlidersHorizontal, 5: Route };
const GOLD = "#FFD84D";

// Narration plays over one continuous, seamlessly looping music bed (original ambient pad)
const BGM_SRC = "/audio/curriculum-bgm.mp3";
const BGM_LEVEL = 0.32; // between lines
const BGM_DUCK = 0.13; // under the voice
const GAP_MS = 700; // natural breath between sections

const TOUR_STEPS: Array<{
  sectionId: number;
  cue: string;
  title: string;
  script: string;
  audioSrc: string;
  fallbackMs: number;
}> = [
  {
    sectionId: 1,
    cue: "Start Right Here",
    title: "01 · Orientation & The Big Picture",
    script:
      "So, you'll start right here in Section One. First, we show you how the platform works, and then walk through the entire global shipping picture in one clear hour—so every piece makes sense from day one.",
    audioSrc: "/audio/curriculum-01.mp3",
    fallbackMs: 13200,
  },
  {
    sectionId: 2,
    cue: "Next Step · The Vessel",
    title: "02 · From Naval Architecture to Real Ships",
    script:
      "Next, in Section Two, we connect your naval architecture degree directly to real vessels. You'll explore ship anatomy, vessel measurements, ship types, main engine-room machinery, and how crew run the ship.",
    audioSrc: "/audio/curriculum-02.mp3",
    fallbackMs: 15000,
  },
  {
    sectionId: 3,
    cue: "Zoom Out · Global Trades",
    title: "03 · How the Shipping Industry Runs",
    script:
      "Then, Section Three zooms out to the business of global seas—who owns and manages fleets, how ports and cargo work, commercial chartering, international maritime law, and safety compliance.",
    audioSrc: "/audio/curriculum-03.mp3",
    fallbackMs: 14000,
  },
  {
    sectionId: 4,
    cue: "Core Workbench · 97 Topics",
    title: "04 · Day-to-Day Ship Management in Practice",
    script:
      "Section Four is your core ninety-seven topic workbench: planned maintenance, spare-parts procurement, crewing, bunkers, port inspections, vessel performance and emissions, marine insurance, and maritime IT.",
    audioSrc: "/audio/curriculum-04.mp3",
    fallbackMs: 15500,
  },
  {
    sectionId: 5,
    cue: "Finish Strong · Practice",
    title: "05 · Learning Paths, Case Studies & Mastery",
    script:
      "Finally, Section Five wraps everything together with six guided learning paths, practical fleet exercises, and real breakdown case studies, so you step out ready for real technical ship management.",
    audioSrc: "/audio/curriculum-05.mp3",
    fallbackMs: 14000,
  },
];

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

const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  // Walkthrough / Natural Audio State
  const [tourActive, setTourActive] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [tourPaused, setTourPaused] = useState(false);
  const [muted, setMuted] = useState(false);

  const tourActiveRef = useRef(false);
  const tourPausedRef = useRef(false);
  const mutedRef = useRef(false);
  const tourStepRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const playSeqRef = useRef(0);

  // One Web Audio graph for the whole tour: a looping BGM bed that starts once and never restarts,
  // plus the narration on top of it (BGM ducks under the voice and swells back in the gaps).
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const bgmGainRef = useRef<GainNode | null>(null);
  const voiceGainRef = useRef<GainNode | null>(null);
  const bgmSrcRef = useRef<AudioBufferSourceNode | null>(null);
  const voiceSrcRef = useRef<AudioBufferSourceNode | null>(null);
  const voiceDoneRef = useRef(false);
  const rawRef = useRef(new Map<string, Promise<ArrayBuffer>>());
  const bufRef = useRef(new Map<string, AudioBuffer>());
  const loadRef = useRef<Promise<boolean> | null>(null);

  tourActiveRef.current = tourActive;
  tourPausedRef.current = tourPaused;
  mutedRef.current = muted;
  tourStepRef.current = tourStep;

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  // Fetch the files early (no AudioContext needed) so the first line starts without a wait
  const prefetchAudio = useCallback(() => {
    [BGM_SRC, ...TOUR_STEPS.map((t) => t.audioSrc)].forEach((src) => {
      if (!rawRef.current.has(src)) {
        rawRef.current.set(
          src,
          fetch(src).then((r) => {
            if (!r.ok) throw new Error(src);
            return r.arrayBuffer();
          })
        );
      }
    });
  }, []);

  // Must be called from the click handler: creates/resumes the context synchronously, then decodes
  const ensureEngine = useCallback((): Promise<boolean> => {
    try {
      if (!ctxRef.current) {
        const AC: typeof AudioContext | undefined =
          window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return Promise.resolve(false);
        const ctx = new AC();
        const master = ctx.createGain();
        master.gain.value = mutedRef.current ? 0 : 1;
        master.connect(ctx.destination);
        const bgmGain = ctx.createGain();
        bgmGain.gain.value = 0;
        bgmGain.connect(master);
        const voiceGain = ctx.createGain();
        voiceGain.gain.value = 1;
        voiceGain.connect(master);
        ctxRef.current = ctx;
        masterRef.current = master;
        bgmGainRef.current = bgmGain;
        voiceGainRef.current = voiceGain;
      }
      const ctx = ctxRef.current;
      if (ctx.state === "suspended") void ctx.resume();
      if (!loadRef.current) {
        prefetchAudio();
        loadRef.current = Promise.all(
          [BGM_SRC, ...TOUR_STEPS.map((t) => t.audioSrc)].map(async (src) => {
            const raw = await rawRef.current.get(src)!;
            const buf = await ctx.decodeAudioData(raw.slice(0));
            bufRef.current.set(src, buf);
          })
        )
          .then(() => true)
          .catch(() => false);
      }
      return loadRef.current;
    } catch {
      return Promise.resolve(false);
    }
  }, [prefetchAudio]);

  const setBgmLevel = (level: number, tc: number) => {
    const ctx = ctxRef.current;
    const g = bgmGainRef.current;
    if (!ctx || !g) return;
    g.gain.cancelScheduledValues(ctx.currentTime);
    g.gain.setValueAtTime(g.gain.value, ctx.currentTime);
    g.gain.setTargetAtTime(level, ctx.currentTime, tc);
  };

  const startBgm = () => {
    const ctx = ctxRef.current;
    const buf = bufRef.current.get(BGM_SRC);
    if (!ctx || !buf || !bgmGainRef.current || bgmSrcRef.current) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true; // sample-accurate, gapless loop
    src.connect(bgmGainRef.current);
    src.start();
    bgmSrcRef.current = src;
    setBgmLevel(BGM_LEVEL, 0.9);
  };

  const stopBgm = (fadeSec: number) => {
    const ctx = ctxRef.current;
    const src = bgmSrcRef.current;
    bgmSrcRef.current = null;
    if (!ctx || !src) return;
    if (fadeSec > 0 && ctx.state === "running") {
      setBgmLevel(0, fadeSec / 4);
      try {
        src.stop(ctx.currentTime + fadeSec + 0.2);
      } catch {
        /* already stopped */
      }
    } else {
      try {
        src.stop();
      } catch {
        /* already stopped */
      }
      if (bgmGainRef.current) bgmGainRef.current.gain.value = 0;
    }
  };

  const stopVoice = () => {
    const v = voiceSrcRef.current;
    voiceSrcRef.current = null;
    if (v) {
      v.onended = null;
      try {
        v.stop();
      } catch {
        /* already stopped */
      }
    }
  };

  const stopAll = useCallback((bgmFade: number) => {
    playSeqRef.current += 1;
    clearTimer();
    stopVoice();
    stopBgm(bgmFade);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const exitTour = useCallback(() => {
    stopAll(0.8);
    tourActiveRef.current = false;
    setTourActive(false);
    setTourPaused(false);
    setTourStep(0);
    const scroller = rootRef.current?.closest(".curr-scroll");
    if (scroller) scroller.scrollTo({ top: 0, behavior: "smooth" });
  }, [stopAll]);

  useEffect(() => {
    return () => {
      stopAll(0);
      void ctxRef.current?.close();
      ctxRef.current = null;
    };
  }, [stopAll]);

  // Stop the tour if the user opens a deep-dive part
  useEffect(() => {
    if (deep && tourActiveRef.current) exitTour();
  }, [deep, exitTour]);

  const runTourStep = useCallback(
    (stepIdx: number) => {
      // Jumping between sections only swaps the narration: the BGM keeps flowing untouched
      clearTimer();
      stopVoice();
      const seq = ++playSeqRef.current;
      voiceDoneRef.current = false;

      if (stepIdx >= TOUR_STEPS.length) {
        // Let the music breathe out after the last line, then close the tour
        setBgmLevel(BGM_LEVEL, 0.6);
        timerRef.current = setTimeout(() => {
          if (playSeqRef.current !== seq) return;
          stopBgm(2.6);
          timerRef.current = setTimeout(() => {
            if (playSeqRef.current === seq) exitTour();
          }, 2700);
        }, 1400);
        return;
      }

      setTourStep(stepIdx);
      tourStepRef.current = stepIdx;
      const stepData = TOUR_STEPS[stepIdx];

      requestAnimationFrame(() => {
        const card = rootRef.current?.querySelector<HTMLElement>(`[data-sec-id="${stepData.sectionId}"]`);
        card?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });

      const advance = () => {
        if (!tourActiveRef.current || tourPausedRef.current || playSeqRef.current !== seq) return;
        runTourStep(stepIdx + 1);
      };

      const engine = loadRef.current ?? Promise.resolve(false);
      void engine.then((ok) => {
        if (playSeqRef.current !== seq || !tourActiveRef.current) return;
        const ctx = ctxRef.current;
        const buf = bufRef.current.get(stepData.audioSrc);
        if (!ok || !ctx || !buf || !voiceGainRef.current) {
          // No audio available: keep the same pacing silently
          timerRef.current = setTimeout(advance, stepData.fallbackMs);
          return;
        }
        startBgm();
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(voiceGainRef.current);
        const lead = stepIdx === 0 ? 1.1 : 0.05; // let the music open before the first line
        setBgmLevel(BGM_DUCK, 0.35);
        src.onended = () => {
          if (playSeqRef.current !== seq) return;
          voiceSrcRef.current = null;
          voiceDoneRef.current = true;
          setBgmLevel(BGM_LEVEL, 0.5); // music swells gently in the breath between sections
          timerRef.current = setTimeout(advance, GAP_MS);
        };
        src.start(ctx.currentTime + lead);
        voiceSrcRef.current = src;
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [exitTour]
  );

  const startTour = useCallback(() => {
    void ensureEngine();
    tourActiveRef.current = true;
    tourPausedRef.current = false;
    setTourPaused(false);
    setTourActive(true);
    runTourStep(0);
  }, [ensureEngine, runTourStep]);

  const togglePauseTour = () => {
    if (!tourActive) return;
    const ctx = ctxRef.current;
    if (tourPaused) {
      tourPausedRef.current = false;
      setTourPaused(false);
      if (ctx && ctx.state === "suspended") void ctx.resume(); // voice + BGM continue from the same sample
      if (voiceSrcRef.current) return;
      runTourStep(voiceDoneRef.current ? tourStepRef.current + 1 : tourStepRef.current);
    } else {
      tourPausedRef.current = true;
      setTourPaused(true);
      clearTimer();
      if (ctx && ctx.state === "running") void ctx.suspend();
    }
  };

  const toggleMuteTour = () => {
    const nextMuted = !muted;
    mutedRef.current = nextMuted;
    setMuted(nextMuted);
    const ctx = ctxRef.current;
    const m = masterRef.current;
    if (ctx && m) {
      m.gain.cancelScheduledValues(ctx.currentTime);
      m.gain.setTargetAtTime(nextMuted ? 0 : 1, ctx.currentTime, 0.12);
    }
  };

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
      gsap.fromTo("[data-ix-card]", { y: 24, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.65, stagger: 0.08, ease: "power3.out", clearProps: "transform" });
      gsap.fromTo("[data-kseg]", { scaleX: 0 }, { scaleX: 1, transformOrigin: "left center", duration: 0.85, stagger: 0.08, ease: "power3.out" });
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const target = Number(el.dataset.count);
        const o = { v: 0 };
        gsap.to(o, { v: target, duration: 1.2, ease: "power2.out", onUpdate: () => (el.textContent = String(Math.round(o.v)).padStart(el.dataset.pad ? 2 : 1, "0")) });
      });
      gsap.to("[data-ix-scan]", { xPercent: 600, duration: 3.2, ease: "power1.inOut", repeat: -1, repeatDelay: 2.2 });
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

  const activeTourStep = TOUR_STEPS[tourStep];

  /* ------------------------------ INDEX + NARRATED WALKTHROUGH ------------------------------ */
  const indexUI = (
    <div className="space-y-2.5">
      {/* Top Unified Header Bar with Play Walkthrough CTA */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#3B31DE]/50 bg-[#3B31DE]/20 px-2.5 py-1 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#B9B4FF]">
            <Layers className="h-3 w-3 text-[#7C6CFF]" />
            <span>Syllabus Overview</span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 font-mono-tech text-[10px] font-semibold">
            <span className="rounded-md bg-[#121836] border border-white/10 px-2 py-0.5 text-white">
              <b data-count="5" data-pad="1" className="text-[#7C6CFF]">05</b> Sections
            </span>
            <span className="rounded-md bg-[#121836] border border-white/10 px-2 py-0.5 text-white">
              <b data-count="26" className="text-[#5CE1FF]">26</b> Parts
            </span>
            <span className="rounded-md bg-[#121836] border border-white/10 px-2 py-0.5 text-white">
              <b data-count="291" className="text-[#FFD84D]">291</b> Topics
            </span>
          </div>
        </div>

        {/* Named Walkthrough Play CTA / Active Player Controls */}
        {!tourActive ? (
          <button
            type="button"
            onClick={startTour}
            onPointerEnter={prefetchAudio}
            onFocus={prefetchAudio}
            className="group inline-flex items-center gap-2 rounded-full border border-[#B9B4FF]/45 bg-gradient-to-r from-[#3B31DE] to-[#5249F5] px-3.5 py-1.5 text-[11px] font-bold text-white shadow-[0_8px_24px_-6px_rgba(59,49,222,0.85)] transition-all hover:brightness-110 hover:scale-[1.02]"
          >
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#FFD84D] text-[#0B0B14]">
              <Play className="h-2.5 w-2.5 ml-[1px] fill-current" />
            </span>
            <span>Watch 01 → 05 Audio Guide</span>
            <Volume2 className="h-3.5 w-3.5 text-[#B9B4FF] group-hover:text-white" />
          </button>
        ) : (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={togglePauseTour}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#121836] px-2.5 py-1 text-[10.5px] font-semibold text-white hover:border-[#FFD84D]/60"
            >
              {tourPaused ? <Play className="h-3 w-3 text-[#FFD84D]" /> : <Pause className="h-3 w-3 text-[#FFD84D]" />}
              <span>{tourPaused ? "Resume" : "Pause"}</span>
            </button>
            <button
              type="button"
              onClick={() => runTourStep(tourStep + 1)}
              title="Next section"
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#121836] px-2.5 py-1 text-[10.5px] font-semibold text-white/85 hover:text-white"
            >
              <SkipForward className="h-3 w-3 text-[#5CE1FF]" />
              <span>Next</span>
            </button>
            <button
              type="button"
              onClick={toggleMuteTour}
              aria-label={muted ? "Unmute audio" : "Mute audio"}
              className="flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-[#121836] text-white/80 hover:text-white"
            >
              {muted ? <VolumeX className="h-3 w-3 text-[#FF8A80]" /> : <Volume2 className="h-3 w-3 text-[#6EE787]" />}
            </button>
            <button
              type="button"
              onClick={exitTour}
              className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10.5px] font-semibold text-white hover:bg-white/20"
            >
              <X className="h-3 w-3" />
              <span>Index</span>
            </button>
          </div>
        )}
      </div>

      {/* Interactive AI Tutor Narrated Video HUD (visible ONLY when user starts Guided Audio Walkthrough) */}
      {tourActive && activeTourStep && (
        <div
          data-tour-hud
          className="relative overflow-hidden rounded-xl border border-[#B9B4FF]/40 bg-gradient-to-r from-[#111638] via-[#151B42] to-[#0D122A] px-3.5 py-2.5 shadow-[0_12px_34px_-12px_rgba(59,49,222,0.85)]"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-start gap-2.5 min-w-0 flex-1">
              <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#3B31DE] text-white ring-1 ring-[#B9B4FF]/50">
                <Bot className="h-4 w-4 text-[#FFD84D]" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-tech text-[9.5px] font-bold uppercase tracking-wider text-[#FFD84D]">
                    {activeTourStep.cue}
                  </span>
                  <span className="font-display font-bold text-xs text-white truncate">
                    {activeTourStep.title}
                  </span>
                  {!tourPaused && !muted && (
                    <span className="inline-flex items-end gap-[2px] h-2.5 ml-1" aria-hidden="true">
                      {[6, 10, 5, 9, 7].map((h, wi) => (
                        <span
                          key={wi}
                          className="w-[2px] rounded-full bg-[#6EE787] animate-pulse"
                          style={{ height: h, animationDelay: `${wi * 0.12}s` }}
                        />
                      ))}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-[#D8D6FF]">
                  &ldquo;{activeTourStep.script}&rdquo;
                </p>
              </div>
            </div>

            {/* Interactive 01..05 Step Pills */}
            <div className="flex items-center gap-1 shrink-0">
              {TOUR_STEPS.map((st, idx) => {
                const isCur = idx === tourStep;
                const isDone = idx < tourStep;
                return (
                  <button
                    key={st.sectionId}
                    type="button"
                    onClick={() => runTourStep(idx)}
                    className={`rounded-md px-2 py-1 font-mono-tech text-[10px] font-bold transition-all ${
                      isCur
                        ? "bg-[#FFD84D] text-[#0B0B14] shadow-sm scale-105"
                        : isDone
                          ? "bg-[#6EE787]/20 text-[#6EE787] border border-[#6EE787]/35"
                          : "bg-white/[0.06] text-white/55 hover:text-white"
                    }`}
                  >
                    0{st.sectionId}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Sleek Proportional Progress Track */}
      <div className="flex h-1.5 w-full gap-[3px] overflow-hidden rounded-full bg-white/[0.05]">
        {totals.map((t, idx) => {
          const lit = tourActive ? idx === tourStep : !hoverSec || hoverSec === t.section.id;
          return (
            <button
              key={t.section.id}
              type="button"
              data-kseg
              aria-label={`${t.section.title}: ${t.topics} topics`}
              title={`${t.section.title} · ${t.topics} topics`}
              onMouseEnter={() => setHoverSec(t.section.id)}
              onMouseLeave={() => setHoverSec(null)}
              onClick={() => (tourActive ? runTourStep(idx) : onOpenSection(t.section.id))}
              className="relative h-full overflow-hidden rounded-full transition-opacity duration-300"
              style={{ flex: t.topics, background: SEC_COLOR[t.section.id], opacity: lit ? 1 : 0.22 }}
            >
              <span data-ix-scan className="absolute inset-y-0 -left-1/3 w-1/4 -skew-x-12 bg-white/50 blur-[2px]" />
            </button>
          );
        })}
      </div>

      {/* Cohesive ENTNT Dark Bento Section Cards (01 -> 05) */}
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2 lg:grid-cols-6">
        {totals.map(({ section: sec, parts: secParts, topics }, idx) => {
          const color = SEC_COLOR[sec.id];
          const Icon = SEC_ICON[sec.id];
          const span = sec.id === 4 ? "md:col-span-2 lg:col-span-4" : "lg:col-span-2";
          const isTourFocus = tourActive && tourStep === idx;
          const isTourDim = tourActive && tourStep !== idx;
          const isHoverDim = !tourActive && hoverSec !== null && hoverSec !== sec.id;

          return (
            <div
              key={sec.id}
              data-ix-card
              data-sec-id={sec.id}
              onMouseMove={spot}
              onMouseEnter={() => !tourActive && setHoverSec(sec.id)}
              onMouseLeave={() => !tourActive && setHoverSec(null)}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-[15px] border bg-gradient-to-br from-[#10152D] via-[#0C1023] to-[#080B18] p-2.5 text-white transition-all duration-300 ${span} ${
                isTourFocus ? "scale-[1.015] z-10" : isTourDim ? "opacity-35 scale-[0.985]" : isHoverDim ? "opacity-55" : "opacity-100"
              }`}
              style={{
                borderColor: isTourFocus
                  ? color
                  : hoverSec === sec.id
                    ? `${color}88`
                    : "rgba(255,255,255,0.1)",
                boxShadow: isTourFocus
                  ? `0 18px 44px -14px ${color}99, inset 0 0 0 1px ${color}`
                  : hoverSec === sec.id
                    ? `0 18px 40px -18px ${color}77, inset 0 0 0 1px ${color}44`
                    : "0 12px 28px -20px rgba(0,0,0,0.85)",
              }}
            >
              {/* Hover / Spotlight Radial Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{ background: `radial-gradient(240px circle at var(--mx,50%) var(--my,0%), ${color}26, transparent 68%)` }}
              />
              {/* Top Gradient Hairline */}
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[2px]"
                style={{ background: `linear-gradient(90deg, ${color}, ${color}33, transparent)` }}
              />

              {/* Subtle Ghost Step Numeral */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-2.5 top-0 select-none font-display text-[48px] font-extrabold leading-none text-transparent"
                style={{ WebkitTextStroke: `1px ${isTourFocus ? `${color}88` : `${color}30`}` }}
              >
                0{sec.id}
              </span>

              <div className="relative">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="inline-flex h-6 w-6 items-center justify-center rounded-lg border border-white/10"
                      style={{ background: `${color}20`, color }}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="font-mono-tech text-[9.5px] font-bold uppercase tracking-wider text-white/60">
                      0{sec.id} · {secParts.length} {secParts.length === 1 ? "Module" : "Modules"}
                    </span>
                  </div>

                  {isTourFocus && (
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono-tech text-[9px] font-bold text-[#080B16]"
                      style={{ background: color }}
                    >
                      <Sparkles className="h-2.5 w-2.5" /> Active
                    </span>
                  )}
                </div>

                <h3 className="mt-1.5 font-display text-[14.5px] font-extrabold leading-tight text-white">
                  {sec.title}
                </h3>
                <p className="mt-0.5 line-clamp-1 text-[10.5px] leading-snug text-[#9CA3C8]">
                  {sec.subtitle}
                </p>

                {/* Crisp Module Links */}
                <div className="mt-2 flex flex-wrap gap-[4px] border-t border-white/[0.08] pt-1.5">
                  {secParts.map((part, pIdx) => (
                    <button
                      key={part.partNumber}
                      type="button"
                      onClick={() => onOpenSection(sec.id, part.partNumber)}
                      className={`flex items-center gap-1 rounded-md border px-1.5 py-[2px] text-[9.5px] leading-tight font-medium transition-all hover:border-transparent hover:text-[#080B16] ${
                        isTourFocus
                          ? "border-white/25 bg-white/10 text-white"
                          : "border-white/[0.09] bg-white/[0.04] text-white/85"
                      }`}
                      onMouseEnter={(e) => (e.currentTarget.style.background = color)}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "")}
                    >
                      <span className="font-mono-tech text-[8.5px] font-bold opacity-65">
                        0{sec.id}.{pIdx + 1}
                      </span>
                      <span>{part.title}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative mt-2 flex items-center justify-between pt-0.5">
                <span className="font-mono-tech text-[9.5px] text-white/50">
                  Parts {secParts[0].partNumber}
                  {secParts.length > 1 ? `–${secParts[secParts.length - 1].partNumber}` : ""} ·{" "}
                  <b style={{ color }}>{topics}</b> topics
                </span>
                <button
                  type="button"
                  onClick={() => onOpenSection(sec.id)}
                  className="inline-flex items-center gap-1 text-[10.5px] font-bold transition-transform group-hover:translate-x-0.5"
                  style={{ color }}
                >
                  Explore <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  /* ------------------------------ DEEP DIVE ------------------------------ */
  let deepUI: React.ReactNode = null;
  if (activeSection && activePart) {
    const color = SEC_COLOR[activeSection.id];
    const prev = CURRICULUM_PARTS.find((p) => p.partNumber === activePart.partNumber - 1);
    const next = CURRICULUM_PARTS.find((p) => p.partNumber === activePart.partNumber + 1);
    deepUI = (
      <div data-deep className="pt-0.5 pb-1">
        <div className="relative flex h-[476px] flex-col overflow-hidden rounded-2xl border border-[#2A2A40] bg-[#0B0B14] text-white shadow-[0_30px_60px_-28px_rgba(30,24,128,0.7)]">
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
                  <h4 className="relative mt-2 font-display text-[24px] font-extrabold leading-tight">{activePart.title}</h4>
                  <p className="relative mt-1 max-w-xl text-[12px] leading-relaxed text-white/70">{activePart.summary}</p>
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
    <div ref={rootRef} data-tabpanel>
      {!deep && indexUI}
      <div ref={deepDiveRef}>{deepUI}</div>
    </div>
  );
};
