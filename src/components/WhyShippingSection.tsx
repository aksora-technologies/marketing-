import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { WHY_SHIPPING_STATS } from "../data/programmeData";
import {
  Compass,
  Globe2,
  Anchor,
  Users,
  Wallet,
  Euro,
  Wrench,
  ShieldCheck,
  Gauge,
  Building2,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const CAREER_STEPS = [
  {
    step: "01",
    role: "PMS Administrator",
    detail: "Entry role in technical depts",
    icon: Wrench,
    highlight: false,
  },
  {
    step: "02",
    role: "Technical Department",
    detail: "Maintenance, spares & compliance",
    icon: Building2,
    highlight: false,
  },
  {
    step: "03",
    role: "Technical Superintendent",
    detail: "Lead engineer for a fleet",
    icon: Anchor,
    highlight: true,
  },
];

const STAT_ICONS = [Users, Wallet, Euro];

// Voyage-map wave: y(px) for normalised x (0..1); map height is 160px
const WAVE_A = 34;
const WAVE_K = 9.4;
const WAVE_PHASE = 0.4;
const waveY = (xn: number) => 80 + WAVE_A * Math.sin(WAVE_K * xn + WAVE_PHASE);
const wavePath = (() => {
  const pts: string[] = [];
  for (let i = 0; i <= 100; i++) {
    const xn = i / 100;
    pts.push(`${i === 0 ? "M" : "L"}${(xn * 1000).toFixed(1)} ${waveY(xn).toFixed(2)}`);
  }
  return pts.join(" ");
})();
const STATION_X = [1 / 6, 1 / 2, 5 / 6];

const TAPE_A = ["Ch. 1 · Shipbuilding", "Ch. 2 · Ship Management", "25+ years of runway", "Shore-based · Fleet Ops"];
const TAPE_ROT = [-1.6, 1.1, -0.8];

const Tape: React.FC<{ items: string[]; tone: "indigo" | "ink"; rowKey: string }> = ({ items, tone, rowKey }) => (
  <div
    className={`flex w-max items-center ${tone === "indigo" ? "bg-[#3B31DE] text-white" : "bg-[#0B0B14] text-[#B9B4FF]"}`}
    data-tape={rowKey}
  >
    {[0, 1].map((d) => (
      <div key={d} className="flex shrink-0 items-center" aria-hidden={d === 1}>
        {items.map((t) => (
          <React.Fragment key={t + d}>
            <span className="px-5 py-2 font-mono-tech text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] whitespace-nowrap">
              {t}
            </span>
            <Anchor className="h-3.5 w-3.5 opacity-70" />
          </React.Fragment>
        ))}
      </div>
    ))}
  </div>
);

const Num: React.FC<{ to: number; dec?: number; sep?: boolean }> = ({ to, dec = 0, sep }) => (
  <span data-num={to} data-dec={dec} data-sep={sep ? "1" : "0"}>
    {to.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec })}
  </span>
);

