import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { runAnalysis } from "../services/analysisAdapter";
import { detectMatchingPresetId, findPresetById, WAVEGUIDE_PRESETS } from "../services/presets";
import { validateRawWaveguideInputs } from "../utils/uiValidation";

const DEFAULT_RAW = {
  a: "22.86",
  b: "10.16",
  f: "10.00",
  mMax: "3",
  nMax: "3"
};

const WaveguideContext = createContext(null);

export function WaveguideProvider({ children }) {
  const [searchParams] = useSearchParams();
  const presetParam = searchParams.get("preset");

  const [rawInputs, setRawInputs] = useState(() => {
    const preset = findPresetById(presetParam);
    if (preset) {
      return { a: preset.a, b: preset.b, f: preset.f, mMax: preset.mMax, nMax: preset.nMax };
    }
    return DEFAULT_RAW;
  });

  const [presetId, setPresetId] = useState(() => {
    const preset = findPresetById(presetParam);
    return preset ? preset.id : "wr90";
  });

  useEffect(() => {
    const preset = findPresetById(presetParam);
    if (preset) {
      setRawInputs({ a: preset.a, b: preset.b, f: preset.f, mMax: preset.mMax, nMax: preset.nMax });
      setPresetId(preset.id);
    }
  }, [presetParam]);

  const validation = useMemo(() => validateRawWaveguideInputs(rawInputs), [rawInputs]);
  const [debouncedParsed, setDebouncedParsed] = useState(() => validation.parsed);

  useEffect(() => {
    if (!validation.isValid || !validation.parsed) {
      setDebouncedParsed(null);
      return undefined;
    }
    const timer = window.setTimeout(() => {
      setDebouncedParsed(validation.parsed);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [validation.isValid, validation.parsed]);

  const analysis = useMemo(() => {
    if (!debouncedParsed) return null;
    return runAnalysis(debouncedParsed);
  }, [debouncedParsed]);

  const updateValue = useCallback((key, value) => {
    setRawInputs((prev) => {
      const next = { ...prev, [key]: value };
      setPresetId(detectMatchingPresetId(next.a, next.b));
      return next;
    });
  }, []);

  const applyPreset = useCallback((id) => {
    const preset = findPresetById(id);
    if (!preset) {
      setPresetId("custom");
      return;
    }
    setPresetId(preset.id);
    setRawInputs({
      a: preset.a,
      b: preset.b,
      f: preset.f,
      mMax: preset.mMax,
      nMax: preset.nMax
    });
  }, []);

  const applyCustomConfig = useCallback((nextConfig) => {
    setRawInputs((prev) => {
      const merged = { ...prev, ...nextConfig };
      setPresetId(detectMatchingPresetId(merged.a, merged.b));
      return merged;
    });
  }, []);

  const swapDimensions = useCallback(() => {
    setRawInputs((prev) => {
      const next = { ...prev, a: prev.b, b: prev.a };
      setPresetId(detectMatchingPresetId(next.a, next.b));
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      rawInputs,
      presetId,
      presets: WAVEGUIDE_PRESETS,
      validation,
      analysis,
      updateValue,
      applyPreset,
      applyCustomConfig,
      swapDimensions
    }),
    [rawInputs, presetId, validation, analysis, updateValue, applyPreset, applyCustomConfig, swapDimensions]
  );

  return <WaveguideContext.Provider value={value}>{children}</WaveguideContext.Provider>;
}

export function useWaveguide() {
  const ctx = useContext(WaveguideContext);
  if (!ctx) {
    throw new Error("useWaveguide must be used within WaveguideProvider");
  }
  return ctx;
}
