import React from "react";
import SampleDataBanner from "../components/common/SampleDataBanner";
import MetricCard from "../components/common/MetricCard";

export default function CutoffAnalysis() {
  return (
    <>
      <SampleDataBanner />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard label="Dominant" value="TE₁₀" accent="text-cyan" />
        <MetricCard label="Lowest Cutoff" value="6.557" unit="GHz" />
        <MetricCard label="Degenerate Pairs" value="—" note="Engine pending" />
      </div>
      <section className="panel mt-5 p-6">
        <h2 className="text-sm font-semibold">Cutoff Spectrum</h2>
        <div className="mt-6 border border-dashed border-hairline py-20 text-center text-sm text-slate-500">Merge-sorted cutoff spectrum shell · O(N log N)</div>
      </section>
    </>
  );
}
