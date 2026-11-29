import React, { useEffect, useMemo, useState } from "react";
import { useWaveguide } from "../context/WaveguideContext";
import { modesBelow } from "../services/analysisAdapter";
import { calculatePropagation } from "../engine/propagationCalculator";
import ErrorBoundary from "../components/common/ErrorBoundary";
import MetricCard from "../components/common/MetricCard";
import ModeDataTable from "../components/tables/ModeDataTable";
import ModeLabel from "../components/common/ModeLabel";
import FrequencyCharts from "../visualizations/FrequencyCharts";

const PROBE_PREVIEW_LIMIT = 10;
const PAGE_SIZE = 50;

export default function PropagationAnalysis() {
  const { analysis, analysisError, retryAnalysis } = useWaveguide();
  const [propagatingOnly, setPropagatingOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [probeFreq, setProbeFreq] = useState(() => String(analysis?.input?.fGHz ?? 10));
  const [probeTouched, setProbeTouched] = useState(false);
  const [showAllProbe, setShowAllProbe] = useState(false);

  useEffect(() => {
    if (!probeTouched && analysis?.input?.fGHz !== undefined) {
      setProbeFreq(String(analysis.input.fGHz));
    }
  }, [analysis?.input?.fGHz, probeTouched]);

  const probeNum = Number(probeFreq);
  const probeValid = probeFreq.trim() !== "" && Number.isFinite(probeNum) && probeNum > 0;

  const probeResults = useMemo(() => {
    if (!analysis || !probeValid) return [];
    const fHz = probeNum * 1e9;
    const belowModes = modesBelow(analysis, probeNum);
    return belowModes.map((mode) => {
      const prop = calculatePropagation(fHz, mode.fcHz, mode.type, mode.kc);
      const status = prop.status === "Cutoff" ? "At Cutoff" : prop.status;
      const lambdaCMm = typeof mode.kc === "number" && mode.kc > 0 ? ((2 * Math.PI) / mode.kc) * 1000 : null;
      const lambdaGMm =
        status === "Propagating" && typeof prop.beta === "number" && prop.beta > 0
          ? ((2 * Math.PI) / prop.beta) * 1000
          : null;
      return {
        ...mode,
        ...prop,
        status,
        lambdaCMm,
        lambdaGMm
      };
    });
  }, [analysis, probeValid, probeNum]);

  useEffect(() => {
    setShowAllProbe(false);
  }, [probeFreq, analysis]);

  const visibleModes = useMemo(() => {
    if (!analysis) return [];
    return propagatingOnly ? analysis.modes.filter((m) => m.status === "Propagating") : analysis.modes;
  }, [analysis, propagatingOnly]);

  useEffect(() => {
    setPage(1);
  }, [analysis, propagatingOnly]);

  if (analysisError) {
    return <ErrorBoundary error={analysisError} onRetry={retryAnalysis} />;
  }

  if (!analysis) {
    return (
      <section className="wg-card p-6 text-sm text-[var(--wg-ink2)]">
        Enter valid waveguide dimensions on the Dashboard to inspect propagation parameters.
      </section>
    );
  }

  const hasPropagating = analysis.counts.propagating > 0;
  const highestVpList = analysis.extrema.highestVp;
  const lowestVgList = analysis.extrema.lowestVg;

  const renderModeIdChips = (ids) => {
    if (!ids.length) return "No propagating mode at this frequency";
    return (
      <span className="inline-flex flex-wrap gap-1.5">
        {ids.map((id) => {
          const found = analysis.modes.find((m) => m.id === id);
          return found ? <ModeLabel key={id} mode={found} /> : <span key={id}>{id}</span>;
        })}
      </span>
    );
  };

  const probeTruncatedCount = Math.max(0, probeResults.length - PROBE_PREVIEW_LIMIT);
  const displayedProbeModes = showAllProbe ? probeResults : probeResults.slice(0, PROBE_PREVIEW_LIMIT);
  const totalPages = Math.max(1, Math.ceil(visibleModes.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedVisibleModes = visibleModes.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <MetricCard
          label="Propagating"
          value={analysis.counts.propagating}
          accent={hasPropagating ? "text-[var(--wg-prop-fg)]" : "text-[var(--wg-evan-fg)]"}
          note={`f > fc out of ${analysis.counts.total} modes`}
        />
        <MetricCard
          label="At Cutoff"
          value={analysis.counts.atCutoff}
          accent="text-[var(--wg-cutoff-fg)]"
          note="β = 0, vp = ∞, vg = 0"
        />
        <MetricCard
          label="Evanescent"
          value={analysis.counts.evanescent}
          accent="text-[var(--wg-evan-fg)]"
          note="f < fc · α > 0, λg = N/A"
        />
        <MetricCard
          label="Highest Phase Velocity (vp)"
          value={renderModeIdChips(highestVpList)}
          accent="text-[var(--wg-accent-fg)]"
          note={hasPropagating ? "All tied maxima shown" : "No propagating mode at this frequency"}
        />
        <MetricCard
          label="Lowest Group Velocity (vg)"
          value={renderModeIdChips(lowestVgList)}
          accent="text-[var(--wg-accent-fg)]"
          note={hasPropagating ? "All tied minima shown" : "No propagating mode at this frequency"}
        />
      </div>

      {!hasPropagating ? (
        <section
          role="status"
          className="wg-card border-[var(--wg-evan-border)] bg-[var(--wg-evan-bg)] p-5 text-sm text-[var(--wg-evan-fg)]"
        >
          <strong>No propagating mode at this frequency</strong> — all modes at {analysis.input.fGHz.toFixed(3)} GHz
          are evanescent or at cutoff.
        </section>
      ) : null}

      <FrequencyCharts analysis={analysis} />

      <section className="wg-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--wg-line)] px-5 py-4">
          <div>
            <h2 className="text-base font-semibold">Propagation Parameters</h2>
            <p className="text-xs text-[var(--wg-ink2)]">
              Includes cutoff wavelength λc = 2π/kc, guide wavelength λg = 2π/β (N/A when evanescent), and characteristic
              impedance (*).
            </p>
          </div>
          <label className="wg-pill inline-flex cursor-pointer items-center gap-2 border border-[var(--wg-line)] px-3.5 py-1.5 text-xs font-medium">
            <input
              type="checkbox"
              checked={propagatingOnly}
              onChange={(e) => setPropagatingOnly(e.target.checked)}
              className="accent-[var(--wg-accent)]"
            />
            Propagating only
          </label>
        </div>

        <ModeDataTable
          modes={pagedVisibleModes}
          showRank
          rankOffset={(safePage - 1) * PAGE_SIZE}
          showWavelengths
          showImpedance
          caption="Propagation parameters including wavelengths and wave impedances"
        />
        {totalPages > 1 ? (
          <div className="flex items-center justify-between border-t border-[var(--wg-line)] px-5 py-3 text-xs text-[var(--wg-ink2)]">
            <span>
              Page {safePage} of {totalPages} ({visibleModes.length} modes)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="wg-btn-outline px-3 py-1 text-xs disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="wg-btn-outline px-3 py-1 text-xs disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        ) : null}
      </section>

      <section className="wg-card overflow-hidden">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--wg-line)] p-5 md:p-6">
          <div>
            <h2 className="text-base font-semibold">Propagation at Another Frequency</h2>
            <p className="mt-1 text-xs text-[var(--wg-ink2)]">
              Lower-bound binary search on sorted cutoffs for {analysis.input.aMm} × {analysis.input.bMm} mm (strict fc &lt; f).
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <label className="block text-xs text-[var(--wg-ink2)]">
              Probe frequency (GHz)
              <input
                type="number"
                step="0.1"
                className="wg-field mt-1.5 w-44"
                aria-label="Probe frequency GHz"
                value={probeFreq}
                onChange={(e) => {
                  setProbeTouched(true);
                  setProbeFreq(e.target.value);
                }}
              />
            </label>
            {probeValid ? (
              <div className="rounded-2xl border border-[var(--wg-line)] bg-[var(--wg-paper)] px-4 py-2.5 font-mono text-xs">
                Propagating: <strong>{probeResults.length}</strong> / {analysis.counts.total}
              </div>
            ) : (
              <span role="alert" className="text-xs text-[var(--wg-evan-fg)]">
                Enter a positive frequency (&gt; 0 GHz).
              </span>
            )}
          </div>
        </div>

        {probeValid ? (
          probeResults.length > 0 ? (
            <>
              <ModeDataTable modes={displayedProbeModes} showWavelengths showImpedance />
              {probeTruncatedCount > 0 ? (
                <div className="flex items-center justify-between border-t border-[var(--wg-line)] px-5 py-3 text-xs text-[var(--wg-ink2)]">
                  <span>
                    Showing {displayedProbeModes.length} of {probeResults.length} propagating modes (+{probeTruncatedCount}{" "}
                    more)
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAllProbe((v) => !v)}
                    className="wg-btn-outline px-3 py-1 text-xs"
                  >
                    {showAllProbe ? "Show fewer" : `Show all (${probeResults.length})`}
                  </button>
                </div>
              ) : null}
            </>
          ) : (
            <div className="px-5 py-6 text-sm text-[var(--wg-ink2)]">
              No propagating mode at this frequency ({probeNum} GHz).
            </div>
          )
        ) : null}
      </section>
    </div>
  );
}
