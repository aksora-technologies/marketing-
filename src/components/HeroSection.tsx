import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HeroVoyageMap } from "./hero/HeroVoyageMap";

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  onOpenApplyModal: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from("[data-hero-eyebrow]", { y: 12, opacity: 0, duration: 0.5 }, 0.15);

      // Headline: subtle vertical settle
      tl.from(
        "[data-hero-word]",
        { yPercent: 100, duration: 0.75, stagger: 0.04, ease: "power3.out" },
        0.25
      );

      tl.from("[data-hero-sub]", { y: 14, opacity: 0, duration: 0.6 }, 0.65);
      tl.from(
        "[data-hero-cta] > *",
        { y: 12, opacity: 0, duration: 0.5, stagger: 0.06, clearProps: "transform,opacity" },
        0.85
      );

      // Scroll: map drifts slower than the text, text fades up and away
      gsap.to("[data-hero-map]", {
        yPercent: 10,
        ease: "none",
        scrollTrigger: { trigger: sec, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to("[data-hero-copy]", {
        y: -60,
        opacity: 0.15,
        ease: "none",
        scrollTrigger: { trigger: sec, start: "top top", end: "bottom top", scrub: true },
      });
    });

    return () => mm.revert();
  }, []);

  const Word: React.FC<{ children: React.ReactNode; className?: string }> = ({
    children,
    className = "",
  }) => (
    <span className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
      <span data-hero-word className={`inline-block will-change-transform ${className}`}>
        {children}
      </span>
    </span>
  );

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-[100svh] overflow-hidden bg-[#0B0B14] text-white flex flex-col"
    >
      {/* Background: live voyage map (dot-matrix land, shipping lanes, moving ships) */}
      <div className="absolute inset-0">
        <div
          data-hero-map
          className="absolute inset-0 will-change-transform max-lg:hidden"
        >
          <HeroVoyageMap />
        </div>
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-center px-5 pt-28 pb-12 md:px-10 md:pt-28 lg:pb-20">
        {/* Copy */}
        <div data-hero-copy className="max-w-[640px]">
          <div data-hero-eyebrow className="inline-flex items-center gap-3">
            <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B9B4FF]">
              ENTNT Shipping Programme
            </span>
            <span aria-hidden="true" className="h-px w-8 bg-[#3B31DE]" />
            <span className="hidden font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#8A8AA0] sm:inline">
              Starts Jan / Feb 2027
            </span>
          </div>

          <h1 className="mt-6 font-display font-extrabold tracking-tight text-[40px] leading-[1.04] sm:text-6xl xl:text-[72px]">
            <Word>Learn</Word> <Word>how</Word> <Word>the</Word> <Word>world's</Word>{" "}
            <Word>ships</Word>{" "}
            <span className="inline-block">
              <Word className="text-[#B9B4FF]">are</Word>{" "}
              <Word className="text-[#B9B4FF]">run.</Word>
            </span>
          </h1>

          <p
            data-hero-sub
            className="mt-6 max-w-[540px] text-base leading-relaxed text-white/75 sm:text-lg"
          >
            A free, six-month ship-management programme for 3rd-year Naval Architecture &amp;
            Ocean Engineering students.
          </p>

          <div data-hero-cta className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#six-month-journey"
              className="inline-flex items-center justify-center rounded-lg bg-[#3B31DE] px-6 py-3 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#2D24B8]"
            >
              See how it works
            </a>
            <a
              href="#eligibility"
              className="inline-flex items-center justify-center rounded-lg border border-[#2A2A40] px-5 py-3 text-sm font-medium text-white/85 transition-colors duration-200 hover:border-white/35 hover:text-white"
            >
              Who can join
            </a>
          </div>
        </div>

        {/* Mobile: the voyage map sits in its own block under the copy */}
        <div
          className="relative -mx-5 mt-8 h-[340px] sm:h-[420px] lg:hidden"
        >
          <HeroVoyageMap />
        </div>

      </div>
    </section>
  );
};
