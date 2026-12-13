import React, { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SIX_MONTH_JOURNEY, JourneyMonth } from "../data/programmeData";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  Award,
  Banknote,
  Settings,
  Wrench,
  Briefcase,
  GraduationCap,
  ClipboardCheck,
  ShieldAlert,
  Coins,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const MONTH_ICON = {
  1: Settings,
  2: ClipboardCheck,
  3: Banknote,
  4: Wrench,
  5: Briefcase,
  6: GraduationCap,
} as const;

const YELLOW = "#FFD84D";
// Training, Eval gate, Paid (3 warm golds), Cert/PPO
const MONTH_COLORS = ["#3B31DE", "#7C3AED", "#FFD84D", "#FFC21A", "#FFB000", "#B9B4FF"];
const DARK_TEXT_ON = [false, false, true, true, true, true];

// What each month pays (monthly view) for the earnings strip
const EARN = [
  { v: 0, t: "Unpaid" },
  { v: 0, t: "Unpaid" },
  { v: 900, t: "$600 + $300" },
  { v: 300, t: "$300/mo" },
  { v: 300, t: "$300/mo" },
  { v: 1200, t: "PPO $1,200/mo" },
];

// A symmetric 6-spoke wooden helm: all six handles map 1-to-1 to Months 1-6 (60° spacing).
// Handles sit counter-clockwise from the pointer so the wheel turns clockwise (left -> right across the top).
const WHEEL_STEP = 60;
const HANDLES = Array.from({ length: 6 }).map((_, i) => ({ i, a: (-i * WHEEL_STEP * Math.PI) / 180 }));
const pol = (r: number, a: number) => ({ x: 300 + r * Math.cos(a), y: 300 + r * Math.sin(a) });