export const WhyShippingSection: React.FC = () => {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        // ---------- Porthole: parallax photo, spinning ring text, orbiting ship, bobbing chips ----------
        const portWrap = root.querySelector<HTMLElement>("[data-porthole]");
        if (portWrap) {
          gsap.from(portWrap, {
            scale: 0.6,
            opacity: 0,
            rotation: -25,
            duration: 1.3,
            ease: "expo.out",
            scrollTrigger: { trigger: portWrap, start: "top 88%", once: true },
          });
          gsap.fromTo(
            "[data-port-img]",
            { yPercent: -8, scale: 1.15 },
            {
              yPercent: 8,
              scale: 1.05,
              ease: "none",
              scrollTrigger: { trigger: portWrap, start: "top bottom", end: "bottom top", scrub: true },
            }
          );
          // ring text spins continuously and speeds up with scroll velocity
          const spin = gsap.to("[data-ring]", { rotation: 360, duration: 38, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
          gsap.to("[data-orbit]", { rotation: -360, duration: 16, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
          const px = { s: 1 };
          ScrollTrigger.create({
            trigger: portWrap,
            start: "top bottom",
            end: "bottom top",
            onUpdate: (self) => {
              const boost = 1 + Math.min(8, Math.abs(self.getVelocity()) / 260);
              gsap.to(px, {
                s: boost,
                duration: 0.25,
                overwrite: true,
                onUpdate: () => spin.timeScale(px.s),
                onComplete: () => {
                  gsap.to(px, { s: 1, duration: 1.4, ease: "power2.out", onUpdate: () => spin.timeScale(px.s) });
                },
              });
            },
          });
          gsap.from("[data-sticker]", {
            scale: 0,
            rotation: -200,
            duration: 1,
            ease: "back.out(1.8)",
            scrollTrigger: { trigger: portWrap, start: "top 70%", once: true },
          });
          gsap.from("[data-chip]", {
            scale: 0.4,
            opacity: 0,
            y: 20,
            duration: 0.7,
            stagger: 0.14,
            ease: "back.out(2)",
            scrollTrigger: { trigger: portWrap, start: "top 70%", once: true },
          });
          gsap.utils.toArray<HTMLElement>("[data-bob]").forEach((el, i) => {
            gsap.to(el, { y: i % 2 ? 8 : -8, x: i === 1 ? 5 : -3, duration: 2.4 + i * 0.4, ease: "sine.inOut", repeat: -1, yoyo: true });
          });
        }

        // ---------- Chapter ribbon ----------
        const ribbon = root.querySelector<HTMLElement>("[data-chapters]");
        if (ribbon) {
          const tl = gsap.timeline({ scrollTrigger: { trigger: ribbon, start: "top 90%", once: true } });
          tl.from("[data-chap-1]", { x: -20, opacity: 0, duration: 0.6, ease: "power3.out" })
            .from("[data-chap-line]", { scaleX: 0, transformOrigin: "left center", duration: 0.8, ease: "power2.inOut" }, "-=0.1")
            .from("[data-chap-2]", { x: 20, opacity: 0, duration: 0.6, ease: "power3.out" }, "-=0.2")
            .from("[data-chap-2-fill]", { scaleX: 0, transformOrigin: "left center", duration: 0.7, ease: "power2.out" }, "-=0.1");
        }

        // ---------- Crossed caution tapes with scroll-velocity speed ----------
        const tA = root.querySelector<HTMLElement>('[data-tape="a"]');
        const tB = root.querySelector<HTMLElement>('[data-tape="b"]');
        if (tA && tB) {
          const a = gsap.fromTo(tA, { xPercent: 0 }, { xPercent: -50, duration: 36, ease: "none", repeat: -1 });
          const b = gsap.fromTo(tB, { xPercent: -50 }, { xPercent: 0, duration: 42, ease: "none", repeat: -1 });
          const pr = { s: 1 };
          const ap = () => {
            a.timeScale(pr.s);
            b.timeScale(pr.s);
          };
          ScrollTrigger.create({
            trigger: "[data-tapes]",
            start: "top bottom",
            end: "bottom top",
            onUpdate: (self) => {
              const boost = 1 + Math.min(7, Math.abs(self.getVelocity()) / 300);
              gsap.to(pr, {
                s: boost,
                duration: 0.25,
                overwrite: true,
                onUpdate: ap,
                onComplete: () => {
                  gsap.to(pr, { s: 1, duration: 1.4, ease: "power2.out", onUpdate: ap });
                },
              });
            },
          });
          gsap.from("[data-tape-wrap]", {
            scaleX: 0.7,
            opacity: 0,
            rotation: 0,
            duration: 1,
            ease: "expo.out",
            scrollTrigger: { trigger: "[data-tapes]", start: "top 88%", once: true },
          });
        }

        // ---------- Pinned-document stat cards: drop, bounce, stamp ----------
        gsap.utils.toArray<HTMLElement>("[data-stat]").forEach((card, idx) => {
          const rot = TAPE_ROT[idx] ?? 0;
          gsap.set(card, { rotation: rot });
          const tl = gsap.timeline({ scrollTrigger: { trigger: card, start: "top 86%", once: true } });
          tl.from(card, { y: -160, opacity: 0, rotation: rot - 12, duration: 1.15, ease: "bounce.out" });
          tl.from(card.querySelector("[data-tape-strip]"), { scaleX: 0, duration: 0.4, ease: "power3.out" }, 0.15);

          card.querySelectorAll<HTMLElement>("[data-num]").forEach((el) => {
            const target = Number(el.dataset.num);
            const dec = Number(el.dataset.dec || 0);
            const sep = el.dataset.sep === "1";
            const obj = { v: 0 };
            tl.to(
              obj,
              {
                v: target,
                duration: 1.6,
                ease: "power2.out",
                onUpdate: () => {
                  el.textContent = sep ? Math.round(obj.v).toLocaleString("en-US") : obj.v.toFixed(dec);
                },
              },
              0.3
            );
          });

          const dots = card.querySelectorAll<HTMLElement>("[data-dot]");
          if (dots.length) {
            tl.from(dots, { scale: 0, opacity: 0, duration: 0.4, ease: "back.out(2)", stagger: { amount: 0.9, grid: [5, 20], from: "start" } }, 0.4);
            const lit = card.querySelectorAll<HTMLElement>("[data-dot-lit]");
            tl.add(() => {
              gsap.to(lit, { scale: 1.35, duration: 0.9, ease: "sine.inOut", repeat: -1, yoyo: true, stagger: { each: 0.1, repeat: -1, yoyo: true } });
            }, 1.6);
          }

          const bar = card.querySelector<HTMLElement>("[data-range]");
          if (bar) {
            tl.from(bar, { scaleX: 0, transformOrigin: "left center", duration: 1.1, ease: "power3.out" }, 0.6);
            tl.from(card.querySelectorAll("[data-knob]"), { scale: 0, duration: 0.5, ease: "back.out(2.4)", stagger: 0.15 }, 1.2);
          }

          const stamp = card.querySelector<HTMLElement>("[data-stamp]");
          if (stamp) {
            tl.fromTo(
              stamp,
              { scale: 3, opacity: 0, rotation: -40 },
              { scale: 1, opacity: 0.85, rotation: -14, duration: 0.35, ease: "power4.in" },
              1.35
            );
            tl.to(card, { y: 4, duration: 0.08, yoyo: true, repeat: 1, ease: "power1.inOut" }, 1.68);
          }

          // Hover: straighten and lift
          card.addEventListener("pointerenter", () => gsap.to(card, { rotation: 0, y: -8, duration: 0.45, ease: "power3.out", overwrite: "auto" }));
          card.addEventListener("pointerleave", () => gsap.to(card, { rotation: rot, y: 0, duration: 0.6, ease: "elastic.out(1,0.6)", overwrite: "auto" }));

          if (idx === 2) {
            gsap.to(card.querySelector("[data-glow]"), { opacity: 0.55, scale: 1.15, duration: 2.4, ease: "sine.inOut", repeat: -1, yoyo: true });
          }
        });

        // ---------- Voyage map: ship sails the wave as you scroll ----------
        const track = root.querySelector<HTMLElement>("[data-track]");
        if (track) {
          gsap.from("[data-track-head] > *", {
            y: 26,
            opacity: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: { trigger: track, start: "top 80%", once: true },
          });

          const map = root.querySelector<HTMLElement>("[data-map]");
          const ship = root.querySelector<HTMLElement>("[data-ship]");
          const wake = root.querySelector<SVGPathElement>("[data-wake]");
          const prog = { v: 0 };
          const place = () => {
            if (!map || !ship) return;
            const W = map.clientWidth;
            const x = prog.v * W;
            const y = waveY(prog.v);
            const slope = (WAVE_A * WAVE_K * Math.cos(WAVE_K * prog.v + WAVE_PHASE)) / W;
            const ang = (Math.atan(slope) * 180) / Math.PI;
            ship.style.transform = `translate(${x - 22}px, ${y - 30}px) rotate(${ang.toFixed(2)}deg)`;
            if (wake) wake.style.strokeDashoffset = String(1 - prog.v);
          };
          place();

          const steps = gsap.utils.toArray<HTMLElement>("[data-step]");
          const stl = gsap.timeline({
            scrollTrigger: { trigger: "[data-steps]", start: "top 78%", end: "bottom 45%", scrub: 0.7, onRefresh: place },
          });
          stl.to(prog, { v: 1, duration: 1, ease: "none", onUpdate: place }, 0);
          steps.forEach((el, i) => {
            const at = Math.max(0, STATION_X[i] - 0.14);
            stl.fromTo(el, { opacity: 0.28, y: 28 }, { opacity: 1, y: 0, duration: 0.16, ease: "power3.out" }, at);
            const node = root.querySelector(`[data-node="${i}"]`);
            if (node) stl.fromTo(node, { scale: 0.3, opacity: 0.4 }, { scale: 1, opacity: 1, duration: 0.12, ease: "back.out(3)" }, Math.max(0, STATION_X[i] - 0.06));
          });

          gsap.to("[data-ping]", { scale: 2.6, opacity: 0, duration: 1.6, ease: "power1.out", repeat: -1 });
          gsap.to("[data-buoy]", { y: 7, rotation: 6, duration: 1.8, ease: "sine.inOut", repeat: -1, yoyo: true, stagger: 0.5 });
          gsap.fromTo("[data-needle]", { rotation: -28 }, { rotation: 28, duration: 2.4, ease: "sine.inOut", repeat: -1, yoyo: true, transformOrigin: "50% 50%" });
          gsap.to("[data-compass-ring]", { rotation: 360, duration: 60, ease: "none", repeat: -1, transformOrigin: "50% 50%" });
          gsap.fromTo(
            "[data-track-img]",
            { yPercent: -6 },
            { yPercent: 6, ease: "none", scrollTrigger: { trigger: track, start: "top bottom", end: "bottom top", scrub: true } }
          );
        }
      }, root);
      return () => ctx.revert();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="why-shipping"
      ref={rootRef}
      className="relative bg-[#F4F3EE] text-[#0B0B14] py-12 md:py-16 blueprint-grid-y overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-40 h-[520px] w-[520px] rounded-full bg-[#B9B4FF]/35 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(11,11,20,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(11,11,20,0.035) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage: "radial-gradient(70% 60% at 80% 10%, black, transparent 75%)",
          WebkitMaskImage: "radial-gradient(70% 60% at 80% 10%, black, transparent 75%)",
        }}
      />

      <div className="relative mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 blueprint-dashed-b">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs font-semibold text-[#3B31DE] tracking-widest uppercase">(01)</span>
            <span data-rule className="h-px w-8 bg-[#3B31DE]" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-[#0B0B14]/65">Why Shipping?</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#0B0B14]/10 px-3 py-1 font-mono-tech text-[11px] text-[#3B31DE] font-semibold">
            <Globe2 className="h-3.5 w-3.5" /> Naval Arch → Global Fleet Ops
          </span>
        </div>

        {/* Header + porthole */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          <div className="lg:col-span-7">
            <h2
              data-gsap-words
              className="font-display font-extrabold text-[28px] sm:text-4xl xl:text-[44px] leading-[1.06] tracking-tight text-[#0B0B14]"
            >
              Shipbuilding is chapter one.{" "}
              <span className="text-[#3B31DE]">Ship management runs the next 25 years.</span>
            </h2>

            <p data-scrub-words className="mt-4 max-w-lg text-sm sm:text-base font-medium text-[#0B0B14] leading-relaxed">
              Shore-based technical teams keep global vessels running, compliant, and efficient—opening high-impact engineering careers beyond sailing.
            </p>

            <div data-chapters className="mt-5 flex items-center gap-3 flex-wrap sm:flex-nowrap">
              <div
                data-chap-1
                className="inline-flex items-center gap-2 rounded-full border border-[#0B0B14]/15 bg-white px-3 py-1.5 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[#0B0B14]/55"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#0B0B14]/35" />
                Ch. 1 · Shipbuilding
              </div>
              <span data-chap-line className="hidden sm:block h-px flex-1 max-w-[120px] bg-gradient-to-r from-[#0B0B14]/25 to-[#3B31DE]" />
              <div
                data-chap-2
                className="relative overflow-hidden inline-flex items-center gap-2 rounded-full border border-[#3B31DE] px-3 py-1.5 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-white"
              >
                <span data-chap-2-fill className="absolute inset-0 bg-[#3B31DE]" />
                <span className="relative flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B9B4FF] animate-pulse" />
                  Ch. 2 · Ship Management
                </span>
              </div>
            </div>
          </div>

          {/* Porthole */}
          <div className="lg:col-span-5 flex justify-center">
            <div data-porthole className="relative aspect-square w-[min(82vw,380px)]">
              {/* Spinning ring text */}
              <svg data-ring viewBox="0 0 400 400" className="absolute inset-0 h-full w-full" aria-hidden="true">
                <defs>
                  <path id="wsRing" d="M200,200 m-186,0 a186,186 0 1,1 372,0 a186,186 0 1,1 -372,0" />
                </defs>
                <text fill="#3B31DE" fontSize="14" fontWeight="700" fontFamily="JetBrains Mono, monospace" letterSpacing="3">
                  <textPath href="#wsRing" textLength="1160" lengthAdjust="spacing">
                    SHORE-BASED ✦ FLEET OPS ✦ NAVAL ARCH → GLOBAL FLEET OPS ✦ SHORE-BASED ✦ FLEET OPS ✦
                  </textPath>
                </text>
              </svg>

              {/* Orbiting ship */}
              <div data-orbit className="absolute inset-0" aria-hidden="true">
                <span className="absolute left-1/2 top-[1%] -translate-x-1/2 flex h-6 w-6 items-center justify-center rounded-full bg-[#0B0B14] shadow-[0_0_14px_3px_rgba(59,49,222,0.55)]">
                  <Anchor className="h-3 w-3 text-[#B9B4FF]" />
                </span>
              </div>

              {/* Porthole body */}
              <div
                className="absolute inset-[12%] rounded-full p-[10px] shadow-[0_30px_60px_-20px_rgba(59,49,222,0.6)]"
                style={{
                  background:
                    "conic-gradient(from 210deg, #B9B4FF, #3B31DE, #1E1880, #6C63FF, #B9B4FF, #1E1880, #B9B4FF)",
                }}
              >
                <div className="relative h-full w-full overflow-hidden rounded-full bg-[#0B0B14] shadow-[inset_0_0_30px_rgba(0,0,0,0.9)]">
                  <img
                    data-port-img
                    src="/images/maritime-port.jpg"
                    alt="Container terminal at a busy maritime port"
                    loading="lazy"
                    className="absolute inset-x-0 -top-[10%] h-[120%] w-full object-cover will-change-transform"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B14]/70 via-transparent to-[#3B31DE]/20" />
                  <div className="absolute inset-0 rounded-full bg-[radial-gradient(120%_70%_at_30%_0%,rgba(255,255,255,0.28),transparent_45%)]" />
                </div>
                {/* Bolts */}
                {Array.from({ length: 12 }).map((_, i) => (
                  <span key={i} className="absolute inset-0" style={{ transform: `rotate(${i * 30}deg)` }}>
                    <span className="absolute left-1/2 top-[2px] h-[6px] w-[6px] -translate-x-1/2 rounded-full bg-[#0B0B14]/70 shadow-[inset_0_1px_1px_rgba(255,255,255,0.5)]" />
                  </span>
                ))}
              </div>

              {/* Floating chips */}
              <div data-bob className="absolute left-0 top-[22%]">
                <div data-chip className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 shadow-lg border border-[#0B0B14]/10">
                  <Gauge className="h-3.5 w-3.5 text-[#3B31DE]" />
                  <span className="font-mono-tech text-[10px] font-bold uppercase tracking-wider">Running</span>
                </div>
              </div>
              <div data-bob className="absolute right-[-2%] top-[40%]">
                <div data-chip className="flex items-center gap-1.5 rounded-full bg-[#0B0B14] px-3 py-1.5 shadow-lg">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#B9B4FF]" />
                  <span className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-white">Compliant</span>
                </div>
              </div>
              <div data-bob className="absolute left-[8%] bottom-[8%]">
                <div data-chip className="flex items-center gap-1.5 rounded-full bg-[#B9B4FF] px-3 py-1.5 shadow-lg">
                  <Wrench className="h-3.5 w-3.5 text-[#0B0B14]" />
                  <span className="font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#0B0B14]">Efficient</span>
                </div>
              </div>

              {/* 25+ sticker */}
              <div
                data-sticker
                className="absolute right-[2%] bottom-[4%] flex h-[88px] w-[88px] rotate-[12deg] flex-col items-center justify-center rounded-full bg-[#3B31DE] text-white shadow-xl border-2 border-dashed border-white/50"
              >
                <span className="font-display font-extrabold text-2xl leading-none">25+</span>
                <span className="mt-0.5 font-mono-tech text-[8px] uppercase tracking-wider text-[#B9B4FF]">years runway</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Crossed caution tapes */}
      <div data-tapes className="relative my-9 h-[96px] overflow-hidden">
        <div data-tape-wrap className="absolute inset-x-[-5%] top-[8px] origin-center -rotate-[2deg] shadow-lg">
          <Tape items={TAPE_A} tone="indigo" rowKey="a" />
        </div>
        <div data-tape-wrap className="absolute inset-x-[-5%] top-[44px] origin-center rotate-[1.6deg] shadow-lg">
          <Tape items={[...TAPE_A].reverse()} tone="ink" rowKey="b" />
        </div>
      </div>

      <div className="relative mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Stat "pinned documents" */}
        <div className="mt-2 grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6 pt-4">
          {WHY_SHIPPING_STATS.map((stat, idx) => {
            const dark = idx === 2;
            const Icon = STAT_ICONS[idx];
            return (
              <article
                key={stat.label}
                data-stat
                className={`relative rounded-[20px] border p-5 pt-7 flex flex-col will-change-transform ${
                  dark
                    ? "bg-[#0B0B14] text-white border-[#2A2A40] shadow-2xl shadow-[#3B31DE]/30"
                    : "bg-white text-[#0B0B14] border-[#0B0B14]/10 shadow-[0_18px_40px_-18px_rgba(11,11,20,0.35)]"
                }`}
              >
                {/* Tape strip */}
                <span
                  data-tape-strip
                  aria-hidden="true"
                  className={`absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2 rounded-[3px] ${
                    dark ? "bg-[#B9B4FF]/80" : "bg-[#B9B4FF]/70"
                  } shadow-sm`}
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(90deg, rgba(255,255,255,0.35) 0 2px, transparent 2px 6px)",
                  }}
                />
                {dark && (
                  <div
                    data-glow
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-24 -right-20 h-64 w-64 rounded-full bg-[#3B31DE]/60 blur-[70px] opacity-35"
                  />
                )}

                <div className="relative flex items-center justify-between">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                      dark ? "bg-[#B9B4FF]/15 text-[#B9B4FF]" : "bg-[#3B31DE]/10 text-[#3B31DE]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className={`font-mono-tech text-[11px] font-bold tracking-widest ${dark ? "text-[#B9B4FF]" : "text-[#3B31DE]"}`}>
                    0{idx + 1}
                  </span>
                </div>

                <div className="relative mt-4 font-display font-extrabold text-[34px] sm:text-[38px] tracking-tight leading-none">
                  {idx === 0 && <Num to={312000} sep />}
                  {idx === 1 && (
                    <>
                      <span className="text-[#3B31DE]">₹</span>
                      <Num to={3.5} dec={1} />
                      <span className="text-[#0B0B14]/30">–</span>
                      <Num to={6} />
                      <span className="text-[0.55em] ml-0.5">L</span>
                    </>
                  )}
                  {idx === 2 && (
                    <>
                      <span className="text-[#B9B4FF]">€</span>
                      <Num to={60} />
                      <span className="text-white/30">–</span>
                      <Num to={85} />
                      <span className="text-[0.55em] ml-0.5">k</span>
                    </>
                  )}
                </div>

                <div className="relative mt-3.5 min-h-[56px]">
                  {idx === 0 && (
                    <div>
                      <div className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[3px]">
                        {Array.from({ length: 100 }).map((_, i) => {
                          const lit = i < 12;
                          return (
                            <span
                              key={i}
                              data-dot
                              {...(lit ? { "data-dot-lit": "" } : {})}
                              className={`aspect-square rounded-full ${
                                lit ? "bg-[#3B31DE] shadow-[0_0_8px_rgba(59,49,222,0.55)]" : "bg-[#0B0B14]/10"
                              }`}
                            />
                          );
                        })}
                      </div>
                      <div className="mt-2 font-mono-tech text-[10px] uppercase tracking-wider text-[#3B31DE]">
                        12 of every 100 seafarers worldwide
                      </div>
                    </div>
                  )}
                  {idx === 1 && (
                    <div>
                      <div className="relative h-3 rounded-full bg-[#0B0B14]/8">
                        <div data-range className="absolute top-0 h-3 rounded-full bg-gradient-to-r from-[#B9B4FF] to-[#3B31DE]" style={{ left: "35%", width: "25%" }} />
                        <span data-knob className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white border-[3px] border-[#3B31DE] shadow" style={{ left: "35%" }} />
                        <span data-knob className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white border-[3px] border-[#3B31DE] shadow" style={{ left: "60%" }} />
                      </div>
                      <div className="mt-2 flex justify-between font-mono-tech text-[10px] text-[#0B0B14]/45">
                        <span>₹0</span>
                        <span>₹5L</span>
                        <span>₹10L</span>
                      </div>
                    </div>
                  )}
                  {idx === 2 && (
                    <div>
                      <div className="relative h-3 rounded-full bg-white/10">
                        <div data-range className="absolute top-0 h-3 rounded-full bg-gradient-to-r from-[#3B31DE] to-[#B9B4FF]" style={{ left: "60%", width: "25%" }} />
                        <span data-knob className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0B0B14] border-[3px] border-[#B9B4FF]" style={{ left: "60%" }} />
                        <span data-knob className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0B0B14] border-[3px] border-[#B9B4FF]" style={{ left: "85%" }} />
                      </div>
                      <div className="mt-2 flex justify-between font-mono-tech text-[10px] text-white/40">
                        <span>€0</span>
                        <span>€50k</span>
                        <span>€100k</span>
                      </div>
                    </div>
                  )}
                </div>

                <h3 className="relative mt-4 font-display font-bold text-[15px] leading-snug">{stat.label}</h3>
                <p className={`relative mt-1.5 text-[12.5px] leading-relaxed ${dark ? "text-[#B9B4FF]/80" : "text-[#0B0B14]/65"}`}>
                  {stat.detail}
                </p>

                <p
                  className={`relative mt-auto pt-4 border-t border-dashed font-mono-tech text-[10px] leading-snug ${
                    dark ? "border-[#2A2A40] text-[#8A8AA0]" : "border-[#0B0B14]/12 text-[#8A8AA0]"
                  }`}
                  style={{ marginTop: "1.25rem" }}
                >
                  Source: {stat.source}
                </p>

                {/* Rubber stamp on benchmark cards */}
                {idx > 0 && (
                  <span
                    data-stamp
                    aria-hidden="true"
                    className={`pointer-events-none absolute right-14 top-3 rounded-md border-2 px-1.5 py-0.5 font-display text-[9.5px] font-extrabold uppercase tracking-[0.18em] opacity-0 ${
                      dark ? "border-[#B9B4FF] text-[#B9B4FF]" : "border-[#3B31DE] text-[#3B31DE]"
                    }`}
                  >
                    Indicative
                  </span>
                )}
              </article>
            );
          })}
        </div>

        {/* Voyage map: shore-based career track */}
        <div
          data-track
          className="relative mt-8 overflow-hidden rounded-[28px] bg-[#0B0B14] text-white border border-[#2A2A40] p-5 sm:p-7 lg:p-8"
        >
          <img
            data-track-img
            src="/images/ship-engine.jpg"
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="pointer-events-none absolute inset-x-0 -top-[6%] h-[112%] w-full object-cover opacity-[0.14] will-change-transform"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_85%_0%,rgba(59,49,222,0.45),transparent_70%),linear-gradient(to_bottom,rgba(11,11,20,0.4),#0B0B14)]"
          />

          {/* Compass prop */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            className="pointer-events-none absolute right-5 top-5 hidden sm:block h-24 w-24 opacity-80"
          >
            <g data-compass-ring>
              <circle cx="60" cy="60" r="54" fill="none" stroke="#B9B4FF" strokeOpacity="0.35" strokeDasharray="2 5" />
              {Array.from({ length: 12 }).map((_, i) => (
                <line key={i} x1="60" y1="6" x2="60" y2={i % 3 === 0 ? 16 : 11} stroke="#B9B4FF" strokeOpacity="0.6" transform={`rotate(${i * 30} 60 60)`} />
              ))}
            </g>
            <text x="60" y="30" textAnchor="middle" fill="#fff" fontSize="9" fontFamily="JetBrains Mono, monospace" fontWeight="700">N</text>
            <g data-needle>
              <polygon points="60,32 55,60 65,60" fill="#3B31DE" />
              <polygon points="60,88 55,60 65,60" fill="#B9B4FF" />
              <circle cx="60" cy="60" r="3" fill="#fff" />
            </g>
          </svg>

          <div className="relative">
            <div data-track-head className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#B9B4FF]/15 border border-[#B9B4FF]/25 px-3 py-1 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#B9B4FF]">
                <Compass className="h-3.5 w-3.5" /> Shore-Based Track
              </div>
              <h3 className="mt-3 font-display font-extrabold text-xl sm:text-3xl leading-tight">
                Careers beyond onboard sailing
              </h3>
              <p className="mt-2 text-[13px] sm:text-sm text-[#B9B4FF]/80 leading-relaxed">
                PMS administration is the usual shore-side entry point into a ship manager&apos;s technical department—a core path few students know exists.
              </p>
            </div>

            <div data-steps className="relative mt-6 sm:mt-8">
              {/* Voyage map (desktop) */}
              <div data-map className="relative hidden md:block h-[160px] w-full">
                <svg viewBox="0 0 1000 160" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
                  <path d={wavePath} fill="none" stroke="rgba(185,180,255,0.22)" strokeWidth="2" strokeDasharray="4 7" vectorEffect="non-scaling-stroke" />
                  <path
                    data-wake
                    d={wavePath}
                    fill="none"
                    stroke="url(#wsWake)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    pathLength={1}
                    strokeDasharray="1"
                    strokeDashoffset="1"
                    vectorEffect="non-scaling-stroke"
                  />
                  <defs>
                    <linearGradient id="wsWake" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#3B31DE" />
                      <stop offset="100%" stopColor="#B9B4FF" />
                    </linearGradient>
                  </defs>
                </svg>

                {/* Buoys */}
                {[0.3, 0.68].map((x, i) => (
                  <span
                    key={i}
                    data-buoy
                    aria-hidden="true"
                    className="absolute flex h-4 w-3 flex-col items-center"
                    style={{ left: `${x * 100}%`, top: waveY(x) + 18 }}
                  >
                    <span className="h-1.5 w-[2px] bg-white/60" />
                    <span className="h-2.5 w-3 rounded-t-full bg-gradient-to-b from-[#B9B4FF] to-[#3B31DE]" />
                  </span>
                ))}

                {/* Stations */}
                {CAREER_STEPS.map((item, i) => {
                  const StepIcon = item.icon;
                  return (
                    <div
                      key={item.step}
                      data-node={i}
                      className="absolute -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${STATION_X[i] * 100}%`, top: waveY(STATION_X[i]) }}
                    >
                      <div
                        className={`relative flex h-9 w-9 items-center justify-center rounded-full border-2 ${
                          item.highlight ? "bg-[#3B31DE] border-[#B9B4FF] text-white" : "bg-[#15152A] border-[#B9B4FF]/60 text-[#B9B4FF]"
                        }`}
                      >
                        {item.highlight && <span data-ping className="absolute inset-0 rounded-full border-2 border-[#B9B4FF]" />}
                        <StepIcon className="h-4 w-4" />
                      </div>
                    </div>
                  );
                })}

                {/* Sailing ship */}
                <div data-ship className="pointer-events-none absolute left-0 top-0 z-10 will-change-transform">
                  <svg width="44" height="30" viewBox="0 0 44 30" aria-hidden="true" className="drop-shadow-[0_6px_10px_rgba(59,49,222,0.7)]">
                    <path d="M2 19 H39 L43 15 L38 25 C36 27 34 28 31 28 H7 C4 28 2 26 2 23 Z" fill="#E2E8F0" />
                    <path d="M2 23 H40 L38 26 C36 27.5 34 28 31 28 H7 C4 28 2 26 2 23 Z" fill="#7F1D1D" />
                    <rect x="5" y="9" width="8" height="10" fill="#F8FAFC" />
                    <rect x="6.5" y="11" width="5" height="1.6" fill="#FDE68A" />
                    <rect x="14" y="11" width="6" height="8" fill="#3B31DE" />
                    <rect x="20" y="9" width="6" height="10" fill="#B9B4FF" />
                    <rect x="26" y="12" width="6" height="7" fill="#6C63FF" />
                    <rect x="32" y="14" width="5" height="5" fill="#B9B4FF" />
                    <line x1="9" y1="9" x2="9" y2="3" stroke="#fff" strokeWidth="1" />
                    <circle cx="9" cy="2.5" r="1" fill="#fff" />
                  </svg>
                </div>
              </div>

              {/* Step cards, aligned under their station */}
              <div className="grid grid-cols-1 md:grid-cols-3 md:-mt-3">
                {CAREER_STEPS.map((item) => {
                  const StepIcon = item.icon;
                  return (
                    <div key={item.step} data-step className="px-0 py-1.5 md:px-2.5">
                      <div
                        className={`h-full rounded-2xl border p-4 md:text-center ${
                          item.highlight
                            ? "bg-gradient-to-br from-[#3B31DE] to-[#5249F5] border-[#B9B4FF]/40 shadow-[0_20px_60px_-20px_rgba(59,49,222,0.9)]"
                            : "bg-white/[0.04] border-white/10 backdrop-blur-sm"
                        }`}
                      >
                        <div className="flex items-center gap-2 md:justify-center">
                          <span className="md:hidden flex h-7 w-7 items-center justify-center rounded-full bg-[#15152A] border border-[#B9B4FF]/50 text-[#B9B4FF]">
                            <StepIcon className="h-3.5 w-3.5" />
                          </span>
                          <span
                            className={`inline-block font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded-md ${
                              item.highlight ? "bg-[#B9B4FF] text-[#0B0B14]" : "bg-white/10 text-[#B9B4FF]"
                            }`}
                          >
                            STEP {item.step}
                          </span>
                        </div>
                        <div className="mt-2 font-display font-bold text-base leading-snug">{item.role}</div>
                        <p className={`mt-1 text-[13px] ${item.highlight ? "text-white/80" : "text-[#B9B4FF]/70"}`}>{item.detail}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
