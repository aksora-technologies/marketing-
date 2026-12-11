import React, { useEffect, useState } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Navbar } from "./components/Navbar";
import { HeroSection } from "./components/HeroSection";
import { VesselCloudSection } from "./components/VesselCloudSection";
import { WhyShippingSection } from "./components/WhyShippingSection";
import { MeetEntntSection } from "./components/MeetEntntSection";
import { SixMonthJourney } from "./components/SixMonthJourney";
import { RealWorkShowcase } from "./components/RealWorkShowcase";
import { PlatformShowcase } from "./components/PlatformShowcase";
import { CurriculumExplorer } from "./components/CurriculumExplorer";
import { StipendSection } from "./components/StipendSection";
import { EligibilityCertificateSection } from "./components/EligibilityCertificateSection";
import { FaqSection } from "./components/FaqSection";
import { FinalCtaFooter } from "./components/FinalCtaFooter";
import { ApplyInfoModal } from "./components/ApplyInfoModal";

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [applyModalOpen, setApplyModalOpen] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      // Section reveal lift choreography
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.75,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });
      });

      // Bento card staggered pops
      gsap.utils.toArray<HTMLElement>("[data-bento-grid]").forEach((grid) => {
        const cards = grid.querySelectorAll("[data-bento-card]");
        if (!cards.length) return;
        gsap.from(cards, {
          y: 24,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: grid,
            start: "top 85%",
            once: true,
          },
        });
      });

      // Section divider rule draw (careers.entnt.in M4 style)
      gsap.utils.toArray<HTMLElement>("[data-rule]").forEach((rule) => {
        gsap.from(rule, {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: {
            trigger: rule,
            start: "top 90%",
            once: true,
          },
        });
      });
    });

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0B14] text-[#0B0B14]">
      <Navbar onOpenApplyModal={() => setApplyModalOpen(true)} />

      <main>
        {/* 1. Hero Experience (#0B0B14) */}
        <HeroSection onOpenApplyModal={() => setApplyModalOpen(true)} />

        {/* 2. Breakpoint Club 3D Fleet Cloud (#0B0B14 -> #15152A) */}
        <VesselCloudSection />

        {/* 3. Why Shipping? (#F4F3EE Paper) */}
        <WhyShippingSection />

        {/* 4. Meet ENTNT (#0B0B14 Dark Bento) */}
        <MeetEntntSection />

        {/* 5. The Six-Month Journey (#F4F3EE Paper) */}
        <SixMonthJourney />

        {/* 6. Real-World Work — Fox Studio Lot Odometer + Wipe (#0B0B14) */}
        <RealWorkShowcase />

        {/* 7. How Learning Works — HD Browser Player + AI Tutor (#F4F3EE) */}
        <PlatformShowcase />

        {/* 8. Curriculum Index & MacBook Pro 291-Topic Inspector (White) */}
        <CurriculumExplorer />

        {/* 9. Stipend & Pro-Rata Calculator (#0B0B14) */}
        <StipendSection />

        {/* 10. Certificate & Eligibility (#F4F3EE) */}
        <EligibilityCertificateSection />

        {/* 11. FAQs (#FFFFFF) */}
        <FaqSection />
      </main>

      {/* 12. Final CTA & Footer (#0B0B14) */}
      <FinalCtaFooter onOpenApplyModal={() => setApplyModalOpen(true)} />

      {/* Configurable Application / Portal Readiness Modal */}
      <ApplyInfoModal open={applyModalOpen} onClose={() => setApplyModalOpen(false)} />
    </div>
  );
}

export default App;