export const SixMonthJourney: React.FC = () => {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const burstRef = useRef<HTMLDivElement>(null);
  const rotRef = useRef({ a: 0 });
  const prevIdx = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [touched, setTouched] = useState(false);
  const activeMonth: JourneyMonth = SIX_MONTH_JOURNEY[activeIndex];
  const ActiveIcon = MONTH_ICON[activeMonth.month as keyof typeof MONTH_ICON] || Award;
  const activeHex = MONTH_COLORS[activeIndex];
  const darkTxt = DARK_TEXT_ON[activeIndex];

  const applyRot = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const a = rotRef.current.a;
    const wheel = root.querySelector<SVGGElement>("[data-wheel]");
    if (wheel) gsap.set(wheel, { rotation: a, svgOrigin: "300 300" });
    root.querySelectorAll<SVGTextElement>("[data-lbl]").forEach((el) => {
      const i = Number(el.dataset.lbl);
      const p = pol(262, (-i * WHEEL_STEP * Math.PI) / 180);
      gsap.set(el, { rotation: -a, svgOrigin: `${p.x} ${p.y}` });
      const k = Math.max(0, 1 - Math.abs(a - i * WHEEL_STEP) / WHEEL_STEP);
      el.style.opacity = String(0.45 + 0.55 * k);
      el.style.fill = k > 0.6 ? YELLOW : "#B9B4FF";
    });
    root.querySelectorAll<SVGGElement>("[data-handle]").forEach((el) => {
      const i = Number(el.dataset.handle);
      const k = Math.max(0, 1 - Math.abs(a - i * WHEEL_STEP) / WHEEL_STEP);
      const knob = el.querySelector<SVGElement>("[data-knob]");
      if (knob) {
        knob.style.stroke = k > 0.7 ? "#FFD84D" : "rgba(46,23,10,0.75)";
        knob.style.strokeWidth = k > 0.7 ? "2.4" : "1.1";
      }
    });
  }, []);

  // Continuous helm position (0..5). Everything that turns the wheel goes through here.
  const posRef = useRef({ p: 0 });
  const syncPos = useCallback(() => {
    const p = posRef.current.p;
    rotRef.current.a = p * WHEEL_STEP;
    applyRot();
    const idx = Math.max(0, Math.min(5, Math.round(p)));
    setActiveIndex((c) => (c === idx ? c : idx));
    const bar = rootRef.current?.querySelector<HTMLElement>("[data-sm-bar]");
    if (bar) bar.style.transform = `scaleX(${p / 5})`;
  }, [applyRot]);

  const driveTo = useCallback(
    (p: number, dur = 0.6, ease = "power3.out") => {
      const t = Math.max(0, Math.min(5, p));
      gsap.to(posRef.current, { p: t, duration: dur, ease, overwrite: true, onUpdate: syncPos });
    },
    [syncPos]
  );

  const goTo = useCallback(
    (i: number) => {
      setTouched(true);
      driveTo(Math.round(i), 0.75, "back.out(1.2)");
    },
    [driveTo]
  );

  // Coin burst (when Month 3 "Paid Starts" lands)
  const burst = useCallback(() => {
    const host = burstRef.current;
    if (!host) return;
    for (let i = 0; i < 18; i++) {
      const c = document.createElement("span");
      c.className = "absolute left-1/2 top-1/2 block rounded-full border border-[#B8860B]";
      const s = 10 + Math.random() * 8;
      c.style.cssText += `width:${s}px;height:${s}px;background:radial-gradient(circle at 30% 30%,#FFF1A8,#FFD84D 60%,#C99A06);box-shadow:0 0 10px rgba(255,216,77,.8)`;
      host.appendChild(c);
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      const dist = 90 + Math.random() * 150;
      gsap.fromTo(
        c,
        { x: 0, y: 0, scale: 0.4, opacity: 1 },
        {
          x: Math.cos(ang) * dist,
          y: Math.sin(ang) * dist + 120,
          rotation: Math.random() * 540,
          scale: 1,
          opacity: 0,
          duration: 1.3 + Math.random() * 0.5,
          ease: "power2.out",
          onComplete: () => c.remove(),
        }
      );
    }
  }, []);

  // Panel content swap animation + non-pinned wheel tween + coin burst
  useEffect(() => {
    const panel = panelRef.current;
    if (panel) {
      gsap.fromTo(
        panel.querySelectorAll("[data-pi]"),
        { y: 22, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, stagger: 0.06, ease: "power3.out", overwrite: true }
      );
      gsap.fromTo(
        panel.querySelector("[data-bignum]"),
        { x: 70, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.7, ease: "expo.out", overwrite: true }
      );
    }
    if (activeIndex === 2 && prevIdx.current !== 2 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) burst();
    prevIdx.current = activeIndex;
  }, [activeIndex, burst]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    applyRot();
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        // Heading highlight sweep
        gsap.fromTo(
          "[data-yl]",
          { backgroundSize: "0% 100%" },
          { backgroundSize: "100% 100%", duration: 1.1, ease: "power3.inOut", delay: 0.5, scrollTrigger: { trigger: "[data-yl]", start: "top 88%", once: true } }
        );

        // Stipend coin tickets drop in with a bounce + counters
        gsap.utils.toArray<HTMLElement>("[data-ticket]").forEach((t, i) => {
          const rot = [-3, 2.5, -2][i] ?? 0;
          gsap.set(t, { rotation: rot });
          const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-tickets]", start: "top 85%", once: true } });
          tl.from(t, { y: -180, opacity: 0, rotation: rot - 14, duration: 1.1, ease: "bounce.out" }, i * 0.18);
          const num = t.querySelector<HTMLElement>("[data-count]");
          if (num) {
            const target = Number(num.dataset.count);
            const o = { v: 0 };
            tl.to(o, { v: target, duration: 1.4, ease: "power2.out", onUpdate: () => (num.textContent = Math.round(o.v).toLocaleString("en-US")) }, i * 0.18 + 0.3);
          }
          t.addEventListener("pointerenter", () => gsap.to(t, { rotation: 0, y: -8, scale: 1.03, duration: 0.4, ease: "power3.out", overwrite: "auto" }));
          t.addEventListener("pointerleave", () => gsap.to(t, { rotation: rot, y: 0, scale: 1, duration: 0.7, ease: "elastic.out(1,0.55)", overwrite: "auto" }));
        });
        gsap.to("[data-hint-l]", { x: -4, duration: 0.7, repeat: -1, yoyo: true, ease: "sine.inOut" });
        gsap.to("[data-hint-r]", { x: 4, duration: 0.7, repeat: -1, yoyo: true, ease: "sine.inOut" });
        gsap.to("[data-coin-spin]", { rotationY: 360, duration: 3, ease: "none", repeat: -1, transformPerspective: 400, stagger: 0.4 });

        // Earnings bars grow when the stage enters (visible by default if this never fires)
        ScrollTrigger.create({
          trigger: ".sm-stage",
          start: "top 80%",
          once: true,
          onEnter: () =>
            gsap.fromTo(
              "[data-bar]",
              { scaleY: 0 },
              { scaleY: 1, transformOrigin: "bottom center", duration: 0.9, stagger: 0.1, ease: "back.out(1.5)" }
            ),
        });
      }, root);
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, [applyRot]);

  // The helm turns itself, left -> right (clockwise), until someone takes the wheel
  const hoverRef = useRef(false);
  useEffect(() => {
    if (touched || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const iv = setInterval(() => {
      if (hoverRef.current) return;
      const cur = Math.round(posRef.current.p);
      if (cur >= 5) driveTo(0, 1.4, "power2.inOut");
      else driveTo(cur + 1, 1, "power2.inOut");
    }, 4200);
    return () => clearInterval(iv);
  }, [touched, driveTo]);

  // Turn the helm with horizontal scroll (trackpad / shift+wheel), drag / swipe, or arrow keys.
  // Plain vertical scrolling is left alone, so the page always scrolls normally.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const area = stage.querySelector<HTMLElement>("[data-wheel-area]");
    let target: number | null = null;
    let snapTimer: ReturnType<typeof setTimeout> | undefined;
    const touch = () => setTouched(true);
    const enter = () => (hoverRef.current = true);
    const leave = () => (hoverRef.current = false);
    stage.addEventListener("pointerenter", enter);
    stage.addEventListener("pointerleave", leave);

    const onWheel = (e: WheelEvent) => {
      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
      if (!horizontal || e.ctrlKey) return;
      e.preventDefault();
      touch();
      const d = Math.abs(e.deltaX) > 0 ? e.deltaX : e.deltaY;
      target = Math.max(0, Math.min(5, (target ?? posRef.current.p) + d / 210));
      driveTo(target, 0.3, "power2.out");
      clearTimeout(snapTimer);
      snapTimer = setTimeout(() => {
        const r = Math.round(target ?? posRef.current.p);
        target = null;
        driveTo(r, 0.55, "back.out(1.4)");
      }, 130);
    };
    stage.addEventListener("wheel", onWheel, { passive: false });

    // pointer drag on the wheel
    let dragging = false;
    let startX = 0;
    let startP = 0;
    const down = (e: PointerEvent) => {
      dragging = true;
      startX = e.clientX;
      startP = posRef.current.p;
      gsap.killTweensOf(posRef.current);
      area?.setPointerCapture(e.pointerId);
      area?.classList.add("cursor-grabbing");
      touch();
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      posRef.current.p = Math.max(-0.25, Math.min(5.25, startP + (e.clientX - startX) / 150));
      syncPos();
    };
    const up = () => {
      if (!dragging) return;
      dragging = false;
      area?.classList.remove("cursor-grabbing");
      driveTo(Math.round(posRef.current.p), 0.6, "back.out(1.5)");
    };
    area?.addEventListener("pointerdown", down);
    area?.addEventListener("pointermove", move);
    area?.addEventListener("pointerup", up);
    area?.addEventListener("pointercancel", up);

    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        touch();
        driveTo(Math.round(posRef.current.p) + 1, 0.75, "back.out(1.2)");
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        touch();
        driveTo(Math.round(posRef.current.p) - 1, 0.75, "back.out(1.2)");
      }
    };
    stage.addEventListener("keydown", key);

    return () => {
      clearTimeout(snapTimer);
      stage.removeEventListener("pointerenter", enter);
      stage.removeEventListener("pointerleave", leave);
      stage.removeEventListener("wheel", onWheel);
      stage.removeEventListener("keydown", key);
      area?.removeEventListener("pointerdown", down);
      area?.removeEventListener("pointermove", move);
      area?.removeEventListener("pointerup", up);
      area?.removeEventListener("pointercancel", up);
    };
  }, [driveTo, syncPos]);

  return (
    <section
      id="six-month-journey"
      ref={rootRef}
      className="relative bg-[#F4F3EE] text-[#0B0B14] py-12 md:py-16 overflow-hidden blueprint-grid-y"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 -left-32 h-[420px] w-[420px] rounded-full bg-[#FFD84D]/40 blur-[110px]"
      />

      <div className="relative mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Eyebrow + legend */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 blueprint-dashed-b">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs font-semibold text-[#3B31DE] tracking-widest uppercase">(03)</span>
            <span data-rule className="h-px w-8 bg-[#3B31DE]" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-[#0B0B14]/65">Six-Month Transformation</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#0B0B14]/80">
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full bg-[#3B31DE]" /> Training
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full bg-[#7C3AED]" /> Eval Gate
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full bg-[#FFD84D] ring-1 ring-[#B8860B]/40" /> Paid ($600 + $300/mo)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full bg-[#B9B4FF]" /> Cert &amp; $1,200 PPO
            </span>
          </div>
        </div>

        {/* Header + stipend tickets */}
        <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <h2
              data-gsap-words
              className="font-display font-extrabold text-3xl sm:text-4xl xl:text-[46px] leading-[1.08] tracking-tight text-[#0B0B14]"
            >
              Six months from{" "}
              <span className="inline-block rounded-xl bg-[#3B31DE] px-2.5 py-0.5 text-white">beginner</span> to{" "}
              <span
                data-yl
                className="inline-block rounded-xl px-2.5 py-0.5 text-[#0B0B14]"
                style={{ backgroundImage: `linear-gradient(${YELLOW}, ${YELLOW})`, backgroundRepeat: "no-repeat", backgroundSize: "100% 100%" }}
              >
                paid shipping talent.
              </span>
            </h2>
            <p data-scrub-words className="text-sm sm:text-base text-[#0B0B14] max-w-xl leading-relaxed">
              Everyone starts equal in Month 1. Prove your skills in Months 1–2—top performers unlock paid fleet work from Month 3, while all learners can continue to completion.
            </p>
          </div>

          <div data-tickets className="lg:col-span-5 grid grid-cols-3 gap-2.5 pt-2">
            {[
              { n: 600, pre: "$", suf: "", sub: "one-time · Month 2 evaluation", cls: "bg-[#FFD84D] text-[#0B0B14] border-[#B8860B]/30" },
              { n: 300, pre: "$", suf: "/mo", sub: "Months 3–6 stipend", cls: "bg-[#0B0B14] text-white border-[#2A2A40]" },
              { n: 1200, pre: "$", suf: "/mo", sub: "PPO · top performers", cls: "bg-[#B9B4FF] text-[#0B0B14] border-[#3B31DE]/20" },
            ].map((t) => (
              <div
                key={t.sub}
                data-ticket
                className={`relative rounded-2xl border p-3 shadow-[0_18px_40px_-18px_rgba(11,11,20,0.5)] ${t.cls}`}
              >
                <span data-coin-spin className="mb-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-[#FFF1A8] to-[#C99A06] text-[#0B0B14] shadow">
                  <Coins className="h-3.5 w-3.5" />
                </span>
                <div className="font-display font-extrabold text-xl xl:text-[26px] leading-none tabular-nums whitespace-nowrap">
                  {t.pre}
                  <span data-count={t.n}>{t.n.toLocaleString("en-US")}</span>
                  <span className="text-[11px]">{t.suf}</span>
                </div>
                <div className="mt-1.5 text-[10px] leading-snug opacity-75">{t.sub}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Helm stage */}
        <div data-stage ref={stageRef} tabIndex={0} aria-label="Six-month helm. Use left and right arrow keys, drag, or scroll sideways to change month." className="sm-stage relative mt-8 outline-none">
          <div className="relative overflow-hidden rounded-[30px] bg-[#0B0B14] text-white border border-[#2A2A40] shadow-2xl p-4 sm:p-6 lg:p-7 flex flex-col lg:h-[664px]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_70%_at_20%_40%,rgba(255,216,77,0.14),transparent_70%),radial-gradient(60%_80%_at_90%_0%,rgba(59,49,222,0.4),transparent_70%)]"
            />
            <div ref={burstRef} aria-hidden="true" className="pointer-events-none absolute left-[22%] top-[42%] h-0 w-0 z-30" />

            {/* Top bar: stepper + progress */}
            <div className="relative flex flex-wrap items-center gap-2 mb-3">
              {SIX_MONTH_JOURNEY.map((m, i) => (
                <button
                  key={m.code}
                  type="button"
                  onClick={() => goTo(i)}
                  className={`rounded-full px-3 py-1 font-mono-tech text-[11px] font-semibold border transition-colors ${
                    i === activeIndex
                      ? "border-transparent text-[#0B0B14]"
                      : "bg-white/5 text-white/70 border-white/10 hover:border-white/40"
                  }`}
                  style={i === activeIndex ? { backgroundColor: MONTH_COLORS[i], color: DARK_TEXT_ON[i] ? "#0B0B14" : "#fff" } : undefined}
                >
                  {m.code} · {m.title.split(" ")[0]}
                </button>
              ))}
              <div className="relative ml-auto h-px w-28 sm:w-40 bg-white/10 overflow-hidden">
                <div data-sm-bar className="absolute inset-0 origin-left bg-[#FFD84D]" style={{ transform: "scaleX(0)" }} />
              </div>
              <span className="font-mono-tech text-[11px] text-white/60">
                <span className="text-white font-bold">0{activeMonth.month}</span> / 06
              </span>
            </div>

            <div className="relative flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center min-h-0">
              {/* Helm wheel */}
              <div className="lg:col-span-5 relative flex justify-center">
                <div data-wheel-area className="relative w-full max-w-[490px] cursor-grab select-none" style={{ touchAction: "pan-y" }}>
                  <div aria-hidden="true" className="pointer-events-none absolute inset-[12%] rounded-full bg-[#FFD84D]/10 blur-3xl" />
                  <svg viewBox="12 14 636 572" className="relative w-full h-auto overflow-visible drop-shadow-[0_18px_26px_rgba(0,0,0,0.55)]" aria-label="Ship's helm month selector">
                    <defs>
                      {/* Rich Mahogany / Teak Wood Gradients matching authentic ship helm craftsmanship */}
                      <linearGradient id="wood" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#DC8E54" />
                        <stop offset="32%" stopColor="#B6622D" />
                        <stop offset="68%" stopColor="#7C3916" />
                        <stop offset="100%" stopColor="#3E1908" />
                      </linearGradient>
                      <linearGradient id="woodLight" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#EEAE78" />
                        <stop offset="28%" stopColor="#BC6832" />
                        <stop offset="68%" stopColor="#7D3B17" />
                        <stop offset="100%" stopColor="#381607" />
                      </linearGradient>
                      <linearGradient id="handleTurn" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#F2B986" />
                        <stop offset="22%" stopColor="#C8723B" />
                        <stop offset="58%" stopColor="#89411C" />
                        <stop offset="86%" stopColor="#4F210C" />
                        <stop offset="100%" stopColor="#2A0F05" />
                      </linearGradient>
                      <linearGradient id="carvedPlaque" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4A2B1D" />
                        <stop offset="50%" stopColor="#23120B" />
                        <stop offset="100%" stopColor="#3B2114" />
                      </linearGradient>
                      <radialGradient id="woodHub" cx="38%" cy="32%" r="78%">
                        <stop offset="0%" stopColor="#D4844C" />
                        <stop offset="52%" stopColor="#86411D" />
                        <stop offset="85%" stopColor="#4D210C" />
                        <stop offset="100%" stopColor="#2B1005" />
                      </radialGradient>
                      <radialGradient id="ironRivet" cx="34%" cy="30%" r="72%">
                        <stop offset="0%" stopColor="#8D8B98" />
                        <stop offset="55%" stopColor="#2B2933" />
                        <stop offset="100%" stopColor="#0D0C12" />
                      </radialGradient>
                      <radialGradient id="brassStud" cx="35%" cy="30%" r="75%">
                        <stop offset="0%" stopColor="#FFF1A8" />
                        <stop offset="60%" stopColor="#D99B26" />
                        <stop offset="100%" stopColor="#785008" />
                      </radialGradient>
                    </defs>

                    {/* Fixed pointer cleanly outside active M0x label */}
                    <polygon points="598,300 628,285 628,315" fill="#FFD84D" />

                    <g data-wheel>
                      {/* Scaled 6-handle mahogany wooden helm so spoke tips stay cleanly inside M01-M06 orbit */}
                      <g transform="translate(300 300) scale(0.74) translate(-300 -300)">
                        {/* shadow disc visible through the open wheel */}
                        <circle cx="300" cy="300" r="176" fill="rgba(8,6,12,0.48)" />

                        {/* Outer & Inner Mahogany Stepped Rim (Felloe) */}
                        <circle cx="300" cy="300" r="196" fill="none" stroke="url(#wood)" strokeWidth="25" />
                        <circle cx="300" cy="300" r="208.5" fill="none" stroke="#F0B57E" strokeOpacity="0.45" strokeWidth="1.6" />
                        <circle cx="300" cy="300" r="184" fill="none" stroke="#240D04" strokeOpacity="0.9" strokeWidth="2.4" />
                        <circle cx="300" cy="300" r="171" fill="none" stroke="url(#woodLight)" strokeWidth="14" />
                        <circle cx="300" cy="300" r="163.5" fill="none" stroke="#240D04" strokeOpacity="0.85" strokeWidth="1.8" />
                        {/* Concentric Mahogany Wood Grain Streaks on Rim */}
                        {[188, 193, 199, 203, 170, 174].map((r, gi) => (
                          <circle
                            key={r}
                            cx="300"
                            cy="300"
                            r={r}
                            fill="none"
                            stroke={gi % 2 ? "#3E1706" : "#E8A26A"}
                            strokeOpacity={gi % 2 ? 0.35 : 0.22}
                            strokeWidth="0.9"
                            strokeDasharray={gi % 2 ? "44 12 16 20" : "28 18 10 14"}
                          />
                        ))}

                        {/* Six Carved Filigree Escutcheon Plaques cleanly midway between the 6 spokes */}
                        {Array.from({ length: 6 }).map((_, k) => {
                          const mid = -(k * WHEEL_STEP + WHEEL_STEP / 2);
                          return (
                            <g key={`dec${k}`} transform={`rotate(${mid} 300 300)`}>
                              <rect
                                x="488"
                                y="280"
                                width="17"
                                height="40"
                                rx="8"
                                fill="url(#carvedPlaque)"
                                stroke="#9B633B"
                                strokeOpacity="0.85"
                                strokeWidth="1.2"
                              />
                              <path
                                d="M496.5 285 V315 M492 290 C499 293, 494 297, 501 300 C494 303, 499 307, 492 310"
                                stroke="#C98A58"
                                strokeOpacity="0.72"
                                strokeWidth="1.1"
                                fill="none"
                              />
                            </g>
                          );
                        })}

                        {/* Six Symmetric Lathe-Turned Mahogany Spokes & Vasiform Handles (60° spacing) */}
                        {HANDLES.map(({ i }) => (
                          <g
                            key={i}
                            data-handle={i}
                            transform={`rotate(${-i * WHEEL_STEP} 300 300)`}
                            style={{ cursor: "pointer" }}
                            onClick={() => goTo(i)}
                          >
                            {/* Inner spoke rod + warm wood grain highlights */}
                            <rect x="358" y="294.5" width="116" height="11" fill="url(#handleTurn)" />
                            <line x1="364" y1="297.5" x2="468" y2="297.5" stroke="#53220B" strokeOpacity="0.4" strokeWidth="0.8" />
                            {/* Turned wooden baluster swell along inner spoke (matches reference helm silhouette) */}
                            <path
                              d="M366 293 C376 293, 380 288, 392 287.5 C406 287, 424 290.5, 442 292.5 C452 293.5, 458 290, 464 290 L464 310 C458 310, 452 306.5, 442 307.5 C424 309.5, 406 313, 392 312.5 C380 312, 376 307, 366 307 Z"
                              fill="url(#handleTurn)"
                              stroke="#2A1005"
                              strokeOpacity="0.7"
                              strokeWidth="0.9"
                            />
                            {/* Specular sheen along upper cylinder */}
                            <path
                              d="M374 293.5 C392 289.5, 418 291.5, 448 294"
                              fill="none"
                              stroke="#F7C799"
                              strokeOpacity="0.45"
                              strokeWidth="1.4"
                              strokeLinecap="round"
                            />
                            {/* Turned ring groove at hub side & rim side */}
                            <rect x="364" y="290" width="7" height="20" rx="2" fill="url(#wood)" stroke="#240D04" strokeWidth="0.9" />
                            <rect x="458" y="287" width="16" height="26" rx="2.5" fill="url(#woodLight)" stroke="#240D04" strokeWidth="1" />

                            {/* Stepped bevel rim collar + 3 Forged Iron Rivets */}
                            <rect
                              x="474"
                              y="285"
                              width="38"
                              height="30"
                              rx="3"
                              fill="url(#woodLight)"
                              stroke="#240D04"
                              strokeOpacity="0.85"
                              strokeWidth="1.2"
                            />
                            <circle cx="485" cy="291" r="3.1" fill="url(#ironRivet)" stroke="#110E14" strokeWidth="0.6" />
                            <circle cx="497" cy="300" r="3.3" fill="url(#ironRivet)" stroke="#110E14" strokeWidth="0.6" />
                            <circle cx="485" cy="309" r="3.1" fill="url(#ironRivet)" stroke="#110E14" strokeWidth="0.6" />
                            <circle cx="504" cy="291" r="2.3" fill="url(#ironRivet)" />
                            <circle cx="504" cy="309" r="2.3" fill="url(#ironRivet)" />

                            {/* Outer Lathe-Turned Mahogany Handle: collar + slender waist + rounded palm grip */}
                            <rect x="512" y="290" width="9" height="20" rx="2" fill="url(#wood)" stroke="#240D04" strokeWidth="1" />
                            <path
                              data-knob
                              d="M521 294.5 L533 295.5 C540 296, 544 289.5, 556 288 C571 286, 591 290, 592 300 C591 310, 571 314, 556 312 C544 310.5, 540 304, 533 304.5 L521 305.5 Z"
                              fill="url(#handleTurn)"
                              stroke="#2A1005"
                              strokeOpacity="0.78"
                              strokeWidth="1.1"
                              style={{ transition: "stroke .25s, stroke-width .25s" }}
                            />
                            {/* Glossy mahogany highlight + subtle longitudinal grain on palm grip */}
                            <path
                              d="M546 293.5 C558 290.5, 575 291, 585 295"
                              fill="none"
                              stroke="#FCE0BD"
                              strokeOpacity="0.58"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                            />
                            <path
                              d="M548 302 C560 303.5, 574 303, 584 301"
                              fill="none"
                              stroke="#401706"
                              strokeOpacity="0.35"
                              strokeWidth="0.9"
                            />
                            <path d="M533 295 V305 M542 293.5 V306.5" stroke="#240D04" strokeOpacity="0.5" strokeWidth="1" />
                          </g>
                        ))}

                        {/* Carved Mahogany Hub with Ornate Baroque Relief Ring */}
                        <circle cx="300" cy="300" r="68" fill="url(#woodHub)" stroke="#240D04" strokeWidth="2.2" />
                        <circle cx="300" cy="300" r="60" fill="none" stroke="#EAA66F" strokeOpacity="0.42" strokeWidth="1.4" />
                        <circle cx="300" cy="300" r="53" fill="#3B1A0B" stroke="#240D04" strokeWidth="1.8" />
                        {/* Carved Acanthus / Baroque Scroll Medallions around Hub */}
                        {Array.from({ length: 12 }).map((_, k) => (
                          <g key={k} transform={`rotate(${k * 30} 300 300)`}>
                            <ellipse
                              cx="300"
                              cy="264"
                              rx="7.5"
                              ry="14"
                              fill="none"
                              stroke="#C47C49"
                              strokeOpacity="0.72"
                              strokeWidth="1.4"
                            />
                            <path
                              d="M296 266 C298 259, 302 259, 304 266"
                              fill="none"
                              stroke="#ECC090"
                              strokeOpacity="0.45"
                              strokeWidth="0.9"
                            />
                          </g>
                        ))}
                        <circle cx="300" cy="300" r="35" fill="none" stroke="#C98952" strokeOpacity="0.6" strokeWidth="1.2" strokeDasharray="3 3" />
                        <circle cx="300" cy="300" r="24" fill="url(#woodHub)" stroke="#240D04" strokeWidth="1.4" />
                        <circle cx="300" cy="300" r="19" fill="url(#brassStud)" stroke="#4D2904" strokeWidth="1.1" />
                        <circle cx="300" cy="300" r="13.5" fill="#0B0B14" stroke="#5A3A00" strokeWidth="1" />
                        <image href="/entntlogo.svg" x="291.5" y="291.5" width="17" height="17" style={{ filter: "brightness(0) invert(1)", opacity: 0.92 }} />
                      </g>

                      {/* 6 Month Labels orbit cleanly outside the 6 handles and stay upright */}
                      {HANDLES.map(({ i, a }) => {
                        const p = pol(262, a);
                        return (
                          <text
                            key={i}
                            data-lbl={i}
                            x={p.x}
                            y={p.y}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fontSize={21}
                            fontWeight="800"
                            fontFamily="JetBrains Mono, monospace"
                            fill="#B9B4FF"
                            style={{ cursor: "pointer" }}
                            onClick={() => goTo(i)}
                          >
                            {`M0${i + 1}`}
                          </text>
                        );
                      })}
                    </g>
                  </svg>
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -bottom-1 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-[#FFD84D]/40 bg-[#0B0B14]/85 px-3.5 py-1.5 font-mono-tech text-[10.5px] text-[#FFD84D] backdrop-blur transition-opacity duration-500 ${touched ? "opacity-0" : "opacity-100"}`}
                  >
                    <ChevronLeft data-hint-l className="h-3.5 w-3.5" /> drag the helm → · swipe · scroll sideways <ChevronRight data-hint-r className="h-3.5 w-3.5" />
                  </div>
                </div>
              </div>

              {/* Month panel */}
              <div ref={panelRef} className="lg:col-span-7 relative min-w-0">
                <span
                  data-bignum
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-1 -top-6 font-display font-extrabold text-[120px] sm:text-[150px] leading-none text-transparent select-none"
                  style={{ WebkitTextStroke: `1.5px ${activeHex}55` }}
                >
                  0{activeMonth.month}
                </span>

                <div data-pi className="relative flex flex-wrap items-center gap-2">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 font-mono-tech text-[11px] font-bold"
                    style={{ backgroundColor: activeHex, color: darkTxt ? "#0B0B14" : "#FFFFFF" }}
                  >
                    <ActiveIcon className="h-3.5 w-3.5" />
                    MONTH 0{activeMonth.month} · {activeMonth.phaseLabel}
                  </span>
                  {activeMonth.milestoneBadge && (
                    <span className="inline-flex items-center rounded-full border border-[#FFD84D]/50 bg-[#FFD84D]/15 px-2.5 py-0.5 font-mono-tech text-[11px] font-semibold text-[#FFD84D]">
                      {activeMonth.milestoneBadge}
                    </span>
                  )}
                </div>

                <h3 data-pi className="relative mt-3 font-display font-extrabold text-2xl sm:text-[32px] leading-tight text-white">
                  {activeMonth.title}
                </h3>
                <p data-pi className="relative mt-2 text-[13px] sm:text-sm text-[#B9B4FF]/85 leading-relaxed max-w-2xl">
                  {activeMonth.summary}
                </p>

                <div data-pi className="relative mt-3 rounded-xl bg-white/[0.05] border border-[#FFD84D]/25 px-3 py-2 flex items-start gap-2 max-w-2xl">
                  <Clock className="h-3.5 w-3.5 text-[#FFD84D] shrink-0 mt-0.5" />
                  <p className="text-xs text-white/85 leading-snug">{activeMonth.scheduleNote}</p>
                </div>

                <div className="relative mt-3">
                  <div data-pi className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-[#FFD84D] mb-2">
                    Key Focus in {activeMonth.code}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {activeMonth.highlights.map((item) => (
                      <div key={item} data-pi className="rounded-lg bg-white/[0.05] border border-white/10 px-2.5 py-1.5 flex items-start gap-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: activeHex }} />
                        <span className="text-[11.5px] text-white/90 leading-snug">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Earnings strip + merit note + nav */}
            <div className="relative mt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
              <div className="lg:col-span-5">
                <div className="flex items-end gap-1.5 h-[78px]">
                  {EARN.map((e, i) => {
                    const h = e.v === 0 ? 8 : 12 + (e.v / 1200) * 46;
                    const on = i === activeIndex;
                    return (
                      <button key={i} type="button" onClick={() => goTo(i)} className="group flex-1 flex flex-col items-center justify-end gap-1 h-full">
                        <span className={`font-mono-tech text-[8.5px] leading-none text-center ${on ? "text-white" : "text-white/45"}`}>{e.t}</span>
                        <span
                          data-bar
                          className="w-full rounded-t-md transition-all duration-300"
                          style={{
                            height: h,
                            background:
                              e.v === 0
                                ? "repeating-linear-gradient(45deg, rgba(255,255,255,0.12) 0 4px, transparent 4px 8px)"
                                : i === 5
                                  ? "linear-gradient(to top, #7C73FF, #B9B4FF)"
                                  : "linear-gradient(to top, #C99A06, #FFD84D)",
                            outline: on ? "2px solid #fff" : "none",
                            outlineOffset: 2,
                            opacity: on ? 1 : 0.7,
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-7 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-start gap-2 text-[11.5px] text-[#8A8AA0] max-w-xl">
                  <ShieldAlert className="h-4 w-4 text-[#FFD84D] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-white">Merit selection:</strong> Paid slots at Month 2 depend on actual performance (not guaranteed to all). Anyone not selected can keep learning free and qualify later.
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => goTo(activeIndex - 1)}
                    disabled={activeIndex === 0}
                    aria-label="Previous month"
                    className="flex items-center gap-1 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-mono-tech disabled:opacity-35 hover:bg-white/10"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Prev
                  </button>
                  <button
                    type="button"
                    onClick={() => goTo(activeIndex + 1)}
                    disabled={activeIndex === 5}
                    aria-label="Next month"
                    className="flex items-center gap-1 rounded-full bg-[#FFD84D] text-[#0B0B14] px-3.5 py-1.5 text-xs font-mono-tech font-bold disabled:opacity-35 hover:bg-[#FFE58A]"
                  >
                    Next <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
