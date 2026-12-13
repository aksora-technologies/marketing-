import React, { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { REAL_WORK_TRACKS } from "../data/programmeData";
import { Briefcase, Check, Wrench, Building2, Anchor } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};


const PMS_JOBS = [
  { name: "Main engine overhaul", every: "Every 16,000 h", w: 62 },
  { name: "Generator 2 check", every: "Monthly", w: 35 },
  { name: "Fuel purifier clean", every: "Every 2,000 h", w: 88 },
];

const ERP_ROWS: { dirty: string[]; clean: string[] }[] = [
  { dirty: ["m.engine", "piston ?", "16000", "chief eng"], clean: ["Main Engine", "Piston ring", "16,000 h", "Chief Engineer"] },
  { dirty: ["gen 2", "filter", "monthly?", "2nd eng"], clean: ["Generator 2", "Fuel filter", "Monthly", "2nd Engineer"] },
  { dirty: ["purifier", "gasket", "2000hrs", "ETO"], clean: ["Purifier", "Gasket set", "2,000 h", "ETO"] },
  { dirty: ["pump#1", "N/A", "??", "super"], clean: ["Pump P-1", "Seal kit", "Annual", "Superintendent"] },
];

const QA_LINES = [
  { t: "Maintenance · create job from template", ok: true },
  { t: "Procurement · raise requisition", ok: true },
  { t: "Rest hours · overlapping shift", ok: false },
  { t: "Documents · open manual offline", ok: true },
];

const STAIRS = [
  { role: "PMS Administrator", h: 92, tone: "bg-[#3B31DE] text-white" },
  { role: "Technical Department", h: 138, tone: "bg-[#15152A] border border-[#3B31DE]/60 text-white" },
  { role: "Technical Superintendent", h: 184, tone: "bg-[#B9B4FF] text-[#0B0B14]" },
];

const SceneWindow: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="absolute left-1/2 top-[53%] w-[82%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-xl border border-[#B9B4FF]/30 bg-[#070814]/85 shadow-[0_0_40px_-8px_rgba(124,108,255,0.7)] backdrop-blur-md">
    <div className="flex items-center gap-1.5 border-b border-white/10 bg-white/[0.04] px-2.5 py-1.5">
      <span className="h-1.5 w-1.5 rounded-full bg-[#FF5F56]" />
      <span className="h-1.5 w-1.5 rounded-full bg-[#FFBD2E]" />
      <span className="h-1.5 w-1.5 rounded-full bg-[#27C93F]" />
      <span className="ml-1.5 truncate font-mono-tech text-[8.5px] uppercase tracking-wider text-[#B9B4FF]">{title}</span>
    </div>
    <div className="p-3">{children}</div>
  </div>
);

