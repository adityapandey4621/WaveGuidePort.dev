import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useWaveguide } from "../context/WaveguideContext";
import ErrorBoundary from "../components/common/ErrorBoundary";
import ModeLabel from "../components/common/ModeLabel";
import FieldPattern from "../visualizations/FieldPattern";

const LazyWaveguide3D = React.lazy(() => import("../visualizations/Waveguide3D"));

export default function Visualizations() {
  const { analysis, analysisError, retryAnalysis } = useWaveguide();
  const [selectedId, setSelectedId] = useState("");
  const [show3D, setShow3D] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return undefined;
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);

  const modes = analysis?.modes || [];
  const selectedMode = useMemo(() => {
    if (!modes.length) return null;
    return modes.find((m) => m.id === selectedId) || modes[0];
  }, [modes, selectedId]);

  const topModes = useMemo(() => {
    if (!analysis) return [];
    const set = new Set(analysis.topFive);
    return analysis.modes.filter((m) => set.has(m.id));
  }, [analysis]);

  if (analysisError) {
    return <ErrorBoundary error={analysisError} onRetry={retryAnalysis} />;
  }

  if (!analysis) {
    return (
      <section className="wg-card p-6 text-sm text-[var(--wg-ink2)]">
        Enter valid waveguide dimensions on the Dashboard to render transverse field visualizations.
      </section>
    );
  }

  return (
    <div className="space-y-5">

      <section className="wg-card p-5 md:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--wg-line)] pb-4">
          <div>
            <h1 className="text-lg font-semibold">2D Electromagnetic Field &amp; Propagation Animator</h1>
            <p className="text-xs text-[var(--wg-ink2)]">
              Live cross-sectional field distribution and port-to-port propagation for {analysis.input.aMm} × {analysis.input.bMm} mm
            </p>
          </div>

          <label className="flex items-center gap-2 text-xs text-[var(--wg-ink2)]">
            <span>Active Mode</span>
            <select
              aria-label="Select mode for field visualization"
              value={selectedMode?.id || ""}
              onChange={(e) => setSelectedId(e.target.value)}
              className="wg-pill border border-[var(--wg-line)] bg-[var(--wg-paper)] px-3.5 py-1.5 font-mono text-xs text-[var(--wg-ink)]"
            >
              {modes.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.id} ({m.fcGHz.toFixed(2)} GHz · {m.status})
                </option>
              ))}
            </select>
          </label>
        </div>

        {topModes.length > 0 ? (
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="wg-kicker">Top Modes:</span>
            {topModes.map((m) => {
              const active = selectedMode?.id === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedId(m.id)}
                  className={`wg-pill border px-3 py-1 text-xs transition ${
                    active
                      ? "border-transparent bg-[var(--wg-ink)] text-[var(--wg-paper)]"
                      : "border-[var(--wg-line)] text-[var(--wg-ink2)] hover:text-[var(--wg-ink)]"
                  }`}
                >
                  <ModeLabel mode={m} />
                </button>
              );
            })}
          </div>
        ) : null}

        <FieldPattern
          mode={selectedMode}
          inputs={analysis.input}
          aMm={analysis.input.aMm}
          bMm={analysis.input.bMm}
          fGHz={analysis.input.fGHz}
          reducedMotion={reducedMotion}
        />
        <p className="mt-3 font-mono text-[11px] text-[var(--wg-ink2)]">
          {selectedMode?.type === "TE"
            ? "TE: Ex ∝ (n/b)cos(mπx/a)sin(nπy/b), Ey ∝ −(m/a)sin(mπx/a)cos(nπy/b)"
            : "TM: Ex ∝ (m/a)cos(mπx/a)sin(nπy/b), Ey ∝ (n/b)sin(mπx/a)cos(nπy/b)"}
        </p>
      </section>

      <section className="wg-card p-5 md:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold">3D Waveguide Envelope</h2>
            <p className="text-xs text-[var(--wg-ink2)]">
              {reducedMotion ? "Static orientation (reduced motion active)" : "Interactive Three.js preview"}
            </p>
          </div>
          <button type="button" onClick={() => setShow3D((v) => !v)} className="wg-btn-outline text-xs">
            {show3D ? "Hide 3D view" : "Load 3D view"}
          </button>
        </div>

        {show3D ? (
          <Suspense
            fallback={
              <div className="grid h-72 place-items-center rounded-2xl border border-[var(--wg-line)] text-xs text-[var(--wg-ink2)]">
                Loading 3D waveguide geometry…
              </div>
            }
          >
            <LazyWaveguide3D
              aMm={analysis.input.aMm}
              bMm={analysis.input.bMm}
              modeId={selectedMode?.id}
              mode={selectedMode}
              reducedMotion={reducedMotion}
            />
          </Suspense>
        ) : (
          <div className="grid h-56 place-items-center rounded-2xl border border-dashed border-[var(--wg-line)] p-6 text-center text-xs text-[var(--wg-ink2)]">
            <div>
              <p className="font-medium text-[var(--wg-ink)]">3D geometry loads on demand</p>
              <p className="mt-1">
                Proportions: {analysis.input.aMm} mm × {analysis.input.bMm} mm. Click &ldquo;Load 3D view&rdquo; to
                mount the WebGL viewport.
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
