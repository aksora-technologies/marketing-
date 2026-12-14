import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowDown } from "lucide-react";
import { HeroVoyageMap } from "./hero/HeroVoyageMap";

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  onOpenApplyModal: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from("[data-hero-eyebrow]", { y: 14, opacity: 0, duration: 0.6 }, 0.25);

      // Headline: each word rises out of its own mask
      tl.from(
        "[data-hero-word]",
        { yPercent: 110, rotate: 4, duration: 0.9, stagger: 0.06, ease: "power4.out" },
        0.35
      );

      // Underline under the key phrase draws itself
      tl.fromTo(
        "[data-hero-underline]",
        { scaleX: 0 },
        { scaleX: 1, duration: 0.8, ease: "power2.inOut" },
        1.0
      );

      tl.from("[data-hero-sub]", { y: 16, opacity: 0, duration: 0.7 }, 0.95);
      tl.from(
        "[data-hero-cta] > *",
        { y: 14, opacity: 0, duration: 0.6, stagger: 0.08, clearProps: "transform,opacity" },
        1.25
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

      // Magnetic primary CTA (cache bounding rect on enter instead of forcing layout on every pointer pixel)
      const cta = ctaRef.current;
      if (cta && window.matchMedia("(hover: hover)").matches) {
        const xTo = gsap.quickTo(cta, "x", { duration: 0.45, ease: "power3" });
        const yTo = gsap.quickTo(cta, "y", { duration: 0.45, ease: "power3" });
        let rect: DOMRect | null = null;
        const onEnter = () => {
          rect = cta.getBoundingClientRect();
        };
        const onMove = (e: PointerEvent) => {
          const r = rect ?? (rect = cta.getBoundingClientRect());
          xTo((e.clientX - (r.left + r.width / 2)) * 0.2);
          yTo((e.clientY - (r.top + r.height / 2)) * 0.2);
        };
        const onLeave = () => {
          rect = null;
          xTo(0);
          yTo(0);
        };
        cta.addEventListener("pointerenter", onEnter);
        cta.addEventListener("pointermove", onMove);
        cta.addEventListener("pointerleave", onLeave);
        return () => {
          cta.removeEventListener("pointerenter", onEnter);
          cta.removeEventListener("pointermove", onMove);
          cta.removeEventListener("pointerleave", onLeave);
        };
      }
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
        <div className="absolute inset-0 bg-[radial-gradient(55%_60%_at_78%_35%,rgba(59,49,222,0.16),transparent_70%)]" />
        <div
          data-hero-map
          className="absolute inset-0 will-change-transform max-lg:hidden"
        >
          <HeroVoyageMap />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-[#0B0B14]" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[1280px] flex-1 flex-col justify-center px-5 pt-28 pb-12 md:px-10 md:pt-28 lg:pb-20">
        {/* Copy */}
        <div data-hero-copy className="max-w-[640px]">
          <div
            data-hero-eyebrow
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#121226]/90 px-3 py-1.5"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#FFD84D]" />
            <span className="font-mono-tech text-[11px] font-medium uppercase tracking-[0.16em] text-white/80">
              ENTNT × IIT Madras<span className="hidden sm:inline"> · Starts Jan / Feb 2027</span>
            </span>
          </div>

          <h1 className="mt-6 font-display font-extrabold tracking-tight text-[40px] leading-[1.02] sm:text-6xl xl:text-[72px]">
            <Word>Learn</Word> <Word>how</Word> <Word>the</Word> <Word>world's</Word>{" "}
            <Word>ships</Word>{" "}
            <span className="relative inline-block">
              <Word className="text-[#B9B4FF]">are</Word>{" "}
              <Word className="text-[#B9B4FF]">run.</Word>
              <span
                data-hero-underline
                aria-hidden="true"
                className="absolute -bottom-1 left-0 h-[5px] w-full origin-left rounded-full bg-[#FFD84D]"
              />
            </span>
          </h1>

          <p
            data-hero-sub
            className="mt-6 max-w-[560px] text-base leading-relaxed text-white/75 sm:text-lg"
          >
            A free, six-month ship-management programme for 3rd-year Naval Architecture &amp;
            Ocean Engineering students at IIT Madras.
          </p>

          <div data-hero-cta className="mt-9 flex flex-wrap items-center gap-3">
            <a
              ref={ctaRef}
              href="#six-month-journey"
              className="viewfinder-pill roll-btn bg-[#3B31DE] text-white font-semibold text-sm sm:text-base shadow-xl shadow-[#3B31DE]/35 hover:bg-[#5249F5]"
            >
              <span className="roll-track">
                <span className="roll-primary">
                  See how it works <ArrowRight className="h-4 w-4" />
                </span>
                <span className="roll-secondary" aria-hidden="true">
                  See how it works <ArrowRight className="h-4 w-4" />
                </span>
              </span>
            </a>
            <a
              href="#eligibility"
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-3 text-sm font-semibold text-white/80 transition-colors hover:text-white"
            >
              Who can join <ArrowDown className="h-4 w-4" />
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
