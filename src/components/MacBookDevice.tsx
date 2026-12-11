import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface MacBookDeviceProps {
  children: React.ReactNode;
  /** Width (px) the screen content is laid out at before being scaled to fit the device. */
  virtualWidth?: number;
  /** Screen aspect ratio width / height (MacBook Pro 14/16 ≈ 1.6). */
  aspect?: number;
}

/**
 * A detailed MacBook Pro: aluminium lid with bezel + notch + camera, glossy glass,
 * hinge, and a slab base with the thumb-scoop. The lid swings open as it scrolls into view.
 * Screen content is rendered at `virtualWidth` and scaled to fit, like a real retina display.
 */
export const MacBookDevice: React.FC<MacBookDeviceProps> = ({ children, virtualWidth = 1180, aspect = 1.6 }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const lidRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.8);

  const virtualHeight = Math.round(virtualWidth / aspect);

  useLayoutEffect(() => {
    const el = screenRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      if (w) setScale(w / virtualWidth);
    });
    ro.observe(el);
    setScale(el.clientWidth / virtualWidth || 0.8);
    return () => ro.disconnect();
  }, [virtualWidth]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const lid = lidRef.current;
    if (!wrap || !lid) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          lid,
          { rotateX: 74, transformOrigin: "50% 100%" },
          {
            rotateX: 0,
            ease: "power2.out",
            scrollTrigger: { trigger: wrap, start: "top 92%", end: "top 38%", scrub: 0.7 },
          }
        );
        gsap.fromTo(
          dimRef.current,
          { opacity: 1 },
          { opacity: 0, ease: "none", scrollTrigger: { trigger: wrap, start: "top 80%", end: "top 40%", scrub: 0.7 } }
        );
        gsap.fromTo(
          "[data-mb-shadow]",
          { opacity: 0.2, scaleX: 0.7 },
          { opacity: 1, scaleX: 1, ease: "none", scrollTrigger: { trigger: wrap, start: "top 92%", end: "top 38%", scrub: true } }
        );
        gsap.from("[data-mb-glint]", {
          xPercent: -140,
          duration: 1.6,
          ease: "power2.inOut",
          delay: 0.3,
          scrollTrigger: { trigger: wrap, start: "top 50%", once: true },
        });
      }, wrap);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={wrapRef} className="relative mx-auto w-full max-w-[1240px]" style={{ perspective: "2400px" }}>
      {/* Lid */}
      <div ref={lidRef} className="relative will-change-transform" style={{ transformStyle: "preserve-3d" }}>
        {/* Aluminium shell */}
        <div className="rounded-[22px] sm:rounded-[28px] p-[2px] bg-gradient-to-b from-[#9AA1B2] via-[#5B6173] to-[#2A2D3A] shadow-[0_-1px_0_rgba(255,255,255,0.35)_inset,0_40px_90px_-30px_rgba(11,11,20,0.7)]">
          {/* Black bezel */}
          <div className="relative rounded-[20px] sm:rounded-[26px] bg-[#05060A] px-[10px] sm:px-[14px] pt-[22px] sm:pt-[26px] pb-[12px] sm:pb-[16px]">
            {/* Notch + camera */}
            <div className="absolute left-1/2 top-[10px] sm:top-[12px] z-30 flex h-[14px] sm:h-[16px] w-[84px] sm:w-[120px] -translate-x-1/2 items-center justify-center rounded-b-[10px] bg-[#05060A]" aria-hidden="true">
              <span className="relative h-[6px] w-[6px] rounded-full bg-[#10131C] ring-1 ring-[#1D2230]">
                <span className="absolute inset-[1.5px] rounded-full bg-[#1B3A8C]/70" />
              </span>
              <span className="ml-3 h-[3px] w-[3px] rounded-full bg-[#27C93F]/60" />
            </div>

            {/* Screen */}
            <div
              ref={screenRef}
              className="relative overflow-hidden rounded-[8px] sm:rounded-[10px] bg-black"
              style={{ height: virtualHeight * scale }}
            >
              <div style={{ width: virtualWidth, height: virtualHeight, transform: `scale(${scale})`, transformOrigin: "top left" }}>
                {children}
              </div>

              {/* Power-on dim + glass glare */}
              <div ref={dimRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-40 bg-black" style={{ opacity: 1 }} />
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-40 overflow-hidden">
                <div className="absolute inset-0 bg-[linear-gradient(120deg,rgba(255,255,255,0.07)_0%,transparent_30%,transparent_70%,rgba(255,255,255,0.04)_100%)]" />
                <div data-mb-glint className="absolute -inset-y-4 left-0 w-1/4 -skew-x-12 bg-gradient-to-r from-transparent via-white/15 to-transparent" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hinge */}
      <div aria-hidden="true" className="relative z-10 mx-[3%] h-[7px] sm:h-[9px] rounded-b-[6px] bg-gradient-to-b from-[#06070B] via-[#2E3243] to-[#14161F] shadow-[0_2px_0_rgba(255,255,255,0.12)_inset]" />

      {/* Base slab */}
      <div aria-hidden="true" className="relative z-10 -mx-[3.5%]">
        <div className="relative h-[16px] sm:h-[22px] rounded-b-[20px] sm:rounded-b-[26px] bg-gradient-to-b from-[#E8EAF0] via-[#C9CEDA] to-[#8F96A8] shadow-[0_1px_0_rgba(255,255,255,0.8)_inset,0_30px_50px_-20px_rgba(11,11,20,0.6)]">
          <div className="absolute left-1/2 top-0 h-[6px] sm:h-[8px] w-[16%] -translate-x-1/2 rounded-b-[10px] bg-gradient-to-b from-[#7F869A] to-[#A9B0C0] shadow-[0_1px_0_rgba(0,0,0,0.25)_inset]" />
          <div className="absolute inset-x-[6%] bottom-0 h-px bg-black/15" />
        </div>
        {/* Soft contact shadow on the surface */}
        <div data-mb-shadow className="mx-auto -mt-2 h-8 w-[92%] rounded-[50%] bg-[#0B0B14]/45 blur-xl" />
      </div>
    </div>
  );
};
