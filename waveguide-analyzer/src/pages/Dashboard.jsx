import React from "react";
import useWaveguideState from "../hooks/useWaveguideState";
import WaveguideInputForm from "../components/forms/WaveguideInputForm";
import MetricCard from "../components/common/MetricCard";
import StatusBadge from "../components/common/StatusBadge";
import SampleDataBanner from "../components/common/SampleDataBanner";
import ModeDataTable from "../components/tables/ModeDataTable";

const previewModes = [
  { id: "TE10", type: "TE", m: 1, n: 0, fc: "6.557 GHz", status: "Propagating", beta: "839.2", alpha: "N/A", vp: "7.48e7", vg: "1.20e8" },
  { id: "TE20", type: "TE", m: 2, n: 0, fc: "13.114 GHz", status: "Evanescent", beta: "N/A", alpha: "291.8", vp: "N/A", vg: "N/A" },
  { id: "TE01", type: "TE", m: 0, n: 1, fc: "14.751 GHz", status: "Evanescent", beta: "N/A", alpha: "352.6", vp: "N/A", vg: "N/A" },
  { id: "TE11", type: "TE", m: 1, n: 1, fc: "16.156 GHz", status: "Evanescent", beta: "N/A", alpha: "412.3", vp: "N/A", vg: "N/A" },
  { id: "TM11", type: "TM", m: 1, n: 1, fc: "16.156 GHz", status: "Evanescent", beta: "N/A", alpha: "412.3", vp: "N/A", vg: "N/A" }
];

export default function Dashboard() {
  const { values, updateValue } = useWaveguideState();
  return (
    <>
      <SampleDataBanner />
      <WaveguideInputForm values={values} onChange={updateValue} />
      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Dominant Mode" value="TE₁₀" accent="text-cyan" note="Lowest nonzero cutoff" />
        <MetricCard label="Dominant Cutoff" value="6.557" unit="GHz" accent="text-slate-100" note="WR-90 analytical preview" />
        <MetricCard label="Propagating Modes" value="2" accent="text-emerald" note="Linear traversal result preview" />
        <MetricCard label="Operating Frequency" value="10.00" unit="GHz" accent="text-slate-100" note="X-band configuration" />
      </div>
      <section className="panel mt-5">
        <div className="border-b border-hairline px-4 py-3">
          <h2 className="text-sm font-semibold">Top Preview Modes</h2>
        </div>
        <ModeDataTable modes={previewModes} />
      </section>
    </>
  );
}
