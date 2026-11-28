import React, { useMemo } from "react";
import { Bar, BarChart, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useWaveguide } from "../context/WaveguideContext";
import SampleDataBanner from "../components/common/SampleDataBanner";
import MetricCard from "../components/common/MetricCard";
import ModeDataTable from "../components/tables/ModeDataTable";
import ModeLabel from "../components/common/ModeLabel";

const STATUS_BAR_COLORS = {
  Propagating: "#10B981",
  "At Cutoff": "#F59E0B",
  Evanescent: "#EF4444"
};

export default function CutoffAnalysis() {
  const { analysis } = useWaveguide();

  const dominantModes = useMemo(() => {
    if (!analysis) return [];
    const set = new Set(analysis.dominant);
    return analysis.modes.filter((m) => set.has(m.id));
  }, [analysis]);

  const firstFiveModes = useMemo(() => {
    if (!analysis) return [];
    const set = new Set(analysis.topFive);
    return analysis.modes.filter((m) => set.has(m.id));
  }, [analysis]);

  const chartData = useMemo(() => {
    if (!analysis) return [];
    return analysis.modes.slice(0, 20).map((m) => ({
      id: m.id,
      fcGHz: Number(m.fcGHz.toFixed(3)),
      status: m.status
    }));
  }, [analysis]);

  if (!analysis) {
    return (
      <section className="wg-card p-6 text-sm text-[var(--wg-ink2)]">
        Enter valid waveguide dimensions on the Dashboard to inspect cutoff ranking.
      </section>
    );
  }

  return (
    <div className="space-y-5">
      <SampleDataBanner show={Boolean(analysis.isMock)} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <MetricCard
          label="Dominant Mode(s)"
          value={
            <span className="inline-flex flex-wrap gap-2">
              {dominantModes.map((m, idx) => (
                <React.Fragment key={m.id}>
                  {idx > 0 ? <span className="text-sm font-normal text-[var(--wg-ink2)]">/</span> : null}
                  <ModeLabel mode={m} />
                </React.Fragment>
              ))}
            </span>
          }
          accent="text-[var(--wg-accent-fg)]"
          note={dominantModes[0] ? `Lowest nonzero cutoff: ${dominantModes[0].fcGHz.toFixed(3)} GHz` : ""}
        />

        <section className="wg-card p-5">
          <div className="wg-kicker">First Five Modes</div>
          <div className="mt-3 flex flex-wrap gap-2">
            {firstFiveModes.map((m, idx) => (
              <span
                key={m.id}
                className="wg-pill border border-[var(--wg-line)] bg-[var(--wg-paper)] px-3 py-1 text-xs font-mono"
              >
                #{idx + 1} <ModeLabel mode={m} /> · {m.fcGHz.toFixed(3)} GHz
              </span>
            ))}
          </div>
        </section>

        <section className="wg-card p-5">
          <div className="wg-kicker">Degenerate Groups</div>
          <div className="mt-3 flex flex-wrap gap-2">
            {analysis.degeneracyGroups.length ? (
              analysis.degeneracyGroups.map((group) => (
                <span
                  key={group.id}
                  className="wg-pill border border-[var(--wg-cutoff-border)] bg-[var(--wg-cutoff-bg)] px-3 py-1 font-mono text-xs text-[var(--wg-cutoff-fg)]"
                >
                  {group.id}: {group.modeIds.join(" = ")} ({group.fcGHz.toFixed(3)} GHz)
                </span>
              ))
            ) : (
              <span className="text-xs text-[var(--wg-ink2)]">No degenerate pairs in current range.</span>
            )}
          </div>
        </section>
      </div>

      <section className="wg-card p-5 md:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold">Cutoff Spectrum</h2>
            <p className="text-xs text-[var(--wg-ink2)]">
              Colored by propagation status against operating line f = {analysis.input.fGHz.toFixed(3)} GHz
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--wg-ink2)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]" /> Propagating
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" /> At Cutoff
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" /> Evanescent
            </span>
          </div>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 12, right: 16, left: 0, bottom: 16 }}>
              <XAxis dataKey="id" tick={{ fontSize: 11, fill: "var(--wg-ink2)" }} />
              <YAxis unit=" GHz" tick={{ fontSize: 11, fill: "var(--wg-ink2)" }} />
              <Tooltip
                contentStyle={{
                  background: "var(--wg-card)",
                  border: "1px solid var(--wg-line)",
                  borderRadius: "14px",
                  color: "var(--wg-ink)",
                  fontSize: "12px"
                }}
              />
              <ReferenceLine
                y={analysis.input.fGHz}
                stroke="var(--wg-ink)"
                strokeDasharray="4 4"
                label={{ value: `f = ${analysis.input.fGHz} GHz`, position: "insideTopRight", fill: "var(--wg-ink)", fontSize: 11 }}
              />
              <Bar dataKey="fcGHz" name="Cutoff fc (GHz)" radius={[8, 8, 0, 0]}>
                {chartData.map((entry) => (
                  <Cell key={entry.id} fill={STATUS_BAR_COLORS[entry.status] || "#EF4444"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="wg-card p-5 text-sm">
        <div className="wg-kicker">How it was sorted</div>
        <p className="mt-1.5 text-[var(--wg-ink2)]">
          Modes are ranked in ascending cutoff order using recursive <strong className="text-[var(--wg-ink)]">merge sort</strong>{" "}
          (<span className="font-mono">O(N log N)</span> worst-case time, <span className="font-mono">O(N)</span> auxiliary space,
          stable on ties with deterministic <span className="font-mono">m, n, type</span> ordering) without calling{" "}
          <span className="font-mono">Array.prototype.sort()</span>.
        </p>
      </section>

      <section className="wg-card overflow-hidden">
        <div className="border-b border-[var(--wg-line)] px-5 py-4">
          <h2 className="text-base font-semibold">Ascending Cutoff Table</h2>
        </div>
        <ModeDataTable modes={analysis.modes} showRank />
      </section>
    </div>
  );
}
