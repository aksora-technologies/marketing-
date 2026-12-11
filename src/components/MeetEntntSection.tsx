import React from "react";
import { ENTNT_PILLARS, ENTNT_WHY_BUILT } from "../data/programmeData";
import { Server, Wrench, Sparkles, Building2, Users, Award, WifiOff, ArrowRight, Play } from "lucide-react";

const PILLAR_ICONS = {
  erp: Server,
  "technical-services": Wrench,
  "ai-shipping": Sparkles,
};

interface MeetEntntSectionProps {
  onOpenVideoModal: () => void;
}

export const MeetEntntSection: React.FC<MeetEntntSectionProps> = ({ onOpenVideoModal }) => {
  return (
    <section
      id="about-entnt"
      className="relative bg-[#0B0B14] text-white py-16 md:py-22 overflow-hidden"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 blueprint-dashed-dark-b">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs font-semibold text-[#B9B4FF] tracking-widest uppercase">
              (02)
            </span>
            <span data-rule className="h-px w-8 bg-[#B9B4FF]" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-[#8A8AA0]">
              Who Is ENTNT?
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#15152A] border border-[#2A2A40] px-3 py-1 text-xs font-semibold text-white">
              <Users className="h-3.5 w-3.5 text-[#B9B4FF]" /> ~70 People
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#15152A] border border-[#2A2A40] px-3 py-1 text-xs font-semibold text-white">
              <Building2 className="h-3.5 w-3.5 text-[#B9B4FF]" /> Greece &amp; Germany
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3B31DE] px-3 py-1 text-xs font-semibold text-white">
              <Award className="h-3.5 w-3.5 text-[#B9B4FF]" /> Member of MARTECMA
            </span>
          </div>
        </div>

        {/* Dribbble-Inspired Dark SaaS Intro + Live Video Reel + ERP Card */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column: Kinetic Headline + Live Culture/Product Video Preview Card */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <h2
                data-gsap-words
                className="font-display font-extrabold text-3xl sm:text-4xl xl:text-[44px] tracking-tight leading-[1.06]"
              >
                Software that{" "}
                <span className="text-[#B9B4FF]">ship managers run on.</span>
              </h2>
              <p
                data-scrub-words
                className="text-sm sm:text-base text-white leading-relaxed max-w-lg"
              >
                ERP, technical data services, and maritime AI—running cleanly in shore offices and onboard ships, even offline.
              </p>
            </div>

            {/* Dribbble 27004709 Style Embedded Dark Video Reel Card */}
            <button
              type="button"
              onClick={onOpenVideoModal}
              data-tilt-card
              className="group relative rounded-[20px] overflow-hidden border border-[#2A2A40] bg-[#15152A] h-44 sm:h-48 text-left shadow-xl"
            >
              <video
                src="/media/entnt-film.mp4"
                poster="/media/entnt-poster.jpg"
                autoPlay
                muted
                loop
                playsInline
                className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B14] via-[#0B0B14]/35 to-transparent" />
              <div className="relative z-10 h-full p-5 flex items-end justify-between gap-4">
                <div>
                  <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#B9B4FF]">
                    Inside ENTNT · Film Reel
                  </span>
                  <div className="font-display font-bold text-base sm:text-lg text-white">
                    See how our remote engineering &amp; maritime teams work
                  </div>
                </div>
                <span className="h-11 w-11 rounded-full bg-[#3B31DE] group-hover:bg-[#B9B4FF] text-white group-hover:text-[#0B0B14] flex items-center justify-center shrink-0 transition-colors shadow-lg">
                  <Play className="h-4 w-4 ml-0.5 fill-current" />
                </span>
              </div>
            </button>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-[22px] bg-[#15152A] text-white p-5 border border-[#2A2A40] shadow-2xl">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-dashed border-[#2A2A40]">
                <span className="font-mono-tech text-xs text-[#B9B4FF]">
                  The ENTNT Shipping ERP
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3B31DE]/30 border border-[#3B31DE] px-2.5 py-0.5 font-mono-tech text-[10px] text-[#B9B4FF]">
                  <WifiOff className="h-3 w-3" /> Office ↔ Ship · Offline Sync
                </span>
              </div>

              <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { title: "Planned Maintenance", sub: "Jobs & hours" },
                  { title: "Purchasing & Inventory", sub: "Spares & orders" },
                  { title: "Documents", sub: "Manuals & SOPs" },
                  { title: "Inspections", sub: "Audits & actions" },
                  { title: "Work & Rest Hours", sub: "Crew compliance" },
                  { title: "Performance", sub: "Speed & fuel" },
                ].map((mod) => (
                  <div
                    key={mod.title}
                    className="rounded-xl border border-[#2A2A40] bg-[#0B0B14]/70 px-3 py-2.5"
                  >
                    <div className="font-display font-bold text-xs text-white">
                      {mod.title}
                    </div>
                    <div className="text-[10.5px] text-[#8A8AA0] mt-0.5">
                      {mod.sub}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3.5 pt-3 border-t border-dashed border-[#2A2A40] flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-[#8A8AA0]">Every screen maps to:</span>
                <div className="flex flex-wrap gap-1.5 font-mono-tech text-[10.5px]">
                  {["a machine", "a part", "a rule", "a person"].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-[#B9B4FF] text-[#0B0B14] font-semibold px-2 py-0.5"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Sleek Dark Bento Pillars */}
        <div data-bento-grid className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-4">
          {ENTNT_PILLARS.map((pillar, idx) => {
            const Icon = PILLAR_ICONS[pillar.id as keyof typeof PILLAR_ICONS] || Server;
            const highlight = idx === 0;
            return (
              <div
                key={pillar.id}
                data-bento-card
                data-tilt-card
                className={`rounded-[20px] border p-5 transition-all duration-300 ${
                  highlight
                    ? "bg-[#3B31DE] border-[#3B31DE] text-white shadow-xl"
                    : "bg-[#15152A] border-[#2A2A40] text-white hover:border-[#B9B4FF]/45"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div
                    className={`h-9 w-9 rounded-xl flex items-center justify-center ${
                      highlight
                        ? "bg-white text-[#3B31DE]"
                        : "bg-[#3B31DE]/25 text-[#B9B4FF]"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="font-mono-tech text-xs font-semibold text-white/50">
                    [{pillar.index}]
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg text-white">
                  {pillar.title}
                </h3>
                <p
                  className={`mt-1 text-xs sm:text-[13px] leading-relaxed ${
                    highlight ? "text-white/85" : "text-[#8A8AA0]"
                  }`}
                >
                  {pillar.summary}
                </p>
                <ul
                  className={`mt-3 pt-3 border-t border-dashed space-y-1 ${
                    highlight ? "border-white/20" : "border-[#2A2A40]"
                  }`}
                >
                  {pillar.modules.slice(0, 4).map((m) => (
                    <li key={m} className="flex items-start gap-2 text-xs text-white/85">
                      <ArrowRight className="h-3 w-3 text-[#B9B4FF] shrink-0 mt-0.5" />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Compact Why We Built It Strip */}
        <div
          data-reveal
          className="mt-6 rounded-[20px] bg-[#15152A] border border-[#2A2A40] p-5 sm:p-6"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2 pb-4 border-b border-dashed border-[#2A2A40]">
            <h3 className="font-display font-extrabold text-lg sm:text-xl text-white">
              Why an AI company built a shipping course
            </h3>
            <p className="text-xs text-[#B9B4FF]">
              We train our own engineers on it—so we offer it to IIT Madras at zero cost.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {ENTNT_WHY_BUILT.map((item) => (
              <div
                key={item.step}
                className="rounded-xl bg-[#0B0B14]/70 border border-[#2A2A40] p-3.5"
              >
                <span className="font-mono-tech text-xs font-bold text-[#B9B4FF]">
                  {item.step}
                </span>
                <h4 className="mt-1 font-display font-bold text-sm sm:text-base text-white">
                  {item.title}
                </h4>
                <p className="mt-1 text-xs text-[#8A8AA0] leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
