import { analyzeWaveguide } from "../engine/analysisEngine";
import { findModeByLabel } from "../algorithms/modeSearch";
import { findModesBelowFrequency, findModesInCutoffRange } from "../algorithms/frequencyFilter";
import { mergeSort } from "../algorithms/mergeSort";
import { buildMockAnalysis } from "./mockAnalysis";

function isNotImplementedError(error) {
  return String(error?.message || "").toLowerCase().includes("not implemented");
}

function fallbackMergeSort(values, compare) {
  if (values.length < 2) return values.slice();
  const mid = Math.floor(values.length / 2);
  const left = fallbackMergeSort(values.slice(0, mid), compare);
  const right = fallbackMergeSort(values.slice(mid), compare);
  const out = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (compare(left[i], right[j]) <= 0) {
      out.push(left[i]);
      i += 1;
    } else {
      out.push(right[j]);
      j += 1;
    }
  }
  while (i < left.length) {
    out.push(left[i]);
    i += 1;
  }
  while (j < right.length) {
    out.push(right[j]);
    j += 1;
  }
  return out;
}

function normalizeLabel(label) {
  return String(label || "").replace(/[\s_]+/g, "").toUpperCase();
}

/**
 * Run waveguide analysis through the Phase-2 engine when connected, else fall back to mock data.
 * @param {{aMm:number,bMm:number,fGHz:number,mMax:number,nMax:number}} input
 */
export function runAnalysis(input) {
  try {
    const result = analyzeWaveguide(input);
    return {
      ...result,
      isMock: Boolean(result?.isMock)
    };
  } catch (error) {
    if (isNotImplementedError(error)) {
      return buildMockAnalysis(input);
    }
    throw error;
  }
}

/**
 * Sort mode records using the repository mergeSort (with mergeSort fallback if Phase 3 is pending).
 */
export function sortModes(modes, compare) {
  try {
    return mergeSort(modes, compare);
  } catch (error) {
    if (isNotImplementedError(error)) {
      return fallbackMergeSort(modes, compare);
    }
    throw error;
  }
}

/**
 * Exact normalized mode search ("te 10", "TM_11" -> "TE10", "TM11").
 */
export function searchMode(analysis, label) {
  if (!analysis || !Array.isArray(analysis.modes)) return null;
  const normalized = normalizeLabel(label);
  if (!normalized) return null;

  if (!analysis.isMock) {
    try {
      const index = analysis.modeIndex instanceof Map
        ? analysis.modeIndex
        : new Map(analysis.modes.map((m) => [normalizeLabel(m.id), m]));
      return findModeByLabel(index, normalized);
    } catch (error) {
      if (!isNotImplementedError(error)) throw error;
    }
  }

  const map = new Map();
  for (let i = 0; i < analysis.modes.length; i += 1) {
    const mode = analysis.modes[i];
    map.set(normalizeLabel(mode.id), mode);
  }
  return map.get(normalized) ?? null;
}

/**
 * Strict below-frequency cutoff query (fcGHz < fGHz).
 */
export function modesBelow(analysis, fGHz) {
  if (!analysis || !Array.isArray(analysis.modes) || !Number.isFinite(fGHz)) return [];
  const modes = analysis.modes;
  const fHz = fGHz * 1e9;

  if (!analysis.isMock) {
    try {
      return findModesBelowFrequency(modes, fHz);
    } catch (error) {
      if (!isNotImplementedError(error)) throw error;
    }
  }

  // Binary search upper bound for strict fcGHz < fGHz
  let lo = 0;
  let hi = modes.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (modes[mid].fcGHz < fGHz - 1e-12) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return modes.slice(0, lo);
}

/**
 * Inclusive cutoff range query [minGHz, maxGHz].
 */
export function modesInRange(analysis, minGHz, maxGHz) {
  if (!analysis || !Array.isArray(analysis.modes)) return [];
  if (!Number.isFinite(minGHz) || !Number.isFinite(maxGHz) || minGHz > maxGHz) return [];
  const modes = analysis.modes;

  if (!analysis.isMock) {
    try {
      return findModesInCutoffRange(modes, minGHz * 1e9, maxGHz * 1e9);
    } catch (error) {
      if (!isNotImplementedError(error)) throw error;
    }
  }

  let lo = 0;
  let hi = modes.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (modes[mid].fcGHz < minGHz - 1e-12) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  const start = lo;

  lo = start;
  hi = modes.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (modes[mid].fcGHz <= maxGHz + 1e-12) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return modes.slice(start, lo);
}
