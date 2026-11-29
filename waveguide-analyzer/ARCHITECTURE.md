# Architecture

## Layers
1. **Presentation:** Lazy-loaded React pages (`src/pages/*`, `src/landing/*`) wrapped in `AppLayout` with skip-to-content navigation, `ErrorBoundary`, focus-trapped mobile drawer, and memoized tables/visualizations.
2. **State:** `WaveguideContext` (`src/context/WaveguideContext.jsx`) manages raw form inputs, URL query synchronization (`replaceState`), preset detection, shared Mode Explorer search queries, `analysisError` + `retryAnalysis`, and derived analysis state; `ThemeContext` persists light/dark mode (`wg-theme`) before first paint.
3. **Adapter & Validation:** `src/services/analysisAdapter.js`, `src/utils/validators.js`, and `src/utils/uiValidation.js` enforce boundary checks (`a ≥ b > 0`, `f > 0`, integer bounds `0..20`) and convert units to SI meters/Hz.
4. **Physics Engine (Framework-Agnostic):** `src/engine/*` computes mode generation, cutoff wavenumber `kc` and frequency `fc`, degeneracy groups, and propagation quantities (`β`, `α`, `vp`, `vg`, `Z_TE`, `Z_TM`).
5. **Custom DSA (Framework-Agnostic):** `src/algorithms/*` implements recursive Merge Sort (`O(N log N)`), manual lower/upper-bound binary search (`O(log N)`), `Set` deduplication (`O(1)`), and normalized `Map` indexing (`O(1)` avg).
6. **Visualization:** Recharts (`CutoffAnalysis`, `FrequencyCharts`), 2D canvas field animator (`FieldPattern.jsx`), Theory mode thumbnails (`Theory.jsx`), and on-demand Three.js WebGL preview (`Waveguide3D.jsx`), all honoring `prefers-reduced-motion`.

## Unidirectional Flow
`Inputs -> Validators -> ModeGenerator + Set -> CutoffCalculator -> MergeSort -> PropagationCalculator -> Map / BinarySearch Indexes -> WaveguideContext -> React UI`

The engine and DSA layers (`src/engine/*`, `src/algorithms/*`) must remain completely framework-agnostic with zero React/DOM imports.

## Traceability Matrix
| Task | Layer / Page | Core Modules | Test Suite |
|---|---|---|---|
| A | Form & Output TE/TM Lists (`Dashboard`, `Report`) | `validators.js`, `modeGenerator.js`, `duplicatePrevention.js` | `validators.test.js`, `modeGenerator.test.js` |
| B | Cutoff Spectrum & Ranking (`CutoffAnalysis`, `Dashboard`) | `cutoffCalculator.js`, `mergeSort.js` | `cutoffCalculator.test.js`, `mergeSort.test.js` |
| C | Propagation Table, Extrema & Dispersion Sweep (`PropagationAnalysis`) | `propagationCalculator.js`, `analysisEngine.js` | `propagationCalculator.test.js`, `analysisEngine.test.js` |
| D | Normalized Exact, Below-f & Range Search (`ModeExplorer`, `Report`) | `modeSearch.js`, `binarySearch.js`, `frequencyFilter.js` | `binarySearchAndFilters.test.js`, `analysisPages.test.jsx` |
| E | Submission Report, Flowchart & 2D/3D Fields (`Report`, `Visualizations`, `Theory`) | `analysisAdapter.js`, `ModeDataTable.jsx`, `FieldPattern.jsx`, `Waveguide3D.jsx` | `reportPage.test.jsx`, `dashboard.test.jsx` |
