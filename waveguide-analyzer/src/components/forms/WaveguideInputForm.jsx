import React from "react";
import { ArrowLeftRight } from "lucide-react";
import { useWaveguide } from "../../context/WaveguideContext";
import { WAVEGUIDE_PRESETS } from "../../services/presets";

export default function WaveguideInputForm({
  values: propValues,
  onChange: propOnChange,
  presetId: propPresetId,
  onPresetChange: propOnPresetChange,
  validation: propValidation,
  onSwap: propOnSwap
}) {
  const ctx = useWaveguideSafe();
  const values = propValues ?? ctx?.rawInputs ?? { a: "22.86", b: "10.16", f: "10.00", mMax: "3", nMax: "3" };
  const onChange = propOnChange ?? ctx?.updateValue ?? (() => {});
  const presetId = propPresetId ?? ctx?.presetId ?? "custom";
  const onPresetChange = propOnPresetChange ?? ctx?.applyPreset ?? (() => {});
  const validation = propValidation ?? ctx?.validation ?? { isValid: true, canSwap: false, errors: {} };
  const onSwap = propOnSwap ?? ctx?.swapDimensions ?? (() => {});

  const activePreset = WAVEGUIDE_PRESETS.find((p) => p.id === presetId);
  const presetBadge = activePreset ? `${activePreset.label} · ${activePreset.band}` : "Custom geometry";

  const fields = [
    ["a", "Broad wall a", "mm", "0.01", "any"],
    ["b", "Narrow wall b", "mm", "0.01", "any"],
    ["f", "Frequency f", "GHz", "0.01", "any"],
    ["mMax", "Max m index", "", "1", "0"],
    ["nMax", "Max n index", "", "1", "0"]
  ];

  return (
    <section className="wg-card p-5 md:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold tracking-tight">Waveguide Configuration</h2>
          <p className="text-xs text-[var(--wg-ink2)]">Air-filled rectangular guide · SI conversion at engine boundary</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="wg-preset-select">
            Waveguide preset
          </label>
          <select
            id="wg-preset-select"
            aria-label="Waveguide preset"
            value={presetId}
            onChange={(e) => onPresetChange(e.target.value)}
            className="wg-pill border border-[var(--wg-line)] bg-[var(--wg-paper)] px-3.5 py-1.5 font-mono text-xs font-medium text-[var(--wg-ink)]"
          >
            {WAVEGUIDE_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label} ({preset.a}×{preset.b} mm)
              </option>
            ))}
            <option value="custom">Custom geometry</option>
          </select>
          <span className="wg-pill border border-[var(--wg-line)] px-3 py-1 font-mono text-xs text-[var(--wg-ink2)]">
            {presetBadge}
          </span>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {WAVEGUIDE_PRESETS.map((preset) => {
          const active = presetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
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
        {fields.map(([key, label, unit, step, min]) => {
          const errorMsg = validation.errors?.[key];
          return (
            <label key={key} className="block text-xs font-medium text-[var(--wg-ink2)]">
              <span>{label}</span>
              <span className="relative mt-1.5 flex items-center">
                <input
                  className={`wg-field ${unit ? "pr-12" : ""}`}
                  type="number"
                  step={step}
                  min={min}
                  value={values[key]}
                  aria-invalid={Boolean(errorMsg)}
                  onChange={(event) => onChange(key, event.target.value)}
                />
                {unit ? (
                  <span className="pointer-events-none absolute right-3 font-mono text-xs text-[var(--wg-ink2)]">
                    {unit}
                  </span>
                ) : null}
              </span>
              {errorMsg ? (
                <span className="mt-1 block text-xs text-[var(--wg-evan-fg)]">{errorMsg}</span>
              ) : null}
            </label>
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
              <ArrowLeftRight size={14} />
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
