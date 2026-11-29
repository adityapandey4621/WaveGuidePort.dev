import React, { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useWaveguide } from "../context/WaveguideContext";
import { nearlyEqual } from "../utils/numericalTolerance";
import ErrorBoundary from "../components/common/ErrorBoundary";
import MetricCard from "../components/common/MetricCard";
import ModeDataTable from "../components/tables/ModeDataTable";
import ModeLabel from "../components/common/ModeLabel";

const STATUS_BAR_COLORS = {
  Propagating: "var(--wg-prop)",
  "At Cutoff": "var(--wg-cutoff)",
  Evanescent: "var(--wg-evan)"
};

const TOLERANCE_OPTIONS = ["1e-9", "1e-6", "1e-3"];
const SPECTRUM_CAP = 40;
const PAGE_SIZE = 50;

function groupDistinctCutoffs(modes, relTol) {
  if (!modes || !modes.length) return [];
  const groups = [];
  let anchor = modes[0];
  let bucket = [anchor];

  for (let i = 1; i < modes.length; i += 1) {
    const mode = modes[i];
    if (nearlyEqual(anchor.fcHz, mode.fcHz, relTol)) {
      bucket.push(mode);
    } else {
      groups.push(bucket);
      anchor = mode;
      bucket = [mode];
    }
  }
  groups.push(bucket);

  return groups.map((items, idx) => ({
    id: `DEG-${idx + 1}`,
    label: items.length > 1 ? `${items[0].id}+${items.length - 1}` : items[0].id,
    modesText: items.map((m) => m.id).join(", "),
    modeIds: items.map((m) => m.id),
    fcGHz: items[0].fcGHz,
    fcPlot: Number(items[0].fcGHz.toFixed(3)),
    status: items[0].status
  }));
}

function SpectrumTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div
      className="rounded-[14px] border border-[var(--wg-line)] bg-[var(--wg-card)] px-3 py-2 text-xs text-[var(--wg-ink)] shadow-sm"
    >
      <div className="font-mono font-semibold">{item.modesText}</div>
      <div className="mt-1 font-mono text-[var(--wg-ink2)]">
        fc = {item.fcGHz.toFixed(4)} GHz · {item.status}
      </div>
    </div>
  );
}

