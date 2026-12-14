import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CURRICULUM_SECTIONS, CURRICULUM_PARTS } from "../data/curriculumData";

gsap.registerPlugin(ScrollTrigger);

/* externalShip: the page-wide voyage ship sails this route instead of this section's own ship */
export const CurriculumExplorer: React.FC<{ externalShip?: boolean }> = ({ externalShip = false }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const shipRef = useRef<HTMLDivElement>(null);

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
    let lastW = -1;
    let lastH = -1;
    let rafId = 0;

    // Build the route from where the module cards sit: it weaves cleanly between them
    const build = () => {
      const W = track.clientWidth;
      const H = track.clientHeight;
      if (W <= 0 || H <= 0) return;
      if (W === lastW && H === lastH) return;
      lastW = W;
      lastH = H;

      const tr = track.getBoundingClientRect();
      const wide = W >= 700;
      const pts: { x: number; y: number }[] = [{ x: wide ? W / 2 : 24, y: 0 }];
      let prevBottom = -1;
      track.querySelectorAll<HTMLElement>("[data-cv-note]").forEach((n, i) => {
        const r = n.getBoundingClientRect();
        const cy = r.top - tr.top + r.height / 2;
        if (wide && prevBottom >= 0) pts.push({ x: W / 2, y: (prevBottom + (r.top - tr.top)) / 2 });
        prevBottom = r.bottom - tr.top;
        let p: { x: number; y: number };
        if (!wide) p = { x: i % 2 ? 34 : 14, y: cy };
        else if (r.left - tr.left < W / 3) p = { x: (r.right - tr.left + W) / 2, y: cy };
        else p = { x: (r.left - tr.left) / 2, y: cy };
        pts.push(p);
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

      // Publish track-local anchor points so VoyageLayer computes exact document curves without DOM loops
      path.dataset.cvLocalPts = JSON.stringify(pts);

      if (!externalShip) {
        total = path.getTotalLength();
        path.style.strokeDasharray = String(total);
        place(progress);
      } else {
        window.dispatchEvent(new Event("voyage:layout"));
      }
    };

    const place = (p: number) => {
      if (externalShip) return;
      progress = p;
      const len = Math.max(0, Math.min(1, p)) * total;
      const a = path.getPointAtLength(len);
      const b = path.getPointAtLength(Math.min(total, len + 2));
      const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      gsap.set(ship, { x: a.x, y: a.y, rotation: ang });
      path.style.strokeDashoffset = String(total * (1 - p));
    };

    const scheduleBuild = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        build();
      });
    };

    build();
    const ro = new ResizeObserver(scheduleBuild);
    ro.observe(track);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      if (!externalShip) {
        ScrollTrigger.create({
          trigger: track,
          start: "top 65%",
          end: "bottom 65%",
          scrub: 0.6,
          onUpdate: (self) => place(self.progress),
        });
      }

      gsap.from("[data-cv-head] > *", {
        y: 16,
        opacity: 0,
        duration: 0.6,
        ease: "power3.out",
        stagger: 0.08,
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: "[data-cv-head]", start: "top 82%", toggleActions: "play none none none" },
      });

      gsap.utils.toArray<HTMLElement>("[data-cv-note]").forEach((n) => {
        gsap.from(n, {
          y: 20,
          opacity: 0,
          duration: 0.55,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: { trigger: n, start: "top 82%", toggleActions: "play none none none" },
        });
      });
    });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      mm.revert();
    };
  }, [externalShip]);

  return (
    <section
      id="curriculum"
      ref={sectionRef}
      aria-labelledby="cv-title"
      className="relative overflow-hidden bg-[#F4F3EE] py-20 text-[#0B0B14] md:py-24"
    >
      <div className="mx-auto max-w-[1100px] px-5 md:px-10">
        {/* Header */}
        <div data-cv-head className="text-center">
          <div className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#3B31DE]">
            What you&apos;ll learn
          </div>
          <h2
            id="cv-title"
            className="mx-auto mt-4 max-w-[760px] font-display text-[34px] font-extrabold leading-[1.06] tracking-tight sm:text-5xl"
          >
            One course, from zero to <span className="text-[#3B31DE]">ship management.</span>
          </h2>
          <p className="mt-4 text-base text-[#5D5D6E]">5 sections · 26 parts · 291 topics</p>
        </div>

        {/* Board: winding route + cards */}
        <div ref={trackRef} className="relative mt-14">
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <path
              data-cv-bg
              d=""
              fill="none"
              stroke={externalShip ? "transparent" : "#0B0B14"}
              strokeOpacity="0.14"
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
              <path data-cv-wake d="M10 9 L-14 1" stroke="#B9B4FF" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
              <path data-cv-wake d="M10 17 L-14 25" stroke="#B9B4FF" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
              <path d="M10 13 L-10 13" stroke="#B9B4FF" strokeWidth="2.4" strokeLinecap="round" opacity="0.65" />
              {/* hull */}
              <path
                d="M10 5 H50 C58 5 64 9 67 13 C64 17 58 21 50 21 H10 C8 21 7 19.5 7 18 V8 C7 6.5 8 5 10 5 Z"
                fill="#0B0B14"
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
                    fill={["#B9B4FF", "#FFFFFF", "#15152A", "#3B31DE", "#B9B4FF"][(bay + row * 2) % 5]}
                  />
                ))
              )}
              {/* bridge + funnel at the stern */}
              <rect x="10.5" y="7.5" width="8" height="11" rx="1.4" fill="#F4F3EE" />
              <rect x="11.6" y="8.6" width="1.6" height="8.8" rx="0.5" fill="#0B0B14" opacity="0.55" />
              <circle cx="16" cy="13" r="1.8" fill="#3B31DE" />
              {/* bow mast light */}
              <circle cx="58" cy="13" r="1.1" fill="#FFFFFF" />
            </svg>
          </div>

          <ol className="relative z-10 space-y-8 pl-14 md:space-y-6 md:pl-0">
            {CURRICULUM_SECTIONS.map((sec, i) => {
              const parts = CURRICULUM_PARTS.filter((p) => p.sectionId === sec.id);
              const left = i % 2 === 0;
              const first = sec.partNumbers[0];
              const last = sec.partNumbers[sec.partNumbers.length - 1];
              return (
                <li key={sec.id} className={`md:flex md:min-h-[220px] md:items-center ${left ? "md:justify-start" : "md:justify-end"}`}>
                  <article
                    data-cv-note
                    className="relative w-full rounded-xl border border-[#0B0B14]/12 bg-white p-6 md:w-[46%]"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.12em] text-[#3B31DE]">
                        Section {String(sec.id).padStart(2, "0")}
                      </span>
                      <span className="font-mono-tech text-[11.5px] text-[#5D5D6E]">
                        {first === last ? `Part ${first}` : `Parts ${first}–${last}`}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-xl font-bold leading-tight text-[#0B0B14]">{sec.title}</h3>
                    <p className="mt-1 text-sm leading-snug text-[#5D5D6E]">{sec.subtitle}</p>
                    <ul className={`mt-3 grid gap-x-4 gap-y-1 text-[13px] leading-snug ${parts.length > 6 ? "sm:grid-cols-2" : ""}`}>
                      {parts.map((p) => (
                        <li key={p.partNumber} className="flex gap-2">
                          <span className="w-5 shrink-0 font-mono-tech text-[11.5px] leading-[18px] text-[#3B31DE]">
                            {p.partNumber}
                          </span>
                          <span className="text-[#2C2C38]">{p.title}</span>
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
