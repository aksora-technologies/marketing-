import React from "react";
import { ArrowDown, Compass, Layers, BookOpen, Map, ArrowLeft } from "lucide-react";

interface CurriculumHeroProps {
  onBackToOverview?: () => void;
}

export const CurriculumHero: React.FC<CurriculumHeroProps> = ({ onBackToOverview }) => {
  return (
    <section className="relative bg-[#0B1F3A] text-white pt-24 pb-16 md:pt-28 md:pb-20 overflow-hidden">
      {/* Subtle architectural grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "radial-gradient(circle at 80% 20%, rgba(14, 165, 233, 0.35), transparent 48%), linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 56px 56px, 56px 56px",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 md:px-10">
        {onBackToOverview && (
          <button
            type="button"
            onClick={onBackToOverview}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-blue-100 hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Programme Overview
          </button>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#0EA5E9]/40 bg-[#0EA5E9]/10 px-3.5 py-1 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#38BDF8]">
              <Compass className="h-3.5 w-3.5" />
              Maritime Shipping Curriculum · Edition 8 Dec 2026
            </div>

            <h1 className="font-display font-extrabold text-3xl sm:text-5xl xl:text-[56px] leading-[1.06] tracking-tight text-white">
              Your Journey Into{" "}
              <span className="text-[#38BDF8]">Maritime Shipping</span>{" "}
              Starts Here.
            </h1>

            <p className="text-base sm:text-lg text-blue-100/85 max-w-2xl leading-relaxed">
              A structured curriculum for learning maritime shipping from zero: the ship itself, the global industry around it, and how fleets are managed and operated day to day. Start with the big-picture story (Section 1) and drill down, or start with the physical ship (Section 2) and build up—both meet at the exact same checkpoints.
            </p>

            {/* 3 Prominent Curriculum Stats */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-lg pt-1">
              <div className="rounded-2xl border border-white/15 bg-white/5 p-4">
                <div className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                  5
                </div>
                <div className="mt-0.5 text-xs text-blue-200/80 font-medium">
                  Learning Sections
                </div>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/5 p-4">
                <div className="font-display font-extrabold text-2xl sm:text-3xl text-[#38BDF8]">
                  26
                </div>
                <div className="mt-0.5 text-xs text-blue-200/80 font-medium">
                  Learning Parts
                </div>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/5 p-4">
                <div className="font-display font-extrabold text-2xl sm:text-3xl text-[#2DD4BF]">
                  291
                </div>
                <div className="mt-0.5 text-xs text-blue-200/80 font-medium">
                  Structured Topics
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href="#curriculum-explorer"
                className="inline-flex items-center gap-2 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] px-5 py-3 text-sm sm:text-base font-semibold text-white shadow-lg shadow-[#2563EB]/30 transition-colors"
              >
                <BookOpen className="h-4 w-4" /> Explore Curriculum <ArrowDown className="h-4 w-4" />
              </a>
              <a
                href="#learning-paths"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/25 bg-white/10 hover:bg-white/15 px-5 py-3 text-sm sm:text-base font-semibold text-white transition-colors"
              >
                <Map className="h-4 w-4 text-[#38BDF8]" /> View Learning Paths
              </a>
            </div>
          </div>

          {/* Right Compact Maritime Academy Visual */}
          <div className="lg:col-span-5">
            <div className="relative rounded-[24px] overflow-hidden border border-white/15 bg-[#0F294D] shadow-2xl">
              <img
                src="/images/ship-bridge.jpg"
                alt="Modern vessel navigation bridge with ECDIS and radar systems"
                className="w-full h-64 sm:h-72 object-cover"
              />
              <div className="p-5 bg-gradient-to-t from-[#0B1F3A] via-[#0B1F3A]/95 to-[#0B1F3A]/85 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono-tech text-[#38BDF8]">
                  <span className="flex items-center gap-1.5">
                    <Layers className="h-3.5 w-3.5" /> TWO ENTRY DIRECTIONS
                  </span>
                  <span>part.topic.subtopic</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <a
                    href="#curriculum-roadmap"
                    className="rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 p-3 transition-colors"
                  >
                    <div className="font-semibold text-white">1. Top-Down Story</div>
                    <div className="text-blue-200/75 mt-0.5">Start at Part 2, drill into any station</div>
                  </a>
                  <a
                    href="#curriculum-roadmap"
                    className="rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 p-3 transition-colors"
                  >
                    <div className="font-semibold text-white">2. Bottom-Up Ship</div>
                    <div className="text-blue-200/75 mt-0.5">Start at Part 3, build up to fleets</div>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
