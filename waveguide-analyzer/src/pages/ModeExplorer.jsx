import React, { useState, useMemo } from "react";
import useWaveguideState from "../hooks/useWaveguideState";
import WaveguideInputForm from "../components/forms/WaveguideInputForm";
import ModeDataTable from "../components/tables/ModeDataTable";
import { findModeByLabel } from "../algorithms/modeSearch";
import { findModesInCutoffRange } from "../algorithms/frequencyFilter";

export default function ModeExplorer() {
  const { values, updateValue, analysis } = useWaveguideState();
  const [searchLabel, setSearchLabel] = useState("");
  const [minCutoff, setMinCutoff] = useState("");
  const [maxCutoff, setMaxCutoff] = useState("");

  const filteredModes = useMemo(() => {
    let result = analysis.modes || [];

    // Filter by label if provided
    if (searchLabel.trim()) {
      const found = findModeByLabel(analysis.modeIndex, searchLabel);
      return found ? [found] : [];
    }

    // Filter by range if provided
    const minHz = parseFloat(minCutoff) ? parseFloat(minCutoff) * 1e9 : null;
    const maxHz = parseFloat(maxCutoff) ? parseFloat(maxCutoff) * 1e9 : null;

    if (minHz !== null || maxHz !== null) {
      const lower = minHz !== null ? minHz : 0;
      const upper = maxHz !== null ? maxHz : Infinity;
      result = findModesInCutoffRange(result, lower, upper);
    }

    return result;
  }, [analysis.modes, analysis.modeIndex, searchLabel, minCutoff, maxCutoff]);

  return (
    <div className="space-y-6">
      <WaveguideInputForm values={values} onChange={updateValue} />

      <div className="grid gap-5 xl:grid-cols-[320px_1fr]">
        <section className="panel p-4 space-y-4">
          <div>
            <h2 className="text-sm font-semibold">Mode Search & Range Filter</h2>
            <p className="text-xs text-slate-400 mt-1">
              Search by exact mode label (O(1) Map) or cutoff range (O(log N) Binary Search).
            </p>
          </div>

          <div>
            <label className="block text-xs text-slate-400">
              Exact Mode Lookup
              <input
                className="field mt-1"
                aria-label="Exact mode search"
                placeholder="e.g. TE10, TM11, TE01"
                value={searchLabel}
                onChange={(e) => setSearchLabel(e.target.value)}
              />
            </label>
          </div>

          <div>
            <label className="block text-xs text-slate-400">
              Cutoff Frequency Range (GHz)
              <div className="mt-1 grid grid-cols-2 gap-2">
                <input
                  className="field"
                  placeholder="Min GHz"
                  type="number"
                  value={minCutoff}
                  onChange={(e) => setMinCutoff(e.target.value)}
                />
                <input
                  className="field"
                  placeholder="Max GHz"
                  type="number"
                  value={maxCutoff}
                  onChange={(e) => setMaxCutoff(e.target.value)}
                />
              </div>
            </label>
          </div>

          <div className="border-t border-hairline pt-3 text-xs text-slate-500 space-y-1">
            <div>Total Valid Modes: <span className="font-mono text-cyan">{analysis.modes?.length || 0}</span></div>
            <div>Matches Displayed: <span className="font-mono text-cyan">{filteredModes.length}</span></div>
          </div>
        </section>

        <section className="panel p-4">
          <div className="flex items-center justify-between border-b border-hairline pb-3">
            <h2 className="text-sm font-semibold">Generated TE & TM Mode Spectrum</h2>
            <span className="text-xs text-slate-400 font-mono">
              Merge-Sorted by fc · O(N log N)
            </span>
          </div>
          <div className="mt-3">
            <ModeDataTable modes={filteredModes} />
          </div>
        </section>
      </div>
    </div>
  );
}

