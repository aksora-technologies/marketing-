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
      duration: 1.15,
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="min-h-screen bg-white text-navy-900">
      <Navbar onOpenApplyModal={() => setApplyModalOpen(true)} />

      <main>
        {/* 1. Hero Experience */}
        <HeroSection onOpenApplyModal={() => setApplyModalOpen(true)} />

        {/* 2. Breakpoint Club Exact 2.5D/3D Radial Flying Cloud (Second Section) */}
        <VesselCloudSection />

        {/* 3. Why Shipping? */}
        <WhyShippingSection />

        {/* 4. Meet ENTNT + Why We Built It */}
        <MeetEntntSection />

        {/* 5. The Six-Month Transformation (Dazura Circular Dial + Hanging Rope Cards) */}
        <SixMonthJourney />

        {/* 6. Real-World Work (Fox Studio Lot Rotated Odometer + clip-path: inset() Aperture Wipe) */}
        <RealWorkShowcase />

        {/* 7. How Learning Works (Interactive Platform Mockup + AI Tutor) */}
        <PlatformShowcase />

        {/* 8. What Will You Learn? Progressive Drill-Down Curriculum (Index → Parts → All 291 Topics) */}
        <CurriculumExplorer />

        {/* 9. Transparent Stipend & Pro-Rata Calculator */}
        <StipendSection />

        {/* 10. Certificate & Eligibility */}
        <EligibilityCertificateSection />

        {/* 11. Interactive 12-Item FAQ */}
        <FaqSection />
      </main>

      {/* 12. Final CTA & Architectural Footer */}
      <FinalCtaFooter onOpenApplyModal={() => setApplyModalOpen(true)} />

      {/* Configurable Application / Portal Readiness Modal */}
      <ApplyInfoModal open={applyModalOpen} onClose={() => setApplyModalOpen(false)} />
    </div>
  );
}

export default App;
