import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const ROW_TOP = [
  "6 MONTHS",
  "ZERO INTERVIEWS",
  "230+ GLOBAL SHIPS",
  "AI-TUTORED PLATFORM",
  "GREECE & GERMANY FLEETS",
];

const ROW_BOTTOM = [
  "PMS ADMINISTRATION",
  "VESSEL PERFORMANCE",
  "$600 + $300/MO MERIT TRACK",
  "$1,200/MO PPO",
  "26 PARTS · 291 TOPICS",
];

export const KineticMarquee: React.FC = () => {
  const rootRef = useRef<HTMLElement>(null);
  const topTrackRef = useRef<HTMLDivElement>(null);
  const botTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const topTrack = topTrackRef.current;
    const botTrack = botTrackRef.current;
    if (!root || !topTrack || !botTrack) return;

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const topTween = gsap.to(topTrack, {
        xPercent: -50,
        duration: 28,
        ease: "none",
        repeat: -1,
      });

      const botTween = gsap.fromTo(
        botTrack,
        { xPercent: -50 },
        {
          xPercent: 0,
          duration: 32,
          ease: "none",
          repeat: -1,
        }
      );

      // GSAP ScrollTrigger velocity boost on scroll (gsap.com / careers.entnt.in style)
      let boostTimeout: number | undefined;
      const st = ScrollTrigger.create({
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const vel = Math.min(3.5, 1 + Math.abs(self.getVelocity()) / 900);
          gsap.to([topTween, botTween], {
            timeScale: vel,
            duration: 0.25,
            overwrite: true,
          });
          window.clearTimeout(boostTimeout);
          boostTimeout = window.setTimeout(() => {
            gsap.to([topTween, botTween], {
              timeScale: 1,
              duration: 0.7,
              ease: "power2.out",
            });
          }, 140);
        },
      });

      return () => {
        window.clearTimeout(boostTimeout);
        st.kill();
        topTween.kill();
        botTween.kill();
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={rootRef}
      aria-hidden="true"
      className="relative bg-[#3B31DE] text-white py-8 sm:py-10 overflow-hidden select-none border-y border-white/15"
    >
      <div className="space-y-2 sm:space-y-3">
        {/* Row 1: Solid Display Typography */}
        <div className="whitespace-nowrap overflow-hidden">
          <div ref={topTrackRef} className="inline-flex will-change-transform">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                className="flex items-center gap-6 pr-6 font-display font-extrabold text-3xl sm:text-5xl md:text-6xl tracking-tight uppercase"
              >
                {ROW_TOP.map((item) => (
                  <span key={`${dup}-${item}`} className="inline-flex items-center gap-6">
                    <span>{item}</span>
                    <span className="text-[#B9B4FF] text-2xl sm:text-3xl">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Row 2: Crisp GSAP Hollow Outline Typography */}
        <div className="whitespace-nowrap overflow-hidden">
          <div ref={botTrackRef} className="inline-flex will-change-transform">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                className="flex items-center gap-6 pr-6 font-display font-extrabold text-3xl sm:text-5xl md:text-6xl tracking-tight uppercase"
                style={{
                  color: "transparent",
                  WebkitTextStroke: "1.5px rgba(255, 255, 255, 0.85)",
                }}
              >
                {ROW_BOTTOM.map((item) => (
                  <span key={`${dup}-${item}`} className="inline-flex items-center gap-6">
                    <span>{item}</span>
                    <span
                      className="text-2xl sm:text-3xl"
                      style={{ color: "#B9B4FF", WebkitTextStroke: "0px" }}
                    >
                      ◆
                    </span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