export const RealWorkShowcase: React.FC = () => {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const track = REAL_WORK_TRACKS[idx];
  const idxRef = useRef(0);
  const animRef = useRef(false);
  const hoverRef = useRef(false);
  const visibleRef = useRef(false);
  const timerRef = useRef<gsap.core.Tween | null>(null);
  const switchRef = useRef<(n: number) => void>(() => {});
  const DESK_SECONDS = 5;

  // Live UTC clock for the console HUD
  const [clock, setClock] = useState("");
  useEffect(() => {
    const tick = () => setClock(new Date().toISOString().slice(11, 19));
    tick();
    const iv = setInterval(tick, 1000);
    return () => clearInterval(iv);
  }, []);

  // Autoplay: every desk plays for a few seconds, the aperture "clicks" shut and opens on the next one
  const startTimer = useCallback(() => {
    const bar = rootRef.current?.querySelector<HTMLElement>("[data-rw-bar]");
    timerRef.current?.kill();
    if (bar) bar.style.transform = "scaleX(0)";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = { p: 0 };
    const tw = gsap.to(t, {
      p: 1,
      duration: DESK_SECONDS,
      ease: "none",
      onUpdate: () => bar && (bar.style.transform = `scaleX(${t.p})`),
      onComplete: () => switchRef.current(idxRef.current + 1),
    });
    if (hoverRef.current || !visibleRef.current) tw.pause();
    timerRef.current = tw;
  }, []);

  const switchTo = useCallback(
    (n: number) => {
      const next = (n + REAL_WORK_TRACKS.length) % REAL_WORK_TRACKS.length;
      if (animRef.current || next === idxRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        idxRef.current = next;
        setIdx(next);
        return;
      }
      animRef.current = true;
      timerRef.current?.kill();
      const root = rootRef.current;
      const screen = root?.querySelector<HTMLElement>("[data-screen]") ?? null;
      const bar = root?.querySelector<HTMLElement>("[data-scanbar]") ?? null;
      const noise = root?.querySelector<HTMLElement>("[data-noise]") ?? null;
      if (!screen || !bar || !noise) {
        idxRef.current = next;
        setIdx(next);
        animRef.current = false;
        startTimer();
        return;
      }
      const rgb = "drop-shadow(3px 0 rgba(255,0,170,0.75)) drop-shadow(-3px 0 rgba(0,229,255,0.75)) brightness(1.25)";
      gsap
        .timeline({
          onComplete: () => {
            animRef.current = false;
            startTimer();
          },
        })
        // signal tears: RGB split + horizontal jitter + static
        .set(screen, { filter: rgb })
        .to(noise, { opacity: 0.6, duration: 0.08 }, 0)
        .to(screen, { x: -7, skewX: 5, duration: 0.05, repeat: 5, yoyo: true, ease: "none" }, 0)
        .fromTo(bar, { top: "-20%", opacity: 1 }, { top: "110%", duration: 0.45, ease: "power1.in" }, 0.05)
        .add(() => {
          idxRef.current = next;
          setIdx(next);
        }, 0.24)
        .to(screen, { x: 0, skewX: 0, duration: 0.12, ease: "power2.out" }, 0.32)
        .set(screen, { filter: "none" }, 0.44)
        .to(noise, { opacity: 0, duration: 0.3 }, 0.36)
        .add(() => {
          const live = root?.querySelector<HTMLElement>(`[data-scene="${next}"]`);
          if (live) gsap.fromTo(live, { scale: 0.96, filter: "brightness(1.8)" }, { scale: 1, filter: "brightness(1)", duration: 0.45, ease: "power3.out", clearProps: "transform,filter" });
        }, 0.3);
    },
    [startTimer]
  );
  switchRef.current = switchTo;

  const goTo = useCallback((i: number) => switchTo(i), [switchTo]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    startTimer();
    const st = ScrollTrigger.create({
      trigger: stage,
      start: "top 80%",
      end: "bottom 20%",
      onToggle: (self) => {
        visibleRef.current = self.isActive;
        if (self.isActive && !hoverRef.current) timerRef.current?.resume();
        else timerRef.current?.pause();
      },
    });
    const enter = () => {
      hoverRef.current = true;
      timerRef.current?.pause();
    };
    const leave = () => {
      hoverRef.current = false;
      if (visibleRef.current) timerRef.current?.resume();
    };
    stage.addEventListener("pointerenter", enter);
    stage.addEventListener("pointerleave", leave);
    return () => {
      st.kill();
      timerRef.current?.kill();
      stage.removeEventListener("pointerenter", enter);
      stage.removeEventListener("pointerleave", leave);
    };
  }, [startTimer]);

  // Reveals
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    // Non-scrub reveals
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from("[data-chip]", {
          y: 18,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: "back.out(1.7)",
          scrollTrigger: { trigger: "[data-chips]", start: "top 90%", once: true },
        });

        // Hologram console: idle float, spinning neon border, floating tags, signal bars
        gsap.to("[data-holo-border]", { rotation: 360, duration: 6, ease: "none", repeat: -1 });
        gsap.to("[data-holo-float]", { y: -8, duration: 2.6, ease: "sine.inOut", repeat: -1, yoyo: true });
        gsap.utils.toArray<HTMLElement>("[data-tag]").forEach((t, i) => {
          gsap.to(t, { y: i % 2 ? 7 : -7, duration: 2 + i * 0.4, ease: "sine.inOut", repeat: -1, yoyo: true });
        });
        gsap.to("[data-sig] span", { scaleY: 0.35, duration: 0.45, ease: "sine.inOut", repeat: -1, yoyo: true, stagger: 0.12, transformOrigin: "bottom" });
        const holo = root.querySelector<HTMLElement>("[data-holo]");
        const wrap = root.querySelector<HTMLElement>("[data-holo-wrap]");
        if (holo && wrap && window.matchMedia("(hover: hover)").matches) {
          gsap.set(holo, { rotationY: -14, rotationX: 7, transformPerspective: 1400 });
          const ry = gsap.quickTo(holo, "rotationY", { duration: 0.6, ease: "power3" });
          const rx = gsap.quickTo(holo, "rotationX", { duration: 0.6, ease: "power3" });
          wrap.addEventListener("pointermove", (e) => {
            const r = wrap.getBoundingClientRect();
            const nx = (e.clientX - r.left) / r.width - 0.5;
            const ny = (e.clientY - r.top) / r.height - 0.5;
            ry(-14 + nx * 22);
            rx(7 - ny * 14);
          });
          wrap.addEventListener("pointerleave", () => {
            ry(-14);
            rx(7);
          });
        }

        // Staircase: blocks rise, climber hops up as you scroll
        const stairs = root.querySelector<HTMLElement>("[data-stairs]");
        if (stairs) {
          const blocks = gsap.utils.toArray<HTMLElement>("[data-stair]");
          const climber = stairs.querySelector<HTMLElement>("[data-climber]");
          const tl = gsap.timeline({
            scrollTrigger: { trigger: stairs, start: "top 85%", end: "bottom 55%", scrub: 0.7, invalidateOnRefresh: true },
          });
          tl.from(blocks, { scaleY: 0, transformOrigin: "bottom center", duration: 1, stagger: 0.55, ease: "power3.out" }, 0);
          if (climber) {
            const pos = (i: number) => {
              const b = blocks[i];
              const c = stairs.getBoundingClientRect();
              const r = b.getBoundingClientRect();
              return { x: r.left - c.left + r.width / 2 - 14, y: r.top - c.top - 30 };
            };
            tl.fromTo(climber, { x: () => pos(0).x, y: () => pos(0).y + 40, opacity: 0 }, { opacity: 1, x: () => pos(0).x, y: () => pos(0).y, duration: 0.6, ease: "power2.out" }, 0.9);
            tl.to(climber, { x: () => pos(1).x, y: () => pos(1).y, duration: 0.9, ease: "power1.inOut" }, 1.6);
            tl.to(climber, { x: () => pos(2).x, y: () => pos(2).y, duration: 0.9, ease: "power1.inOut" }, 2.6);
          }
          gsap.to("[data-climber]", { rotation: 8, duration: 0.8, repeat: -1, yoyo: true, ease: "sine.inOut" });
          gsap.to("[data-glow-top]", { opacity: 0.9, scale: 1.25, duration: 1.6, repeat: -1, yoyo: true, ease: "sine.inOut" });
        }
      }, root);
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  useEffect(() => {
    const strip = rootRef.current?.querySelector("[data-odo-strip]");
    if (strip) gsap.to(strip, { yPercent: -25 * idx, duration: 0.7, ease: "power3.inOut", overwrite: true });
  }, [idx]);

  // Desk change: text swap, odometer roll, restart that desk's live simulation
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-ti]", { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, stagger: 0.06, ease: "power3.out", overwrite: true });
      if (reduced) return;

      const scene = root.querySelector(`[data-scene="${idx}"]`);
      if (!scene) return;
      const q = <T extends Element = HTMLElement>(s: string) => Array.from(scene.querySelectorAll<T>(s));

      if (idx === 0) {
        const rh = scene.querySelector<HTMLElement>("[data-rh]");
        const bars = q("[data-jbar]");
        const stat = q("[data-jstat]");
        const o = { v: 14800 };
        const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.4 });
        tl.add(() => {
          bars.forEach((b, i) => gsap.set(b, { width: `${PMS_JOBS[i].w}%` }));
          stat.forEach((s) => {
            s.textContent = "OK";
            s.style.background = "rgba(39,201,63,0.18)";
            s.style.color = "#6EE787";
          });
          o.v = 14800;
        }, 0);
        tl.to(o, { v: 14868, duration: 5, ease: "none", onUpdate: () => rh && (rh.textContent = Math.round(o.v).toLocaleString("en-US")) }, 0);
        tl.to(bars[2], { width: "100%", duration: 1.6, ease: "power2.inOut" }, 1);
        tl.add(() => {
          stat[2].textContent = "DUE";
          stat[2].style.background = "rgba(255,216,77,0.2)";
          stat[2].style.color = "#FFD84D";
        }, 2.4);
        tl.to(bars[0], { width: "78%", duration: 1.2 }, 2);
        tl.add(() => {
          stat[2].textContent = "DONE ✓";
          stat[2].style.background = "rgba(185,180,255,0.2)";
          stat[2].style.color = "#B9B4FF";
        }, 4);
        tl.to({}, { duration: 1 });
      }

      if (idx === 1) {
        const curve = scene.querySelector<SVGPathElement>("[data-curve]");
        const anom = q("[data-anom]");
        const lab = q("[data-anom-label]");
        const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.6 });
        if (curve) tl.fromTo(curve, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 3.2, ease: "power1.inOut" }, 0);
        tl.fromTo(anom, { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: 0.5, ease: "back.out(3)" }, 2.1);
        tl.fromTo(lab, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4 }, 2.3);
        tl.fromTo("[data-ring-pulse]", { scale: 0.6, opacity: 0.9, transformOrigin: "50% 50%" }, { scale: 2.6, opacity: 0, duration: 1.1, repeat: 2, ease: "power1.out" }, 2.3);
        tl.to({}, { duration: 1 });
      }

      if (idx === 2) {
        const rows = q("[data-erow]");
        const scan = scene.querySelector<HTMLElement>("[data-scan]");
        const sync = scene.querySelector<HTMLElement>("[data-sync]");
        const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.4 });
        tl.add(() => {
          rows.forEach((r, ri) =>
            r.querySelectorAll<HTMLElement>("[data-cell]").forEach((c, ci) => {
              c.textContent = ERP_ROWS[ri].dirty[ci];
              c.style.background = "rgba(255,95,86,0.16)";
              c.style.color = "#FF9A92";
            })
          );
          if (sync) sync.textContent = "Cleaning…";
        }, 0);
        if (scan) tl.fromTo(scan, { yPercent: -10, opacity: 1 }, { yPercent: 100, duration: 3, ease: "none" }, 0.3);
        rows.forEach((r, ri) => {
          tl.add(() => {
            r.querySelectorAll<HTMLElement>("[data-cell]").forEach((c, ci) => {
              c.textContent = ERP_ROWS[ri].clean[ci];
              c.style.background = "rgba(39,201,63,0.16)";
              c.style.color = "#8FF0A4";
            });
          }, 0.5 + ri * 0.7);
        });
        if (scan) tl.to(scan, { opacity: 0, duration: 0.2 }, 3.3);
        tl.add(() => sync && (sync.textContent = "Synced ✓ audit-ready"), 3.4);
        tl.to({}, { duration: 1 });
      }

      if (idx === 3) {
        const lines = q("[data-tline]");
        const fin = q("[data-tfinal]");
        const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.6 });
        tl.set([...lines, ...fin], { opacity: 0, x: -12 }, 0);
        lines.forEach((l, i) => tl.to(l, { opacity: 1, x: 0, duration: 0.35, ease: "power2.out" }, 0.4 + i * 0.7));
        const failLine = lines[2];
        if (failLine) {
          tl.to(failLine, { x: 5, duration: 0.06, repeat: 5, yoyo: true }, 2.6);
          tl.fromTo(failLine, { backgroundColor: "rgba(255,95,86,0.0)" }, { backgroundColor: "rgba(255,95,86,0.22)", duration: 0.4, yoyo: true, repeat: 1 }, 2.5);
        }
        tl.to(fin, { opacity: 1, x: 0, duration: 0.4 }, 3.6);
        tl.to({}, { duration: 1.2 });
      }
    }, root);
    return () => ctx.revert();
  }, [idx]);

  return (
    <section
      id="real-work"
      ref={rootRef}
      className="relative bg-[#0B0B14] text-white py-12 md:py-16 overflow-x-clip"
    >
      <div className="relative mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 blueprint-dashed-dark-b">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs font-semibold text-[#B9B4FF] tracking-widest uppercase">(04)</span>
            <span data-rule className="h-px w-8 bg-[#B9B4FF]" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-[#8A8AA0]">Real-World Work</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3B31DE] bg-[#3B31DE]/25 px-3 py-1 font-mono-tech text-[11px] text-[#B9B4FF]">
            <Briefcase className="h-3.5 w-3.5" /> Selected Paid Trainees (Months 3–6)
          </span>
        </div>

        {/* Heading */}
        <div className="mt-7 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <h2
            data-gsap-words
            className="font-display font-extrabold text-3xl sm:text-4xl xl:text-[46px] leading-[1.06] tracking-tight max-w-2xl"
          >
            Learn the Industry. <span className="text-[#B9B4FF]">Experience the Work.</span>
          </h2>
          <p data-scrub-words className="text-xs sm:text-sm text-white/90 max-w-md leading-relaxed">
            Work inside four live ship-management desks alongside ENTNT&apos;s engineering team.
          </p>
        </div>

        {/* Aperture stage */}
        <div ref={stageRef} className="relative mt-6">
          <div className="relative overflow-hidden rounded-[30px] border border-[#2A2A40] bg-[#0E0E1C] p-4 sm:p-6 lg:p-7 flex flex-col lg:h-[650px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_60%_at_78%_50%,rgba(59,49,222,0.35),transparent_70%),radial-gradient(40%_50%_at_0%_100%,rgba(185,180,255,0.08),transparent_70%)]"
            />

            {/* Desk switcher */}
            <div data-chips className="relative flex flex-wrap items-center gap-2 mb-3">
              <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.16em] text-[#8A8AA0] mr-1">Work track</span>
              {REAL_WORK_TRACKS.map((t, i) => (
                <button
                  key={t.index}
                  type="button"
                  data-chip
                  onClick={() => goTo(i)}
                  className={`rounded-full px-3 py-1 font-mono-tech text-[11px] font-semibold border transition-colors ${
                    i === idx ? "bg-[#3B31DE] border-[#3B31DE] text-white" : "bg-white/5 border-white/10 text-white/65 hover:border-white/40"
                  }`}
                >
                  [{t.index}] {t.title}
                </button>
              ))}
              <span className="ml-auto flex items-center gap-2 font-mono-tech text-[10px] uppercase tracking-wider text-white/45">
                <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#B9B4FF] opacity-75" /><span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#B9B4FF]" /></span>
                Auto-play
              </span>
              <div className="relative h-[3px] w-24 overflow-hidden rounded-full bg-white/10 sm:w-36">
                <div data-rw-bar className="absolute inset-0 origin-left rounded-full bg-gradient-to-r from-[#7C6CFF] to-[#FFD84D]" style={{ transform: "scaleX(0)" }} />
              </div>
            </div>

            <div className="relative flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center min-h-0">
              {/* Left: desk details */}
              <div className="lg:col-span-6 min-w-0">
                <div className="flex items-center gap-3">
                  <div className="flex items-center font-mono-tech font-bold text-4xl sm:text-5xl text-white leading-none select-none" aria-hidden="true">
                    <span className="text-[#B9B4FF]">[</span>
                    <span className="odo-digit-col">
                      <span className="odo-digit-strip">
                        <span>0</span>
                      </span>
                    </span>
                    <span className="odo-digit-col" style={{ height: "1.05em" }}>
                      <span data-odo-strip className="odo-digit-strip">
                        {["1", "2", "3", "4"].map((n) => (
                          <span key={n}>{n}</span>
                        ))}
                      </span>
                    </span>
                    <span className="text-[#B9B4FF]">]</span>
                  </div>
                  <span data-ti className="font-mono-tech text-[11px] text-[#B9B4FF] leading-snug">{track.tagline}</span>
                </div>

                <h3 data-ti className="mt-3 font-display font-extrabold text-3xl sm:text-[38px] leading-[1.05] text-white">
                  {track.title}
                </h3>
                <p data-ti className="mt-2 text-[13px] sm:text-sm text-[#B9B4FF]/80 leading-relaxed max-w-xl">{track.description}</p>

                <ul className="mt-3 space-y-1.5 max-w-xl">
                  {track.deliverables.map((d) => (
                    <li key={d} data-ti className="flex items-start gap-2 text-[12.5px] text-white/90">
                      <Check className="h-3.5 w-3.5 text-[#B9B4FF] shrink-0 mt-0.5" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>

                <div data-ti className="mt-4 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#8A8AA0]">
                  [{track.index}] {track.diagramLabel}
                </div>
                <div className="mt-1.5 grid grid-cols-1 sm:grid-cols-3 gap-2 max-w-xl">
                  {track.metrics.map((m) => (
                    <div key={m.label} data-ti className="rounded-xl border border-[#2A2A40] bg-[#15152A]/80 px-3 py-2">
                      <div className="text-[10px] text-[#8A8AA0]">{m.label}</div>
                      <div className="mt-0.5 font-mono-tech text-[11.5px] font-semibold text-white leading-snug">{m.value}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: holographic desk console */}
              <div className="lg:col-span-6 flex flex-col items-center">
                <div data-holo-wrap className="relative w-full max-w-[520px] py-4" style={{ perspective: "1400px" }}>
                  <div data-holo-float className="relative">
                    <div data-holo className="relative" style={{ transformStyle: "preserve-3d", transform: "rotateY(-14deg) rotateX(7deg)" }}>
                      {/* neon border */}
                      <div className="relative overflow-hidden rounded-[22px] p-[2px] shadow-[0_40px_90px_-30px_rgba(59,49,222,0.9)]">
                        <div data-holo-border aria-hidden="true" className="absolute -inset-[60%] bg-[conic-gradient(from_0deg,#3B31DE,#B9B4FF,#FFD84D,#5CE1FF,#3B31DE)]" />
                        <div data-screen className="relative aspect-[4/3.1] overflow-hidden rounded-[20px] bg-[#070814]">
                    {REAL_WORK_TRACKS.map((t, i) => (
                              <div
                                key={t.index}
                                data-scene={i}
                                        className={`absolute inset-0 ${i === idx ? "opacity-100" : "opacity-0 pointer-events-none"}`}
                              >
                                <img src={t.image} alt={t.title} className="absolute inset-0 h-full w-full object-cover opacity-45 mix-blend-luminosity" />
                                <div className="absolute inset-0 bg-gradient-to-b from-[#1E1880]/70 via-[#070814]/75 to-[#070814]/95" />

                                {i === 0 && (
                                  <SceneWindow title="Planned Maintenance System">
                                    <div className="flex items-center justify-between">
                                      <span className="font-mono-tech text-[8.5px] uppercase tracking-wider text-[#8A8AA0]">Running hours</span>
                                      <span data-rh className="font-mono-tech text-sm font-bold text-white tabular-nums">14,800</span>
                                    </div>
                                    <div className="mt-2 space-y-2">
                                      {PMS_JOBS.map((j, k) => (
                                        <div key={j.name}>
                                          <div className="flex items-center justify-between gap-2">
                                            <span className="truncate text-[10px] font-semibold text-white">{j.name}</span>
                                            <span className="shrink-0 rounded bg-white/10 px-1.5 py-px font-mono-tech text-[8px] text-[#B9B4FF]">{j.every}</span>
                                            <span data-jstat className="shrink-0 rounded px-1.5 py-px font-mono-tech text-[8px] font-bold" style={{ background: "rgba(39,201,63,0.18)", color: "#6EE787" }}>OK</span>
                                          </div>
                                          <div className="mt-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                                            <div data-jbar className="h-full rounded-full bg-gradient-to-r from-[#3B31DE] to-[#B9B4FF]" style={{ width: `${PMS_JOBS[k].w}%` }} />
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </SceneWindow>
                                )}

                                {i === 1 && (
                                  <SceneWindow title="Voyage & Emissions Analytics">
                                    <svg viewBox="0 0 300 150" className="h-auto w-full">
                                      {[30, 60, 90, 120].map((y) => (
                                        <line key={y} x1="20" x2="290" y1={y} y2={y} stroke="rgba(255,255,255,0.07)" />
                                      ))}
                                      <line x1="20" y1="10" x2="20" y2="130" stroke="rgba(255,255,255,0.3)" />
                                      <line x1="20" y1="130" x2="290" y2="130" stroke="rgba(255,255,255,0.3)" />
                                      <path d="M20 124 C80 122 130 104 180 78 S250 36 288 24" fill="none" stroke="#8A8AA0" strokeWidth="1.6" strokeDasharray="4 4" />
                                      <path
                                        data-curve
                                        pathLength={1}
                                        strokeDasharray="1"
                                        strokeDashoffset="1"
                                        d="M20 124 C70 123 110 112 150 94 S186 70 204 54 L214 74 C236 58 262 46 288 38"
                                        fill="none"
                                        stroke="#B9B4FF"
                                        strokeWidth="2.4"
                                        strokeLinecap="round"
                                      />
                                      <circle data-ring-pulse cx="204" cy="54" r="8" fill="none" stroke="#FFD84D" strokeWidth="1.5" />
                                      <circle data-anom cx="204" cy="54" r="4.5" fill="#FFD84D" />
                                      <g data-anom-label opacity="0">
                                        <rect x="212" y="26" width="62" height="14" rx="4" fill="#FFD84D" />
                                        <text x="243" y="36" textAnchor="middle" fontSize="8" fontWeight="800" fill="#0B0B14" fontFamily="JetBrains Mono, monospace">ANOMALY</text>
                                      </g>
                                      <text x="22" y="143" fontSize="8" fill="#8A8AA0" fontFamily="JetBrains Mono, monospace">Knots vs. RPM</text>
                                      <text x="288" y="143" textAnchor="end" fontSize="8" fill="#8A8AA0" fontFamily="JetBrains Mono, monospace">fuel MT/day</text>
                                    </svg>
                                    <div className="mt-1 flex gap-3 font-mono-tech text-[8px] text-[#8A8AA0]">
                                      <span><i className="mr-1 inline-block h-[2px] w-3 align-middle border-t border-dashed border-[#8A8AA0]" />Sea-trial baseline</span>
                                      <span><i className="mr-1 inline-block h-[2px] w-3 align-middle bg-[#B9B4FF]" />Real voyage logs</span>
                                    </div>
                                  </SceneWindow>
                                )}

                                {i === 2 && (
                                  <SceneWindow title="ENTNT Shipping ERP Sync">
                                    <div className="relative">
                                      <div className="grid grid-cols-4 gap-1 pb-1 font-mono-tech text-[8px] uppercase tracking-wider text-[#B9B4FF]">
                                        {["Machine", "Part", "Rule", "Person"].map((h) => (
                                          <span key={h}>{h}</span>
                                        ))}
                                      </div>
                                      <div className="space-y-1">
                                        {ERP_ROWS.map((r, ri) => (
                                          <div key={ri} data-erow className="grid grid-cols-4 gap-1">
                                            {r.dirty.map((c, ci) => (
                                              <span
                                                key={ci}
                                                data-cell
                                                className="truncate rounded px-1.5 py-1 font-mono-tech text-[9px]"
                                                style={{ background: "rgba(255,95,86,0.16)", color: "#FF9A92" }}
                                              >
                                                {c}
                                              </span>
                                            ))}
                                          </div>
                                        ))}
                                      </div>
                                      <span data-scan aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-transparent via-[#B9B4FF]/35 to-transparent" />
                                    </div>
                                    <div className="mt-2 flex items-center gap-1.5 font-mono-tech text-[8.5px] text-[#B9B4FF]">
                                      <Building2 className="h-3 w-3" /> Office ↔ Ship · <span data-sync className="text-white">Cleaning…</span>
                                    </div>
                                  </SceneWindow>
                                )}

                                {i === 3 && (
                                  <SceneWindow title="Domain-driven software QA">
                                    <div className="space-y-1.5 font-mono-tech text-[9.5px]">
                                      {QA_LINES.map((l) => (
                                        <div key={l.t} data-tline className="flex items-center justify-between gap-2 rounded px-1.5 py-1">
                                          <span className="truncate text-white/85">▸ {l.t}</span>
                                          <span
                                            className="shrink-0 rounded px-1.5 py-px text-[8px] font-bold"
                                            style={l.ok ? { background: "rgba(39,201,63,0.18)", color: "#6EE787" } : { background: "rgba(255,95,86,0.22)", color: "#FF8A82" }}
                                          >
                                            {l.ok ? "PASS" : "FAIL"}
                                          </span>
                                        </div>
                                      ))}
                                      <div data-tfinal className="flex items-center gap-1.5 pt-1 text-[#B9B4FF]">
                                        <Wrench className="h-3 w-3" /> Edge case logged → sent to developers ✓
                                      </div>
                                    </div>
                                  </SceneWindow>
                                )}
                              </div>
                            ))}


                          {/* holo grid + scanlines + static */}
                          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-30" style={{ backgroundImage: "linear-gradient(rgba(185,180,255,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(185,180,255,0.12) 1px, transparent 1px)", backgroundSize: "26px 26px" }} />
                          <div aria-hidden="true" className="pointer-events-none absolute inset-0 rw-scanlines" />
                          <div data-noise aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 mix-blend-screen rw-noise" />
                          <div data-scanbar aria-hidden="true" className="pointer-events-none absolute inset-x-0 h-[14%] opacity-0 bg-gradient-to-b from-transparent via-white/60 to-transparent" style={{ top: "-20%" }} />

                          {/* HUD */}
                          <div className="pointer-events-none absolute inset-0">
                            {["left-3 top-3 border-l-2 border-t-2", "right-3 top-3 border-r-2 border-t-2", "left-3 bottom-3 border-l-2 border-b-2", "right-3 bottom-3 border-r-2 border-b-2"].map((c) => (
                              <span key={c} className={`absolute h-5 w-5 border-[#B9B4FF] ${c}`} />
                            ))}
                            <div className="absolute inset-x-5 top-3.5 flex items-center justify-between gap-3 font-mono-tech text-[9px] uppercase tracking-[0.14em]">
                              <span className="min-w-0 truncate text-[#B9B4FF]">Desk {track.index} · {track.diagramLabel}</span>
                              <span className="flex shrink-0 items-center gap-2 whitespace-nowrap text-white/80">
                                <span data-sig className="flex h-2.5 items-end gap-[2px]">
                                  {[4, 7, 10].map((h) => (
                                    <span key={h} className="w-[3px] rounded-sm bg-[#6EE787]" style={{ height: h }} />
                                  ))}
                                </span>
                                <span className="flex items-center gap-1"><i className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FF5F56]" /> Live</span>
                                <span className="tabular-nums text-white/60">{clock} UTC</span>
                              </span>
                            </div>
                            <div className="absolute inset-x-5 bottom-3.5 grid grid-cols-3 gap-2 font-mono-tech text-[8.5px]">
                              {track.metrics.map((m) => (
                                <div key={m.label} className="truncate">
                                  <span className="block uppercase tracking-wider text-white/40">{m.label}</span>
                                  <span className="block truncate text-[#FFD84D]">{m.value}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* floating holographic tags in depth */}
                      <div data-tag className="absolute -left-6 top-[14%] hidden sm:block rounded-lg border border-[#5CE1FF]/50 bg-[#070814]/85 px-2.5 py-1.5 font-mono-tech text-[9.5px] text-[#5CE1FF] shadow-[0_0_24px_-4px_rgba(92,225,255,0.7)] backdrop-blur" style={{ transform: "translateZ(70px)" }}>
                        {track.tagline.split(" · ")[0]}
                      </div>
                      <div data-tag className="absolute -right-5 top-[44%] hidden sm:block rounded-lg border border-[#FFD84D]/50 bg-[#070814]/85 px-2.5 py-1.5 font-mono-tech text-[9.5px] text-[#FFD84D] shadow-[0_0_24px_-4px_rgba(255,216,77,0.7)] backdrop-blur" style={{ transform: "translateZ(110px)" }}>
                        {track.tagline.split(" · ")[1] ?? track.title}
                      </div>
                      <div data-tag className="absolute -left-4 bottom-[10%] hidden sm:block rounded-lg border border-[#B9B4FF]/50 bg-[#070814]/85 px-2.5 py-1.5 font-mono-tech text-[9.5px] text-[#B9B4FF] shadow-[0_0_24px_-4px_rgba(185,180,255,0.7)] backdrop-blur" style={{ transform: "translateZ(50px)" }}>
                        [{track.index}] {track.title}
                      </div>
                    </div>
                  </div>
                </div>

                <p className="mt-2 text-center font-mono-tech text-[11px] text-[#8A8AA0]">
                  Active: [{track.index}] {track.title} · Auto-playing · tap a desk to jump
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Career staircase */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-5 space-y-2 pb-2">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#B9B4FF]">
              Career Path · Shore-Based Technical Track
            </span>
            <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-white leading-tight">
              How practical shipping skills lead to technical departments
            </h3>
            <p className="text-sm text-[#8A8AA0]">
              PMS administration is the usual entry point into a Greek ship manager&apos;s technical team.
            </p>
          </div>

          <div data-stairs className="relative lg:col-span-7 flex items-end gap-0 h-[240px] sm:h-[270px]">
            <div data-climber aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#3B31DE] shadow-[0_0_20px_4px_rgba(185,180,255,0.7)] opacity-0">
              <Anchor className="h-3.5 w-3.5" />
            </div>
            {STAIRS.map((s, i) => (
              <div key={s.role} className="relative flex-1 flex items-end">
                <div
                  data-stair
                  className={`relative w-full rounded-t-2xl p-3 sm:p-4 flex flex-col justify-between shadow-2xl ${s.tone}`}
                  style={{ height: s.h + (typeof window !== "undefined" && window.innerWidth >= 640 ? 28 : 0) }}
                >
                  {i === 2 && (
                    <span data-glow-top aria-hidden="true" className="pointer-events-none absolute -top-5 left-1/2 h-10 w-24 -translate-x-1/2 rounded-full bg-[#B9B4FF]/60 blur-xl opacity-50" />
                  )}
                  <span className="font-mono-tech text-[10px] font-bold opacity-70">STEP 0{i + 1}</span>
                  <span className="font-display font-bold text-sm sm:text-base leading-tight">{s.role}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
