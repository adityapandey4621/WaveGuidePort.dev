import React from "react";

export default function WaveguideInputForm({ values, onChange }) {
  const fields = [
    ["a", "Broad dimension a", "mm"],
    ["b", "Narrow dimension b", "mm"],
    ["f", "Operating frequency", "GHz"],
    ["mMax", "Maximum m index", ""],
    ["nMax", "Maximum n index", ""]
  ];

  return (
    <section className="panel p-4">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Waveguide Configuration</h2>
        <span className="rounded border border-hairline px-2 py-1 font-mono text-xs text-slate-500">WR-90</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {fields.map(([key, label, unit]) => (
          <label key={key} className="text-xs text-slate-400">
            {label}
            <span className="mt-1 flex items-center">
              <input className="field" type="number" value={values[key]} onChange={(event) => onChange(key, event.target.value)} />
              {unit && <span className="-ml-9 font-mono text-xs text-slate-500">{unit}</span>}
            </span>
          </label>
        ))}
      </div>
    </section>
  );
}
