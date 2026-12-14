import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CURRICULUM_SECTIONS, CURRICULUM_PARTS } from "../data/curriculumData";

gsap.registerPlugin(ScrollTrigger);

/* Sticky-note colours, one per section, with a slight alternating tilt. */
const NOTES = [
  { bg: "#FFF3B0", tilt: -1.6 },
  { bg: "#D6E9FF", tilt: 1.4 },
  { bg: "#FFDCC8", tilt: -1.2 },
  { bg: "#CFF3DF", tilt: 1.6 },
  { bg: "#E6E0FF", tilt: -1.4 },
];

/* externalShip: the page-wide voyage ship sails this route instead of this section's own ship */
export const CurriculumExplorer: React.FC<{ externalShip?: boolean }> = ({ externalShip = false }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const shipRef = useRef<HTMLDivElement>(null);
  const splashRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const path = pathRef.current;
    const ship = shipRef.current;
    if (!track || !path || !ship) return;
    const svg = path.ownerSVGElement;
    const bg = track.querySelector<SVGPathElement>("[data-cv-bg]");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let total = 1;
    let progress = reduce ? 1 : 0;
    let live = false; // splashes only once scrolling drives the ship
    let notePts: { x: number; y: number; el: HTMLElement; frac: number }[] = [];

    // A burst of blue water where the ship passes a note, spraying toward it
    const splash = (pt: { x: number; y: number; el: HTMLElement }) => {
      const layer = splashRef.current;
      if (!layer) return;
      const tr = track.getBoundingClientRect();
      const nr = pt.el.getBoundingClientRect();
      const toward = nr.left + nr.width / 2 - tr.left < pt.x ? -1 : 1;
      // distance from the ship's point to the near edge of the note
      const reach = toward < 0 ? pt.x - (nr.right - tr.left) : nr.left - tr.left - pt.x;

      const ring = document.createElement("span");
      ring.className = "absolute rounded-full border-[3px] border-[#3BA9F5]";
      Object.assign(ring.style, { left: `${pt.x - 6}px`, top: `${pt.y - 6}px`, width: "12px", height: "12px" });
      layer.appendChild(ring);
      gsap.fromTo(ring, { scale: 0.4, opacity: 0.9 }, { scale: 7, opacity: 0, duration: 1.1, ease: "power2.out", onComplete: () => ring.remove() });

      for (let k = 0; k < 22; k++) {
        const d = document.createElement("span");
        const size = 5 + Math.random() * 8;
        d.className = "absolute rounded-full";
        Object.assign(d.style, {
          left: `${pt.x - size / 2}px`,
          top: `${pt.y - size / 2}px`,
          width: `${size}px`,
          height: `${size}px`,
          background: ["#3BA9F5", "#7CC8FF", "#1E88E5", "#BFE4FF"][k % 4],
        });
        layer.appendChild(d);
        // mostly toward the note, a few back over the water
        const dir = k < 16 ? toward : -toward;
        const dx = dir * (k < 16 ? reach * (0.6 + Math.random() * 0.7) : 20 + Math.random() * 40);
        const up = -(30 + Math.random() * 60);
        gsap
          .timeline({ onComplete: () => d.remove() })
          .to(d, { x: dx * 0.6, y: up, duration: 0.4, ease: "power2.out" })
          .to(d, { x: dx, y: up + 60 + Math.random() * 30, duration: 0.45, ease: "power1.in" })
          .to(d, { opacity: 0, scale: 0.4, duration: 0.5 }, ">-0.1");
      }

      // the note gets a little shake as the water hits it
      gsap.fromTo(
        pt.el,
        { x: 0 },
        { keyframes: [{ x: toward * 5 }, { x: -toward * 3 }, { x: toward * 2 }, { x: 0 }], duration: 0.4, ease: "power1.out", delay: 0.15 }
      );
    };

    // Build the route from where the notes actually sit: it weaves through the free side of each note
    const build = () => {
      const W = track.clientWidth;
      const H = track.clientHeight;
      const tr = track.getBoundingClientRect();
      const wide = W >= 700;
      const pts: { x: number; y: number }[] = [{ x: wide ? W / 2 : 24, y: 0 }];
      let prevBottom = -1;
      const noteWay: { x: number; y: number; el: HTMLElement }[] = [];
      track.querySelectorAll<HTMLElement>("[data-cv-note]").forEach((n, i) => {
        const r = n.getBoundingClientRect();
        const cy = r.top - tr.top + r.height / 2;
        // Cross over in the clear gap between two notes, through the middle
        if (wide && prevBottom >= 0) pts.push({ x: W / 2, y: (prevBottom + (r.top - tr.top)) / 2 });
        prevBottom = r.bottom - tr.top;
        let p: { x: number; y: number };
        if (!wide) p = { x: i % 2 ? 34 : 14, y: cy };
        else if (r.left - tr.left < W / 3) p = { x: (r.right - tr.left + W) / 2, y: cy };
        else p = { x: (r.left - tr.left) / 2, y: cy };
        pts.push(p);
        noteWay.push({ ...p, el: n });
      });
      pts.push({ x: wide ? W / 2 : 24, y: H });
      let d = `M${pts[0].x} ${pts[0].y}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const c = pts[i];
        const dy = (c.y - a.y) * 0.5;
        d += ` C${a.x} ${a.y + dy}, ${c.x} ${c.y - dy}, ${c.x} ${c.y}`;
      }
      svg?.setAttribute("viewBox", `0 0 ${W} ${H}`);
      path.setAttribute("d", d);
      bg?.setAttribute("d", d);
      total = path.getTotalLength();
      path.style.strokeDasharray = String(total);
      // Where along the route each note sits (0..1)
      notePts = noteWay.map((w) => {
        let best = 0;
        let bd = Infinity;
        for (let L = 0; L <= total; L += 4) {
          const q = path.getPointAtLength(L);
          const dd = (q.x - w.x) ** 2 + (q.y - w.y) ** 2;
          if (dd < bd) {
            bd = dd;
            best = L;
          }
        }
        return { ...w, frac: best / total };
      });
      place(progress);
    };

    const place = (p: number) => {
      if (live) {
        notePts.forEach((n) => {
          if ((progress < n.frac && p >= n.frac) || (progress > n.frac && p <= n.frac)) splash(n);
        });
      }
      progress = p;
      const len = Math.max(0, Math.min(1, p)) * total;
      const a = path.getPointAtLength(len);
      const b = path.getPointAtLength(Math.min(total, len + 2));
      const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      gsap.set(ship, { x: a.x, y: a.y, rotation: ang });
      path.style.strokeDashoffset = String(total * (1 - p));
    };

    build();
    const ro = new ResizeObserver(build);
    ro.observe(track);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      ScrollTrigger.create({
        trigger: track,
        start: "top 65%",
        end: "bottom 65%",
        scrub: 0.6,
        onUpdate: (self) => place(self.progress),
      });
      live = true;

      // foam lines flicker behind the stern
      gsap.to("[data-cv-wake]", { opacity: 0.3, duration: 0.6, ease: "sine.inOut", repeat: -1, yoyo: true, stagger: 0.3 });

      gsap.from("[data-cv-head] > *", {
        y: 22,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.1,
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: "[data-cv-head]", start: "top 82%", toggleActions: "play none none none" },
      });

      // Each note pins itself onto the board as the ship approaches
      gsap.utils.toArray<HTMLElement>("[data-cv-note]").forEach((n) => {
        gsap.from(n, {
          y: 30,
          opacity: 0,
          duration: 0.6,
          ease: "back.out(1.6)",
          scrollTrigger: { trigger: n, start: "top 80%", toggleActions: "play none none none" },
        });
      });
    });

    return () => {
      ro.disconnect();
      mm.revert();
    };
  }, []);

  return (
    <section
      id="curriculum"
      ref={sectionRef}
      aria-labelledby="cv-title"
      className="relative overflow-hidden bg-white py-20 text-[#0B0B14] md:py-24"
    >
      <div className="mx-auto max-w-[1100px] px-5 md:px-10">
        {/* Header */}
        <div data-cv-head className="text-center">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#3B31DE]">
            (04) · What you&apos;ll learn
          </div>
          <h2
            id="cv-title"
            className="mx-auto mt-4 max-w-[760px] font-display text-[34px] font-extrabold leading-[1.06] tracking-tight sm:text-5xl"
          >
            One course, from zero to <span className="text-[#3B31DE]">ship management.</span>
          </h2>
          <p className="mt-4 text-base text-[#0B0B14]/60">5 sections · 26 parts · 291 topics</p>
        </div>

        {/* Board: winding route + sticky notes */}
        <div ref={trackRef} className="relative mt-14">
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <path
              data-cv-bg
              d=""
              fill="none"
              stroke="#0B0B14"
              strokeOpacity="0.12"
              strokeWidth="2"
              strokeDasharray="2 8"
              vectorEffect="non-scaling-stroke"
            />
            <path
              ref={pathRef}
              data-cv-route
              d=""
              fill="none"
              stroke={externalShip ? "transparent" : "#3B31DE"}
              strokeWidth="2.5"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>

          {/* The ship that sails the route as you scroll (top-down container ship with its wake) */}
          <div
            ref={shipRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-20 -ml-[34px] -mt-[13px] h-[26px] w-[68px]"
            style={externalShip ? { visibility: "hidden" } : undefined}
          >
            <svg viewBox="0 0 68 26" className="h-full w-full overflow-visible">
              {/* wake: two foam lines spreading behind the stern */}
              <path data-cv-wake d="M10 9 L-14 1" stroke="#7CC8FF" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
              <path data-cv-wake d="M10 17 L-14 25" stroke="#7CC8FF" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
              <path d="M10 13 L-10 13" stroke="#BFE4FF" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
              {/* hull */}
              <path
                d="M10 5 H50 C58 5 64 9 67 13 C64 17 58 21 50 21 H10 C8 21 7 19.5 7 18 V8 C7 6.5 8 5 10 5 Z"
                fill="#1E1880"
                style={{ filter: "drop-shadow(0 4px 6px rgba(30,24,128,0.35))" }}
              />
              <path d="M11 7 H50 C56 7 61 10 63.5 13 C61 16 56 19 50 19 H11 Z" fill="#3B31DE" />
              {/* containers: 5 bays × 2 rows */}
              {[0, 1, 2, 3, 4].map((bay) =>
                [0, 1].map((row) => (
                  <rect
                    key={`${bay}-${row}`}
                    x={21 + bay * 6.2}
                    y={8.2 + row * 4.9}
                    width="5.4"
                    height="4.3"
                    rx="0.6"
                    fill={["#FFD84D", "#B9B4FF", "#FFFFFF", "#FF8A80", "#7CF5B8"][(bay + row * 2) % 5]}
                  />
                ))
              )}
              {/* bridge + funnel at the stern */}
              <rect x="10.5" y="7.5" width="8" height="11" rx="1.4" fill="#F4F3EE" />
              <rect x="11.6" y="8.6" width="1.6" height="8.8" rx="0.5" fill="#0B0B14" opacity="0.55" />
              <circle cx="16" cy="13" r="1.8" fill="#FFD84D" />
              {/* bow mast light */}
              <circle cx="58" cy="13" r="1.1" fill="#FFFFFF" />
            </svg>
          </div>

          {/* Splash layer */}
          <div ref={splashRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-30" />

          <ol className="relative z-10 space-y-10 pl-16 md:space-y-0 md:pl-0">
            {CURRICULUM_SECTIONS.map((sec, i) => {
              const parts = CURRICULUM_PARTS.filter((p) => p.sectionId === sec.id);
              const note = NOTES[i % NOTES.length];
              const left = i % 2 === 0;
              const first = sec.partNumbers[0];
              const last = sec.partNumbers[sec.partNumbers.length - 1];
              return (
                <li key={sec.id} className={`md:flex md:min-h-[240px] md:items-center ${left ? "md:justify-start" : "md:justify-end"}`}>
                  <article
                    data-cv-note
                    className="relative w-full rounded-[4px] p-5 shadow-[0_10px_24px_-12px_rgba(11,11,20,0.35)] md:w-[46%]"
                    style={{ background: note.bg, transform: `rotate(${note.tilt}deg)` }}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 rotate-[-2deg] bg-white/60"
                    />
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0B0B14]/55">
                        Section {String(sec.id).padStart(2, "0")}
                      </span>
                      <span className="font-mono-tech text-[10.5px] text-[#0B0B14]/50">
                        {first === last ? `Part ${first}` : `Parts ${first}–${last}`}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-bold leading-tight">{sec.title}</h3>
                    <p className="mt-1 text-sm leading-snug text-[#0B0B14]/65">{sec.subtitle}</p>
                    <ul className={`mt-3 grid gap-x-4 gap-y-1 text-[13px] leading-snug ${parts.length > 6 ? "sm:grid-cols-2" : ""}`}>
                      {parts.map((p) => (
                        <li key={p.partNumber} className="flex gap-2">
                          <span className="w-5 shrink-0 font-mono-tech text-[10.5px] leading-[18px] text-[#0B0B14]/40">
                            {p.partNumber}
                          </span>
                          <span>{p.title}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
};
