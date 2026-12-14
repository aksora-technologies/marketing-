import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FLEET_EXPOSURE } from "../data/programmeData";

gsap.registerPlugin(ScrollTrigger);

/* Proof strip right under the hero: the real fleets behind the course, in one glance. */
export const VesselCloudSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: { trigger: sec, start: "top 85%", toggleActions: "play none none none" },
      });
      tl.from("[data-fl-head] > *", { y: 14, opacity: 0, duration: 0.6, stagger: 0.08, clearProps: "transform,opacity" })
        .fromTo(
          "[data-fl-mark]",
          { backgroundSize: "0% 100%" },
          { backgroundSize: "100% 100%", duration: 0.7, stagger: 0.35, ease: "power2.inOut" },
          0.4
        )
        .from("[data-fl-stat]", { y: 18, opacity: 0, duration: 0.6, stagger: 0.1, clearProps: "transform,opacity" }, 0.6);

      sec.querySelectorAll<HTMLElement>("[data-fl-count]").forEach((el, i) => {
        const end = Number(el.dataset.flCount);
        const o = { v: 0 };
        tl.to(
          o,
          {
            v: end,
            duration: 1.3,
            ease: "power2.out",
            onUpdate: () => {
              el.textContent = String(Math.round(o.v));
            },
          },
          0.7 + i * 0.1
        );
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="fleet-cloud"
      ref={sectionRef}
      aria-labelledby="fleet-title"
      className="relative bg-[#0B0B14] py-16 text-white md:py-20"
    >
      <div className="mx-auto max-w-[1100px] px-5 md:px-10">
        <div data-fl-head className="text-center">
          <h2 id="fleet-title" className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.18em] text-[#B9B4FF]">
            Real Ships · Massive Fleets
          </h2>
          {/* The key promise, highlighted */}
          <p className="mx-auto mt-4 max-w-[880px] font-display text-[26px] font-bold leading-[1.3] tracking-tight sm:text-4xl">
            Trainees{" "}
            <span
              data-fl-mark
              className="rounded-md bg-no-repeat px-1 text-white"
              style={{ backgroundImage: "linear-gradient(#3B31DE, #3B31DE)", backgroundSize: "100% 100%", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}
            >
              learn from real cases
            </span>{" "}
            on these ships, and selected trainees{" "}
            <span
              data-fl-mark
              className="rounded-md bg-no-repeat px-1 text-[#0B0B14]"
              style={{ backgroundImage: "linear-gradient(#FFD84D, #FFD84D)", backgroundSize: "100% 100%", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}
            >
              work directly on them.
            </span>
          </p>
        </div>

        <dl className="mt-10 grid grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-white/[0.03]">
          {FLEET_EXPOSURE.map((item) => {
            const num = Number(item.stat.replace(/[^0-9]/g, ""));
            const isShips = item.entity.startsWith("Ships");
            const name = isShips ? item.entity.split(" · ")[1] : item.entity;
            return (
              <div key={item.entity} data-fl-stat className="px-3 py-5 sm:px-6">
                <dt className="sr-only">{item.entity}</dt>
                <dd>
                  <div className="font-display text-3xl font-extrabold leading-none tracking-tight sm:text-[44px]">
                    <span className="text-white/35">~</span>
                    <span data-fl-count={num} className="tabular-nums">
                      {num}
                    </span>
                  </div>
                  <div className="mt-2 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#B9B4FF]">
                    {isShips ? "Ships" : "Companies"}
                  </div>
                  <div className="mt-0.5 text-[12px] leading-snug text-white/75 sm:text-sm">{name}</div>
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
};
