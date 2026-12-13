import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ENTNT_PILLARS, ENTNT_WHY_BUILT } from "../data/programmeData";
import { Award, Bot, Check, Play, Server, Sparkles, Wrench, Users } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const PILLAR_ICONS = {
  erp: Server,
  "technical-services": Wrench,
  "ai-shipping": Sparkles,
};

const ERP_SUBS = ["Jobs & hours", "Spares & orders", "Manuals & SOPs", "Audits & actions", "Crew compliance", "Speed & fuel"];
const STAGE_TITLES = ["The ERP", "The data work", "The AI layer"];
// scroll progress (0..1) at which each stage begins on the header rail
const STAGE_AT = [0.04, 3.2 / 7.2, 5.1 / 7.2];

// ---------- Ship cutaway geometry (viewBox -130 -20 1030 360) ----------
const VB = { x: -130, y: -20, w: 1030, h: 430 };
const pct = (x: number, y: number) => ({ left: `${((x - VB.x) / VB.w) * 100}%`, top: `${((y - VB.y) / VB.h) * 100}%` });
const BAYS = 14;
const BAY_ROWS = [3, 4, 5, 5, 5, 5, 5, 5, 4, 4, 3, 3, 2, 2];
const bayX = (b: number) => 222 + b * 38;

const HOTSPOTS = [
  { label: "a rule", tx: 118, ty: 134, px: -118, py: 78 },
  { label: "a person", tx: 96, ty: 176, px: -118, py: 146 },
  { label: "a part", tx: 34, ty: 269, px: -118, py: 232 },
  { label: "a machine", tx: 130, ty: 262, px: -118, py: 300 },
];

const ARC = "M822 34 C 700 -40, 300 -40, 150 30";

// Hold bulkheads (watertight transverse bulkheads) between the five cargo holds
const HOLD_X = [215, 322.6, 430.2, 537.8, 645.4, 753];

// Callouts. (tx,ty) = the exact spot on the ship, (lx,ly) = where the label sits.
type Callout = { t: string; tx: number; ty: number; lx: number; ly: number; side?: "left" };
const L1: Callout[] = [
  { t: "Funnel · exhaust uptake", tx: 92, ty: 92, lx: 262, ly: 46 },
  { t: "Navigation bridge", tx: 162, ty: 126, lx: 262, ly: 78 },
  { t: "Accommodation · crew decks", tx: 168, ty: 176, lx: 262, ly: 108 },
];
const L2: Callout[] = [
  // above the cargo
  { t: "Container stacks", tx: 330, ty: 150, lx: 330, ly: 74 },
  { t: "Lashing bridges", tx: 430, ty: 164, lx: 500, ly: 74 },
  { t: "Hatch covers", tx: 538, ty: 213, lx: 668, ly: 74 },
  // aft: engine room, in the left margin and under the hull
  { t: "Aux. generators", tx: 72, ty: 246, lx: 26, ly: 238, side: "left" },
  { t: "Shaft · stern tube", tx: 60, ty: 269, lx: 26, ly: 272, side: "left" },
  { t: "Propeller · rudder", tx: 22, ty: 280, lx: 26, ly: 306, side: "left" },
  { t: "Main engine", tx: 150, ty: 262, lx: 118, ly: 352 },
  { t: "Turbocharger", tx: 200, ty: 256, lx: 270, ly: 352 },
  // midship
  { t: "Cargo holds · cell guides", tx: 330, ty: 262, lx: 470, ly: 352 },
  { t: "Double bottom", tx: 480, ty: 304, lx: 470, ly: 386 },
  // bow
  { t: "Forepeak tank", tx: 828, ty: 252, lx: 720, ly: 352 },
  { t: "Bulbous bow", tx: 886, ty: 288, lx: 640, ly: 386 },
  { t: "Bow thruster", tx: 828, ty: 284, lx: 820, ly: 386 },
];
const L3: Callout[] = [
  { t: "Running hours", tx: 150, ty: 258, lx: 118, ly: 352 },
  { t: "PMS jobs", tx: 196, ty: 250, lx: 270, ly: 352 },
  { t: "Fuel telemetry", tx: 250, ty: 304, lx: 470, ly: 352 },
  { t: "Vessel performance", tx: 30, ty: 272, lx: 26, ly: 290, side: "left" },
  { t: "Noon reports", tx: 162, ty: 134, lx: 262, ly: 70 },
  { t: "Work & rest hours", tx: 110, ty: 184, lx: 262, ly: 100 },
];

const Stamp: React.FC<{ ring: string; center: React.ReactNode; sub?: string; id: string; tilt: number }> = ({
  ring,
  center,
  sub,
  id,
  tilt,
}) => (
  <div data-stamp className="relative h-[104px] w-[104px] shrink-0" style={{ transform: `rotate(${tilt}deg)` }}>
    <svg data-stamp-ring viewBox="0 0 120 120" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <path id={id} d="M60,60 m-47,0 a47,47 0 1,1 94,0 a47,47 0 1,1 -94,0" />
      </defs>
      <circle cx="60" cy="60" r="58" fill="none" stroke="#B9B4FF" strokeOpacity="0.55" strokeWidth="1.2" />
      <circle cx="60" cy="60" r="36" fill="none" stroke="#B9B4FF" strokeOpacity="0.35" strokeWidth="1" strokeDasharray="2 3" />
      <text fill="#B9B4FF" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace" letterSpacing="2.2">
        <textPath href={`#${id}`} textLength="292" lengthAdjust="spacing">
          {ring}
        </textPath>
      </text>
    </svg>
    <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
      <div className="font-display font-extrabold text-white leading-none text-[20px]">{center}</div>
      {sub && <div className="mt-1 font-mono-tech text-[7.5px] uppercase tracking-widest text-[#B9B4FF]">{sub}</div>}
    </div>
  </div>
);

interface MeetEntntSectionProps {
  onOpenVideoModal: () => void;
}

