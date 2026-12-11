import React from "react";
import { ENTNT_PILLARS, ENTNT_WHY_BUILT } from "../data/programmeData";
import { Server, Wrench, Sparkles, Building2, Users, Award, WifiOff, ArrowRight } from "lucide-react";

const PILLAR_ICONS = {
  erp: Server,
  "technical-services": Wrench,
  "ai-shipping": Sparkles,
};

export const MeetEntntSection: React.FC = () => {
  return (
    <section
      id="about-entnt"
      className="relative bg-[#F5F8FF] text-navy-900 py-14 md:py-20 overflow-hidden"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Eyebrow */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 blueprint-dashed-b">
          <div className="flex items-center gap-3">
            <span className="font-mono-tech text-xs font-semibold text-brand-blue tracking-widest uppercase">
              [02] · Who Is ENTNT?
            </span>
            <span className="h-px w-8 bg-brand-blue/40" />
            <span className="font-mono-tech text-xs uppercase tracking-widest text-navy-900/60">
              Maritime Software + Technical Services + AI
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-navy-900/10 px-3 py-1 text-xs font-semibold text-navy-900 shadow-sm">
              <Users className="h-3.5 w-3.5 text-brand-blue" /> ~70 People
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-navy-900/10 px-3 py-1 text-xs font-semibold text-navy-900 shadow-sm">
              <Building2 className="h-3.5 w-3.5 text-brand-cyan" /> Clients in Greece &amp; Germany
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-3 py-1 text-xs font-semibold text-white shadow-sm">
              <Award className="h-3.5 w-3.5 text-brand-yellow" /> Member of MARTECMA
            </span>
          </div>
        </div>

        {/* Intro Split + Product ERP Visual */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-3">
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl xl:text-[42px] tracking-tight leading-[1.06]">
              ENTNT builds the software{" "}
              <span className="text-brand-entnt">ship managers run on.</span>
            </h2>
            <p className="text-sm sm:text-base text-navy-900/75 leading-relaxed max-w-xl">
              From shore offices in Athens and Hamburg to engine rooms at sea, our ERP, technical services, and AI systems keep fleets operating smoothly—even when ships are offline mid-ocean.
            </p>
          </div>

          {/* Interactive-style Product ERP Architecture Graphic (Compact) */}
          <div className="lg:col-span-6">
            <div className="rounded-[22px] bg-navy-950 text-white p-5 border border-navy-800 shadow-xl">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-dashed border-white/15">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-brand-coral" />
                  <span className="h-2 w-2 rounded-full bg-brand-yellow" />
                  <span className="h-2 w-2 rounded-full bg-brand-cyan" />
                  <span className="ml-1.5 font-mono-tech text-xs text-blue-200/80">
                    The ENTNT Shipping ERP
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-cyan/15 border border-brand-cyan/30 px-2.5 py-0.5 font-mono-tech text-[10px] text-brand-cyan">
                  <WifiOff className="h-3 w-3" /> Office ↔ Ship · Synced Offline
                </span>
              </div>

              <div className="mt-3.5 grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { title: "Planned Maintenance", sub: "Jobs & running hours", color: "bg-brand-blue/25 border-brand-electric/40" },
                  { title: "Purchasing & Inventory", sub: "Requisitions to spares", color: "bg-emerald-500/20 border-emerald-400/40" },
                  { title: "Documents", sub: "Manuals & procedures", color: "bg-brand-violet/25 border-brand-violet/45" },
                  { title: "Inspections", sub: "Findings & actions", color: "bg-brand-coral/25 border-brand-coral/45" },
                  { title: "Work & Rest Hours", sub: "Crew compliance", color: "bg-brand-yellow/20 border-brand-yellow/45" },
                  { title: "Performance", sub: "Speed, fuel, emissions", color: "bg-brand-cyan/20 border-brand-cyan/45" },
                ].map((mod) => (
                  <div
                    key={mod.title}
                    className={`rounded-xl border px-3 py-2.5 ${mod.color}`}
                  >
                    <div className="font-display font-bold text-xs text-white">
                      {mod.title}
                    </div>
                    <div className="text-[10.5px] text-blue-100/75 mt-0.5">
                      {mod.sub}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3.5 pt-3 border-t border-dashed border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-blue-200/75">Every screen maps to:</span>
                <div className="flex flex-wrap gap-1.5 font-mono-tech text-[10.5px]">
                  {["a machine", "a part", "a rule", "a person"].map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-brand-yellow text-navy-950 font-semibold px-2 py-0.5"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Core ENTNT Feature Cards (Compact) */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          {ENTNT_PILLARS.map((pillar) => {
            const Icon = PILLAR_ICONS[pillar.id as keyof typeof PILLAR_ICONS] || Server;
            const theme = {
              blue: "border-brand-blue/20 bg-white hover:border-brand-blue/50",
              cyan: "border-brand-cyan/25 bg-white hover:border-brand-cyan/60",
              violet: "border-brand-violet/25 bg-white hover:border-brand-violet/60",
            }[pillar.accent];
            const iconBg = {
              blue: "bg-brand-blue text-white",
              cyan: "bg-brand-cyan text-navy-950",
              violet: "bg-brand-violet text-white",
            }[pillar.accent];

            return (
              <div
                key={pillar.id}
                className={`rounded-[20px] border p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg ${theme}`}
              >
                <div className="flex items-center justify-between mb-3.5">
                  <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${iconBg}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="font-mono-tech text-xs font-semibold text-navy-900/45">
                    [{pillar.index}]
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg text-navy-900">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-xs sm:text-[13px] text-navy-900/75 leading-relaxed">
                  {pillar.summary}
                </p>
                <ul className="mt-3.5 pt-3 border-t border-dashed border-navy-900/15 space-y-1.5">
                  {pillar.modules.map((m) => (
                    <li key={m} className="flex items-start gap-2 text-xs text-navy-900/85">
                      <ArrowRight className="h-3 w-3 text-brand-blue shrink-0 mt-0.5" />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Why an AI Company Built a Shipping Course (Compact) */}
        <div className="mt-8 rounded-[22px] bg-navy-900 text-white p-5 sm:p-7 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 pb-5 border-b border-dashed border-white/15">
            <div>
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-brand-yellow">
                Why We Built It
              </span>
              <h3 className="mt-1 font-display font-extrabold text-xl sm:text-2xl">
                Why an AI company built a shipping course
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-blue-100/80 max-w-md">
              The course exists because we need it ourselves. That is why we can offer it to IIT Madras students at no cost to the department.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
            {ENTNT_WHY_BUILT.map((item) => (
              <div
                key={item.step}
                className="rounded-xl bg-white/5 border border-white/10 p-4"
              >
                <div className="font-mono-tech text-base font-bold text-brand-cyan">
                  {item.step}
                </div>
                <h4 className="mt-1 font-display font-bold text-base text-white">
                  {item.title}
                </h4>
                <p className="mt-1.5 text-xs sm:text-[13px] text-blue-100/80 leading-relaxed">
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
