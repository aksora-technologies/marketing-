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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B0B14]/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
    >
      <div className="relative w-full max-w-lg rounded-[28px] bg-white text-navy-900 p-7 sm:p-8 shadow-2xl border border-navy-900/10">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 h-9 w-9 rounded-full border border-navy-900/15 flex items-center justify-center hover:bg-brand-light transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-light px-3 py-1 font-mono-tech text-[11px] font-semibold text-brand-blue">
          ENTNT × IIT Madras · Cohort 2027
        </span>

        <h3 id="apply-modal-title" className="mt-4 font-display font-extrabold text-2xl text-navy-900">
          Application &amp; Portal Readiness
        </h3>

        <p className="mt-2.5 text-sm text-navy-900/75 leading-relaxed">
          This programme is planned to be listed on the IIT Madras internship portal as a remote internship/training opportunity for interested third-year Naval Architecture and Ocean Engineering students.
        </p>

        <div className="mt-5 rounded-2xl bg-[#F4F3EE] border border-[#3B31DE]/15 p-4 space-y-2.5 text-sm">
          <div className="flex items-center gap-2 font-semibold text-navy-900">
            <Calendar className="h-4 w-4 text-brand-blue" />
            <span>Start Window: {PROGRAMME_CONFIG.cohortWindow}</span>
          </div>
          <div className="flex items-center gap-2 font-semibold text-navy-900">
            <Users className="h-4 w-4 text-brand-blue" />
            <span>Cohort: {PROGRAMME_CONFIG.cohortSize} · {PROGRAMME_CONFIG.duration}</span>
          </div>
          <div className="flex items-center gap-2 font-semibold text-navy-900">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>No interviews, no shortlisting, no preparation required</span>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-dashed border-navy-900/20 p-4 flex items-start gap-2.5 text-xs text-navy-900/70">
          <Info className="h-4 w-4 text-brand-blue shrink-0 mt-0.5" />
          <span>
            <strong>Portal Link Configuration:</strong> Once the IIT Madras portal listing URL is finalized, update{" "}
            <code className="font-mono-tech bg-brand-light px-1.5 py-0.5 rounded text-navy-900">
              PROGRAMME_CONFIG.applyUrl
            </code>{" "}
            in <code className="font-mono-tech">src/data/programmeData.ts</code>.
          </span>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={`mailto:${PROGRAMME_CONFIG.contactEmail}?subject=ENTNT%20x%20IIT%20Madras%20Shipping%20Programme%20Enquiry`}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-[#3B31DE] hover:bg-[#0B0B14] text-white font-semibold text-sm py-3 px-5 transition-colors"
          >
            <Mail className="h-4 w-4" /> Email Programme Team
          </a>
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-navy-900/15 px-5 py-3 text-sm font-semibold text-navy-900 hover:bg-brand-light transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
