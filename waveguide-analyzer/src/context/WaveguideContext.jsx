import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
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

function roundToTenth(val) {
  return (Math.round(val * 10) / 10).toFixed(1);
}

function resolveInitialFromParams(searchParams) {
  const hasExplicit = ["a", "b", "f", "m", "n"].some((k) => searchParams.has(k));
  if (hasExplicit) {
    const candidate = {
      a: searchParams.get("a") ?? DEFAULT_RAW.a,
      b: searchParams.get("b") ?? DEFAULT_RAW.b,
      f: searchParams.get("f") ?? DEFAULT_RAW.f,
      mMax: searchParams.get("m") ?? DEFAULT_RAW.mMax,
      nMax: searchParams.get("n") ?? DEFAULT_RAW.nMax
    };
    const check = validateRawWaveguideInputs(candidate);
    if (check.isValid) {
      return {
        raw: candidate,
        presetId: detectMatchingPresetId(candidate.a, candidate.b)
      };
    }
  }
  const preset = findPresetById(searchParams.get("preset"));
  if (preset) {
    return {
      raw: { a: preset.a, b: preset.b, f: preset.f, mMax: preset.mMax, nMax: preset.nMax },
      presetId: preset.id
    };
  }
  return { raw: DEFAULT_RAW, presetId: "wr90" };
}

export function WaveguideProvider({ children }) {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const presetParam = searchParams.get("preset");

  const initial = useMemo(() => resolveInitialFromParams(searchParams), []);
  const [rawInputs, setRawInputs] = useState(initial.raw);
  const [presetId, setPresetId] = useState(initial.presetId);
  const [retryCount, setRetryCount] = useState(0);
  const lastPresetRef = useRef(presetParam);

  useEffect(() => {
    if (presetParam === lastPresetRef.current) return;
    lastPresetRef.current = presetParam;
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

  useEffect(() => {
    if (typeof window === "undefined" || !location.pathname.startsWith("/app")) return;
    if (!validation.isValid) return;
    const params = new URLSearchParams(window.location.search);
    params.delete("preset");
    params.set("a", rawInputs.a);
    params.set("b", rawInputs.b);
    params.set("f", rawInputs.f);
    params.set("m", rawInputs.mMax);
    params.set("n", rawInputs.nMax);
    const nextSearch = params.toString();
    const nextUrl = `${location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash || ""}`;
    try {
      window.history.replaceState(null, "", nextUrl);
    } catch {
      // Ignore history restrictions
    }
  }, [location.pathname, rawInputs, validation.isValid]);

  const { analysis, analysisError } = useMemo(() => {
    if (!debouncedParsed) return { analysis: null, analysisError: null };
    try {
      return { analysis: runAnalysis(debouncedParsed), analysisError: null };
    } catch (error) {
      return {
        analysis: null,
        analysisError: error instanceof Error ? error : new Error(String(error || "Waveguide analysis failed"))
      };
    }
  }, [debouncedParsed, retryCount]);

  const dominantFcGHz = analysis?.modes?.[0]?.fcGHz ?? null;
  const [searchQueries, setSearchQueries] = useState(() => ({
    exact: "TE10",
    below: String(analysis?.input?.fGHz ?? initial.raw.f),
    belowTouched: false,
    rangeMin: dominantFcGHz !== null ? roundToTenth(dominantFcGHz) : "6.6",
    rangeMax: dominantFcGHz !== null ? roundToTenth(2 * dominantFcGHz) : "13.1"
  }));

  useEffect(() => {
    if (analysis?.input?.fGHz === undefined) return;
    setSearchQueries((prev) =>
      prev.belowTouched ? prev : { ...prev, below: String(analysis.input.fGHz) }
    );
  }, [analysis?.input?.fGHz]);

  const geometryKey = analysis
    ? `${analysis.input.aMm}:${analysis.input.bMm}:${analysis.input.mMax}:${analysis.input.nMax}`
    : "";
  const lastGeometryRef = useRef(geometryKey);

  useEffect(() => {
    if (!geometryKey || dominantFcGHz === null) return;
    if (geometryKey === lastGeometryRef.current) return;
    lastGeometryRef.current = geometryKey;
    setSearchQueries((prev) => ({
      ...prev,
      rangeMin: roundToTenth(dominantFcGHz),
      rangeMax: roundToTenth(2 * dominantFcGHz)
    }));
  }, [geometryKey, dominantFcGHz]);

  const updateSearchQuery = useCallback((key, value) => {
    setSearchQueries((prev) => {
      if (key === "below") {
        return { ...prev, below: value, belowTouched: true };
      }
      return { ...prev, [key]: value };
    });
  }, []);

  const retryAnalysis = useCallback(() => {
    setRetryCount((c) => c + 1);
  }, []);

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

  const resetInputs = useCallback(() => {
    setPresetId("wr90");
    setRawInputs(DEFAULT_RAW);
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
      analysisError,
      retryAnalysis,
      searchQueries,
      updateSearchQuery,
      updateValue,
      applyPreset,
      resetInputs,
      applyCustomConfig,
      swapDimensions
    }),
    [
      rawInputs,
      presetId,
      validation,
      analysis,
      analysisError,
      retryAnalysis,
      searchQueries,
      updateSearchQuery,
      updateValue,
      applyPreset,
      resetInputs,
      applyCustomConfig,
      swapDimensions
    ]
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
