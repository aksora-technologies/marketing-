import React, { Suspense, lazy, useEffect, useState } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Navbar } from "./components/Navbar";
import { HeroSection } from "./components/HeroSection";
import { VesselCloudSection } from "./components/VesselCloudSection";
import { WhyShippingSection } from "./components/WhyShippingSection";
import { SixMonthJourney } from "./components/SixMonthJourney";
import { VoyageLayer } from "./components/voyage/VoyageLayer";
import { VoyageProgress } from "./components/voyage/VoyageProgress";
import { WaveEdge } from "./components/voyage/WaveEdge";

const importRealWork = () => import("./components/RealWorkShowcase");
const importPlatform = () => import("./components/PlatformShowcase");
const importCurriculum = () => import("./components/CurriculumExplorer");
const importEligibility = () => import("./components/EligibilityCertificateSection");
const importFaq = () => import("./components/FaqSection");
const importFooter = () => import("./components/FinalCtaFooter");
const importApplyModal = () => import("./components/ApplyInfoModal");

const RealWorkShowcase = lazy(() => importRealWork().then((m) => ({ default: m.RealWorkShowcase })));
const PlatformShowcase = lazy(() => importPlatform().then((m) => ({ default: m.PlatformShowcase })));
const CurriculumExplorer = lazy(() => importCurriculum().then((m) => ({ default: m.CurriculumExplorer })));
const EligibilityCertificateSection = lazy(() =>
  importEligibility().then((m) => ({ default: m.EligibilityCertificateSection }))
);
const FaqSection = lazy(() => importFaq().then((m) => ({ default: m.FaqSection })));
const FinalCtaFooter = lazy(() => importFooter().then((m) => ({ default: m.FinalCtaFooter })));
const ApplyInfoModal = lazy(() => importApplyModal().then((m) => ({ default: m.ApplyInfoModal })));

/* The page-wide voyage (ship + route + ports, top voyage bar, wave edges between sections).
   Set to false to switch all of it off and get the previous layout back. */
const VOYAGE = true;

gsap.registerPlugin(ScrollTrigger);

// Runs reveal/rule GSAP triggers and syncs layout once lazy below-the-fold chunks hydrate
const DeferredReadySync: React.FC = () => {
  useEffect(() => {
    window.dispatchEvent(new Event("voyage:layout"));
    ScrollTrigger.refresh();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        if (el.dataset.gsDone) return;
        el.dataset.gsDone = "1";
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.75,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: { trigger: el, start: "top 87%", once: true },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-rule]").forEach((rule) => {
        if (rule.dataset.gsDone) return;
        rule.dataset.gsDone = "1";
        gsap.from(rule, {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: { trigger: rule, start: "top 90%", once: true },
        });
      });
    });

    return () => ctx.revert();
  }, []);
  return null;
};

export function App() {
  const [applyModalOpen, setApplyModalOpen] = useState(false);

  useEffect(() => {
    // Prefetch deferred sections right after initial hero paint without blocking LCP
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    const prefetch = () => {
      importRealWork();
      importPlatform();
      importCurriculum();
      importEligibility();
      importFaq();
      importFooter();
    };
    const idleId = win.requestIdleCallback
      ? win.requestIdleCallback(prefetch, { timeout: 900 })
      : window.setTimeout(prefetch, 200);

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      return () => {
        if (win.cancelIdleCallback) win.cancelIdleCallback(idleId);
        else window.clearTimeout(idleId);
      };
    }

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const progressBar = document.getElementById("scroll-progress");
      if (progressBar) {
        gsap.fromTo(
          progressBar,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: "none",
            transformOrigin: "left center",
            scrollTrigger: {
              trigger: document.documentElement,
              start: "top top",
              end: "bottom bottom",
              scrub: true,
            },
          }
        );
      }
    });

    return () => {
      if (win.cancelIdleCallback) win.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-[#0B0B14] text-[#0B0B14]">
      <Navbar onOpenApplyModal={() => setApplyModalOpen(true)} />

      {VOYAGE ? (
        <>
          <VoyageProgress />
          <VoyageLayer />
        </>
      ) : (
        /* Top GSAP Scrubbed Scroll Progress Line */
        <div
          id="scroll-progress"
          aria-hidden="true"
          className="fixed top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-[#3B31DE] via-[#B9B4FF] to-[#3B31DE] z-[60] origin-left scale-x-0 pointer-events-none"
        />
      )}

      <main>
        {/* 1. Hero Experience (#0B0B14) */}
        <HeroSection
          onOpenApplyModal={() => setApplyModalOpen(true)}
        />

        {/* 2. Proof strip: the fleets behind the course */}
        <VesselCloudSection />
        {VOYAGE && <WaveEdge from="#0B0B14" to="#F4F3EE" />}

        {/* 3. Why ship management? */}
        <WhyShippingSection />

        {/* 4. Your 6 months: month-by-month journey */}
        <SixMonthJourney externalShip={VOYAGE} />

        {/* 5–10. Deferred below-the-fold sections for fast initial boot */}
        <Suspense fallback={<div className="min-h-[1600px] bg-[#F4F3EE]" />}>
          <RealWorkShowcase />

          {VOYAGE && <WaveEdge from="#F4F3EE" to="#ECEBF8" flip />}
          <PlatformShowcase tint={VOYAGE ? "#ECEBF8" : undefined} />
          {VOYAGE && <WaveEdge from="#ECEBF8" to="#FFFFFF" />}

          <CurriculumExplorer externalShip={VOYAGE} />

          <EligibilityCertificateSection />

          <FaqSection />
          {VOYAGE && <WaveEdge from="#FFFFFF" to="#0B0B14" flip />}

          <FinalCtaFooter onOpenApplyModal={() => setApplyModalOpen(true)} voyageDocks={VOYAGE} />
          <DeferredReadySync />
        </Suspense>
      </main>

      {/* Configurable Application / Portal Readiness Modal (loaded only when opened) */}
      {applyModalOpen && (
        <Suspense fallback={null}>
          <ApplyInfoModal open={applyModalOpen} onClose={() => setApplyModalOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}

export default App;
