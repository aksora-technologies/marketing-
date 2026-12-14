import React from "react";
import { X, Mail, Calendar, Users, CheckCircle2, Info } from "lucide-react";
import { PROGRAMME_CONFIG } from "../data/programmeData";

interface ApplyInfoModalProps {
  open: boolean;
  onClose: () => void;
}

export const ApplyInfoModal: React.FC<ApplyInfoModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B14]/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
    >
      <div className="relative w-full max-w-lg rounded-xl bg-white text-[#0B0B14] p-7 sm:p-8 border border-[#0B0B14]/15">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 h-9 w-9 rounded-lg border border-[#0B0B14]/15 flex items-center justify-center hover:bg-[#F4F3EE] transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="font-mono-tech text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3B31DE]">
          ENTNT · Cohort 2027
        </div>

        <h3 id="apply-modal-title" className="mt-3 font-display font-bold text-2xl text-[#0B0B14]">
          Application &amp; Portal Readiness
        </h3>

        <p className="mt-2.5 text-sm text-[#5D5D6E] leading-relaxed">
          This programme is planned to open on college internship portals as a remote training opportunity for interested third-year Naval Architecture and Ocean Engineering students.
        </p>

        <div className="mt-5 rounded-lg bg-[#F4F3EE] border border-[#0B0B14]/10 p-4 space-y-2.5 text-sm">
          <div className="flex items-start gap-2.5 font-medium text-[#0B0B14]">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#3B31DE]" aria-hidden="true" />
            <span>Start Window: {PROGRAMME_CONFIG.cohortWindow}</span>
          </div>
          <div className="flex items-start gap-2.5 font-medium text-[#0B0B14]">
            <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#3B31DE]" aria-hidden="true" />
            <span>Cohort: {PROGRAMME_CONFIG.cohortSize} · {PROGRAMME_CONFIG.duration}</span>
          </div>
          <div className="flex items-start gap-2.5 font-medium text-[#0B0B14]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3B31DE]" aria-hidden="true" />
            <span>No interviews, no shortlisting, no preparation required</span>
          </div>
        </div>

        {/* developer reminder: shown only in local dev, never to students */}
        {import.meta.env.DEV && (
        <div className="mt-5 rounded-lg border border-[#0B0B14]/15 p-4 flex items-start gap-2.5 text-xs text-[#5D5D6E]">
            <Info className="h-4 w-4 text-[#3B31DE] shrink-0 mt-0.5" />
            <span>
              <strong>Portal Link Configuration:</strong> Once the internship portal listing URL is finalized, update{" "}
              <code className="font-mono-tech bg-[#F4F3EE] px-1.5 py-0.5 rounded text-[#0B0B14]">
                PROGRAMME_CONFIG.applyUrl
              </code>{" "}
              in <code className="font-mono-tech">src/data/programmeData.ts</code>.
            </span>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${PROGRAMME_CONFIG.contactEmail}?subject=ENTNT%20Shipping%20Programme%20Enquiry`}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#3B31DE] hover:bg-[#2D24B8] text-white font-semibold text-sm py-3 px-5 transition-colors"
          >
            <Mail className="h-4 w-4" /> Email Programme Team
          </a>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#0B0B14]/15 px-5 py-3 text-sm font-semibold text-[#0B0B14] hover:bg-[#F4F3EE] transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
