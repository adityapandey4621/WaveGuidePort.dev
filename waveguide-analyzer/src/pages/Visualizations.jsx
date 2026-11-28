import React, { useState, useEffect } from "react";
import useWaveguideState from "../hooks/useWaveguideState";
import WaveguideInputForm from "../components/forms/WaveguideInputForm";
import FieldPattern from "../visualizations/FieldPattern";

export default function Visualizations() {
  const { values, updateValue, analysis } = useWaveguideState();
  const [selectedModeId, setSelectedModeId] = useState("TE10");

  useEffect(() => {
    if (analysis.modes.length > 0 && !analysis.modeIndex.has(selectedModeId)) {
      setSelectedModeId(analysis.modes[0].id);
    }
  }, [analysis.modes, analysis.modeIndex, selectedModeId]);

  const activeMode = analysis.modeIndex.get(selectedModeId) || analysis.dominantMode || null;

  return (
    <div className="space-y-5">
      {analysis.error && (
        <div className="rounded-md border border-amber/40 bg-amber/10 p-3 text-sm text-amber">
          <strong>Validation notice:</strong> {analysis.error}
        </div>
      )}

      <WaveguideInputForm values={values} onChange={updateValue} />

      <section className="panel p-5">
        <div className="mb-4 flex flex-col gap-3 border-b border-hairline pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              2D Electromagnetic Field & Propagation Animator
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Live cross-sectional field distribution and longitudinal wave propagation driven by your waveguide outputs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs text-slate-400">
              Active Mode:
              <select
                value={activeMode?.id || ""}
                onChange={(e) => setSelectedModeId(e.target.value)}
                className="ml-2 rounded border border-hairline bg-slate-900 px-2.5 py-1.5 font-mono text-xs text-cyan focus:border-cyan focus:outline-none"
              >
                {analysis.modes.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.id} ({m.fcGHz.toFixed(2)} GHz · {m.status})
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* Quick-select top mode pills */}
        {analysis.topFiveModes.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="text-[11px] uppercase tracking-wider text-slate-500">Top Modes:</span>
            {analysis.topFiveModes.map((m) => {
              const active = activeMode?.id === m.id;
              return (
                <button
                  key={m.id}
                  onClick={() => setSelectedModeId(m.id)}
                  className={`rounded px-2.5 py-1 font-mono text-xs transition ${
                    active
                      ? "border border-cyan bg-cyan/15 text-cyan"
                      : "border border-hairline bg-slate-900/50 text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {m.type}<sub>{m.m}{m.n}</sub>
                </button>
              );
            })}
          </div>
        )}

        <FieldPattern mode={activeMode} inputs={analysis.inputs} />
      </section>
    </div>
  );
}

