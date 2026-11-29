# DSA Implementation Specification

## Mode Record

| Field | Meaning |
|---|---|
| `id` | Canonical label, such as `TE10` or `TM11` |
| `type` | `TE` or `TM` |
| `m, n` | Non-negative integer mode indices (`(0,0)` excluded for TE; `m, n ≥ 1` for TM) |
| `fcHz, fcGHz, kc` | Cutoff frequency (Hz / GHz) and transverse wavenumber (rad/m) |
| `status, beta, alpha, vp, vg, zTE, zTM` | Propagation regime (`Propagating`, `At Cutoff`, `Evanescent`) and physical parameters |
| `isDominant` | True for the mode(s) tied at the lowest nonzero cutoff frequency (e.g. `TE10` on WR-90; `TE10` and `TE01` on square `40×40` guides) |
| `isDegenerate, degeneracyGroupId` | Relative numerical-cutoff equivalence group identifier |

## Duplicate Prevention (`src/algorithms/duplicatePrevention.js`)
Mode generation uses a `Set` keyed by `TE:${m}:${n}` or `TM:${m}:${n}` in `O(1)` expected time (`O(M·N)` overall), verified in `tests/engine/modeGenerator.test.js`.

## Merge Sort (`src/algorithms/mergeSort.js`)
Sorting is implemented recursively without calling `Array.prototype.sort()`. Each merge step splits into left/right subarrays and compares by `(fcHz, m, n, type)` with `O(N log N)` worst-case time, `O(N)` auxiliary space, and stability on ties (`T(N) = 2T(N/2) + O(N)`), verified in `tests/algorithms/mergeSort.test.js`.

## Binary Search (`src/algorithms/binarySearch.js`, `src/algorithms/frequencyFilter.js`)
- `findModesBelowFrequency(sortedModes, fHz)` enforces strict `fcHz < fHz` via manual `lowerBound` binary search in `O(log N)` + slice, powering `ModeExplorer` and `PropagationAnalysis` frequency probes.
- `findModesInCutoffRange(sortedModes, minHz, maxHz)` runs manual `lowerBound` and `upperBound` searches in `O(log N + K)` time, verified in `tests/algorithms/binarySearchAndFilters.test.js`.

## Map Lookup (`src/algorithms/modeSearch.js`, `src/services/analysisAdapter.js`)
User input queries (including Unicode subscripts like `TE₁₀`, underscores, spaces, and commas like `TM 1,1`) are normalized (`normalizeModeLabel` / `normalizeLabel`) and resolved against a `Map` in `O(1)` average time; missing modes produce specific explanations (e.g. `TM10` boundary vs index overflow) in `explainMissingMode`.

## Linear Extrema & Traceability
Propagating counts and all tied highest-`vp` / lowest-`vg` extrema traverse the array once in `O(N)` time. UI consumption in `CutoffAnalysis`, `ModeExplorer`, `PropagationAnalysis`, and `Report` is covered by `tests/integration/analysisPages.test.jsx` and `tests/integration/reportPage.test.jsx`.
