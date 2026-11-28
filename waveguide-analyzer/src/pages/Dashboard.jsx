import React from "react";
import useWaveguideState from "../hooks/useWaveguideState";
import WaveguideInputForm from "../components/forms/WaveguideInputForm";
import MetricCard from "../components/common/MetricCard";
import SampleDataBanner from "../components/common/SampleDataBanner";
import ModeDataTable from "../components/tables/ModeDataTable";

export default function Dashboard() {
  const { values, updateValue, analysis } = useWaveguideState();

  const dominantLabel = analysis.dominantMode
    ? `${analysis.dominantMode.type}${analysis.dominantMode.m}${analysis.dominantMode.n}`
    : "—";

  const dominantCutoff = analysis.dominantMode
    ? analysis.dominantMode.fcGHz.toFixed(3)
    : "—";

  return (
    <>
      <SampleDataBanner />
      {analysis.error && (
        <div className="mb-4 rounded-md border border-amber/40 bg-amber/10 p-3 text-sm text-amber">
          <strong>Validation notice:</strong> {analysis.error}
        </div>
      )}
      <WaveguideInputForm values={values} onChange={updateValue} />
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Dominant Mode"
          value={dominantLabel}
          accent="text-cyan"
          note="Lowest cutoff frequency mode"
        />
        <MetricCard
          label="Dominant Cutoff"
          value={dominantCutoff}
          unit="GHz"
          accent="text-slate-100"
          note={`Analytical cutoff (${analysis.inputs?.aMm || 22.86}mm broad)`}
        />
        <MetricCard
          label="Propagating Modes"
          value={String(analysis.propagatingCount)}
          accent="text-emerald"
          note={`f > fc at ${values.f} GHz`}
        />
        <MetricCard
          label="Operating Frequency"
          value={parseFloat(values.f).toFixed(2)}
          unit="GHz"
          accent="text-slate-100"
          note={analysis.propagatingCount > 0 ? "Above dominant cutoff" : "Below cutoff"}
        />
      </div>

      <section className="panel mt-5">
        <div className="flex items-center justify-between border-b border-hairline px-4 py-3">
          <h2 className="text-sm font-semibold">First 5 Modes (Merge-Sorted by Cutoff)</h2>
          <span className="text-xs text-slate-500">
            Total Valid Modes: {analysis.modes.length}
          </span>
        </div>
        <ModeDataTable modes={analysis.topFiveModes} />
      </section>
    </>
  );
}

