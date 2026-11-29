import React from "react";
import { ArrowLeftRight, RotateCcw } from "lucide-react";
import { useWaveguide } from "../../context/WaveguideContext";
import { WAVEGUIDE_PRESETS } from "../../services/presets";

export default function WaveguideInputForm({
  values: propValues,
  onChange: propOnChange,
  presetId: propPresetId,
  onPresetChange: propOnPresetChange,
  validation: propValidation,
  onSwap: propOnSwap,
  onReset: propOnReset
}) {
  const ctx = useWaveguideSafe();
  const values = propValues ?? ctx?.rawInputs ?? { a: "22.86", b: "10.16", f: "10.00", mMax: "3", nMax: "3" };
  const onChange = propOnChange ?? ctx?.updateValue ?? (() => {});
  const presetId = propPresetId ?? ctx?.presetId ?? "custom";
  const onPresetChange = propOnPresetChange ?? ctx?.applyPreset ?? (() => {});
  const validation = propValidation ?? ctx?.validation ?? { isValid: true, canSwap: false, errors: {} };
  const onSwap = propOnSwap ?? ctx?.swapDimensions ?? (() => {});
  const onReset = propOnReset ?? ctx?.resetInputs ?? (() => onPresetChange("wr90"));

  const activePreset = WAVEGUIDE_PRESETS.find((p) => p.id === presetId);
  const presetBadge = activePreset ? `${activePreset.label} · ${activePreset.band}` : "Custom geometry";

  const fields = [
    { key: "a", label: "Broad wall a", unit: "mm", step: "0.01" },
    { key: "b", label: "Narrow wall b", unit: "mm", step: "0.01" },
    { key: "f", label: "Frequency f", unit: "GHz", step: "0.01" },
    { key: "mMax", label: "Max m index", unit: "", step: "1", min: "0", max: "20", hint: "0–20" },
    { key: "nMax", label: "Max n index", unit: "", step: "1", min: "0", max: "20", hint: "0–20" }
  ];

  return (
    <section className="wg-card p-5 md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight">Waveguide Configuration</h2>
          <p className="text-xs text-[var(--wg-ink2)]">Air-filled rectangular guide · SI conversion at engine boundary</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="wg-pill border border-[var(--wg-line)] px-3 py-1 font-mono text-xs text-[var(--wg-ink2)]">
            {presetBadge}
          </span>
          <button
            type="button"
            onClick={onReset}
            className="wg-btn-outline px-3 py-1 text-xs"
            title="Reset to WR-90 defaults"
          >
            <RotateCcw size={13} aria-hidden="true" />
            Reset
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5" role="group" aria-label="Waveguide presets">
        {WAVEGUIDE_PRESETS.map((preset) => {
          const active = presetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              aria-pressed={active}
              onClick={() => onPresetChange(preset.id)}
              className={`wg-pill border px-3 py-1 text-xs font-medium transition-colors ${
                active
                  ? "border-transparent bg-[var(--wg-ink)] text-[var(--wg-paper)]"
                  : "border-[var(--wg-line)] text-[var(--wg-ink2)] hover:border-[var(--wg-ink)] hover:text-[var(--wg-ink)]"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {fields.map(({ key, label, unit, step, min, max, hint }) => {
          const errorMsg = validation.errors?.[key];
          const inputId = `wg-input-${key}`;
          const hintId = hint ? `wg-hint-${key}` : undefined;
          const errorId = errorMsg ? `wg-err-${key}` : undefined;
          const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

          return (
            <div key={key} className="block text-xs font-medium text-[var(--wg-ink2)]">
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor={inputId}>{label}</label>
                {hint ? (
                  <span id={hintId} className="font-mono text-[11px] text-[var(--wg-ink2)]">
                    {hint}
                  </span>
                ) : null}
              </div>
              <span className="relative mt-1.5 flex items-center">
                <input
                  id={inputId}
                  className={`wg-field ${unit ? "pr-12" : ""}`}
                  type="number"
                  step={step}
                  min={min}
                  max={max}
                  value={values[key]}
                  aria-invalid={Boolean(errorMsg)}
                  aria-describedby={describedBy}
                  onChange={(event) => onChange(key, event.target.value)}
                />
                {unit ? (
                  <span className="pointer-events-none absolute right-3 font-mono text-xs text-[var(--wg-ink2)]">
                    {unit}
                  </span>
                ) : null}
              </span>
              {errorMsg ? (
                <span id={errorId} className="mt-1 block text-xs text-[var(--wg-evan-fg)]">
                  {errorMsg}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>

      {validation.errors?.dimensions || validation.errors?.indices ? (
        <div
          role="alert"
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--wg-evan-border)] bg-[var(--wg-evan-bg)] px-4 py-3 text-xs text-[var(--wg-evan-fg)]"
        >
          <span>{validation.errors.dimensions || validation.errors.indices}</span>
          {validation.canSwap ? (
            <button type="button" onClick={onSwap} className="wg-btn-primary text-xs">
              <ArrowLeftRight size={14} aria-hidden="true" />
              Swap a and b
            </button>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function useWaveguideSafe() {
  try {
    return useWaveguide();
  } catch {
    return null;
  }
}
