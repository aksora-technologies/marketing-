import React, { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Play,
  Pause,
  Subtitles,
  Bot,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  BookOpenCheck,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Search,
  Star,
  MoreVertical,
  Plus,
  X,
  Users,
  MapPin,
  Wrench,
  Apple,
  Wifi,
  BatteryFull,
  Compass,
  Mail,
  Calendar,
  Folder,
  Music2,
  MessageCircle,
  Lock,
  Check,
  Flag,
  Layers,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

type SceneId = "cast" | "voyage" | "maintenance";
type Phase = "play" | "checkpoint" | "done";

const LESSON_SCENES: { id: SceneId; time: string; label: string; caption: string; from: number }[] = [
  { id: "cast", time: "01:12", label: "01 · Meet the Cast", from: 0, caption: "Shipping is a team sport: owners, managers, charterers, brokers, agents, class, flag, port state, and insurers." },
  { id: "voyage", time: "03:28", label: "02 · Life of a Shipment", from: 33, caption: "One container of sneakers travels from a factory in Vietnam through Singapore and the Suez Canal to Rotterdam (~1 month at sea)." },
  { id: "maintenance", time: "05:04", label: "03 · A Day On Board", from: 75, caption: "In the engine room, planned maintenance never stops—some jobs come due every month, others every few thousand running hours." },
];

const QUIZ_OPTIONS = [
  {
    id: "a",
    label: "The Port State Control officer at each harbor",
    correct: false,
    role: "Port State Control",
    tutorReply:
      "Not quite! Port State Control inspects vessels to enforce international conventions and can detain an unsafe ship—but they don't run day-to-day maintenance. Who manages machinery schedules between ports?",
  },
  {
    id: "b",
    label: "The Ship Manager's technical team & onboard engineers",
    correct: true,
    role: "Ship manager",
    tutorReply:
      "Spot on! While the shipowner owns the asset and Class verifies rules, the ship manager runs the vessel 24/7—planning overhauls, ordering spares, and tracking running hours in the PMS.",
  },
  {
    id: "c",
    label: "The Charterer who rents the vessel for cargo",
    correct: false,
    role: "Charterer",
    tutorReply:
      "Let's look at it another way: the charterer pays to move cargo from A to B (like renting a delivery fleet), while the ship manager keeps the engine room, crew, and Planned Maintenance System compliant.",
  },
];

const ROLES = [
  { name: "Shipowner", does: "owns it" },
  { name: "Class", does: "verifies rules" },
  { name: "Port State Control", does: "inspects" },
  { name: "Charterer", does: "rents it" },
  { name: "Ship manager", does: "runs it daily" },
];

const PLATFORM_FEATURES = [
  { title: "5–20 min narrated lessons", desc: "Short, focused episodes with captions and custom illustrations." },
  { title: "Videos that pause", desc: "Key checkpoints stop the video to verify understanding before continuing." },
  { title: "AI Tutor that re-explains", desc: "A wrong answer opens a guided explanation from a fresh angle." },
  { title: "26 parts · 291 topics", desc: "Professional shipping-exam level tests, progress tracking & spaced review." },
];

const ACTORS = [
  { name: "Shipowner", desc: "Owns the ship", hi: false },
  { name: "Ship manager", desc: "Runs it day to day", hi: true },
  { name: "Charterer", desc: "Rents the ship", hi: false },
  { name: "Shipper", desc: "Sends cargo", hi: false },
  { name: "Receiver", desc: "Collects cargo", hi: false },
  { name: "Port agent", desc: "Port care", hi: false },
  { name: "Flag state", desc: "Registry", hi: false },
  { name: "Class society", desc: "Build & rules", hi: false },
  { name: "Port control", desc: "Inspections", hi: false },
  { name: "Insurer", desc: "Covers risk", hi: false },
];

const DOCK = [
  { Icon: Compass, from: "#4FA3FF", to: "#2563EB", label: "Safari" },
  { Icon: Mail, from: "#7DD3FC", to: "#0EA5E9", label: "Mail" },
  { Icon: Calendar, from: "#FF8A80", to: "#EF4444", label: "Calendar" },
  { Icon: Folder, from: "#93C5FD", to: "#3B82F6", label: "Files" },
  { Icon: MessageCircle, from: "#86EFAC", to: "#22C55E", label: "Messages" },
  { Icon: Music2, from: "#F9A8D4", to: "#EC4899", label: "Music" },
];

const fmt = (p: number) => {
  const s = Math.round((p / 100) * 360);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};
const sceneAt = (p: number): SceneId => (p < 33 ? "cast" : p < 75 ? "voyage" : "maintenance");
const ROUTE = "M 545 128 Q 410 170 320 86 Q 230 32 92 50";

export const PlatformShowcase: React.FC = () => {
  const rootRef = useRef<HTMLElement>(null);
  const deskRef = useRef<HTMLDivElement>(null);
  const winRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const routeRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const prog = useRef({ p: 58 });
  const vidTween = useRef<gsap.core.Tween | null>(null);
  const demoRef = useRef<gsap.core.Timeline | null>(null);
  const resumeCall = useRef<gsap.core.Tween | null>(null);
  const sceneRef = useRef<SceneId>("voyage");
  const chatRef = useRef<HTMLDivElement>(null);

  const [scene, setScene] = useState<SceneId>("voyage");
  const [phase, setPhase] = useState<Phase>("checkpoint");
  const [userPaused, setUserPaused] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(true);
  const [selected, setSelected] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [thinking, setThinking] = useState(false);
  const [feat, setFeat] = useState(-1);
  const [nudge, setNudge] = useState(false);

  const activeScene = LESSON_SCENES.find((s) => s.id === scene) || LESSON_SCENES[1];
  const chosen = QUIZ_OPTIONS.find((o) => o.id === selected);
  const playing = phase === "play" && !userPaused;
  const pct = phase === "done" || chosen?.correct ? 100 : phase === "play" ? Math.round(prog.current.p) : 58;

  // ---- progress render (DOM-direct for smoothness) ----
  const render = useCallback(() => {
    const p = prog.current.p;
    if (barRef.current) barRef.current.style.width = `${p}%`;
    if (timeRef.current) timeRef.current.textContent = fmt(p);
    const sc = sceneAt(p);
    if (sc !== sceneRef.current) {
      sceneRef.current = sc;
      setScene(sc);
    }
    const path = routeRef.current;
    const dot = dotRef.current;
    if (path && dot) {
      const f = Math.max(0, Math.min(1, (p - 33) / (58 - 33)));
      const pt = path.getPointAtLength(f * path.getTotalLength());
      dot.setAttribute("cx", String(pt.x));
      dot.setAttribute("cy", String(pt.y));
    }
  }, []);

  useEffect(() => {
    render();
  }, [scene, render]);

  const stopDemo = useCallback(() => {
    demoRef.current?.kill();
    demoRef.current = null;
    if (cursorRef.current) gsap.to(cursorRef.current, { opacity: 0, duration: 0.2 });
    setFeat(-1);
  }, []);

  const resumeVideo = useCallback(() => {
    resumeCall.current?.kill();
    setPhase("play");
    setUserPaused(false);
    setFeat(3);
    vidTween.current?.kill();
    vidTween.current = gsap.to(prog.current, {
      p: 100,
      duration: 3.6,
      ease: "none",
      onUpdate: render,
      onComplete: () => setPhase("done"),
    });
  }, [render]);

  const choose = useCallback(
    (id: string) => {
      if (phase !== "checkpoint") return;
      setSelected(id);
      setNudge(false);
      const opt = QUIZ_OPTIONS.find((o) => o.id === id);
      if (opt?.correct) {
        resumeCall.current?.kill();
        resumeCall.current = gsap.delayedCall(3.6, resumeVideo);
      }
    },
    [phase, resumeVideo]
  );

  const resetAll = useCallback(() => {
    stopDemo();
    resumeCall.current?.kill();
    vidTween.current?.kill();
    prog.current.p = 58;
    sceneRef.current = "voyage";
    setScene("voyage");
    setSelected(null);
    setPhase("checkpoint");
    setUserPaused(false);
    render();
  }, [render, stopDemo]);

  const togglePlay = useCallback(() => {
    stopDemo();
    if (phase === "done") {
      vidTween.current?.kill();
      prog.current.p = 0;
      sceneRef.current = "cast";
      setScene("cast");
      setSelected(null);
      setPhase("play");
      setUserPaused(false);
      vidTween.current = gsap.to(prog.current, {
        p: 58,
        duration: 5,
        ease: "none",
        onUpdate: render,
        onComplete: () => setPhase("checkpoint"),
      });
      return;
    }
    if (phase === "checkpoint") {
      if (!chosen?.correct) {
        setNudge(true);
        gsap.fromTo("[data-quiz]", { x: -8 }, { x: 0, duration: 0.6, ease: "elastic.out(1,0.3)" });
      }
      return;
    }
    if (userPaused) {
      vidTween.current?.resume();
      setUserPaused(false);
    } else {
      vidTween.current?.pause();
      setUserPaused(true);
    }
  }, [phase, userPaused, chosen, render, stopDemo]);

  // ---- AI tutor typing ----
  useEffect(() => {
    if (!chosen) {
      setTyped("");
      setThinking(false);
      return;
    }
    setTyped("");
    setThinking(true);
    let i = 0;
    let iv: ReturnType<typeof setInterval> | undefined;
    const t = setTimeout(() => {
      setThinking(false);
      iv = setInterval(() => {
        i += 2;
        setTyped(chosen.tutorReply.slice(0, i));
        if (i >= chosen.tutorReply.length && iv) clearInterval(iv);
      }, 16);
    }, 750);
    return () => {
      clearTimeout(t);
      if (iv) clearInterval(iv);
    };
  }, [chosen]);

  // keep the tutor chat pinned to the latest line without ever resizing the window
  useEffect(() => {
    const c = chatRef.current;
    if (c) c.scrollTop = c.scrollHeight;
  }, [typed, thinking, selected]);

  // ---- GSAP: scroll tilt, entrance, ghost-cursor demo, dock magnify ----
  useEffect(() => {
    const root = rootRef.current;
    const desk = deskRef.current;
    const win = winRef.current;
    if (!root || !desk || !win) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from("[data-stat]", {
          y: 24,
          opacity: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: "back.out(1.6)",
          scrollTrigger: { trigger: "[data-stats]", start: "top 90%", once: true },
        });
        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          const target = Number(el.dataset.count);
          const o = { v: 0 };
          gsap.to(o, {
            v: target,
            duration: 1.6,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 92%", once: true },
            onUpdate: () => (el.textContent = String(Math.round(o.v)).padStart(2, "0").replace(/^0+(?=\d{3})/, "")),
          });
        });
        gsap.from("[data-bubble]", { scale: 0.7, opacity: 0, rotation: 4, transformOrigin: "20% 100%", duration: 0.9, ease: "back.out(1.7)", scrollTrigger: { trigger: "[data-bubble]", start: "top 90%", once: true } });
        gsap.to("[data-bubble-arrow]", { y: 6, duration: 0.9, repeat: -1, yoyo: true, ease: "sine.inOut" });

        // Wallpaper blobs drift
        gsap.to("[data-blob]", { x: "random(-30,30)", y: "random(-20,20)", duration: 6, ease: "sine.inOut", repeat: -1, yoyo: true, stagger: 0.8 });

        // Mac window tilts up into place as you scroll
        gsap.fromTo(
          win,
          { rotateX: 16, scale: 0.92, y: 70, transformPerspective: 1500, transformOrigin: "50% 0%" },
          { rotateX: 0, scale: 1, y: 0, ease: "none", scrollTrigger: { trigger: desk, start: "top 92%", end: "top 28%", scrub: 0.6 } }
        );
        gsap.from("[data-dock]", { y: 60, opacity: 0, duration: 0.9, ease: "back.out(1.4)", scrollTrigger: { trigger: desk, start: "top 55%", once: true } });

        // Feature cards
        gsap.fromTo(
          "[data-feature]",
          { y: 36, opacity: 0, scale: 0.96 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.7,
            stagger: 0.12,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: "[data-features]", start: "top 88%", once: true },
          }
        );

        // ---- Ghost-cursor demo ----
        const cursor = cursorRef.current;
        const relPos = (sel: string) => {
          const el = win.querySelector<HTMLElement>(sel);
          const wr = win.getBoundingClientRect();
          if (!el) return { x: 0, y: 0 };
          const r = el.getBoundingClientRect();
          return { x: r.left - wr.left + r.width * 0.72, y: r.top - wr.top + r.height * 0.55 };
        };
        const click = () => {
          if (!cursor) return;
          const ripple = cursor.querySelector("[data-ripple]");
          if (ripple) gsap.fromTo(ripple, { scale: 0.3, opacity: 0.9 }, { scale: 2.4, opacity: 0, duration: 0.6, ease: "power2.out" });
          gsap.fromTo(cursor.querySelector("[data-arrow]"), { scale: 1 }, { scale: 0.82, duration: 0.1, yoyo: true, repeat: 1 });
        };

        const startDemo = () => {
          if (demoRef.current || !cursor) return;
          const tl = gsap.timeline({ onComplete: () => gsap.delayedCall(1, () => demoRef.current && startDemoLoop()) });
          demoRef.current = tl;
          const startDemoLoop = () => {
            demoRef.current = null;
            startDemo();
          };
          tl.add(() => {
            resumeCall.current?.kill();
            vidTween.current?.kill();
            prog.current.p = 0;
            sceneRef.current = "cast";
            setScene("cast");
            setSelected(null);
            setPhase("play");
            setUserPaused(false);
            setFeat(0);
            render();
          });
          tl.to(prog.current, { p: 58, duration: 5.2, ease: "none", onUpdate: render });
          tl.add(() => {
            setPhase("checkpoint");
            setFeat(1);
          });
          tl.to({}, { duration: 1.6 });
          tl.set(cursor, { opacity: 1, x: () => relPos("[data-opt='a']").x + 160, y: () => relPos("[data-opt='a']").y + 120 });
          tl.to(cursor, { x: () => relPos("[data-opt='c']").x, y: () => relPos("[data-opt='c']").y, duration: 1.2, ease: "power2.inOut" });
          tl.add(() => {
            click();
            setSelected("c");
            setFeat(2);
          });
          tl.to({}, { duration: 5.4 });
          tl.to(cursor, { x: () => relPos("[data-opt='b']").x, y: () => relPos("[data-opt='b']").y, duration: 1, ease: "power2.inOut" });
          tl.add(() => {
            click();
            const el = win.querySelector<HTMLElement>("[data-opt='b']");
            el?.click();
          });
          tl.to(cursor, { opacity: 0, duration: 0.3 }, ">0.4");
          tl.to({}, { duration: 10.5 });
        };

        ScrollTrigger.create({ trigger: desk, start: "top 38%", once: true, onEnter: startDemo });
        const kill = () => stopDemo();
        win.addEventListener("pointerdown", kill);

        // ---- Dock magnification ----
        const dock = root.querySelector<HTMLElement>("[data-dock]");
        const icons = gsap.utils.toArray<HTMLElement>("[data-dock-icon]");
        if (dock && window.matchMedia("(hover: hover)").matches) {
          const move = (e: PointerEvent) => {
            icons.forEach((ic) => {
              const r = ic.getBoundingClientRect();
              const d = Math.abs(e.clientX - (r.left + r.width / 2));
              const s = 1 + 0.75 * Math.exp(-Math.pow(d / 62, 2));
              gsap.to(ic, { scale: s, y: -(s - 1) * 14, duration: 0.18, ease: "power2.out", overwrite: true });
            });
          };
          const leave = () => gsap.to(icons, { scale: 1, y: 0, duration: 0.35, ease: "power3.out" });
          dock.addEventListener("pointermove", move);
          dock.addEventListener("pointerleave", leave);
        }
        gsap.to("[data-bounce]", { y: -8, duration: 0.5, repeat: 3, yoyo: true, ease: "power2.out", repeatDelay: 0, delay: 1.2, scrollTrigger: { trigger: desk, start: "top 55%", once: true } });
      }, root);
      return () => {
        ctx.revert();
        demoRef.current?.kill();
        demoRef.current = null;
      };
    });

    return () => {
      mm.revert();
      resumeCall.current?.kill();
      vidTween.current?.kill();
    };
  }, [render, stopDemo]);

  // scene entrance micro-animations
  useEffect(() => {
    const win = winRef.current;
    if (!win) return;
    const ctx = gsap.context(() => {
      if (scene === "cast") gsap.from("[data-actor]", { scale: 0.7, opacity: 0, duration: 0.45, stagger: 0.05, ease: "back.out(2)" });
      if (scene === "maintenance") gsap.from("[data-mbar]", { scaleX: 0, transformOrigin: "left center", duration: 1, stagger: 0.15, ease: "power3.out" });
      if (scene === "voyage") gsap.from("[data-city]", { scale: 0, opacity: 0, transformOrigin: "50% 50%", duration: 0.5, stagger: 0.12, ease: "back.out(3)" });
    }, win);
    return () => ctx.revert();
  }, [scene]);

  // checkpoint entrance
  useEffect(() => {
    if (phase !== "checkpoint") return;
    const win = winRef.current;
    if (!win) return;
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-quiz] [data-qi]", { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.09, ease: "power3.out" });
      gsap.fromTo("[data-pause-badge]", { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(2.4)" });
    }, win);
    return () => ctx.revert();
  }, [phase]);

  // right/wrong feedback animation
  useEffect(() => {
    if (!selected) return;
    const win = winRef.current;
    if (!win) return;
    const opt = QUIZ_OPTIONS.find((o) => o.id === selected);
    const el = win.querySelector<HTMLElement>(`[data-opt='${selected}']`);
    if (!el) return;
    if (opt?.correct) gsap.fromTo(el, { scale: 0.97 }, { scale: 1, duration: 0.6, ease: "elastic.out(1,0.4)" });
    else gsap.fromTo(el, { x: -8 }, { x: 0, duration: 0.6, ease: "elastic.out(1,0.25)" });
  }, [selected]);

  const status = chosen?.correct || phase === "done" ? "Checkpoint Complete" : phase === "play" ? "Playing" : "Paused at Check";

  return (
    <section id="learning-platform" ref={rootRef} className="relative bg-[#F4F3EE] text-[#0B0B14] py-12 md:py-16 overflow-hidden">
      <div className="mx-auto max-w-[1280px] px-5 md:px-10">
        {/* Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 blueprint-dashed-b">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs font-semibold text-[#3B31DE] tracking-widest uppercase">(05)</span>
            <span data-rule className="h-px w-8 bg-[#3B31DE]" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-[#0B0B14]/65">How Learning Works</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1 font-mono-tech text-[11px] font-medium text-[#0B0B14] border border-[#0B0B14]/10">
            <BookOpenCheck className="h-3.5 w-3.5 text-[#3B31DE]" /> Interactive Platform Preview
          </span>
        </div>

        {/* Heading + stats + bubble */}
        <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7 space-y-4">
            <h2 data-gsap-words className="font-display font-extrabold text-3xl sm:text-4xl xl:text-[46px] leading-[1.06] tracking-tight">
              A private tutor, <span className="text-[#3B31DE]">not a passive lecture.</span>
            </h2>
            <div data-stats className="flex flex-wrap items-center gap-2.5">
              {[
                { n: 5, l: "Sections", cls: "bg-[#3B31DE] text-white", nc: "text-white" },
                { n: 26, l: "Parts", cls: "bg-white border border-[#0B0B14]/15 text-[#0B0B14]", nc: "text-[#3B31DE]" },
                { n: 291, l: "Topics", cls: "bg-[#0B0B14] text-white", nc: "text-[#B9B4FF]" },
              ].map((s) => (
                <span key={s.l} data-stat className={`inline-flex items-baseline gap-2 rounded-2xl px-4 py-2 shadow-sm ${s.cls}`}>
                  <span data-count={s.n} className={`font-display font-extrabold text-2xl tabular-nums ${s.nc}`}>
                    {String(s.n).padStart(2, "0")}
                  </span>
                  <span className="text-xs font-semibold">{s.l}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <div data-bubble className="relative rounded-[24px] bg-white border-2 border-[#3B31DE]/30 px-5 py-4 shadow-lg shadow-[#3B31DE]/10">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="h-2 w-2 rounded-full bg-[#3B31DE]" />
                <span className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.14em] text-[#3B31DE]">Same Interactive Format · Shipping English</span>
              </div>
              <p className="text-xs sm:text-sm text-[#0B0B14]/85 leading-relaxed font-medium">
                Shipping English (calls, emails, reports, and meetings) is taught the exact same way—through short narrated episodes, interactive pauses, and an AI tutor.
              </p>
              <div data-bubble-arrow aria-hidden="true" className="hidden lg:block absolute -bottom-9 left-10 text-[#3B31DE]">
                <svg width="40" height="42" viewBox="0 0 40 42" fill="none">
                  <path d="M20 2 C 22 16, 16 26, 20 38" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="4 4" />
                  <path d="M12 30 L20 39 L28 30" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* ================= macOS desktop ================= */}
        <div ref={deskRef} className="relative mt-10 lg:mt-12" style={{ perspective: "1600px" }}>
          <div className="relative overflow-hidden rounded-[26px] sm:rounded-[32px] border border-[#0B0B14]/10 shadow-[0_50px_120px_-40px_rgba(30,24,128,0.75)]">
            {/* Wallpaper */}
            <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(135deg,#1E1880_0%,#3B31DE_50%,#7C6CFF_100%)]" />
            <div data-blob aria-hidden="true" className="absolute -top-24 -left-20 h-96 w-96 rounded-full bg-[#B9B4FF]/45 blur-[90px]" />
            <div data-blob aria-hidden="true" className="absolute -bottom-32 right-0 h-[420px] w-[420px] rounded-full bg-[#FFD84D]/30 blur-[100px]" />
            <div data-blob aria-hidden="true" className="absolute top-1/3 left-1/2 h-72 w-72 rounded-full bg-[#5CE1FF]/25 blur-[90px]" />

            {/* macOS menu bar */}
            <div className="relative z-10 flex h-7 items-center justify-between bg-black/25 px-3 text-[11px] text-white/95 backdrop-blur-xl select-none">
              <div className="flex items-center gap-4">
                <Apple className="h-3.5 w-3.5 fill-current" />
                <span className="font-semibold">Safari</span>
                <span className="hidden sm:inline">File</span>
                <span className="hidden sm:inline">Edit</span>
                <span className="hidden md:inline">View</span>
                <span className="hidden md:inline">History</span>
                <span className="hidden md:inline">Window</span>
                <span className="hidden md:inline">Help</span>
              </div>
              <div className="flex items-center gap-3">
                <BatteryFull className="h-3.5 w-3.5" />
                <Wifi className="h-3.5 w-3.5" />
                <Search className="h-3 w-3 hidden sm:block" />
                <span className="font-medium">Tue 10:30 AM</span>
              </div>
            </div>

            <div className="relative px-3 sm:px-8 pt-5 sm:pt-7 pb-24 sm:pb-28">
              {/* Browser window */}
              <div
                ref={winRef}
                className="relative mx-auto max-w-[1120px] overflow-hidden rounded-[12px] sm:rounded-[14px] bg-[#202124] ring-1 ring-white/20 border border-[#3C4043] shadow-[0_40px_90px_-20px_rgba(0,0,0,0.65)]"
              >
                {/* Tab strip */}
                <div className="flex items-end gap-3 px-3.5 pt-2.5 bg-[#202124] select-none">
                  <div className="flex items-center gap-2 pb-2.5 shrink-0" aria-hidden="true">
                    <span className="h-3 w-3 rounded-full bg-[#FF5F56]" />
                    <span className="h-3 w-3 rounded-full bg-[#FFBD2E]" />
                    <span className="h-3 w-3 rounded-full bg-[#27C93F]" />
                  </div>
                  <div className="flex items-center justify-between gap-4 rounded-t-xl bg-[#35363A] px-3.5 py-2 text-xs text-white min-w-[200px] sm:min-w-[270px] border-t border-x border-white/10">
                    <div className="flex items-center gap-2 truncate">
                      <span className="h-2 w-2 rounded-full bg-[#B9B4FF] shrink-0" />
                      <span className="font-medium truncate">Part 02 · Lesson 1: Shipping in One Hour</span>
                    </div>
                    <X className="h-3.5 w-3.5 text-white/55 shrink-0" />
                  </div>
                  <div className="pb-2 text-white/60" aria-hidden="true">
                    <Plus className="h-4 w-4" />
                  </div>
                </div>

                {/* Toolbar */}
                <div className="flex items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-2 bg-[#35363A] border-b border-black/35 text-white/75">
                  <div className="hidden sm:flex items-center gap-1.5 shrink-0" aria-hidden="true">
                    <ChevronLeft className="h-4 w-4" />
                    <ChevronRight className="h-4 w-4 opacity-50" />
                    <RotateCw className="h-3.5 w-3.5" />
                  </div>
                  <div className="flex-1 flex items-center justify-between gap-3 rounded-full bg-[#202124] px-3.5 py-1.5 border border-white/10 text-xs">
                    <div className="flex items-center gap-2.5 truncate">
                      <Lock className="h-3 w-3 text-white/55 shrink-0" />
                      <span className="font-mono-tech text-[11px] text-white/90 truncate">learn.entnt.com/shipping-in-one-hour</span>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="font-mono-tech text-[10px] text-[#B9B4FF] hidden md:inline">
                        {pct}% · {status}
                      </span>
                      <div className="w-16 sm:w-20 h-1.5 rounded-full bg-white/15 overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-[#B9B4FF] to-emerald-400 transition-all duration-500" style={{ width: `${pct}%` }} />
                      </div>
                      <Star className="h-3.5 w-3.5 text-white/55 hidden sm:block" />
                    </div>
                  </div>
                  <MoreVertical className="h-4 w-4 text-white/65 shrink-0" aria-hidden="true" />
                </div>

                {/* Platform viewport */}
                <div className="relative bg-[#0A0F20] text-white">
                  <div className="grid grid-cols-1 xl:grid-cols-[210px_minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_340px] lg:h-[640px] lg:overflow-hidden">
                    {/* Sidebar (xl) */}
                    <aside className="hidden xl:flex flex-col gap-3 border-r border-white/10 bg-[#0C1226] p-4 lg:min-h-0 lg:overflow-hidden">
                      <div>
                        <div className="font-mono-tech text-[9.5px] uppercase tracking-widest text-[#8A8AA0]">Course</div>
                        <div className="mt-1 font-display font-bold text-sm leading-snug">Shipping in One Hour</div>
                      </div>
                      <div className="space-y-1.5">
                        {LESSON_SCENES.map((s) => {
                          const idx = LESSON_SCENES.findIndex((x) => x.id === scene);
                          const myIdx = LESSON_SCENES.findIndex((x) => x.id === s.id);
                          const done = myIdx < idx || phase === "done";
                          const active = s.id === scene && phase !== "done";
                          return (
                            <div
                              key={s.id}
                              className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-[11px] transition-colors ${
                                active ? "border-[#B9B4FF]/60 bg-[#3B31DE]/25 text-white" : "border-white/10 bg-white/[0.03] text-white/65"
                              }`}
                            >
                              <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${done ? "bg-emerald-400 text-[#0A0F20]" : active ? "bg-[#B9B4FF] text-[#0A0F20]" : "bg-white/10"}`}>
                                {done ? <Check className="h-2.5 w-2.5" /> : active ? <Play className="h-2 w-2 fill-current" /> : <Lock className="h-2 w-2" />}
                              </span>
                              <span className="truncate">{s.label}</span>
                            </div>
                          );
                        })}
                      </div>
                      <div className="mt-auto grid grid-cols-3 gap-1.5 text-center">
                        {[
                          ["05", "Sections"],
                          ["26", "Parts"],
                          ["291", "Topics"],
                        ].map(([n, l], i) => (
                          <div key={l} className="rounded-lg border border-white/10 bg-white/[0.04] px-1 py-2">
                            <div className={`font-display font-extrabold text-base leading-none ${feat === 3 ? "text-[#FFD84D]" : "text-white"} ${i === 2 ? "text-[#B9B4FF]" : ""}`}>{n}</div>
                            <div className="mt-1 text-[8.5px] text-[#8A8AA0]">{l}</div>
                          </div>
                        ))}
                      </div>
                    </aside>

                    {/* Video stage */}
                    <div className="p-3 sm:p-5 bg-[#070D1C] border-b lg:border-b-0 lg:border-r border-white/10 min-w-0 lg:min-h-0 lg:overflow-hidden">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div className="flex flex-wrap gap-1.5">
                          {LESSON_SCENES.map((s) => (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => {
                                stopDemo();
                                vidTween.current?.kill();
                                prog.current.p = Math.min(s.from + 1, phase === "checkpoint" ? 58 : 100);
                                sceneRef.current = s.id;
                                setScene(s.id);
                                render();
                              }}
                              className={`rounded-full px-3 py-1 text-[11px] font-medium transition-all ${
                                s.id === scene ? "bg-white text-[#0A0F20] font-semibold shadow-sm" : "bg-white/10 text-blue-100/80 hover:bg-white/15"
                              }`}
                            >
                              {s.label}
                            </button>
                          ))}
                        </div>
                        <span className="font-mono-tech text-[10px] text-blue-200/60">6-min episode</span>
                      </div>

                      <div className="mb-2 flex items-baseline justify-between gap-3">
                        <div>
                          <div className="font-display font-bold text-sm sm:text-base">Life of a Shipment</div>
                          <div className="text-[10.5px] text-[#8A8AA0]">1 container · Vietnam → Rotterdam (~1 mo)</div>
                        </div>
                      </div>

                      {/* Video canvas */}
                      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#10205A] via-[#13287A] to-[#081433] border border-white/10 aspect-[16/9.4] p-3 sm:p-4 flex flex-col">
                        {scene === "cast" && (
                          <div className="flex-1 flex flex-col">
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B9B4FF]/20 border border-[#B9B4FF]/35 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#B9B4FF]">
                                <Users className="h-3 w-3" /> Shipping is a team sport
                              </span>
                              <span className="hidden sm:inline rounded-full bg-[#3B31DE] px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-white">Our software lives with Ship Manager</span>
                            </div>
                            <div className="mt-2 grid grid-cols-5 gap-1.5 flex-1 content-center">
                              {ACTORS.map((a) => (
                                <div key={a.name} data-actor className={`rounded-lg p-1.5 border text-center ${a.hi ? "bg-[#3B31DE] border-[#B9B4FF] shadow-md" : "bg-white/10 border-white/10"}`}>
                                  <div className="font-display font-bold text-[9.5px] text-white truncate">{a.name}</div>
                                  <div className="text-[8.5px] text-blue-100/75 truncate">{a.desc}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {scene === "voyage" && (
                          <div className="flex-1 flex flex-col">
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFD84D] px-2.5 py-0.5 font-mono-tech text-[10px] font-bold text-[#0A0F20]">
                                <MapPin className="h-3 w-3" /> Life of a Shipment
                              </span>
                              <span className="hidden sm:inline rounded-full bg-white/10 px-2.5 py-0.5 font-mono-tech text-[10px] text-white">1 container · Vietnam → Rotterdam (~1 mo)</span>
                            </div>
                            <svg viewBox="0 0 640 200" className="w-full h-auto my-auto" aria-label="Container route from Vietnam to Rotterdam">
                              <path d="M 30 60 Q 120 35 200 85 T 335 105 L 335 190 L 30 190 Z" fill="#2A57B8" opacity="0.45" />
                              <path d="M 380 35 Q 480 25 590 65 L 590 190 L 380 190 Z" fill="#2A57B8" opacity="0.45" />
                              <path ref={routeRef} d={ROUTE} fill="none" stroke="#FFD84D" strokeWidth="3.5" strokeDasharray="7 6" className={playing ? "animate-route-flow" : ""} />
                              <circle ref={dotRef} cx="545" cy="128" r="6" fill="#fff" style={{ filter: "drop-shadow(0 0 8px #fff)" }} />
                              <g data-city><circle cx="545" cy="128" r="5.5" fill="#FFD84D" /><text x="468" y="150" fill="#fff" fontSize="11" fontFamily="JetBrains Mono, monospace">Ho Chi Minh</text></g>
                              <g data-city><circle cx="426" cy="147" r="4.5" fill="#B9B4FF" /><text x="400" y="166" fill="#EAF3FF" fontSize="10" fontFamily="JetBrains Mono, monospace">Singapore</text></g>
                              <g data-city><circle cx="320" cy="86" r="5.5" fill="#B9B4FF" /><text x="285" y="73" fill="#fff" fontSize="11" fontFamily="JetBrains Mono, monospace">Suez Canal</text></g>
                              <g data-city><circle cx="92" cy="50" r="6" fill="#7C6CFF" /><text x="68" y="34" fill="#fff" fontSize="11" fontWeight="bold" fontFamily="JetBrains Mono, monospace">Rotterdam</text></g>
                            </svg>
                          </div>
                        )}

                        {scene === "maintenance" && (
                          <div className="flex-1 flex flex-col">
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B9B4FF]/20 border border-[#B9B4FF]/35 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#B9B4FF]">
                                <Wrench className="h-3 w-3" /> Life on board, 24/7
                              </span>
                              <span className="hidden sm:inline font-mono-tech text-[10px] text-blue-100/75">Main Engine · Generators · Pumps · Purifiers</span>
                            </div>
                            <div className="rounded-xl bg-[#081433]/80 border border-white/15 p-3 space-y-2 my-auto">
                              <div className="font-display font-bold text-xs text-white">Planned Maintenance Schedule</div>
                              {[
                                { job: "Main engine overhaul", interval: "Every 16,000 h", pct: "84%", color: "bg-[#B9B4FF]" },
                                { job: "Generator 2 check", interval: "Every month", pct: "62%", color: "bg-[#FFD84D]" },
                                { job: "Fuel purifier clean", interval: "Every 2,000 h", pct: "91%", color: "bg-emerald-400" },
                              ].map((r) => (
                                <div key={r.job} className="space-y-1">
                                  <div className="flex justify-between text-[10.5px]">
                                    <span className="text-white font-medium">{r.job}</span>
                                    <span className="font-mono-tech text-blue-200/80">{r.interval}</span>
                                  </div>
                                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                                    <div data-mbar className={`h-full rounded-full ${r.color}`} style={{ width: r.pct }} />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {captionsOn && (
                          <div className="mx-auto mt-1.5 max-w-md rounded-lg bg-black/70 backdrop-blur-md px-3 py-1 text-center text-[10.5px] text-white/95 border border-white/10">
                            {activeScene.caption}
                          </div>
                        )}

                        {/* Paused overlay */}
                        {phase === "checkpoint" && (
                          <div className="absolute inset-0 bg-[#050A18]/55 backdrop-blur-[1.5px] flex items-center justify-center">
                            <span data-pause-badge className="inline-flex items-center gap-2 rounded-full bg-[#050A18]/85 border border-[#B9B4FF]/50 px-4 py-2 font-mono-tech text-[11px] font-bold text-[#B9B4FF] shadow-[0_0_40px_rgba(124,108,255,0.6)]">
                              <Pause className="h-3.5 w-3.5 fill-current" /> Video paused · answer the checkpoint
                            </span>
                          </div>
                        )}
                        {phase === "done" && (
                          <div className="absolute inset-0 bg-[#050A18]/60 flex items-center justify-center">
                            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 border border-emerald-400/60 px-4 py-2 font-mono-tech text-[11px] font-bold text-emerald-300">
                              <CheckCircle2 className="h-4 w-4" /> Lesson complete · +1 topic
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Scrubber + controls */}
                      <div className="mt-3 rounded-2xl bg-white/5 border border-white/10 px-3.5 py-2.5">
                        <div className="relative h-5 flex items-center">
                          <div className="relative h-1.5 w-full rounded-full bg-white/15">
                            <div ref={barRef} className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#7C6CFF] to-[#B9B4FF]" style={{ width: "58%" }} />
                            {[33, 75].map((m) => (
                              <span key={m} className="absolute top-1/2 h-3 w-px -translate-y-1/2 bg-white/35" style={{ left: `${m}%` }} />
                            ))}
                            <span className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rotate-45 h-3 w-3 rounded-[2px] bg-[#FFD84D] shadow-[0_0_12px_rgba(255,216,77,0.9)]" style={{ left: "58%" }} title="Checkpoint" />
                          </div>
                        </div>
                        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2.5">
                          <div className="flex items-center gap-2">
                            <button type="button" onClick={togglePlay} className="inline-flex items-center gap-1.5 rounded-full bg-white text-[#0A0F20] hover:bg-[#F4F3EE] px-3.5 py-1.5 text-xs font-semibold transition-colors">
                              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                              {phase === "done" ? "Replay" : playing ? "Pause" : "Play"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setCaptionsOn((c) => !c)}
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${captionsOn ? "bg-[#3B31DE] text-white" : "bg-white/10 text-white/65 hover:bg-white/15"}`}
                            >
                              <Subtitles className="h-3.5 w-3.5" /> CC
                            </button>
                          </div>
                          <div className="font-mono-tech text-[11px] text-blue-200/75">
                            <span ref={timeRef}>03:28</span> / 06:00 · Rebuilt from script
                          </div>
                        </div>
                      </div>

                      {/* Chapter timeline */}
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        {LESSON_SCENES.map((s) => {
                          const active = s.id === scene;
                          return (
                            <div
                              key={s.id}
                              className={`rounded-xl border px-2.5 py-2 transition-colors ${active ? "border-[#B9B4FF]/60 bg-[#3B31DE]/20" : "border-white/10 bg-white/[0.03]"}`}
                            >
                              <div className="flex items-center justify-between font-mono-tech text-[9.5px] text-[#8A8AA0]">
                                <span className={active ? "text-[#B9B4FF]" : ""}>{s.time}</span>
                                {s.id === "voyage" && (
                                  <span className="flex items-center gap-1 text-[#FFD84D]">
                                    <span className="inline-block h-1.5 w-1.5 rotate-45 bg-[#FFD84D]" /> checkpoint
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 text-[10.5px] font-semibold leading-snug text-white/90">{s.label.slice(5)}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Checkpoint + AI tutor */}
                    <div className="p-3 sm:p-5 flex flex-col gap-3.5 bg-[#0C1226] min-w-0 lg:min-h-0 lg:overflow-hidden">
                      <div data-quiz className="lg:flex-none">
                        <div data-qi className="flex items-center justify-between gap-2 mb-2.5">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7C3AED]/25 border border-[#A78BFA]/50 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-[#C4B5FD]">
                            <Sparkles className="h-3 w-3" /> {phase === "play" ? "Next · Checkpoint at 03:28" : "Video Paused · Checkpoint"}
                          </span>
                          {selected && phase === "checkpoint" && (
                            <button type="button" onClick={resetAll} className="inline-flex items-center gap-1 text-[11px] font-mono-tech text-blue-200/70 hover:text-white">
                              <RotateCcw className="h-3 w-3" /> Reset
                            </button>
                          )}
                        </div>

                        <div data-qi className="flex items-start gap-2">
                          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#FFD84D] text-[#0A0F20]">
                            <Flag className="h-3.5 w-3.5" />
                          </span>
                          <h3 className="font-display font-bold text-[15px] sm:text-base text-white leading-snug">
                            Who maintains the Planned Maintenance System (PMS) and runs the vessel day to day?
                          </h3>
                        </div>

                        <div className={`mt-3 space-y-2 transition-opacity ${phase === "play" ? "opacity-40" : "opacity-100"}`}>
                          {QUIZ_OPTIONS.map((opt, i) => {
                            const picked = selected === opt.id;
                            const dimmed = !!selected && !picked && chosen?.correct;
                            let cls = "border-white/12 bg-white/[0.04] hover:bg-white/10 hover:-translate-y-px text-blue-50";
                            if (picked) cls = opt.correct ? "border-emerald-400 bg-emerald-500/20 text-white shadow-[0_0_30px_-8px_rgba(52,211,153,0.9)]" : "border-[#FF7A6B] bg-[#FF5F56]/15 text-white";
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                data-opt={opt.id}
                                data-qi
                                disabled={phase !== "checkpoint" || !!chosen?.correct}
                                onClick={(e) => {
                                  if (e.isTrusted) stopDemo();
                                  choose(opt.id);
                                }}
                                className={`w-full text-left rounded-xl border p-2.5 sm:p-3 text-xs sm:text-[13px] transition-all flex items-start gap-2.5 ${cls} ${dimmed ? "opacity-40" : ""}`}
                              >
                                <span className={`mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono-tech text-[10px] font-bold ${picked ? (opt.correct ? "bg-emerald-400 text-[#0A0F20]" : "bg-[#FF7A6B] text-[#0A0F20]") : "bg-white/10 text-[#B9B4FF]"}`}>
                                  {String.fromCharCode(65 + i)}
                                </span>
                                <span className="flex-1 leading-snug">{opt.label}</span>
                                {picked && (opt.correct ? <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" /> : <XCircle className="h-4 w-4 text-[#FF7A6B] shrink-0 mt-0.5" />)}
                              </button>
                            );
                          })}
                        </div>
                        {nudge && !chosen?.correct && (
                          <p className="mt-2 font-mono-tech text-[10.5px] text-[#FFD84D]">↳ Answer the checkpoint to continue the video.</p>
                        )}
                      </div>

                      {/* AI Tutor chat */}
                      <div className="rounded-2xl border border-[#B9B4FF]/30 bg-[#070D1C] p-3 flex flex-col lg:flex-1 lg:min-h-0">
                        <div className="flex items-center gap-2 pb-2 mb-2 border-b border-white/10">
                          <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-[#B9B4FF] text-[#0A0F20]">
                            <Bot className="h-3.5 w-3.5" />
                            <span className="absolute -right-0.5 -bottom-0.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-[#070D1C]" />
                          </span>
                          <span className="font-mono-tech text-[10.5px] uppercase tracking-wider text-[#B9B4FF]">ENTNT AI Tutor</span>
                          {chosen && !chosen.correct && (
                            <span className="ml-auto rounded-full bg-[#FFD84D]/15 border border-[#FFD84D]/40 px-2 py-px font-mono-tech text-[8.5px] font-bold text-[#FFD84D]">fresh angle</span>
                          )}
                        </div>

                        <div ref={chatRef} data-lenis-prevent className="space-y-2 min-h-[92px] lg:min-h-0 lg:flex-1 lg:overflow-y-auto pr-0.5">
                          {chosen && (
                            <div className="ml-auto w-fit max-w-[88%] rounded-xl rounded-br-sm bg-[#3B31DE] px-2.5 py-1.5 text-[11px] text-white">
                              {String.fromCharCode(65 + QUIZ_OPTIONS.indexOf(chosen))}) {chosen.label}
                            </div>
                          )}
                          {thinking ? (
                            <div className="flex items-center gap-1 w-fit rounded-xl rounded-bl-sm bg-white/[0.06] border border-white/10 px-3 py-2">
                              {[0, 1, 2].map((d) => (
                                <span key={d} className="h-1.5 w-1.5 rounded-full bg-[#B9B4FF] animate-bounce" style={{ animationDelay: `${d * 0.15}s` }} />
                              ))}
                            </div>
                          ) : (
                            <p className="rounded-xl rounded-bl-sm bg-white/[0.06] border border-white/10 px-2.5 py-2 text-[11.5px] text-blue-100/90 leading-relaxed">
                              {chosen
                                ? typed
                                : "Tap any option above to see how the AI Tutor explains a concept another way when a checkpoint answer is missed."}
                              {chosen && typed.length < chosen.tutorReply.length && <span className="ml-0.5 inline-block h-3 w-[2px] translate-y-0.5 animate-pulse bg-[#B9B4FF]" />}
                            </p>
                          )}
                        </div>

                        {chosen && (
                          <div className="mt-2.5 shrink-0">
                            <div className="mb-1 flex items-center gap-1 font-mono-tech text-[8.5px] uppercase tracking-wider text-[#8A8AA0]">
                              <Layers className="h-3 w-3" /> Roles at a glance
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {ROLES.map((r) => {
                                const isPicked = r.name === chosen.role;
                                const isAnswer = r.name === "Ship manager";
                                const show = chosen.correct ? isAnswer : isPicked || (typed.length === chosen.tutorReply.length && isAnswer);
                                return (
                                  <span
                                    key={r.name}
                                    className={`rounded-md border px-1.5 py-0.5 text-[9px] transition-all ${
                                      show
                                        ? isAnswer
                                          ? "border-emerald-400 bg-emerald-400/20 text-emerald-200 scale-105"
                                          : "border-[#FF7A6B] bg-[#FF5F56]/15 text-[#FFB4AB]"
                                        : "border-white/10 bg-white/[0.03] text-white/50"
                                    }`}
                                  >
                                    <b className="font-semibold">{r.name}</b> · {r.does}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Ghost cursor */}
                <div ref={cursorRef} className="pointer-events-none absolute left-0 top-0 z-50 opacity-0" aria-hidden="true">
                  <span data-ripple className="absolute -left-4 -top-4 h-8 w-8 rounded-full bg-white/70 opacity-0" />
                  <svg data-arrow width="22" height="26" viewBox="0 0 22 26" fill="none" className="drop-shadow-[0_3px_6px_rgba(0,0,0,0.6)]">
                    <path d="M2 2 L2 20 L7 15.5 L10.5 23 L13.5 21.6 L10 14.2 L16.5 14 Z" fill="#fff" stroke="#0A0F20" strokeWidth="1.4" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Dock */}
            <div data-dock className="absolute bottom-3 left-1/2 z-20 -translate-x-1/2">
              <div className="flex items-end gap-2 rounded-[20px] border border-white/25 bg-white/15 px-2.5 py-2 backdrop-blur-2xl shadow-[0_20px_50px_-10px_rgba(0,0,0,0.5)]">
                {DOCK.map(({ Icon, from, to, label }) => (
                  <span
                    key={label}
                    data-dock-icon
                    title={label}
                    className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-[11px] shadow-lg origin-bottom"
                    style={{ background: `linear-gradient(145deg, ${from}, ${to})` }}
                  >
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                  </span>
                ))}
                <span className="mx-0.5 h-8 w-px self-center bg-white/30" />
                <span className="relative flex flex-col items-center">
                  <span
                    data-dock-icon
                    data-bounce
                    title="ENTNT Learn"
                    className="flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-[11px] bg-[#0B0B14] shadow-lg ring-1 ring-white/30 origin-bottom"
                  >
                    <img src="/entntlogo.svg" alt="" className="h-5 w-5 sm:h-6 sm:w-6 brightness-0 invert" />
                  </span>
                  <span className="absolute -bottom-1.5 h-1 w-1 rounded-full bg-white" />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Feature cards — highlighted in sync with the live demo */}
        <div data-features className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {PLATFORM_FEATURES.map((f, i) => {
            const on = feat === i;
            const Icon = [Play, Pause, Bot, Layers][i];
            return (
              <div
                key={f.title}
                data-feature
                className={`relative overflow-hidden rounded-[20px] border p-5 pt-5 transition-[background-color,border-color,box-shadow] duration-500 ${
                  on
                    ? "border-[#3B31DE] bg-gradient-to-br from-[#3B31DE] to-[#1E1880] text-white shadow-[0_24px_50px_-18px_rgba(59,49,222,0.85)]"
                    : "border-[#0B0B14]/12 bg-white text-[#0B0B14] shadow-[0_10px_30px_-20px_rgba(11,11,20,0.35)]"
                }`}
              >
                <div className="flex items-start justify-between">
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${on ? "bg-[#FFD84D] text-[#0B0B14]" : "bg-[#3B31DE]/10 text-[#3B31DE]"}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className={`font-display text-[34px] font-extrabold leading-none ${on ? "text-white/25" : "text-[#0B0B14]/10"}`}>0{i + 1}</span>
                </div>
                <h3 className="mt-4 font-display text-[17px] font-extrabold leading-snug">{f.title}</h3>
                <p className={`mt-1.5 text-[13px] leading-relaxed ${on ? "text-white/85" : "text-[#0B0B14]/70"}`}>{f.desc}</p>
                <span className={`absolute inset-x-0 bottom-0 h-1 origin-left bg-[#FFD84D] transition-transform duration-[2500ms] ${on ? "scale-x-100" : "scale-x-0"}`} />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
