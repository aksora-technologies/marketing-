import React, { useState } from "react";
import { FLOW_STAGES } from "../../data/curriculumData";
import {
  Hammer,
  Building2,
  Briefcase,
  Users,
  MapPin,
  Anchor,
  Navigation,
  Wrench,
  Activity,
  ArrowRight,
  ChevronRight,
} from "lucide-react";

const FLOW_ICONS = [
  Hammer,
  Building2,
  Briefcase,
  Users,
  MapPin,
  Anchor,
  Navigation,
  Wrench,
  Activity,
];

interface ShippingFlowDiagramProps {
  onInspectTopics?: () => void;
}

export const ShippingFlowDiagram: React.FC<ShippingFlowDiagramProps> = ({ onInspectTopics }) => {
  const [activeStep, setActiveStep] = useState(0);
  const current = FLOW_STAGES[activeStep];

  return (
    <section
      id="shipping-flow"
      className="relative bg-white text-[#172033] py-16 md:py-24 border-b border-slate-200"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-8 border-b border-slate-200">
          <div>
            <div className="font-mono-tech text-xs font-semibold uppercase tracking-[0.14em] text-[#0EA5E9]">
              Conceptual System Diagram · How Maritime Concepts Connect
            </div>
            <h2 className="mt-2 font-display font-extrabold text-3xl sm:text-4xl text-[#0B1F3A] tracking-tight">
              How maritime shipping works end to end
            </h2>
          </div>
          <p className="text-sm text-[#64748B] max-w-md">
            Click any node in the chain to see how physical engineering, commercial chartering, port calls, maintenance, and performance connect.
          </p>
        </div>

        {/* 9-Node Connected Flow Grid */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FLOW_STAGES.map((stage, idx) => {
            const Icon = FLOW_ICONS[idx] || Anchor;
            const isSelected = idx === activeStep;
            return (
              <button
                key={stage.step}
                type="button"
                onClick={() => setActiveStep(idx)}
                onMouseEnter={() => setActiveStep(idx)}
                className={`group relative text-left rounded-2xl border p-5 transition-all ${
                  isSelected
                    ? "bg-[#EFF6FF] border-[#2563EB] shadow-md"
                    : "bg-[#F7FAFF] border-slate-200 hover:bg-white hover:border-[#0EA5E9]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`h-9 w-9 rounded-xl flex items-center justify-center transition-colors ${
                        isSelected
                          ? "bg-[#2563EB] text-white"
                          : "bg-white border border-slate-200 text-[#0B1F3A]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-mono-tech text-xs font-bold text-[#64748B]">
                      {stage.step}
                    </span>
                  </div>

                  <span className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-[#0284C7]">
                    {stage.parts}
                  </span>
                </div>

                <h3 className="mt-3.5 font-display font-bold text-base sm:text-lg text-[#0B1F3A] flex items-center justify-between">
                  <span>{stage.title}</span>
                  {idx < FLOW_STAGES.length - 1 && (
                    <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-[#2563EB] transition-colors" />
                  )}
                </h3>

                <p className="mt-1.5 text-xs sm:text-sm text-[#64748B] leading-relaxed">
                  {stage.summary}
                </p>
              </button>
            );
          })}
        </div>

        {/* Selected Flow Node Detail Bar */}
        <div className="mt-6 rounded-2xl bg-[#0B1F3A] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="rounded-xl bg-[#2563EB] px-3 py-1.5 font-mono-tech text-xs font-bold shrink-0">
              NODE {current.step}
            </span>
            <div>
              <div className="font-display font-bold text-lg text-white">
                {current.title}{" "}
                <span className="font-mono-tech text-xs font-normal text-[#38BDF8] ml-2">
                  ({current.parts})
                </span>
              </div>
              <p className="text-sm text-blue-100/85 mt-1">{current.summary}</p>
            </div>
          </div>

          {onInspectTopics ? (
            <button
              type="button"
              onClick={onInspectTopics}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-4 py-2 text-xs font-semibold text-white transition-colors"
            >
              Inspect Topics <ChevronRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <a
              href="#curriculum"
              className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-4 py-2 text-xs font-semibold text-white transition-colors"
            >
              Inspect Topics <ChevronRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </section>
  );
};
