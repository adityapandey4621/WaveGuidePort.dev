import React, { useMemo } from "react";
import { Radio } from "lucide-react";
import { useWaveguide } from "../context/WaveguideContext";
import SampleDataBanner from "../components/common/SampleDataBanner";
import WaveguideInputForm from "../components/forms/WaveguideInputForm";
import MetricCard from "../components/common/MetricCard";
import ModeDataTable from "../components/tables/ModeDataTable";
import ModeLabel from "../components/common/ModeLabel";
import { formatFreqGHz } from "../utils/formatters";

export default function Dashboard() {
  const { analysis, validation } = useWaveguide();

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

  const dominantDisplay = dominantModes.length ? (
    <span className="inline-flex flex-wrap items-baseline gap-2">
      {dominantModes.map((mode, idx) => (
        <React.Fragment key={mode.id}>
          {idx > 0 ? <span className="text-sm font-normal text-[var(--wg-ink2)]">/</span> : null}
          <ModeLabel mode={mode} />
        </React.Fragment>
      ))}
    </span>
  ) : (
    "—"
  );

  const dominantFc = dominantModes[0]?.fcGHz ?? null;
  const band = analysis?.singleModeBand;
  const bandText =
    band && band.lowGHz !== null && band.highGHz !== null
      ? Math.abs(band.highGHz - band.lowGHz) < 1e-4
        ? "0 GHz (degenerate)"
        : `${band.lowGHz.toFixed(3)} – ${band.highGHz.toFixed(3)}`
      : "—";

  return (
    <div className="space-y-5">
      <SampleDataBanner show={Boolean(analysis?.isMock)} />
      <WaveguideInputForm />

      <div aria-live="polite" className="space-y-5">
        {!validation.isValid || !analysis ? (
          <section className="wg-card p-6 text-sm text-[var(--wg-ink2)]">
            Fix the input validation errors above to run mode generation and cutoff analysis.
          </section>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              <MetricCard
                label="Dominant Mode"
                value={dominantDisplay}
                accent="text-[var(--wg-accent-fg)]"
                note={dominantModes.length > 1 ? "Degenerate lowest cutoff tie" : "Lowest nonzero cutoff"}
              />
              <MetricCard
                label="Dominant Cutoff"
                value={dominantFc !== null ? dominantFc.toFixed(3) : "—"}
                unit="GHz"
                note="First propagating threshold"
              />
              <MetricCard
                label="Propagating"
                value={`${analysis.counts.propagating} of ${analysis.counts.total}`}
                accent={analysis.counts.propagating > 0 ? "text-[var(--wg-prop-fg)]" : "text-[var(--wg-evan-fg)]"}
                note="Active propagating modes"
              />
              <MetricCard
                label="Operating Frequency"
                value={analysis.input.fGHz.toFixed(3)}
                unit="GHz"
                note={`${analysis.input.aMm} × ${analysis.input.bMm} mm`}
              />
              <MetricCard
                label="Single-Mode Band"
                value={bandText}
                unit={band && band.highGHz > band.lowGHz + 1e-4 ? "GHz" : ""}
                note="Between fc₁ and fc₂"
              />
            </div>

            <section className="wg-card flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-xs">
              <span className="wg-kicker">Status distribution</span>
              <div className="flex flex-wrap items-center gap-3 font-mono">
                <span className="rounded-full border border-[var(--wg-prop-border)] bg-[var(--wg-prop-bg)] px-3 py-1 text-[var(--wg-prop-fg)]">
                  Propagating: {analysis.counts.propagating}
                </span>
                <span className="rounded-full border border-[var(--wg-cutoff-border)] bg-[var(--wg-cutoff-bg)] px-3 py-1 text-[var(--wg-cutoff-fg)]">
                  At Cutoff: {analysis.counts.atCutoff}
                </span>
                <span className="rounded-full border border-[var(--wg-evan-border)] bg-[var(--wg-evan-bg)] px-3 py-1 text-[var(--wg-evan-fg)]">
                  Evanescent: {analysis.counts.evanescent}
                </span>
                <span className="rounded-full border border-[var(--wg-line)] px-3 py-1 text-[var(--wg-ink2)]">
                  Total: {analysis.counts.total}
                </span>
              </div>
            </section>

            {analysis.counts.propagating === 0 ? (
              <section
                role="status"
                className="wg-card flex items-start gap-3 border-[var(--wg-evan-border)] bg-[var(--wg-evan-bg)] p-5 text-sm"
              >
                <Radio size={18} className="mt-0.5 shrink-0 text-[var(--wg-evan-fg)]" aria-hidden="true" />
                <div>
                  <div className="font-semibold text-[var(--wg-evan-fg)]">No propagating mode</div>
                  <p className="mt-1 text-[var(--wg-ink2)]">
                    Operating frequency {formatFreqGHz(analysis.input.fGHz)} is below or at the dominant cutoff (
                    {dominantFc !== null ? formatFreqGHz(dominantFc) : "N/A"}). Increase f above dominant cutoff to
                    support propagation.
                  </p>
                </div>
              </section>
            ) : null}

            <section className="wg-card overflow-hidden">
              <div className="flex items-center justify-between border-b border-[var(--wg-line)] px-5 py-4">
                <div>
                  <h2 className="text-base font-semibold">First Five Ranked Modes</h2>
                  <p className="text-xs text-[var(--wg-ink2)]">Ascending cutoff order</p>
                </div>
                <span className="font-mono text-xs text-[var(--wg-ink2)]">
                  Top {firstFiveModes.length} of {analysis.counts.total}
                </span>
              </div>
              <ModeDataTable modes={firstFiveModes} showRank />
            </section>
          </>
        )}
      </div>
    </div>
  );
}
