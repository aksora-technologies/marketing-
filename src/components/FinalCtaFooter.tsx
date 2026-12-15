import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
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

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-ft-sub] > *", {
        y: 16,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        clearProps: "transform,opacity",
        scrollTrigger: { trigger: root, start: "top 82%", toggleActions: "play none none none" },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <footer id="site-footer" ref={rootRef} className="relative overflow-hidden bg-[#0B0B14] text-white">
      {/* Final call to action */}
      <div className="relative mx-auto max-w-[1100px] px-5 pb-12 pt-20 text-center md:px-10 md:pt-24">
        <div className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#B9B4FF]">
          ENTNT · Cohort 2027
        </div>
        <h2 className="mx-auto mt-4 max-w-[760px] font-display text-3xl font-bold leading-[1.08] tracking-tight sm:text-5xl">
          Your next big opportunity{" "}
          <span className="text-[#B9B4FF]">could start here.</span>
        </h2>

        <div data-ft-sub className="mt-8 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={onOpenApplyModal}
            className="inline-flex items-center justify-center rounded-lg bg-[#3B31DE] px-7 py-3.5 text-[15px] font-semibold tracking-tight text-white transition-colors duration-200 hover:bg-[#2D24B8]"
          >
            Apply now
          </button>
          <p className="mt-1 font-mono-tech text-[11px] tracking-[0.06em] text-[#8A8AA0]">
            Free programme · Remote · Starts Jan / Feb 2027
          </p>
        </div>
      </div>

      {/* A living sea strip: ship, swell, lighthouse and port */}
      <FooterVoyage dock={voyageDocks} />

      {/* Bottom bar: who's behind it · sections · contact */}
      <div className="relative border-t border-[#2A2A40]">
        <div className="mx-auto grid max-w-[1200px] gap-8 px-5 py-10 md:grid-cols-12 md:px-10">
          <div className="md:col-span-5">
            <img src="/entntlogo.svg" alt="ENTNT" className="h-7 w-auto brightness-0 invert" />
            <p className="mt-4 max-w-[340px] text-sm leading-relaxed text-[#8A8AA0]">
              ENTNT builds the software that ship managers run on.
            </p>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
              <a
                href="https://www.entnt.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B9B4FF] underline-offset-4 hover:underline"
              >
                entnt.in <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="https://careers.entnt.in"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B9B4FF] underline-offset-4 hover:underline"
              >
                ENTNT Careers <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <nav aria-label="Footer" className="md:col-span-5 md:col-start-8">
            <div className="font-mono-tech text-[11.5px] uppercase tracking-[0.14em] text-[#8A8AA0]">On this page</div>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="text-white/80 transition-colors hover:text-[#B9B4FF]">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

        </div>

        <div className="border-t border-[#2A2A40]">
          <div className="mx-auto max-w-[1200px] px-5 py-5 font-mono-tech text-[11px] text-[#8A8AA0] md:px-10">
            © {new Date().getFullYear()} ENTNT · Remote Teams Made Easy
          </div>
        </div>
      </div>
    </footer>
  );
};
