import React, { useMemo } from "react";
import { Radio } from "lucide-react";
import { useWaveguide } from "../context/WaveguideContext";
import { findPresetById } from "../services/presets";
import ErrorBoundary from "../components/common/ErrorBoundary";
import WaveguideInputForm from "../components/forms/WaveguideInputForm";
import MetricCard from "../components/common/MetricCard";
import ModeDataTable from "../components/tables/ModeDataTable";
import ModeLabel from "../components/common/ModeLabel";
import { formatFreqGHz } from "../utils/formatters";

export default function Dashboard() {
  const { analysis, analysisError, retryAnalysis, validation, presetId } = useWaveguide();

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
  const isDegenerateDominant = dominantModes.length > 1;
  const dominantIds = dominantModes.map((m) => m.id);
  const dominantPairLabel =
    dominantIds.length === 2 && dominantIds.includes("TE10") && dominantIds.includes("TE01")
      ? "TE10 / TE01"
      : dominantIds.join(" / ");
  const hasSingleModeBand =
    !isDegenerateDominant && band && band.lowGHz !== null && band.highGHz !== null && band.highGHz > band.lowGHz + 1e-4;
  const bandText = isDegenerateDominant
    ? `None (${dominantPairLabel} degenerate)`
    : hasSingleModeBand
      ? `${band.lowGHz.toFixed(3)} – ${band.highGHz.toFixed(3)}`
      : "—";

  const activePreset = findPresetById(presetId);
  const operatingBandHint = isDegenerateDominant
    ? `Single-mode band: None (${dominantPairLabel} share cutoff ${dominantFc !== null ? dominantFc.toFixed(3) : "—"} GHz).`
    : hasSingleModeBand
      ? activePreset?.recBand
        ? `Single-mode band ${band.lowGHz.toFixed(3)}–${band.highGHz.toFixed(3)} GHz; recommended ${activePreset.recBand}.`
        : `Single-mode band ${band.lowGHz.toFixed(3)}–${band.highGHz.toFixed(3)} GHz; recommended ${(1.25 * band.lowGHz).toFixed(2)}–${Math.min(0.95 * band.highGHz, 1.89 * band.lowGHz).toFixed(2)} GHz.`
      : "";

  return (
    <div className="space-y-5">
      <WaveguideInputForm />

      <div aria-live="polite" className="space-y-5">
        {analysisError ? (
          <ErrorBoundary error={analysisError} onRetry={retryAnalysis} />
        ) : !validation.isValid || !analysis ? (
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
                unit={hasSingleModeBand ? "GHz" : ""}
                note="Between fc₁ and fc₂"
              />
            </div>

            {operatingBandHint ? (
              <p className="px-1 font-mono text-xs text-[var(--wg-ink2)]">{operatingBandHint}</p>
            ) : null}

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
