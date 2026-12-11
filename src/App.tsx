import React, { useEffect, useState } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Navbar } from "./components/Navbar";
import { HeroSection } from "./components/HeroSection";
import { OceanWaveBanner } from "./components/OceanWaveBanner";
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
import { VideoReelModal } from "./components/VideoReelModal";

gsap.registerPlugin(ScrollTrigger);

// Split plain text inside an element into masked kinetic word spans without losing child elements
function splitIntoMaskedWords(el: HTMLElement): HTMLElement[] {
  const wordInners: HTMLElement[] = [];
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent || "";
      if (!text.trim()) return;
      const frag = document.createDocumentFragment();
      const parts = text.split(/(\s+)/);
      parts.forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
        } else {
          const outer = document.createElement("span");
          outer.style.display = "inline-block";
          outer.style.overflow = "hidden";
          outer.style.verticalAlign = "top";
          outer.style.paddingBottom = "0.08em";
          outer.style.marginBottom = "-0.08em";

          const inner = document.createElement("span");
          inner.style.display = "inline-block";
          inner.textContent = part;
          outer.appendChild(inner);
          frag.appendChild(outer);
          wordInners.push(inner);
        }
      });
      node.parentNode?.replaceChild(frag, node);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      Array.from(node.childNodes).forEach(walk);
    }
  };
  Array.from(el.childNodes).forEach(walk);
  return wordInners;
}

export function App() {
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [videoModalOpen, setVideoModalOpen] = useState(false);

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

    const tiltCleanups: Array<() => void> = [];

    const ctx = gsap.context(() => {
      // 1. Top reading progress bar scrubbed on scroll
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

      // 2. GSAP Masked Word Kinetic Reveals (gsap.com SplitText feel)
      gsap.utils.toArray<HTMLElement>("[data-gsap-words]").forEach((el) => {
        const words = splitIntoMaskedWords(el);
        if (!words.length) return;
        gsap.from(words, {
          yPercent: 115,
          rotateZ: 2.5,
          opacity: 0,
          duration: 0.8,
          stagger: 0.04,
          ease: "power4.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
      });

      // 3. GSAP Scroll-Scrubbed Word-Opacity Highlight (careers.entnt.in & gsap.com)
      gsap.utils.toArray<HTMLElement>("[data-scrub-words]").forEach((el) => {
        const words = splitIntoMaskedWords(el);
        if (!words.length) return;
        gsap.fromTo(
          words,
          { opacity: 0.22 },
          {
            opacity: 1,
            stagger: 0.08,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top 85%",
              end: "top 40%",
              scrub: true,
            },
          }
        );
      });

      // 4. GSAP Animated Number Counters
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const target = Number(el.dataset.count || 0);
        const prefix = el.dataset.countPrefix || "";
        const suffix = el.dataset.countSuffix || "";
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 1.5,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${prefix}${Math.round(obj.val).toLocaleString("en-US")}${suffix}`;
          },
        });
      });

      // 5. Section reveal lift choreography
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 24,
          opacity: 0,
          duration: 0.75,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 87%",
            once: true,
          },
        });
      });

      // 6. Bento card staggered pops
      gsap.utils.toArray<HTMLElement>("[data-bento-grid]").forEach((grid) => {
        const cards = grid.querySelectorAll("[data-bento-card]");
        if (!cards.length) return;
        gsap.from(cards, {
          y: 26,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: grid,
            start: "top 86%",
            once: true,
          },
        });
      });

      // 7. Section divider rule draw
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

      // 8. GSAP 3D Perspective Card Tilt on hover
      if (window.matchMedia("(hover: hover)").matches) {
        gsap.utils.toArray<HTMLElement>("[data-tilt-card]").forEach((card) => {
          gsap.set(card, { transformPerspective: 900, transformStyle: "preserve-3d" });
          const rx = gsap.quickTo(card, "rotationX", { duration: 0.4, ease: "power3" });
          const ry = gsap.quickTo(card, "rotationY", { duration: 0.4, ease: "power3" });

          const onMove = (e: PointerEvent) => {
            const r = card.getBoundingClientRect();
            const nx = (e.clientX - r.left) / r.width - 0.5;
            const ny = (e.clientY - r.top) / r.height - 0.5;
            rx(-ny * 6);
            ry(nx * 6);
          };
          const onLeave = () => {
            rx(0);
            ry(0);
          };
          card.addEventListener("pointermove", onMove);
          card.addEventListener("pointerleave", onLeave);
          tiltCleanups.push(() => {
            card.removeEventListener("pointermove", onMove);
            card.removeEventListener("pointerleave", onLeave);
          });
        });
      }
    });

    return () => {
      tiltCleanups.forEach((fn) => fn());
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0B14] text-[#0B0B14]">
      <Navbar onOpenApplyModal={() => setApplyModalOpen(true)} />

      {/* Top GSAP Scrubbed Scroll Progress Line */}
      <div
        id="scroll-progress"
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-[#3B31DE] via-[#B9B4FF] to-[#3B31DE] z-[60] origin-left scale-x-0 pointer-events-none"
      />

      <main>
        {/* 1. Hero Experience (#0B0B14) */}
        <HeroSection
          onOpenApplyModal={() => setApplyModalOpen(true)}
          onOpenVideoModal={() => setVideoModalOpen(true)}
        />

        {/* 1B. Live Animated Ocean Wave + Buoyant Container Ship */}
        <OceanWaveBanner />

        {/* 2. Breakpoint Club 3D Fleet Cloud (#0B0B14 -> #15152A) */}
        <VesselCloudSection />

        {/* 3. Why Shipping? (#F4F3EE Paper) */}
        <WhyShippingSection />

        {/* 4. Meet ENTNT + Live Video Reel Showcase (#0B0B14 Dark Bento) */}
        <MeetEntntSection onOpenVideoModal={() => setVideoModalOpen(true)} />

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

      {/* Dribbble / Fox-Style Cinema Film Reel Modal */}
      <VideoReelModal open={videoModalOpen} onClose={() => setVideoModalOpen(false)} />
    </div>
  );
}

export default App;
