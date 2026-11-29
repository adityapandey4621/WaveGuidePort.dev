import React, { useEffect, useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { calculatePropagation } from "../engine/propagationCalculator";

const SWEEP_POINTS = 100;

const MODE_SERIES_STYLES = [
  { color: "#3d6a12", dash: undefined, label: "solid" },
  { color: "#10b981", dash: "6 3", label: "dashed" },
  { color: "#0284c7", dash: "2 3", label: "dotted" },
  { color: "#f59e0b", dash: "8 3 2 3", label: "dash-dot" },
  { color: "#ef4444", dash: "12 4", label: "long-dash" }
];

const FrequencyCharts = React.memo(function FrequencyCharts({ analysis }) {
  const modes = analysis?.modes || [];
  const defaultModeId = analysis?.dominant?.[0] || modes[0]?.id || "";
  const [selectedId, setSelectedId] = useState(defaultModeId);

  useEffect(() => {
    if (!modes.length) {
      setSelectedId("");
      return;
    }
    if (!modes.some((m) => m.id === selectedId)) {
      setSelectedId(defaultModeId);
    }
  }, [modes, selectedId, defaultModeId]);

  const activeMode = useMemo(() => {
    if (!modes.length) return null;
    return modes.find((m) => m.id === selectedId) || modes[0];
  }, [modes, selectedId]);

  const singleSweepData = useMemo(() => {
    if (!activeMode || !activeMode.fcHz) return [];
    const fcHz = activeMode.fcHz;
    const minHz = 0.5 * fcHz;
    const maxHz = 3.0 * fcHz;
    const points = [];
    for (let i = 0; i < SWEEP_POINTS; i += 1) {
      const fHz = minHz + ((maxHz - minHz) * i) / (SWEEP_POINTS - 1);
      const prop = calculatePropagation(fHz, fcHz, activeMode.type, activeMode.kc);
      points.push({
        fGHz: Number((fHz / 1e9).toFixed(4)),
        beta: typeof prop.beta === "number" && Number.isFinite(prop.beta) ? prop.beta : null,
        vp: typeof prop.vp === "number" && Number.isFinite(prop.vp) && prop.vp > 0 ? prop.vp : null,
        vg: typeof prop.vg === "number" && Number.isFinite(prop.vg) && prop.vg > 0 ? prop.vg : null
      });
    }
    return points;
  }, [activeMode]);

  const topFiveModes = useMemo(() => modes.slice(0, 5), [modes]);

  const multiSweep = useMemo(() => {
    if (!topFiveModes.length) return { data: [], minGHz: 0, maxGHz: 0 };
    const minFcHz = topFiveModes[0].fcHz;
    const maxFcHz = topFiveModes[topFiveModes.length - 1].fcHz;
    const minHz = 0.5 * minFcHz;
    const maxHz = Math.max(3.0 * minFcHz, 1.5 * maxFcHz);
    const data = [];
    for (let i = 0; i < SWEEP_POINTS; i += 1) {
      const fHz = minHz + ((maxHz - minHz) * i) / (SWEEP_POINTS - 1);
      const row = { fGHz: Number((fHz / 1e9).toFixed(4)) };
      for (let mIdx = 0; mIdx < topFiveModes.length; mIdx += 1) {
        const mode = topFiveModes[mIdx];
        const prop = calculatePropagation(fHz, mode.fcHz, mode.type, mode.kc);
        row[mode.id] = typeof prop.beta === "number" && Number.isFinite(prop.beta) ? prop.beta : 0;
      }
      data.push(row);
    }
    return {
      data,
      minGHz: Number((minHz / 1e9).toFixed(3)),
      maxGHz: Number((maxHz / 1e9).toFixed(3))
    };
  }, [topFiveModes]);

  if (!analysis || !activeMode) {
    return null;
  }

  const fOpGHz = analysis.input.fGHz;
  const fcGHz = activeMode.fcGHz;
  const sweepMinGHz = Number((0.5 * fcGHz).toFixed(3));
  const sweepMaxGHz = Number((3.0 * fcGHz).toFixed(3));
  const opInSingleRange = fOpGHz >= sweepMinGHz && fOpGHz <= sweepMaxGHz;
  const opInMultiRange = fOpGHz >= multiSweep.minGHz && fOpGHz <= multiSweep.maxGHz;

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <section className="wg-card p-5 md:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold">Dispersion Sweep (0.5·fc to 3·fc)</h2>
            <p className="text-xs text-[var(--wg-ink2)]">
              100-point engine sweep for {activeMode.id} (fc = {fcGHz.toFixed(3)} GHz) · log y-axis for velocities
            </p>
          </div>
          <label className="flex items-center gap-2 text-xs text-[var(--wg-ink2)]">
            <span>Mode</span>
            <select
              aria-label="Select mode for frequency sweep"
              value={activeMode.id}
              onChange={(e) => setSelectedId(e.target.value)}
              className="wg-pill border border-[var(--wg-line)] bg-[var(--wg-paper)] px-3 py-1 font-mono text-xs text-[var(--wg-ink)]"
            >
              {modes.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.id} ({m.fcGHz.toFixed(3)} GHz)
                </option>
              ))}
            </select>
          </label>
        </div>

        <div
          className="h-64 w-full"
          role="img"
          aria-label={`Frequency sweep for ${activeMode.id} from ${sweepMinGHz} GHz to ${sweepMaxGHz} GHz plotting beta, phase velocity vp, and group velocity vg`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={singleSweepData} margin={{ top: 10, right: 16, left: 4, bottom: 8 }}>
              <CartesianGrid stroke="var(--wg-line)" strokeDasharray="3 3" />
              <XAxis
                dataKey="fGHz"
                type="number"
                domain={[sweepMinGHz, sweepMaxGHz]}
                tickFormatter={(v) => Number(v).toFixed(1)}
                tick={{ fontSize: 10, fill: "var(--wg-ink2)" }}
                label={{ value: "f (GHz)", position: "insideBottomRight", offset: -4, fontSize: 10, fill: "var(--wg-ink2)" }}
              />
              <YAxis
                yAxisId="beta"
                tick={{ fontSize: 10, fill: "var(--wg-ink2)" }}
                label={{ value: "β (rad/m)", angle: -90, position: "insideLeft", fontSize: 10, fill: "var(--wg-ink2)" }}
              />
              <YAxis
                yAxisId="vel"
                orientation="right"
                scale="log"
                domain={["auto", "auto"]}
                tickFormatter={(v) => Number(v).toExponential(0)}
                tick={{ fontSize: 10, fill: "var(--wg-ink2)" }}
                label={{ value: "vp, vg (m/s, log)", angle: 90, position: "insideRight", fontSize: 10, fill: "var(--wg-ink2)" }}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--wg-card)",
                  border: "1px solid var(--wg-line)",
                  borderRadius: "14px",
                  color: "var(--wg-ink)",
                  fontSize: "12px"
                }}
              />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              <ReferenceLine
                yAxisId="beta"
                x={Number(fcGHz.toFixed(4))}
                stroke="var(--wg-cutoff)"
                strokeDasharray="4 4"
                label={{ value: "fc", position: "top", fill: "var(--wg-cutoff-fg)", fontSize: 10 }}
              />
              {opInSingleRange ? (
                <ReferenceLine
                  yAxisId="beta"
                  x={Number(fOpGHz.toFixed(4))}
                  stroke="var(--wg-ink)"
                  strokeDasharray="2 2"
                  label={{ value: "f", position: "insideTopRight", fill: "var(--wg-ink)", fontSize: 10 }}
                />
              ) : null}
              <Line
                yAxisId="beta"
                type="monotone"
                dataKey="beta"
                name="β (rad/m)"
                stroke="#3d6a12"
                strokeWidth={2}
                dot={false}
                connectNulls={false}
              />
              <Line
                yAxisId="vel"
                type="monotone"
                dataKey="vp"
                name="vp (m/s)"
                stroke="#0284c7"
                strokeWidth={2}
                strokeDasharray="6 3"
                dot={false}
                connectNulls={false}
              />
              <Line
                yAxisId="vel"
                type="monotone"
                dataKey="vg"
                name="vg (m/s)"
                stroke="#10b981"
                strokeWidth={2}
                strokeDasharray="2 3"
                dot={false}
                connectNulls={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <p className="mt-2 text-xs text-[var(--wg-ink2)]" aria-live="polite">
          {activeMode.id} cutoff fc = {fcGHz.toFixed(3)} GHz (off scale near cutoff: vp → ∞ as f → fc⁺; below fc, β and
          velocities are non-propagating). Operating f = {fOpGHz.toFixed(3)} GHz
          {opInSingleRange ? " is marked on the sweep." : " lies outside the 0.5·fc–3·fc window."}
        </p>
      </section>

      <section className="wg-card p-5 md:p-6">
        <div className="mb-3">
          <h2 className="text-base font-semibold">Phase Constant β(f) — First Five Modes</h2>
          <p className="text-xs text-[var(--wg-ink2)]">
            {topFiveModes.map((m) => m.id).join(", ")} from {multiSweep.minGHz} to {multiSweep.maxGHz} GHz
          </p>
        </div>

        <div
          className="h-64 w-full"
          role="img"
          aria-label={`Phase constant beta versus frequency for the first ${topFiveModes.length} modes (${topFiveModes.map((m) => m.id).join(", ")})`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={multiSweep.data} margin={{ top: 10, right: 16, left: 4, bottom: 8 }}>
              <CartesianGrid stroke="var(--wg-line)" strokeDasharray="3 3" />
              <XAxis
                dataKey="fGHz"
                type="number"
                domain={[multiSweep.minGHz, multiSweep.maxGHz]}
                tickFormatter={(v) => Number(v).toFixed(1)}
                tick={{ fontSize: 10, fill: "var(--wg-ink2)" }}
                label={{ value: "f (GHz)", position: "insideBottomRight", offset: -4, fontSize: 10, fill: "var(--wg-ink2)" }}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "var(--wg-ink2)" }}
                label={{ value: "β (rad/m)", angle: -90, position: "insideLeft", fontSize: 10, fill: "var(--wg-ink2)" }}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--wg-card)",
                  border: "1px solid var(--wg-line)",
                  borderRadius: "14px",
                  color: "var(--wg-ink)",
                  fontSize: "12px"
                }}
              />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              {opInMultiRange ? (
                <ReferenceLine
                  x={Number(fOpGHz.toFixed(4))}
                  stroke="var(--wg-ink)"
                  strokeDasharray="3 3"
                  label={{ value: `f = ${fOpGHz} GHz`, position: "top", fill: "var(--wg-ink)", fontSize: 10 }}
                />
              ) : null}
              {topFiveModes.map((mode, idx) => {
                const style = MODE_SERIES_STYLES[idx % MODE_SERIES_STYLES.length];
                return (
                  <Line
                    key={mode.id}
                    type="monotone"
                    dataKey={mode.id}
                    name={`${mode.id} (${style.label})`}
                    stroke={style.color}
                    strokeDasharray={style.dash}
                    strokeWidth={2}
                    dot={false}
                  />
                );
              })}
            </LineChart>
          </ResponsiveContainer>
        </div>

        <p className="mt-2 text-xs text-[var(--wg-ink2)]">
          Summary: {topFiveModes.map((m) => `${m.id} (fc=${m.fcGHz.toFixed(3)} GHz)`).join(", ")}. Each mode remains at
          β = 0 below its cutoff and approaches k = ω/c asymptotically at high frequency.
        </p>
      </section>
    </div>
  );
});

export default FrequencyCharts;
