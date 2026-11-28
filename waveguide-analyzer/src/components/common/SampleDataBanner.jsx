import React from "react";
import { AlertTriangle } from "lucide-react";

export default function SampleDataBanner({ show = true }) {
  if (!show) return null;
  return (
    <aside
      role="status"
      className="no-print mb-5 flex items-start gap-3 rounded-[20px] border border-[var(--wg-cutoff-border)] bg-[var(--wg-cutoff-bg)] px-4 py-3 text-sm"
    >
      <AlertTriangle size={18} className="mt-0.5 shrink-0 text-[var(--wg-cutoff-fg)]" aria-hidden="true" />
      <div>
        <strong className="font-semibold text-[var(--wg-cutoff-fg)]">MOCK DATA – engine not connected</strong>
        <span className="ml-2 text-[var(--wg-ink2)]">
          Showing illustrative preview fixtures because the Phase-2/3 calculation engine is not yet connected.
        </span>
      </div>
    </aside>
  );
}
