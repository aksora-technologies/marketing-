import React, { useCallback, useEffect, useRef, useState } from "react";
import { Bot, Captions, Check, Pause, Play, RotateCcw, X } from "lucide-react";
import { EpisodeScene } from "./EpisodeScene";

/* An illustrative lesson player that runs the real loop:
   watch → the video stops at a checkpoint → answer → (miss: the tutor re-explains) → resume → saved.
   Local state only; nothing is sent anywhere. */

export type Phase = "playing" | "checkpoint" | "wrong" | "right" | "resumed" | "saved";

const EPISODE_LEN = 360; // 06:00
const START = 178; // 02:58
const CHECKPOINT = 208; // 03:28
const END = 228; // 03:48
const CHAPTERS = [
  { at: 72, label: "Meet the Cast" },
  { at: CHECKPOINT, label: "Life of a Shipment" },
  { at: 304, label: "A Day On Board" },
];
const PORTS = [
  { x: 18, y: 62, name: "Ho Chi Minh" },
  { x: 36, y: 74, name: "Singapore" },
  { x: 63, y: 46, name: "Suez Canal" },
  { x: 84, y: 24, name: "Rotterdam" },
];

const CAPTIONS: Array<{ from: number; text: string }> = [
  { from: 0, text: "One container of sneakers leaves a factory near Ho Chi Minh City, bound for Rotterdam." },
  { from: 188, text: "Many people touch this voyage. Only one team keeps the ship itself running, every single day." },
  { from: 198, text: "Quick check before we sail on." },
  { from: CHECKPOINT + 0.5, text: "Exactly: the ship manager's team runs the vessel, its crew and its maintenance." },
  { from: 218, text: "Next stop, Singapore. Then the Suez Canal, and about a month at sea." },
];

const QUESTION = "Who maintains the Planned Maintenance System (PMS) and runs the vessel day to day?";
const OPTIONS = [
  { id: "A", label: "The Port State Control officer at each harbor" },
  { id: "B", label: "The Ship Manager's technical team & onboard engineers" },
  { id: "C", label: "The Charterer who rents the vessel for cargo" },
] as const;
const CORRECT = "B";

/* A miss gets a different picture of the idea, never the same line again. */
const TUTOR: Record<string, string> = {
  C: "Let's look at it another way: the charterer pays to move cargo from A to B (like renting a delivery fleet), while the ship manager keeps the engine room, crew, and Planned Maintenance System compliant.",
  A: "Think of a traffic checkpoint: Port State Control inspects a ship when it arrives in port, then it leaves. Nobody at the checkpoint services the engine. That daily work, logged in the PMS, belongs to the ship manager's technical team and the engineers on board.",
};

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const routePoint = (t: number) => {
  // Map episode time onto the four-port route for the illustration
  const u = Math.min(1, Math.max(0, t / EPISODE_LEN)) * (PORTS.length - 1);
  const i = Math.min(PORTS.length - 2, Math.floor(u));
  const f = u - i;
  return { x: PORTS[i].x + (PORTS[i + 1].x - PORTS[i].x) * f, y: PORTS[i].y + (PORTS[i + 1].y - PORTS[i].y) * f };
};

type Props = {
  phase: Phase;
  setPhase: (p: Phase) => void;
};