export default function CutoffAnalysis() {
  const { analysis, analysisError, retryAnalysis } = useWaveguide();
  const [tolStr, setTolStr] = useState("1e-9");
  const [showAllBars, setShowAllBars] = useState(false);
  const [page, setPage] = useState(1);

  const relTol = Number(tolStr);

  useEffect(() => {
    setPage(1);
  }, [analysis]);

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

  const distinctGroups = useMemo(() => {
    if (!analysis) return [];
    return groupDistinctCutoffs(analysis.modes, relTol);
  }, [analysis, relTol]);

  const degenerateGroups = useMemo(
    () => distinctGroups.filter((g) => g.modeIds.length > 1),
    [distinctGroups]
  );

  const chartData = useMemo(
    () => (showAllBars ? distinctGroups : distinctGroups.slice(0, SPECTRUM_CAP)),
    [distinctGroups, showAllBars]
  );

  if (analysisError) {
    return <ErrorBoundary error={analysisError} onRetry={retryAnalysis} />;
  }

  if (!analysis) {
    return (
      <section className="wg-card p-6 text-sm text-[var(--wg-ink2)]">
        Enter valid waveguide dimensions on the Dashboard to inspect cutoff ranking.
      </section>
    );
  }

  const totalModes = analysis.modes.length;
  const totalPages = Math.max(1, Math.ceil(totalModes / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageModes = analysis.modes.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const barsMore = Math.max(0, distinctGroups.length - SPECTRUM_CAP);

  const dominantLabel = dominantModes.map((m) => m.id).join(" / ") || "—";
  const dominantFc = dominantModes[0]?.fcGHz;
  const spectrumSummary = `${totalModes} modes, ${distinctGroups.length} distinct cutoffs, ${analysis.counts.propagating} propagating at ${analysis.input.fGHz} GHz, dominant ${dominantLabel}${dominantFc !== undefined ? ` at ${dominantFc.toFixed(3)} GHz` : ""}`;

  return (
    <div className="space-y-5">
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="wg-kicker">Degenerate Groups</span>
            <label className="flex items-center gap-1.5 text-[11px] text-[var(--wg-ink2)]">
              <span>Tol</span>
              <select
                aria-label="Degeneracy relative tolerance"
                value={tolStr}
                onChange={(e) => setTolStr(e.target.value)}
                className="wg-pill border border-[var(--wg-line)] bg-[var(--wg-paper)] px-2.5 py-0.5 font-mono text-xs text-[var(--wg-ink)]"
              >
                {TOLERANCE_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {degenerateGroups.length ? (
              degenerateGroups.map((group) => (
                <span
                  key={group.id}
                  className="wg-pill border border-[var(--wg-cutoff-border)] bg-[var(--wg-cutoff-bg)] px-3 py-1 font-mono text-xs text-[var(--wg-cutoff-fg)]"
                >
                  {group.id}: {group.modeIds.join(" = ")} ({group.fcGHz.toFixed(3)} GHz)
                </span>
              ))
            ) : (
              <span className="text-xs text-[var(--wg-ink2)]">
                No degenerate pairs at relative tolerance {tolStr}.
              </span>
            )}
          </div>
        </section>
      </div>

      <section className="wg-card p-5 md:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold">Distinct Cutoff Spectrum</h2>
            <p className="text-xs text-[var(--wg-ink2)]">
              Degenerate modes grouped into one bar against operating line f = {analysis.input.fGHz.toFixed(3)} GHz
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--wg-ink2)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--wg-prop)]" /> Propagating
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--wg-cutoff)]" /> At Cutoff
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[var(--wg-evan)]" /> Evanescent
            </span>
            {barsMore > 0 ? (
              <button
                type="button"
                onClick={() => setShowAllBars((v) => !v)}
                className="wg-btn-outline px-3 py-1 text-xs"
              >
                {showAllBars ? `Show top ${SPECTRUM_CAP}` : `Show all (${distinctGroups.length}) · +${barsMore} more`}
              </button>
            ) : null}
          </div>
        </div>
        <div className="h-80 w-full" role="img" aria-label={`Distinct cutoff spectrum: ${spectrumSummary}`}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 12, right: 16, left: 0, bottom: 32 }}>
              <XAxis
                dataKey="label"
                angle={-35}
                textAnchor="end"
                height={56}
                interval={chartData.length > 20 ? 1 : 0}
                tick={{ fontSize: 10, fill: "var(--wg-ink2)" }}
              />
              <YAxis unit=" GHz" tick={{ fontSize: 11, fill: "var(--wg-ink2)" }} />
              <Tooltip content={<SpectrumTooltip />} />
              <ReferenceLine
                y={analysis.input.fGHz}
                stroke="var(--wg-ink)"
                strokeDasharray="4 4"
                label={{ value: `f = ${analysis.input.fGHz} GHz`, position: "insideTopRight", fill: "var(--wg-ink)", fontSize: 11 }}
              />
              <Bar dataKey="fcPlot" name="Cutoff fc (GHz)" radius={[8, 8, 0, 0]}>
                {chartData.map((entry) => (
                  <Cell key={entry.id} fill={STATUS_BAR_COLORS[entry.status] || "var(--wg-evan)"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 font-mono text-xs text-[var(--wg-ink2)]">{spectrumSummary}</p>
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
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--wg-line)] px-5 py-4">
          <h2 className="text-base font-semibold">Ascending Cutoff Table</h2>
          <span className="font-mono text-xs text-[var(--wg-ink2)]">{totalModes} modes</span>
        </div>
        <ModeDataTable modes={pageModes} showRank rankOffset={(safePage - 1) * PAGE_SIZE} />
        {totalPages > 1 ? (
          <div className="flex items-center justify-between border-t border-[var(--wg-line)] px-5 py-3 text-xs text-[var(--wg-ink2)]">
            <span>
              Page {safePage} of {totalPages} ({totalModes} modes)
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
    </div>
  );
}
