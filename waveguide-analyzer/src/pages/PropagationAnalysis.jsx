import React from "react";
import SampleDataBanner from "../components/common/SampleDataBanner";
import MetricCard from "../components/common/MetricCard";

export default function PropagationAnalysis() {
  return (
    <>
      <SampleDataBanner />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Propagating" value="2" accent="text-emerald" />
        <MetricCard label="Highest vp" value="TE₁₀" accent="text-cyan" />
        <MetricCard label="Lowest vg" value="—" />
        <MetricCard label="At Cutoff" value="0" accent="text-amber" />
      </div>
      <section className="panel mt-5 p-6">
        <h2 className="text-sm font-semibold">Propagation Parameters</h2>
        <div className="mt-6 border border-dashed border-hairline py-20 text-center text-sm text-slate-500">β · vp · vg · ZTE · ZTM table shell</div>
      </section>
    </>
  );
}
