import React, { useMemo, useState } from "react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useWaveguide } from "../context/WaveguideContext";
import { runAnalysis } from "../services/analysisAdapter";
import SampleDataBanner from "../components/common/SampleDataBanner";
import MetricCard from "../components/common/MetricCard";
import ModeDataTable from "../components/tables/ModeDataTable";
import ModeLabel from "../components/common/ModeLabel";

export default function PropagationAnalysis() {
  const { analysis } = useWaveguide();
  const [propagatingOnly, setPropagatingOnly] = useState(false);
  const [probeFreq, setProbeFreq] = useState("15.00");

  const probeNum = Number(probeFreq);
  const probeValid = probeFreq.trim() !== "" && Number.isFinite(probeNum) && probeNum > 0;

  const probeAnalysis = useMemo(() => {
    if (!analysis || !probeValid) return null;
    return runAnalysis({ ...analysis.input, fGHz: probeNum });
  }, [analysis, probeValid, probeNum]);

  const visibleModes = useMemo(() => {
    if (!analysis) return [];
    return propagatingOnly ? analysis.modes.filter((m) => m.status === "Propagating") : analysis.modes;
  }, [analysis, propagatingOnly]);

  const sweepChartData = useMemo(() => {
    if (!analysis) return [];
    return analysis.modes.slice(0, 16).map((m) => ({
      id: m.id,
      beta: typeof m.beta === "number" ? Number(m.beta.toFixed(2)) : 0,
      alpha: typeof m.alpha === "number" ? Number(m.alpha.toFixed(2)) : 0
    }));
  }, [analysis]);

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
    if (!ids.length) return "No propagating mode";
    return (
      <span className="inline-flex flex-wrap gap-1.5">
        {ids.map((id) => {
          const found = analysis.modes.find((m) => m.id === id);
          return found ? <ModeLabel key={id} mode={found} /> : <span key={id}>{id}</span>;
        })}
      </span>
    );
  };

  return (
    <div className="space-y-5">
      <SampleDataBanner show={Boolean(analysis.isMock)} />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Propagating"
          value={analysis.counts.propagating}
          accent={hasPropagating ? "text-[var(--wg-prop-fg)]" : "text-[var(--wg-evan-fg)]"}
          note={`${analysis.counts.atCutoff} at cutoff · ${analysis.counts.evanescent} evanescent`}
        />
        <MetricCard
          label="Highest Phase Velocity (vp)"
          value={renderModeIdChips(highestVpList)}
          accent="text-[var(--wg-accent-fg)]"
          note={hasPropagating ? "All tied maxima shown" : "No propagating mode"}
        />
        <MetricCard
          label="Lowest Group Velocity (vg)"
          value={renderModeIdChips(lowestVgList)}
          accent="text-[var(--wg-accent-fg)]"
          note={hasPropagating ? "All tied minima shown" : "No propagating mode"}
        />
        <MetricCard
          label="At Cutoff"
          value={analysis.counts.atCutoff}
          accent="text-[var(--wg-cutoff-fg)]"
          note="β = 0, vp = ∞, vg = 0"
        />
      </div>

      {!hasPropagating ? (
        <section
          role="status"
          className="wg-card border-[var(--wg-evan-border)] bg-[var(--wg-evan-bg)] p-5 text-sm text-[var(--wg-evan-fg)]"
        >
          <strong>No propagating mode</strong> — all modes at {analysis.input.fGHz.toFixed(3)} GHz are evanescent or at
          cutoff.
        </section>
      ) : null}

      <section className="wg-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--wg-line)] px-5 py-4">
          <div>
            <h2 className="text-base font-semibold">Propagation Parameters</h2>
            <p className="text-xs text-[var(--wg-ink2)]">
              Asterisk (*) marks the characteristic wave impedance matching each mode type (Z_TE for TE, Z_TM for TM).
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

        <ModeDataTable modes={visibleModes} showImpedance />
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="wg-card p-5 md:p-6">
          <h2 className="text-base font-semibold">Propagation at Another Frequency</h2>
          <p className="mt-1 text-xs text-[var(--wg-ink2)]">
            Evaluate the same geometry ({analysis.input.aMm} × {analysis.input.bMm} mm) at a secondary probe frequency.
          </p>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <label className="block text-xs text-[var(--wg-ink2)]">
              Probe frequency (GHz)
              <input
                type="number"
                step="0.1"
                className="wg-field mt-1.5 w-44"
                aria-label="Probe frequency GHz"
                value={probeFreq}
                onChange={(e) => setProbeFreq(e.target.value)}
              />
            </label>
            {probeAnalysis ? (
              <div className="rounded-2xl border border-[var(--wg-line)] bg-[var(--wg-paper)] px-4 py-2.5 font-mono text-xs">
                Propagating: <strong>{probeAnalysis.counts.propagating}</strong> / {probeAnalysis.counts.total} ·{" "}
                Evanescent: <strong>{probeAnalysis.counts.evanescent}</strong>
              </div>
            ) : (
              <span className="text-xs text-[var(--wg-evan-fg)]">Enter a positive frequency.</span>
            )}
          </div>
          {probeAnalysis ? (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {probeAnalysis.modes
                .filter((m) => m.status === "Propagating")
                .slice(0, 12)
                .map((m) => (
                  <span
                    key={m.id}
                    className="wg-pill border border-[var(--wg-prop-border)] bg-[var(--wg-prop-bg)] px-2.5 py-0.5 font-mono text-xs text-[var(--wg-prop-fg)]"
                  >
                    {m.id}
                  </span>
                ))}
              {probeAnalysis.counts.propagating === 0 ? (
                <span className="text-xs text-[var(--wg-ink2)]">No propagating mode at {probeNum} GHz.</span>
              ) : null}
            </div>
          ) : null}
        </section>

        <section className="wg-card p-5 md:p-6">
          <h2 className="text-base font-semibold">Phase (β) vs Attenuation (α) Profile</h2>
          <p className="mt-1 text-xs text-[var(--wg-ink2)]">Mode-by-mode comparison at {analysis.input.fGHz} GHz</p>
          <div className="mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sweepChartData} margin={{ top: 8, right: 12, left: 0, bottom: 8 }}>
                <XAxis dataKey="id" tick={{ fontSize: 10, fill: "var(--wg-ink2)" }} />
                <YAxis tick={{ fontSize: 10, fill: "var(--wg-ink2)" }} />
                <Tooltip
                  contentStyle={{
                    background: "var(--wg-card)",
                    border: "1px solid var(--wg-line)",
                    borderRadius: "14px",
                    color: "var(--wg-ink)",
                    fontSize: "12px"
                  }}
                />
                <Line type="monotone" dataKey="beta" name="β (rad/m)" stroke="#10B981" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="alpha" name="α (Np/m)" stroke="#EF4444" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
