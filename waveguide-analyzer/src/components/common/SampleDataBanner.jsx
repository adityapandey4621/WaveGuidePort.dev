import React from "react";
import { FlaskConical } from "lucide-react";

export default function SampleDataBanner() {
  return (
    <aside className="mb-5 flex items-start gap-3 rounded-md border border-amber/30 bg-amber/[0.06] px-4 py-3 text-sm">
      <FlaskConical size={17} className="mt-0.5 shrink-0 text-amber" />
      <div>
        <strong className="text-amber">SAMPLE WR-90 PREVIEW DATA</strong>
        <span className="ml-2 text-slate-400">This Phase 1 dashboard shell is illustrative; calculations are not yet connected.</span>
      </div>
    </aside>
  );
}