export const LessonDemo: React.FC<Props> = ({ phase, setPhase }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(START);
  const [paused, setPaused] = useState(true);
  const [started, setStarted] = useState(false);
  const [sel, setSel] = useState<string | null>(null);
  const [missed, setMissed] = useState<string[]>([]);
  const [lastMiss, setLastMiss] = useState<string>("C");
  const [cc, setCc] = useState(true);
  const visibleRef = useRef(false);
  const reduce = useRef(
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ).current;

  /* Playback: 1 demo second ≈ 6 episode seconds while playing */
  const timeRef = useRef(START);
  timeRef.current = time;
  useEffect(() => {
    if (paused || (phase !== "playing" && phase !== "resumed")) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (visibleRef.current && !document.hidden) {
        const nt = timeRef.current + dt * 6;
        if (phase === "playing" && nt >= CHECKPOINT) {
          setTime(CHECKPOINT);
          setPhase("checkpoint");
          return;
        }
        if (phase === "resumed" && nt >= END) {
          setTime(END);
          setPhase("saved");
          return;
        }
        timeRef.current = nt;
        setTime(nt);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [paused, phase, setPhase]);

  /* Start when the player is in view; pause when it leaves */
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        visibleRef.current = e.isIntersecting;
        if (e.isIntersecting && !started) {
          setStarted(true);
          if (reduce) {
            setTime(CHECKPOINT);
            setPhase("checkpoint");
          } else {
            setPaused(false);
          }
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [started, reduce, setPhase]);

  /* Keep the player in step when a step on the left is chosen */
  useEffect(() => {
    if (phase === "playing" && time >= CHECKPOINT) {
      setTime(START);
      setSel(null);
      setMissed([]);
      setPaused(false);
    }
    if (phase === "checkpoint" || phase === "wrong") {
      setTime(CHECKPOINT);
      setPaused(true);
    }
    if (phase === "wrong" && missed.length === 0) setMissed([lastMiss]);
    if (phase === "saved") {
      setTime(END);
      setPaused(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  /* After a correct answer, the video resumes by itself */
  useEffect(() => {
    if (phase !== "right") return;
    const id = window.setTimeout(() => {
      setPhase("resumed");
      setPaused(false);
    }, reduce ? 300 : 1800);
    return () => window.clearTimeout(id);
  }, [phase, reduce, setPhase]);

  const submit = useCallback(() => {
    if (!sel) return;
    if (sel === CORRECT) {
      setPhase("right");
    } else {
      setLastMiss(sel);
      setMissed((m) => (m.includes(sel) ? m : [...m, sel]));
      setPhase("wrong");
    }
  }, [sel, setPhase]);

  const tryAgain = () => {
    setSel(null);
    setPhase("checkpoint");
  };

  const replay = () => {
    setSel(null);
    setMissed([]);
    setTime(START);
    setPhase("playing");
    setPaused(false);
  };

  const atCheckpoint = phase === "checkpoint" || phase === "wrong" || phase === "right";
  const caption = [...CAPTIONS].reverse().find((c) => time >= c.from)?.text ?? "";
  const ship = routePoint(time);
  const pct = (time / EPISODE_LEN) * 100;
  const canToggle = phase === "playing" || phase === "resumed";
  const firstTry = missed.length === 0;

  return (
    <div ref={rootRef} className="overflow-hidden rounded-2xl border border-[#0B0B14]/15 bg-[#0B0B14] text-white shadow-[0_30px_60px_-30px_rgba(11,11,20,0.45)]">
      {/* Title bar */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-white/10 px-4 py-2.5">
        <span className="font-display text-[15.5px] font-semibold">Shipping in One Hour</span>
        <span className="text-xs text-[#8A8AA0]">Part 2 · The big picture in one hour</span>
        <span className="ml-auto rounded-full border border-white/15 px-2 py-0.5 font-mono-tech text-[10.5px] uppercase tracking-[0.1em] text-[#B9B4FF]">
          6-min episode
        </span>
      </div>

      {/* Stage */}
      <div className="relative">
      {/* Illustrated scene */}
        <div className="relative h-[210px] w-full overflow-hidden bg-[#101026] sm:h-[300px] lg:h-[440px]">
          <EpisodeScene
            travelled={Math.max(0, time - START)}
            playing={!paused && (phase === "playing" || phase === "resumed")}
            shipOnMap={ship}
            ports={PORTS}
          />

          {/* Narration indicator */}
          <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-black/45 px-2.5 py-1 text-[11px] text-white/85 backdrop-blur-sm sm:left-4 sm:top-4">
            <span className={`h-1.5 w-1.5 rounded-full ${paused ? "bg-[#8A8AA0]" : "animate-pulse bg-[#B9B4FF]"}`} />
            {paused ? (atCheckpoint ? "Paused for a checkpoint" : "Narration paused") : "Narrating"}
          </div>

          <div className="absolute left-3 top-11 hidden font-mono-tech text-[10px] uppercase tracking-[0.12em] text-white/55 sm:left-4 sm:top-12 sm:block">
            Chapter 2 · Life of a Shipment
            {phase === "playing" && <span className="ml-2 text-[#FFD84D]">· checkpoint at {fmt(CHECKPOINT)}</span>}
          </div>

          {/* Captions */}
          {cc && (
            <div className="absolute inset-x-3 bottom-3 flex justify-center sm:inset-x-8 sm:bottom-5">
              <p className="max-w-[520px] rounded-md bg-black/70 px-3 py-1 text-center text-[12px] leading-snug text-white sm:text-[13px]">
                {caption}
              </p>
            </div>
          )}

          {/* Paused veil */}
          <div
            className={`pointer-events-none absolute inset-0 bg-[#0B0B14]/55 transition-opacity duration-300 lg:bg-[#0B0B14]/85 ${atCheckpoint || phase === "saved" ? "opacity-100" : "opacity-0"}`}
            aria-hidden="true"
          />
          {atCheckpoint && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center lg:hidden">
              <span className="flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[12px] font-semibold text-[#0B0B14]">
                <Pause className="h-3.5 w-3.5" aria-hidden="true" /> Answer to continue
              </span>
            </div>
          )}
        </div>

        {/* Checkpoint, tutor and saved states: under the scene on small screens,
            laid over the paused scene on desktop so question and tutor read together */}
        {(atCheckpoint || phase === "saved") && (
          <div className="bg-[#F4F3EE] text-[#0B0B14] lg:absolute lg:inset-0 lg:grid lg:place-items-center lg:bg-transparent lg:px-8">
            {phase === "saved" ? (
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 p-4 sm:p-5 lg:w-full lg:max-w-[720px] lg:rounded-2xl lg:bg-[#F4F3EE] lg:p-6" aria-live="polite">
                <span className="flex items-center gap-2 text-[15px] font-semibold text-[#0B0B14]">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-[#3B31DE] text-white">
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </span>
                  Progress saved
                </span>
                <span className="text-sm text-[#5D5D6E]">Resume point {fmt(END)}</span>
                <span className="text-sm text-[#5D5D6E]">Topic 2.4 counts toward 291</span>
                <button
                  type="button"
                  onClick={replay}
                  className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[#0B0B14]/20 px-4 py-2 text-sm font-semibold hover:border-[#0B0B14]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B31DE]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Replay demo
                </button>
              </div>
            ) : (
              <div className="grid gap-3 p-4 sm:p-5 lg:w-full lg:max-w-[1000px] lg:grid-cols-[1.08fr_1fr] lg:items-stretch lg:gap-4 lg:p-0">
                {/* Question */}
                <div className="lg:rounded-2xl lg:bg-[#F4F3EE] lg:p-5">
                  <div className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#3B31DE]">
                    Checkpoint · {fmt(CHECKPOINT)}
                  </div>
                  <p id="lw-q" className="mt-1.5 font-display text-[17px] font-semibold leading-snug sm:text-[18px]">
                    {QUESTION}
                  </p>

                  <div role="radiogroup" aria-labelledby="lw-q" className="mt-3 space-y-1.5">
                    {OPTIONS.map((o) => {
                      const isMissed = missed.includes(o.id);
                      const isSel = sel === o.id;
                      const isRight = phase === "right" && o.id === CORRECT;
                      const locked = phase !== "checkpoint" || isMissed;
                      return (
                        <button
                          key={o.id}
                          type="button"
                          role="radio"
                          aria-checked={isSel || isRight}
                          disabled={locked}
                          onClick={() => setSel(o.id)}
                          className={`flex w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left text-[13.5px] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B31DE] ${
                            isRight
                              ? "border-[#3B31DE] bg-[#3B31DE] text-white"
                              : isMissed
                                ? "border-[#0B0B14]/10 bg-white/60 text-[#8A8AA0] line-through decoration-[#8A8AA0]/60"
                                : isSel
                                  ? "border-[#3B31DE] bg-white text-[#0B0B14] shadow-[0_0_0_1px_#3B31DE]"
                                  : "border-[#0B0B14]/12 bg-white text-[#0B0B14] hover:border-[#0B0B14]/30"
                          }`}
                        >
                          <span
                            className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border font-mono-tech text-[11px] ${
                              isRight ? "border-white/60 text-white" : isSel ? "border-[#3B31DE] bg-[#3B31DE] text-white" : "border-[#0B0B14]/20 text-[#5D5D6E]"
                            }`}
                          >
                            {isRight ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : isMissed ? <X className="h-3.5 w-3.5" aria-hidden="true" /> : o.id}
                          </span>
                          <span className="flex-1">{o.label}</span>
                          {isMissed && <span className="text-xs no-underline">Not quite</span>}
                        </button>
                      );
                    })}
                  </div>

                  {phase === "checkpoint" && (
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={submit}
                        disabled={!sel}
                        className="rounded-full bg-[#0B0B14] px-4 py-2 text-[13px] font-semibold text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B31DE] focus-visible:ring-offset-2"
                      >
                        Check answer
                      </button>
                      <span className="text-xs text-[#5D5D6E]">
                        {missed.length ? "Second try. Pick again." : "Pick one. The video waits for you."}
                      </span>
                    </div>
                  )}
                </div>

                {/* Response: hint, tutor or resume */}
                <div aria-live="polite" className="lg:flex">
                  {phase === "checkpoint" && (
                    <div className="hidden w-full flex-col justify-center rounded-2xl border border-white/15 p-5 text-white lg:flex">
                      <Pause className="h-5 w-5 text-[#B9B4FF]" aria-hidden="true" />
                      <p className="mt-3 font-display text-[19px] font-semibold leading-snug">The video stopped at {fmt(CHECKPOINT)}.</p>
                      <p className="mt-2 text-[13.5px] leading-relaxed text-white/70">
                        It carries on once you answer. Miss it, and the AI tutor explains the idea a different way first.
                      </p>
                    </div>
                  )}

                  {phase === "wrong" && (
                    <div className="flex w-full gap-3 rounded-xl border border-[#3B31DE]/20 bg-white p-4 lg:rounded-2xl lg:p-5">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#3B31DE] text-white">
                        <Bot className="h-[18px] w-[18px]" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <span className="text-sm font-semibold text-[#0B0B14]">ENTNT AI Tutor</span>
                          <span className="text-xs text-[#8A8AA0]">explains it a different way</span>
                        </div>
                        <p className="mt-1.5 text-[14px] leading-relaxed text-[#2C2C38]">{TUTOR[lastMiss] ?? TUTOR.C}</p>
                        <button
                          type="button"
                          onClick={tryAgain}
                          className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#0B0B14] px-4 py-2 text-sm font-semibold text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B31DE] focus-visible:ring-offset-2"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Try again
                        </button>
                      </div>
                    </div>
                  )}

                  {phase === "right" && (
                    <div className="flex w-full flex-col justify-center rounded-xl lg:rounded-2xl lg:border lg:border-white/15 lg:p-5 lg:text-white">
                      <p className="flex items-center gap-2 text-sm font-semibold text-[#3B31DE] lg:font-display lg:text-[19px] lg:text-white">
                        <Check className="h-4 w-4 lg:h-5 lg:w-5 lg:text-[#B9B4FF]" aria-hidden="true" />
                        {firstTry ? "Correct. The video resumes." : "Correct on the second try → the video resumes."}
                      </p>
                      <span className="mt-3 block h-1 w-full overflow-hidden rounded-full bg-[#0B0B14]/10 lg:bg-white/15">
                        <span className="block h-full w-full origin-left animate-[lw-resume_1.8s_linear_forwards] bg-[#3B31DE] lg:bg-[#B9B4FF]" />
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Controls + timeline */}
      <div className="flex items-center gap-3 px-4 py-2.5">
        <button
          type="button"
          onClick={() => canToggle && setPaused((p) => !p)}
          disabled={!canToggle}
          aria-label={paused ? "Play" : "Pause"}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-[#0B0B14] transition-opacity disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9B4FF]"
        >
          {paused ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
        </button>
        <span className="shrink-0 whitespace-nowrap font-mono-tech text-[11.5px] tabular-nums text-white/80">
          {fmt(time)} / {fmt(EPISODE_LEN)}
        </span>
        <div className="relative h-6 flex-1">
          <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-white/15" />
          <div className="absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-[#B9B4FF]" style={{ width: `${pct}%` }} />
          {CHAPTERS.map((c) => (
            <span
              key={c.at}
              title={c.at === CHECKPOINT ? `Checkpoint · ${fmt(c.at)}` : `${c.label} · ${fmt(c.at)}`}
              className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ${
                c.at === CHECKPOINT ? "h-3 w-3 border-2 border-[#0B0B14] bg-[#FFD84D]" : "h-2 w-0.5 bg-white/50"
              }`}
              style={{ left: `${(c.at / EPISODE_LEN) * 100}%` }}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => setCc((v) => !v)}
          aria-pressed={cc}
          aria-label="Captions"
          className={`grid h-8 w-8 shrink-0 place-items-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B9B4FF] ${
            cc ? "bg-white/15 text-white" : "text-white/50 hover:text-white"
          }`}
        >
          <Captions className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

    </div>
  );
};
