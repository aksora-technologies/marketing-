import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { NAV_ITEMS } from "../data/programmeData";
import { FooterVoyage } from "./FooterVoyage";

gsap.registerPlugin(ScrollTrigger);

interface FinalCtaFooterProps {
  onOpenApplyModal: () => void;
  /* When the page-wide voyage ship is on, it docks here instead of the footer's own ship */
  voyageDocks?: boolean;
}

export const FinalCtaFooter: React.FC<FinalCtaFooterProps> = ({ onOpenApplyModal, voyageDocks = false }) => {
  const rootRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root, start: "top 80%", toggleActions: "play none none none" },
      });
      tl.from("[data-ft-word]", { yPercent: 110, duration: 0.9, stagger: 0.06, ease: "power4.out" })
        .from("[data-ft-sub] > *", { y: 16, opacity: 0, duration: 0.6, stagger: 0.1, clearProps: "transform,opacity" }, 0.5)
;

      // Magnetic Apply button
      const cta = ctaRef.current;
      if (cta && window.matchMedia("(hover: hover)").matches) {
        const xTo = gsap.quickTo(cta, "x", { duration: 0.45, ease: "power3" });
        const yTo = gsap.quickTo(cta, "y", { duration: 0.45, ease: "power3" });
        const move = (e: PointerEvent) => {
          const r = cta.getBoundingClientRect();
          xTo((e.clientX - (r.left + r.width / 2)) * 0.25);
          yTo((e.clientY - (r.top + r.height / 2)) * 0.25);
        };
        const leave = () => {
          xTo(0);
          yTo(0);
        };
        cta.addEventListener("pointermove", move);
        cta.addEventListener("pointerleave", leave);
        return () => {
          cta.removeEventListener("pointermove", move);
          cta.removeEventListener("pointerleave", leave);
        };
      }
    });
    return () => mm.revert();
  }, []);

  const words = (text: string, cls = "") =>
    text.split(" ").map((w, i) => (
      <span key={`${w}-${i}`} className="inline-block overflow-hidden align-bottom pb-[0.1em] -mb-[0.1em]">
        <span data-ft-word className={`inline-block ${cls}`}>
          {w}&nbsp;
        </span>
      </span>
    ));

  return (
    <footer id="site-footer" ref={rootRef} className="relative overflow-hidden bg-[#0B0B14] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_0%,rgba(59,49,222,0.28),transparent_70%)]"
      />

      {/* Final call to action */}
      <div className="relative mx-auto max-w-[1100px] px-5 pb-10 pt-24 text-center md:px-10 md:pt-28">
        <div className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#B9B4FF]">
          ENTNT × IIT Madras · Cohort 2027
        </div>
        <h2 className="mx-auto mt-5 max-w-[900px] font-display text-[40px] font-extrabold leading-[1.02] tracking-tight sm:text-6xl md:text-7xl">
          {words("Your next big opportunity")}
          {words("could start here.", "text-[#B9B4FF]")}
        </h2>

        <div data-ft-sub className="mt-8 flex flex-col items-center gap-4">
          <button
            ref={ctaRef}
            type="button"
            onClick={onOpenApplyModal}
            className="group inline-flex items-center gap-3 rounded-full bg-[#FFD84D] py-3 pl-7 pr-3 text-base font-bold text-[#0B0B14] shadow-[0_20px_50px_-15px_rgba(255,216,77,0.6)] transition-colors hover:bg-[#FFE27A] sm:text-lg"
          >
            Apply now
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#0B0B14] text-[#FFD84D] transition-transform duration-300 group-hover:rotate-[-45deg]">
              <ArrowRight className="h-5 w-5" />
            </span>
          </button>
        </div>
      </div>

      {/* A living sea strip: ship, swell, lighthouse and port */}
      <FooterVoyage dock={voyageDocks} />

      {/* Bottom bar: who's behind it · sections · contact */}
      <div className="relative border-t border-white/10">
        <div className="mx-auto grid max-w-[1200px] gap-8 px-5 py-10 md:grid-cols-12 md:px-10">
          <div className="md:col-span-5">
            <img src="/entntlogo.svg" alt="ENTNT" className="h-7 w-auto brightness-0 invert" />
            <p className="mt-4 max-w-[340px] text-sm leading-relaxed text-white/70">
              ENTNT builds the software that ship managers run on. ~70 people across Greece &amp; Germany.
            </p>
            <a
              href="https://careers.entnt.in"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#B9B4FF] underline-offset-4 hover:underline"
            >
              Visit ENTNT Careers <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          <nav aria-label="Footer" className="md:col-span-5 md:col-start-8">
            <div className="font-mono-tech text-[10.5px] uppercase tracking-[0.14em] text-white/40">On this page</div>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="text-white/75 transition-colors hover:text-white">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto max-w-[1200px] px-5 py-5 font-mono-tech text-[11px] text-white/40 md:px-10">
            © {new Date().getFullYear()} ENTNT · Remote Teams Made Easy · Member of MARTECMA
          </div>
        </div>
      </div>
    </footer>
  );
};