export const MeetEntntSection: React.FC<MeetEntntSectionProps> = ({ onOpenVideoModal }) => {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();

    // ================= Motion-safe: everything except the pinned stage =================
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        // Stamps slam in, then ring text keeps turning
        gsap.from("[data-stamp]", {
          scale: 2.6,
          opacity: 0,
          rotation: "-=40",
          duration: 0.7,
          stagger: 0.18,
          ease: "power4.in",
          scrollTrigger: { trigger: "[data-stamps]", start: "top 88%", once: true },
        });
        gsap.to("[data-stamp-ring]", { rotation: 360, duration: 24, ease: "none", repeat: -1, transformOrigin: "50% 50%" });

        // Boarding pass: slide in tilted, hover straightens
        const pass = root.querySelector<HTMLElement>("[data-pass]");
        if (pass) {
          gsap.set(pass, { rotation: -2.2 });
          gsap.from(pass, {
            x: 160,
            opacity: 0,
            rotation: 8,
            duration: 1.1,
            ease: "expo.out",
            scrollTrigger: { trigger: pass, start: "top 88%", once: true },
          });
          pass.addEventListener("pointerenter", () => gsap.to(pass, { rotation: 0, y: -6, duration: 0.5, ease: "power3.out" }));
          pass.addEventListener("pointerleave", () => gsap.to(pass, { rotation: -2.2, y: 0, duration: 0.7, ease: "elastic.out(1,0.6)" }));
          gsap.to("[data-barcode] span", { scaleY: 0.45, duration: 0.5, stagger: { each: 0.05, yoyo: true, repeat: -1 }, ease: "sine.inOut", transformOrigin: "bottom" });
        }

        // Captain's log: type as you scroll
        const log = root.querySelector<HTMLElement>("[data-log]");
        if (log) {
          gsap.from("[data-log-head] > *", {
            y: 24,
            opacity: 0,
            duration: 0.8,
            stagger: 0.12,
            ease: "power3.out",
            scrollTrigger: { trigger: log, start: "top 85%", once: true },
          });
          gsap.fromTo(
            "[data-why-mark]",
            { backgroundSize: "0% 100%" },
            { backgroundSize: "100% 100%", duration: 1, ease: "power3.inOut", delay: 0.4, scrollTrigger: { trigger: log, start: "top 80%", once: true } }
          );

          const entries = gsap.utils.toArray<HTMLElement>("[data-log-entry]");
          const typeEls = entries.flatMap((e) => Array.from(e.querySelectorAll<HTMLElement>("[data-type]")));
          const full = typeEls.map((el) => el.dataset.type || "");
          typeEls.forEach((el) => (el.textContent = ""));
          const tl = gsap.timeline({
            scrollTrigger: { trigger: log, start: "top 70%", end: "bottom 55%", scrub: 0.6 },
          });
          typeEls.forEach((el, i) => {
            const text = full[i];
            const o = { n: 0 };
            const dur = el.tagName === "H4" ? 0.5 : 1.4;
            tl.to(
              o,
              {
                n: text.length,
                duration: dur,
                ease: "none",
                onUpdate: () => {
                  el.textContent = text.slice(0, Math.round(o.n));
                },
              },
              ">"
            );
          });
          entries.forEach((e, i) => {
            tl.fromTo(e.querySelector("[data-log-dot]"), { scale: 0.3, opacity: 0.3 }, { scale: 1, opacity: 1, duration: 0.2 }, i * 1.9);
          });
          gsap.to("[data-cursor]", { opacity: 0, duration: 0.5, repeat: -1, yoyo: true, ease: "steps(1)" });
        }
      }, root);
      return () => ctx.revert();
    });

    // ================= Pinned ship-cutaway stage (desktop, motion OK) =================
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
      const stage = root.querySelector<HTMLElement>("[data-stage]");
      if (!stage) return;
      stage.classList.add("is-pinned");

      const ctx = gsap.context(() => {
        const draws = gsap.utils.toArray<SVGElement>("[data-draw]");
        const cargo = gsap.utils.toArray<SVGElement>("[data-cargo]");
        const zones: Record<string, SVGElement | null> = {
          bridge: stage.querySelector('[data-zone="bridge"]'),
          engine: stage.querySelector('[data-zone="engine"]'),
          cargo: stage.querySelector('[data-zone="cargo"]'),
          bow: stage.querySelector('[data-zone="bow"]'),
        };
        const l1 = gsap.utils.toArray<Element>("[data-l1]");
        const l2 = gsap.utils.toArray<Element>("[data-l2]");
        const l3 = gsap.utils.toArray<Element>("[data-l3]");
        gsap.set([...l1, ...l2, ...l3], { opacity: 0 });
        gsap.utils.toArray<SVGCircleElement>("[data-l3ring]").forEach((r) => {
          gsap.to(r, { scale: 2.4, opacity: 0, duration: 1.5, repeat: -1, ease: "power1.out", svgOrigin: `${r.getAttribute("cx")} ${r.getAttribute("cy")}` });
        });
        const cards = gsap.utils.toArray<HTMLElement>("[data-card]");
        const spots = gsap.utils.toArray<HTMLElement>("[data-spot]");
        const spotLines = gsap.utils.toArray<SVGElement>("[data-spot-line]");
        const stepNum = stage.querySelector<HTMLElement>("[data-step-num]");
        const stepTitle = stage.querySelector<HTMLElement>("[data-step-title]");
        const dashes = gsap.utils.toArray<HTMLElement>("[data-step-dash]");
        const bar = stage.querySelector<HTMLElement>("[data-stage-bar]");
        const arrow = stage.querySelector<HTMLElement>("[data-stage-arrow]");
        const railDots = gsap.utils.toArray<HTMLElement>("[data-stage-dot]");
        const reached = [false, false, false];

        const setDot = (i: number, on: boolean) => {
          const d = railDots[i];
          const core = d?.querySelector<HTMLElement>("[data-dot-core]");
          if (core) {
            core.style.background = on ? "#FFD84D" : "#0B0B14";
            core.style.borderColor = on ? "#FFD84D" : "rgba(255,255,255,0.4)";
            core.style.boxShadow = on ? "0 0 12px 2px rgba(255,216,77,0.7)" : "none";
          }
        };
        const burstDot = (i: number) => {
          const d = railDots[i];
          if (!d) return;
          gsap.fromTo(d, { scale: 2.1 }, { scale: 1, duration: 0.8, ease: "elastic.out(1,0.35)" });
          const ring = d.querySelector("[data-dot-ring]");
          if (ring) gsap.fromTo(ring, { scale: 0.6, opacity: 0.95 }, { scale: 4, opacity: 0, duration: 0.85, ease: "power2.out" });
          for (let k = 0; k < 9; k++) {
            const sp = document.createElement("span");
            sp.className = "absolute left-1/2 top-1/2 block h-[5px] w-[5px] rounded-full";
            sp.style.background = k % 2 ? "#FFD84D" : "#B9B4FF";
            d.appendChild(sp);
            const a = (k / 9) * Math.PI * 2;
            gsap.fromTo(sp, { x: 0, y: 0, opacity: 1, scale: 1 }, { x: Math.cos(a) * 26, y: Math.sin(a) * 26, opacity: 0, scale: 0.3, duration: 0.7, ease: "power2.out", onComplete: () => sp.remove() });
          }
        };

        gsap.set(draws, { strokeDasharray: 1, strokeDashoffset: 1 });
        gsap.set(spotLines, { strokeDasharray: 1, strokeDashoffset: 1 });
        gsap.set(cargo, { opacity: 0, y: 14 });
        gsap.set(cards, { opacity: 0, y: 40, scale: 0.97, pointerEvents: "none" });
        gsap.set(spots, { opacity: 0, scale: 0.6 });
        Object.values(zones).forEach((z) => z && gsap.set(z, { opacity: 0.32 }));
        gsap.set("[data-halo]", { opacity: 0, scale: 0.85, transformOrigin: "50% 50%" });
        gsap.set("[data-card] [data-in]", { opacity: 0, y: 18 });

        const glow = "drop-shadow(0 0 7px rgba(139,128,255,0.95))";
        const activate = (tl: gsap.core.Timeline, keys: string[], at: number) => {
          Object.entries(zones).forEach(([k, z]) => {
            if (!z) return;
            const on = keys.includes(k);
            tl.to(z, { opacity: on ? 1 : 0.28, filter: on ? glow : "none", duration: 0.5, ease: "power2.out" }, at);
            const fills = z.querySelectorAll("[data-zfill]");
            tl.to(fills, { opacity: on ? 1 : 0, duration: 0.5 }, at);
          });
        };
        const showCard = (tl: gsap.core.Timeline, i: number, at: number) => {
          tl.to(cards[i], { opacity: 1, y: 0, scale: 1, pointerEvents: "auto", duration: 0.6, ease: "power3.out" }, at);
          tl.to(cards[i].querySelectorAll("[data-in]"), { opacity: 1, y: 0, duration: 0.5, stagger: 0.07, ease: "power3.out" }, at + 0.15);
        };
        const hideCard = (tl: gsap.core.Timeline, i: number, at: number) => {
          tl.to(cards[i], { opacity: 0, y: -40, scale: 0.97, pointerEvents: "none", duration: 0.45, ease: "power2.in" }, at);
        };

        const T = { s1: 1.5, s2: 3.4, s3: 5.3, end: 7.2 };
        const tl = gsap.timeline({
          defaults: { ease: "power2.out" },
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: "+=380%",
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            onUpdate: (self) => {
              const t = self.progress * T.end;
              const idx = t < T.s2 - 0.2 ? 0 : t < T.s3 - 0.2 ? 1 : 2;
              if (stepNum) stepNum.textContent = `0${idx + 1}`;
              if (stepTitle) stepTitle.textContent = STAGE_TITLES[idx];
              dashes.forEach((d, i) => {
                d.style.background = i <= idx ? "#B9B4FF" : "rgba(255,255,255,0.15)";
              });
              if (bar) bar.style.transform = `scaleX(${self.progress})`;
              if (arrow) arrow.style.left = `${self.progress * 100}%`;
              STAGE_AT.forEach((at, i) => {
                const now = self.progress >= at;
                if (now && !reached[i]) {
                  reached[i] = true;
                  setDot(i, true);
                  if (self.direction === 1 || self.progress > 0.01) burstDot(i);
                } else if (!now && reached[i]) {
                  reached[i] = false;
                  setDot(i, false);
                }
              });
            },
          },
        });

        // 0: ship draws itself like a blueprint
        tl.to(draws, { strokeDashoffset: 0, duration: 1.2, ease: "power1.inOut", stagger: { amount: 0.9 } }, 0);
        tl.to(cargo, { opacity: 1, y: 0, duration: 0.45, stagger: { amount: 0.9, from: "edges" } }, 0.7);
        tl.fromTo("[data-ship-wrap]", { y: 24 }, { y: 0, duration: 1.2 }, 0);

        // Stage 1: ERP on the bridge ("every screen maps to…")
        activate(tl, ["bridge"], T.s1 - 0.2);
        tl.to(spots, { opacity: 1, scale: 1, duration: 0.4, stagger: 0.12, ease: "back.out(2)" }, T.s1);
        tl.to(spotLines, { strokeDashoffset: 0, duration: 0.5, stagger: 0.12 }, T.s1);
        tl.to(l1, { opacity: 1, duration: 0.4, stagger: 0.12 }, T.s1 + 0.3);
        showCard(tl, 0, T.s1 - 0.1);

        // Stage 2: technical data work (engine room + holds)
        hideCard(tl, 0, T.s2 - 0.45);
        tl.to(spots, { opacity: 0, scale: 0.6, duration: 0.3 }, T.s2 - 0.45);
        tl.to(spotLines, { strokeDashoffset: 1, duration: 0.3 }, T.s2 - 0.45);
        tl.to(l1, { opacity: 0, duration: 0.3 }, T.s2 - 0.45);
        activate(tl, ["engine", "cargo", "bow"], T.s2 - 0.2);
        tl.to(l2, { opacity: 1, duration: 0.35, stagger: { amount: 1.1 } }, T.s2 + 0.15);
        showCard(tl, 1, T.s2);

        // Stage 3: AI across the whole vessel
        hideCard(tl, 1, T.s3 - 0.45);
        tl.to(l2, { opacity: 0, duration: 0.3 }, T.s3 - 0.45);
        activate(tl, ["bridge", "engine", "cargo", "bow"], T.s3 - 0.2);
        tl.to(l3, { opacity: 1, duration: 0.35, stagger: { amount: 0.8 } }, T.s3 + 0.2);
        tl.to("[data-halo]", { opacity: 1, scale: 1, duration: 0.8 }, T.s3 - 0.1);
        showCard(tl, 2, T.s3);
        tl.to({}, { duration: T.end - (T.s3 + 0.6) });

        // ---- Idle loops (not scrubbed) ----
        gsap.to("[data-ship-rock]", { rotation: 0.9, y: 3, duration: 3.2, ease: "sine.inOut", repeat: -1, yoyo: true, transformOrigin: "50% 80%" });
        gsap.to("[data-prop]", { rotation: 360, duration: 1.4, ease: "none", repeat: -1, svgOrigin: "34 269" });
        gsap.to("[data-halo]", { scale: "+=0.05", duration: 2.2, ease: "sine.inOut", repeat: -1, yoyo: true, transformOrigin: "50% 50%" });
        gsap.to("[data-typing] span", { y: -4, duration: 0.45, repeat: -1, yoyo: true, stagger: 0.15, ease: "sine.inOut" });
        gsap.to("[data-flow-dot]", { xPercent: 1000, duration: 2.4, ease: "power1.inOut", repeat: -1, stagger: 0.8 });

        // ERP tiles: live-sync highlight loop
        const tiles = gsap.utils.toArray<HTMLElement>("[data-tile]");
        const loop = gsap.timeline({ repeat: -1 });
        tiles.forEach((m, i) => {
          loop
            .to(m, { borderColor: "#B9B4FF", backgroundColor: "rgba(59,49,222,0.3)", duration: 0.3 }, i * 0.9)
            .to(m, { borderColor: "#2A2A40", backgroundColor: "rgba(11,11,20,0.7)", duration: 0.5 }, i * 0.9 + 0.8);
        });

        // Office <-> Ship sync: packets along the arc, then an offline gap, then "synced"
        const arc = stage.querySelector<SVGPathElement>("[data-arc]");
        const packets = gsap.utils.toArray<SVGCircleElement>("[data-packet]");
        const statusDot = stage.querySelector<HTMLElement>("[data-sync-dot]");
        const statusTxt = stage.querySelector<HTMLElement>("[data-sync-text]");
        if (arc) {
          const len = arc.getTotalLength();
          packets.forEach((p, i) => {
            const o = { t: (i * 0.33) % 1 };
            const move = () => {
              const dir = i % 2 ? 1 - o.t : o.t;
              const pt = arc.getPointAtLength(dir * len);
              p.setAttribute("cx", String(pt.x));
              p.setAttribute("cy", String(pt.y));
            };
            gsap.fromTo(o, { t: 0 }, { t: 1, duration: 3.2, ease: "none", repeat: -1, delay: i * 1.05, onUpdate: move });
          });
          const sync = gsap.timeline({ repeat: -1 });
          const setStatus = (txt: string, color: string) => () => {
            if (statusTxt) statusTxt.textContent = txt;
            if (statusDot) statusDot.style.background = color;
          };
          sync
            .add(setStatus("Syncing", "#27C93F"))
            .to(arc, { opacity: 1, duration: 0.2 }, 0)
            .to(packets, { opacity: 1, duration: 0.2 }, 0)
            .add(setStatus("Offline · queued", "#FF5F56"), 4)
            .to(arc, { opacity: 0.25, duration: 0.3 }, 4)
            .to(packets, { opacity: 0, duration: 0.3 }, 4)
            .add(setStatus("Synced ✓", "#B9B4FF"), 6.2)
            .to(arc, { opacity: 1, duration: 0.3 }, 6.2)
            .to(packets, { opacity: 1, duration: 0.3 }, 6.2)
            .to({}, { duration: 0.8 }, 7.4);
        }
      }, root);

      return () => {
        stage.classList.remove("is-pinned");
        ctx.revert();
      };
    });

    return () => mm.revert();
  }, []);

  const erp = ENTNT_PILLARS[0];
  const tiles = erp.modules.map((m, i) => {
    const mt = m.match(/^(.*?)\s*\((.*)\)$/);
    return { title: mt ? mt[1] : m, sub: mt ? mt[2] : ERP_SUBS[i] ?? "" };
  });

  return (
    <section id="about-entnt" ref={rootRef} className="relative bg-[#0B0B14] text-white overflow-x-clip">
      {/* Blueprint backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(185,180,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(185,180,255,0.045) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "linear-gradient(to bottom, black 0%, black 60%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(to bottom, black 0%, black 60%, transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-[#3B31DE]/20 blur-[120px]"
      />

      {/* ================= Intro ================= */}
      <div className="relative mx-auto max-w-[1440px] px-5 md:px-10 pt-12 md:pt-16">
        <div className="flex items-center gap-3 pb-5 blueprint-dashed-dark-b">
          <span className="font-mono-tech text-xs font-semibold text-[#B9B4FF] tracking-widest uppercase">(02)</span>
          <span data-rule className="h-px w-8 bg-[#B9B4FF]" />
          <span className="font-mono-tech text-xs uppercase tracking-widest text-[#8A8AA0]">Who Is ENTNT?</span>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7">
            <h2
              data-gsap-words
              className="font-display font-extrabold text-[34px] sm:text-5xl xl:text-[56px] tracking-tight leading-[1.04]"
            >
              Software that <span className="text-[#B9B4FF]">ship managers run on.</span>
            </h2>
            <p data-scrub-words className="mt-4 text-sm sm:text-base text-white leading-relaxed max-w-lg">
              ERP, technical data services, and maritime AI—running cleanly in shore offices and onboard ships, even offline.
            </p>

            {/* Passport stamps */}
            <div data-stamps className="mt-7 flex flex-wrap items-center gap-x-2 gap-y-4">
              <Stamp id="stp1" tilt={-10} ring="ENTNT ✦ PEOPLE ✦ ENTNT ✦ PEOPLE ✦" center="~70" sub="People" />
              <Stamp id="stp2" tilt={7} ring="GREECE & GERMANY ✦ GREECE & GERMANY ✦" center="GR · DE" sub="Greece & Germany" />
              <Stamp
                id="stp3"
                tilt={-4}
                ring="MEMBER OF MARTECMA ✦ MEMBER OF MARTECMA ✦"
                center={<Award className="mx-auto h-6 w-6 text-[#B9B4FF]" />}
                sub="MARTECMA"
              />
            </div>
          </div>

          {/* Boarding-pass film reel */}
          <div className="lg:col-span-5">
            <button
              type="button"
              onClick={onOpenVideoModal}
              data-pass
              className="group relative flex w-full overflow-hidden rounded-[22px] text-left shadow-[0_30px_80px_-30px_rgba(59,49,222,0.8)]"
              style={{ height: 220 }}
            >
              <div className="relative flex-1 overflow-hidden bg-[#15152A] border border-[#2A2A40] rounded-l-[22px] border-r-0">
                <video
                  src="/media/entnt-film.mp4"
                  poster="/media/entnt-poster.jpg"
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="absolute inset-0 h-full w-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B14] via-[#0B0B14]/30 to-transparent" />
                <div className="relative z-10 flex h-full flex-col justify-between p-5">
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#0B0B14]/70 border border-white/15 px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-widest text-[#B9B4FF] backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF5F56] animate-pulse" /> Inside ENTNT · Film Reel
                  </span>
                  <div className="font-display font-bold text-lg sm:text-xl leading-snug text-white max-w-[17rem]">
                    See how our remote engineering &amp; maritime teams work
                  </div>
                </div>
              </div>

              {/* Perforation + stub */}
              <div className="relative w-[96px] shrink-0 bg-[#3B31DE] rounded-r-[22px] flex flex-col items-center justify-between py-5">
                <span className="absolute -left-2.5 -top-2.5 h-5 w-5 rounded-full bg-[#0B0B14]" />
                <span className="absolute -left-2.5 -bottom-2.5 h-5 w-5 rounded-full bg-[#0B0B14]" />
                <span className="absolute left-0 top-3 bottom-3 border-l-2 border-dashed border-white/40" />
                <span className="font-mono-tech text-[9px] uppercase tracking-[0.25em] text-white/80 [writing-mode:vertical-rl] rotate-180">
                  Play reel
                </span>
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#3B31DE] shadow-lg group-hover:scale-110 transition-transform">
                  <Play className="h-5 w-5 ml-0.5 fill-current" />
                </span>
                <div data-barcode className="flex h-7 items-end gap-[2px]">
                  {[10, 22, 14, 26, 8, 20, 12, 24, 16].map((h, i) => (
                    <span key={i} className="w-[2px] bg-white/80" style={{ height: h }} />
                  ))}
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* ================= Pinned ship cutaway ================= */}
      <div data-stage className="ws-stage relative mt-12 md:mt-16 border-y border-white/5 bg-gradient-to-b from-[#0B0B14] via-[#0E0E1C] to-[#0B0B14]">
        <div className="mx-auto h-full w-full max-w-[1440px] px-5 md:px-10 py-8 lg:py-0 lg:pt-20 lg:pb-8 flex flex-col">
          {/* Stage header */}
          <div className="flex items-center gap-4 mb-3 lg:mb-2">
            <span className="font-mono-tech text-[11px] uppercase tracking-widest text-[#B9B4FF]">What we build</span>
            <div className="relative hidden h-7 flex-1 lg:block">
              <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
              <span data-stage-bar aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px origin-left bg-[#B9B4FF]" style={{ transform: "scaleX(0)" }} />
              {STAGE_AT.map((at, i) => (
                <span key={i} data-stage-dot className="absolute z-10 h-3 w-3" style={{ left: `${at * 100}%`, top: "50%", marginLeft: -6, marginTop: -6 }}>
                  <span data-dot-ring aria-hidden="true" className="absolute inset-0 rounded-full border-2 border-[#FFD84D] opacity-0" />
                  <span data-dot-core className="absolute inset-0 rounded-full border-2" style={{ background: "#0B0B14", borderColor: "rgba(255,255,255,0.4)" }} />
                  <span className="absolute left-1/2 top-4 -translate-x-1/2 whitespace-nowrap font-mono-tech text-[9px] uppercase tracking-wider text-white/40">0{i + 1}</span>
                </span>
              ))}
              <span data-stage-arrow aria-hidden="true" className="absolute top-1/2 z-20 -mt-[7px] -ml-[5px] h-[14px] w-[14px]" style={{ left: "0%" }}>
                <svg viewBox="0 0 14 14" className="h-full w-full drop-shadow-[0_0_6px_rgba(255,216,77,0.9)]">
                  <path d="M2 1.5 L12 7 L2 12.5 L4.6 7 Z" fill="#FFD84D" />
                </svg>
              </span>
            </div>
            <div className="hidden lg:flex items-center gap-3 font-mono-tech text-[11px] text-white/60">
              <span className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <span key={i} data-step-dash className="h-[3px] w-5 rounded-full" style={{ background: i === 0 ? "#B9B4FF" : "rgba(255,255,255,0.15)" }} />
                ))}
              </span>
              <span>
                <span data-step-num className="font-bold text-white">01</span> / 03 · <span data-step-title>{STAGE_TITLES[0]}</span>
              </span>
            </div>
          </div>

          <div className="relative flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Ship */}
            <div className="lg:col-span-8">
              <h3 className="mb-2 font-display font-extrabold text-3xl sm:text-4xl leading-[1.02] tracking-tight">
                Three pillars.
                <br />
                <span className="text-[#B9B4FF]">One platform.</span>
              </h3>
              <p className="mb-3 text-sm text-white/70 max-w-md">
                ERP, technical data services and AI—each built on the same real fleet data.
              </p>

              <div data-ship-wrap className="relative">
                <div data-ship-rock className="relative" style={{ aspectRatio: `${VB.w} / ${VB.h}` }}>
                  {/* AI halo */}
                  <div
                    data-halo
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[6%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(108,99,255,0.35),transparent_70%)]"
                  />
                  <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} className="relative h-full w-full overflow-visible" aria-label="Ship cutaway blueprint">
                    <g fill="none" stroke="#B9B4FF" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
                      {/* ============ HULL + WATER (always visible) ============ */}
                      <path data-draw pathLength={1} d="M40 214 H772 C820 214 860 190 885 150 L858 246 C846 292 806 312 760 312 H96 C62 312 40 292 40 258 Z" strokeOpacity="0.9" />
                      {/* design waterline */}
                      <path data-draw pathLength={1} d="M46 272 C120 262 160 282 240 272 S 380 262 460 272 S 620 282 700 272 S 800 262 858 270" strokeOpacity="0.38" />
                      {/* load-line (Plimsoll) mark on the hull side */}
                      <circle cx="480" cy="248" r="7.5" strokeOpacity="0.7" />
                      <line x1="471" y1="248" x2="489" y2="248" strokeOpacity="0.7" />
                      <line x1="492" y1="243" x2="492" y2="253" strokeOpacity="0.7" />
                      {/* perpendiculars & baseline with frame ticks */}
                      <line x1="46" y1="96" x2="46" y2="326" strokeOpacity="0.25" strokeDasharray="2 5" />
                      <line x1="868" y1="140" x2="868" y2="326" strokeOpacity="0.25" strokeDasharray="2 5" />
                      <line x1="457" y1="196" x2="457" y2="326" strokeOpacity="0.18" strokeDasharray="2 5" />
                      <line x1="46" y1="326" x2="868" y2="326" strokeOpacity="0.3" />
                      {Array.from({ length: 21 }).map((_, i) => (
                        <line key={i} x1={46 + i * 41.1} y1="323" x2={46 + i * 41.1} y2="329" strokeOpacity="0.4" />
                      ))}

                      {/* ============ CARGO zone: five holds, tank top, double bottom, hatch covers, stacks ============ */}
                      <g data-zone="cargo">
                        <rect data-zfill x="215" y="214" width="538" height="98" rx="4" fill="rgba(108,99,255,0.18)" stroke="none" opacity="0" />
                        {/* tank top (inner bottom) and the double-bottom frames below it */}
                        <path data-draw pathLength={1} d="M215 296 H753" strokeOpacity="0.8" />
                        {Array.from({ length: 21 }).map((_, i) => (
                          <line key={`f${i}`} x1={215 + i * 26.9} y1="296" x2={215 + i * 26.9} y2="311" strokeOpacity="0.28" />
                        ))}
                        {/* watertight transverse bulkheads */}
                        {HOLD_X.map((x) => (
                          <line key={`bk${x}`} data-draw pathLength={1} x1={x} y1="214" x2={x} y2="296" strokeOpacity="0.8" strokeWidth="1.8" />
                        ))}
                        {/* cell guides (one rail pair per 40-ft bay) */}
                        {Array.from({ length: BAYS + 1 }).map((_, b) => (
                          <line key={`cg${b}`} x1={bayX(b)} y1="224" x2={bayX(b)} y2="294" strokeOpacity="0.2" strokeDasharray="3 3" />
                        ))}
                        {/* hatch covers over each hold */}
                        {HOLD_X.slice(0, 5).map((x, i) => (
                          <rect key={`hc${i}`} x={x + 3} y="211" width="101.6" height="3.5" rx="1" fill="rgba(185,180,255,0.35)" strokeOpacity="0.9" />
                        ))}
                        {/* below-deck containers + deck stacks */}
                        {Array.from({ length: BAYS }).map((_, b) => (
                          <React.Fragment key={b}>
                            {[0, 1].map((r) => (
                              <rect key={`h${r}`} data-cargo x={bayX(b) + 2} y={228 + r * 32} width="32" height="26" rx="2" fill="rgba(185,180,255,0.07)" strokeOpacity="0.45" />
                            ))}
                            {Array.from({ length: BAY_ROWS[b] }).map((_, r) => (
                              <rect
                                key={r}
                                data-cargo
                                x={bayX(b) + 2}
                                y={209 - (r + 1) * 17}
                                width="32"
                                height="15"
                                rx="1.5"
                                fill={(b + r) % 3 === 0 ? "rgba(59,49,222,0.35)" : "rgba(185,180,255,0.08)"}
                                strokeOpacity="0.7"
                              />
                            ))}
                          </React.Fragment>
                        ))}
                        {/* lashing bridges at the hold ends */}
                        {HOLD_X.slice(1, 5).map((x) => (
                          <g key={`lb${x}`}>
                            <line data-draw pathLength={1} x1={x} y1="212" x2={x} y2="150" strokeOpacity="0.9" strokeWidth="1.6" />
                            <line x1={x - 6} y1="160" x2={x + 6} y2="160" strokeOpacity="0.9" strokeWidth="2" />
                          </g>
                        ))}
                      </g>

                      {/* ============ ENGINE zone: room, main engine, shaft line, propeller, rudder ============ */}
                      <g data-zone="engine">
                        <rect data-zfill x="40" y="214" width="170" height="98" rx="4" fill="rgba(108,99,255,0.22)" stroke="none" opacity="0" />
                        <rect data-draw pathLength={1} x="58" y="226" width="150" height="76" rx="4" strokeDasharray="0" strokeOpacity="0.7" />
                        {/* tank-top under the engine room + FO/LO tanks */}
                        <path data-draw pathLength={1} d="M58 296 H208" strokeOpacity="0.8" />
                        <line x1="133" y1="296" x2="133" y2="311" strokeOpacity="0.5" />
                        {/* main engine: bedplate, crankcase, six cylinders, exhaust receiver, turbocharger */}
                        <rect data-draw pathLength={1} x="108" y="285" width="94" height="9" rx="1.5" />
                        <rect data-draw pathLength={1} x="110" y="262" width="88" height="23" rx="2" />
                        {[0, 1, 2, 3, 4, 5].map((i) => (
                          <React.Fragment key={i}>
                            <rect data-draw pathLength={1} x={113 + i * 14.2} y="243" width="11" height="19" rx="1.5" />
                            <line x1={118.5 + i * 14.2} y1="262" x2={118.5 + i * 14.2} y2="272" strokeOpacity="0.5" />
                          </React.Fragment>
                        ))}
                        <path data-draw pathLength={1} d="M112 238 H190" />
                        <circle data-draw pathLength={1} cx="200" cy="254" r="6.5" />
                        <circle cx="200" cy="254" r="2.2" fill="#B9B4FF" stroke="none" />
                        <path d="M200 248 V 238" strokeOpacity="0.7" />
                        {/* auxiliary generator sets */}
                        <rect data-draw pathLength={1} x="64" y="236" width="16" height="17" rx="1.5" />
                        <circle cx="72" cy="244.5" r="4" strokeOpacity="0.7" />
                        <rect data-draw pathLength={1} x="84" y="236" width="16" height="17" rx="1.5" />
                        <circle cx="92" cy="244.5" r="4" strokeOpacity="0.7" />
                        {/* engine control room (ECR) */}
                        <rect data-draw pathLength={1} x="64" y="228" width="36" height="6" rx="1" strokeOpacity="0.55" />
                        {/* thrust block / flywheel, shaft line with bearings, stern tube */}
                        <circle data-draw pathLength={1} cx="100" cy="270" r="9" />
                        <line data-draw pathLength={1} x1="91" y1="270" x2="46" y2="270" strokeWidth="2.2" />
                        <rect x="70" y="266" width="6" height="8" rx="1" strokeOpacity="0.8" />
                        <rect x="54" y="266" width="6" height="8" rx="1" strokeOpacity="0.8" />
                        <rect data-draw pathLength={1} x="40" y="262" width="12" height="16" rx="2" />
                        {/* propeller (rotates) + rudder behind it */}
                        <g data-prop>
                          <circle cx="34" cy="269" r="3.5" fill="#B9B4FF" stroke="none" />
                          {[0, 72, 144, 216, 288].map((a) => (
                            <ellipse key={a} cx="34" cy="269" rx="2.8" ry="13" transform={`rotate(${a} 34 269) translate(0 -8)`} fill="rgba(185,180,255,0.28)" />
                          ))}
                        </g>
                        <path data-draw pathLength={1} d="M14 246 L22 246 L20 298 L11 294 Z" />
                        <line x1="18" y1="246" x2="50" y2="236" strokeOpacity="0.6" />
                        {/* steering gear room above the rudder stock */}
                        <rect x="44" y="224" width="16" height="10" rx="1.5" strokeOpacity="0.7" />
                        {/* exhaust uptake from turbocharger to the funnel */}
                        <path d="M200 238 V 206 H 92 V 118" strokeOpacity="0.55" strokeDasharray="4 4" />
                      </g>

                      {/* ============ BRIDGE zone: accommodation block, wheelhouse, funnel, mast, lifeboat ============ */}
                      <g data-zone="bridge">
                        <rect data-zfill x="40" y="14" width="140" height="200" rx="3" fill="rgba(108,99,255,0.22)" stroke="none" opacity="0" />
                        {/* accommodation decks */}
                        <rect data-draw pathLength={1} x="70" y="150" width="104" height="64" />
                        <path data-draw pathLength={1} d="M70 166 H174 M70 182 H174 M70 198 H174" strokeOpacity="0.6" />
                        {/* navigation bridge + wings */}
                        <rect data-draw pathLength={1} x="112" y="118" width="62" height="32" />
                        <path data-draw pathLength={1} d="M58 150 H186" />
                        <line x1="118" y1="134" x2="168" y2="134" strokeWidth="3" strokeOpacity="0.8" />
                        <path d="M112 118 L108 112 H178 L174 118" strokeOpacity="0.6" />
                        {/* funnel (aft of the bridge) with casing */}
                        <path data-draw pathLength={1} d="M76 118 L80 82 H106 L110 118" />
                        <path d="M80 90 H106" strokeOpacity="0.7" strokeWidth="3" />
                        <path d="M84 82 C 82 66, 100 64, 98 48" strokeOpacity="0.35" strokeDasharray="2 4" />
                        {/* radar mast, scanners, GNSS & VHF */}
                        <line data-draw pathLength={1} x1="150" y1="112" x2="150" y2="34" />
                        <line data-draw pathLength={1} x1="138" y1="56" x2="162" y2="56" />
                        <rect data-draw pathLength={1} x="136" y="28" width="12" height="4" rx="1" />
                        <rect data-draw pathLength={1} x="152" y="28" width="12" height="4" rx="1" />
                        <circle cx="150" cy="22" r="3" strokeOpacity="0.8" />
                        <line x1="150" y1="22" x2="150" y2="12" strokeOpacity="0.8" />
                        {/* windows */}
                        {[0, 1, 2].map((f) =>
                          [0, 1, 2, 3, 4, 5].map((c) => (
                            <rect key={`${f}-${c}`} x={80 + c * 15} y={171 + f * 16 - 11} width="8" height="4" rx="1" fill={(f + c) % 4 === 0 ? "#FDE68A" : "rgba(185,180,255,0.35)"} stroke="none" />
                          ))
                        )}
                        {/* free-fall lifeboat on its aft slipway + mooring winch */}
                        <path d="M46 192 H66 V202 H50 Q46 202 46 198 Z" strokeOpacity="0.8" />
                        <line x1="66" y1="192" x2="44" y2="206" strokeOpacity="0.5" />
                        <circle cx="52" cy="208" r="3" strokeOpacity="0.7" />
                      </g>

                      {/* ============ BOW zone: forepeak, bow thruster, bulb, forecastle ============ */}
                      <g data-zone="bow">
                        <rect data-zfill x="772" y="140" width="136" height="172" rx="4" fill="rgba(108,99,255,0.2)" stroke="none" opacity="0" />
                        {/* collision bulkhead + forepeak tank + chain locker */}
                        <line data-draw pathLength={1} x1="800" y1="212" x2="800" y2="300" strokeWidth="1.8" strokeOpacity="0.8" />
                        <rect x="804" y="228" width="50" height="66" rx="6" strokeOpacity="0.55" strokeDasharray="3 4" />
                        <rect x="806" y="218" width="12" height="9" rx="1.5" strokeOpacity="0.7" />
                        {/* bow thruster tunnel */}
                        <circle data-draw pathLength={1} cx="828" cy="284" r="9" />
                        <line x1="810" y1="284" x2="846" y2="284" strokeOpacity="0.45" strokeDasharray="2 3" />
                        <line x1="828" y1="277" x2="828" y2="291" strokeOpacity="0.9" />
                        <line x1="822" y1="284" x2="834" y2="284" strokeOpacity="0.9" />
                        {/* bulbous bow (below the waterline) */}
                        <path data-draw pathLength={1} d="M860 258 C 890 258, 908 278, 894 296 C 884 308, 864 308, 848 302" />
                        {/* forecastle deck, windlass, hawse pipe, bitts, jack staff */}
                        <rect data-draw pathLength={1} x="780" y="196" width="84" height="18" rx="2" />
                        <circle cx="800" cy="205" r="5" strokeOpacity="0.8" />
                        <rect x="808" y="201" width="12" height="8" rx="1" strokeOpacity="0.7" />
                        <circle cx="830" cy="208" r="2" fill="#B9B4FF" stroke="none" />
                        <circle cx="842" cy="208" r="2" fill="#B9B4FF" stroke="none" />
                        <circle cx="864" cy="224" r="3" strokeOpacity="0.8" />
                        <line x1="876" y1="158" x2="876" y2="128" strokeOpacity="0.7" />
                        <path d="M876 128 L888 132 L876 136" strokeOpacity="0.7" />
                        {/* draught marks */}
                        {[236, 248, 260].map((y) => (
                          <line key={y} x1="850" y1={y} x2="855" y2={y} strokeOpacity="0.6" />
                        ))}
                      </g>

                      {/* AP / FP / midship tags */}
                      <text x="46" y="344" textAnchor="middle" fill="#B9B4FF" fillOpacity="0.55" fontSize="10" fontFamily="JetBrains Mono, monospace" stroke="none">AP</text>
                      <text x="457" y="344" textAnchor="middle" fill="#B9B4FF" fillOpacity="0.4" fontSize="10" fontFamily="JetBrains Mono, monospace" stroke="none">midship</text>
                      <text x="868" y="344" textAnchor="middle" fill="#B9B4FF" fillOpacity="0.55" fontSize="10" fontFamily="JetBrains Mono, monospace" stroke="none">FP</text>
                      <text x="760" y="268" fill="#5CE1FF" fillOpacity="0.55" fontSize="9" fontFamily="JetBrains Mono, monospace" stroke="none">DWL</text>

                      {/* Shore office + sync arc */}
                      <g>
                        <rect data-draw pathLength={1} x="800" y="48" width="46" height="46" />
                        {[0, 1, 2].map((r) =>
                          [0, 1].map((c) => (
                            <rect key={`${r}-${c}`} x={808 + c * 20} y={55 + r * 13} width="9" height="7" rx="1" fill="rgba(185,180,255,0.35)" stroke="none" />
                          ))
                        )}
                        <line data-draw pathLength={1} x1="822" y1="48" x2="822" y2="34" />
                        <path data-arc d={ARC} strokeDasharray="5 6" strokeOpacity="0.8" stroke="#B9B4FF" />
                        {[0, 1, 2].map((i) => (
                          <circle key={i} data-packet r="4.5" cx="822" cy="34" fill="#fff" stroke="none" style={{ filter: "drop-shadow(0 0 6px rgba(185,180,255,1))" }} />
                        ))}
                        <text x="800" y="112" fill="#B9B4FF" fillOpacity="0.7" fontSize="12" fontFamily="JetBrains Mono, monospace" stroke="none">
                          SHORE OFFICE
                        </text>
                      </g>

                      {/* Stage 1: hotspot leader lines + target dots */}
                      {HOTSPOTS.map((h) => (
                        <line key={h.label} data-spot-line pathLength={1} x1={h.px + 78} y1={h.py} x2={h.tx} y2={h.ty} strokeOpacity="0.8" strokeDasharray="1" />
                      ))}
                      {HOTSPOTS.map((h) => (
                        <circle key={`c-${h.label}`} cx={h.tx} cy={h.ty} r="4" fill="#fff" stroke="none" />
                      ))}

                      {/* Callout leader lines per stage */}
                      {L1.map((c) => (
                        <g key={`l1${c.t}`} data-l1 opacity="0">
                          <line x1={c.lx - 40} y1={c.ly} x2={c.tx} y2={c.ty} stroke="#B9B4FF" strokeOpacity="0.55" strokeDasharray="2 3" />
                          <circle cx={c.tx} cy={c.ty} r="2.6" fill="#B9B4FF" stroke="none" />
                        </g>
                      ))}
                      {L2.map((c) => (
                        <g key={`l2${c.t}`} data-l2 opacity="0">
                          <line x1={c.side ? c.lx + 4 : c.lx} y1={c.side ? c.ly : c.ly < 200 ? c.ly + 8 : c.ly - 9} x2={c.tx} y2={c.ty} stroke="#B9B4FF" strokeOpacity="0.5" strokeDasharray="2 3" />
                          <circle cx={c.tx} cy={c.ty} r="2.6" fill="#B9B4FF" stroke="none" />
                        </g>
                      ))}
                      {L3.map((c) => (
                        <g key={`l3${c.t}`} data-l3 opacity="0">
                          <line x1={c.side ? c.lx + 4 : c.ly < 200 ? c.lx - 40 : c.lx} y1={c.side ? c.ly : c.ly < 200 ? c.ly : c.ly - 9} x2={c.tx} y2={c.ty} stroke="#FFD84D" strokeOpacity="0.6" strokeDasharray="2 3" />
                          <circle cx={c.tx} cy={c.ty} r="3" fill="#FFD84D" stroke="none" />
                          <circle data-l3ring cx={c.tx} cy={c.ty} r="5" fill="none" stroke="#FFD84D" />
                        </g>
                      ))}
                    </g>
                  </svg>

                  {/* Hotspot pills ("Every screen maps to…") */}
                  {HOTSPOTS.map((h) => (
                    <span
                      key={h.label}
                      data-spot
                      className="absolute hidden sm:inline-flex -translate-y-1/2 rounded-md bg-[#B9B4FF] px-2 py-0.5 font-mono-tech text-[10.5px] font-bold text-[#0B0B14] shadow-lg"
                      style={pct(h.px, h.py)}
                    >
                      {h.label}
                    </span>
                  ))}

                  {/* Callout labels: stage 1 (bridge), stage 2 (engine / cargo / bow), stage 3 (data sources) */}
                  {L1.map((c) => (
                    <span key={`p1${c.t}`} data-l1 className="absolute hidden sm:inline-flex items-center gap-1 -translate-y-1/2 whitespace-nowrap rounded-md border border-[#B9B4FF]/40 bg-[#0B0B14]/85 px-1.5 py-0.5 font-mono-tech text-[9.5px] text-white/90 opacity-0" style={pct(c.lx - 40, c.ly)}>
                      <i className="h-1.5 w-1.5 rounded-full bg-[#B9B4FF]" /> {c.t}
                    </span>
                  ))}
                  {L2.map((c) => (
                    <span key={`p2${c.t}`} data-l2 className={`absolute hidden sm:inline-flex items-center gap-1 -translate-y-1/2 ${c.side ? "-translate-x-full" : "-translate-x-1/2"} whitespace-nowrap rounded-md border border-[#B9B4FF]/40 bg-[#0B0B14]/85 px-1.5 py-0.5 font-mono-tech text-[9px] text-white/90 opacity-0`} style={pct(c.lx, c.ly)}>
                      <i className="h-1.5 w-1.5 rounded-full bg-[#B9B4FF]" /> {c.t}
                    </span>
                  ))}
                  {L3.map((c) => (
                    <span key={`p3${c.t}`} data-l3 className={`absolute hidden sm:inline-flex items-center gap-1 -translate-y-1/2 whitespace-nowrap rounded-md border border-[#FFD84D]/50 bg-[#0B0B14]/90 px-1.5 py-0.5 font-mono-tech text-[9px] text-[#FFD84D] opacity-0 ${c.side ? "-translate-x-full" : c.ly < 200 ? "" : "-translate-x-1/2"}`} style={pct(c.side ? c.lx : c.ly < 200 ? c.lx - 40 : c.lx, c.ly)}>
                      <i className="h-1.5 w-1.5 rounded-full bg-[#FFD84D]" /> {c.t}
                    </span>
                  ))}

                  {/* Sync status */}
                  <div className="absolute right-0 -top-1 inline-flex items-center gap-1.5 rounded-full border border-[#3B31DE] bg-[#3B31DE]/30 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#B9B4FF]">
                    <span data-sync-dot className="h-1.5 w-1.5 rounded-full bg-[#27C93F]" />
                    Office ↔ Ship · Offline Sync · <span data-sync-text className="text-white">Syncing</span>
                  </div>
                </div>
                <p className="mt-2 font-mono-tech text-[10px] text-white/40">Every screen maps to: a machine · a part · a rule · a person</p>
              </div>
            </div>

            {/* Pillar cards (stacked + crossfaded while pinned) */}
            <div className="ws-cards lg:col-span-4 space-y-4 lg:space-y-0">
              {ENTNT_PILLARS.map((pillar, idx) => {
                const Icon = PILLAR_ICONS[pillar.id as keyof typeof PILLAR_ICONS] || Server;
                return (
                  <article
                    key={pillar.id}
                    data-card
                    className="ws-card overflow-hidden rounded-[24px] border border-[#2A2A40] bg-[#12122A]/95 backdrop-blur-xl p-5 sm:p-6 shadow-[0_30px_80px_-30px_rgba(59,49,222,0.7)] flex flex-col"
                  >
                    <div data-in className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3B31DE]/30 text-[#B9B4FF]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono-tech text-xs font-semibold text-white/50">[{pillar.index}]</span>
                    </div>
                    <h4 data-in className="mt-3 font-display font-extrabold text-2xl leading-tight">{pillar.title}</h4>
                    <p data-in className="mt-1.5 text-[13px] text-[#B9B4FF]/80 leading-relaxed">{pillar.summary}</p>

                    {idx === 0 && (
                      <div data-in className="mt-3 grid grid-cols-2 gap-1.5">
                        {tiles.map((t) => (
                          <div key={t.title} data-tile className="rounded-lg border border-[#2A2A40] bg-[#0B0B14]/70 px-2.5 py-1.5">
                            <div className="font-display font-bold text-[11.5px] leading-tight text-white">{t.title}</div>
                            <div className="text-[10px] text-[#8A8AA0] mt-0.5 leading-tight">{t.sub}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    {idx === 1 && (
                      <>
                        <ul data-in className="mt-3 space-y-1.5">
                          {pillar.modules.map((m, i) => (
                            <li key={m} className="flex items-center gap-2.5 text-[12.5px] text-white/90">
                              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3B31DE]/40 font-mono-tech text-[10px] font-bold text-[#B9B4FF]">
                                {i + 1}
                              </span>
                              {m}
                            </li>
                          ))}
                        </ul>
                        <div data-in className="mt-3 rounded-2xl border border-[#2A2A40] bg-[#0B0B14]/70 p-3">
                          <div className="relative flex items-center justify-between gap-1">
                            <span className="absolute left-3 right-3 top-1/2 h-px bg-white/15" />
                            <span data-flow-dot className="absolute left-3 top-1/2 -mt-[3px] h-1.5 w-1.5 rounded-full bg-[#B9B4FF] shadow-[0_0_10px_2px_rgba(185,180,255,0.9)]" />
                            {["Manuals", "Restructure", "PMS data", "Fleet port"].map((c) => (
                              <span key={c} className="relative z-10 whitespace-nowrap rounded-md border border-[#B9B4FF]/30 bg-[#15152A] px-1.5 py-1 font-mono-tech text-[9px] text-[#B9B4FF]">
                                {c}
                              </span>
                            ))}
                          </div>
                        </div>
                      </>
                    )}

                    {idx === 2 && (
                      <>
                        <ul data-in className="mt-3 space-y-1.5">
                          {pillar.modules.map((m) => (
                            <li key={m} className="flex items-start gap-2 text-[12.5px] text-white/90">
                              <Check className="h-3.5 w-3.5 text-[#B9B4FF] shrink-0 mt-0.5" />
                              {m}
                            </li>
                          ))}
                        </ul>
                        <div data-in className="mt-3 rounded-2xl border border-[#2A2A40] bg-[#0B0B14]/70 p-3.5 space-y-2">
                          <div className="ml-auto w-fit rounded-xl rounded-br-sm bg-[#3B31DE] px-3 py-1.5 text-[11px] text-white">
                            Summarise overdue jobs
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#B9B4FF] text-[#0B0B14]">
                              <Bot className="h-3.5 w-3.5" />
                            </span>
                            <div data-typing className="flex items-center gap-1 rounded-xl rounded-bl-sm bg-[#15152A] border border-[#2A2A40] px-3 py-2">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#B9B4FF]" />
                              <span className="h-1.5 w-1.5 rounded-full bg-[#B9B4FF]" />
                              <span className="h-1.5 w-1.5 rounded-full bg-[#B9B4FF]" />
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ================= Captain's log ================= */}
      <div data-log className="relative mx-auto max-w-[1440px] px-5 md:px-10 py-14 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div data-log-head className="lg:col-span-5 lg:sticky lg:top-28">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#B9B4FF]/25 bg-[#B9B4FF]/10 px-3 py-1 font-mono-tech text-[11px] uppercase tracking-widest text-[#B9B4FF]">
              <Users className="h-3.5 w-3.5" /> Captain&apos;s log
            </span>
            <h3 className="mt-4 font-display font-extrabold text-3xl sm:text-4xl leading-tight">
              Why an AI company built a shipping course
            </h3>
            <p className="mt-3 text-sm text-[#B9B4FF]">
              We train our own engineers on it—so we offer it to IIT Madras at{" "}
              <mark
                data-why-mark
                className="rounded px-1 text-white"
                style={{ backgroundImage: "linear-gradient(#3B31DE, #3B31DE)", backgroundRepeat: "no-repeat", backgroundSize: "100% 100%" }}
              >
                zero cost
              </mark>
              .
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-[22px] border border-[#2A2A40] bg-[#0F0F20] shadow-[0_30px_80px_-30px_rgba(59,49,222,0.6)]">
              <div className="flex items-center gap-2 border-b border-[#2A2A40] bg-[#15152A] px-4 py-2.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
                <span className="ml-3 font-mono-tech text-[11px] text-[#8A8AA0]">entnt@bridge:~/captains-log</span>
              </div>
              <div className="relative p-5 sm:p-7 space-y-7">
                <span aria-hidden="true" className="absolute left-[2.15rem] sm:left-[2.65rem] top-9 bottom-9 w-px bg-gradient-to-b from-[#3B31DE] via-[#B9B4FF]/40 to-transparent" />
                {ENTNT_WHY_BUILT.map((item) => (
                  <div key={item.step} data-log-entry className="relative flex gap-4 sm:gap-5">
                    <span
                      data-log-dot
                      className="relative z-10 mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-[#B9B4FF]/60 bg-[#0F0F20] font-mono-tech text-[11px] font-bold text-[#B9B4FF]"
                    >
                      {item.step}
                    </span>
                    <div className="min-w-0">
                      <div className="font-mono-tech text-[10px] uppercase tracking-widest text-[#3B31DE] mb-1">
                        LOG {item.step}
                      </div>
                      <h4 data-type={item.title} className="font-display font-bold text-lg sm:text-xl text-white min-h-[1.5em]">
                        {item.title}
                      </h4>
                      <p data-type={item.body} className="mt-1.5 text-[13.5px] leading-relaxed text-[#B9B4FF]/80 min-h-[3.2em]">
                        {item.body}
                      </p>
                    </div>
                  </div>
                ))}
                <div className="flex items-center gap-1 font-mono-tech text-xs text-[#B9B4FF]">
                  <span>$</span>
                  <span data-cursor className="inline-block h-3.5 w-2 bg-[#B9B4FF]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
