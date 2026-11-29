# Testing and Validation

## Test Layers (10 Suites)
- **Engine Unit Suites:**
  - `tests/engine/validators.test.js` — dimension (`a ≥ b > 0`), frequency (`f > 0`), and bound (`0..20`) guards.
  - `tests/engine/modeGenerator.test.js` — TE/TM enumeration rules and `Set` deduplication.
  - `tests/engine/cutoffCalculator.test.js` — `kc`, `fc`, and degeneracy tolerance grouping.
  - `tests/engine/propagationCalculator.test.js` — propagating, cutoff (`f == fc`), and evanescent (`f < fc`) formulas and impedances.
  - `tests/engine/analysisEngine.test.js` — full end-to-end WR-90 @ 10 GHz pipeline.
- **DSA Unit Suites:**
  - `tests/algorithms/mergeSort.test.js` — `O(N log N)` recursive merge sort stability and ordering.
  - `tests/algorithms/binarySearchAndFilters.test.js` — strict `fc < f` lower-bound search, `[min, max]` range search, and `Map` lookup.
- **Integration, UI, Accessibility & Performance Suites:**
  - `tests/integration/dashboard.test.jsx` — landing route (no SaaS mockups, computed WR-90/Square/WR-62 cards, pipeline tree labels), form validation, `Swap a and b`, `Reset`, `ErrorBoundary` retry recovery, TM label integrity, theme persistence, `document.title`, and `Theory` diagrams/thumbnails.
  - `tests/integration/analysisPages.test.jsx` — WR-90 @ 15 GHz & Square 40×40 @ 9 GHz fixtures, `PropagationAnalysis` extrema ties/charts/probe/pagination, `ModeExplorer` normalized search/missing reasons/range defaults, `CutoffAnalysis` `TE11=TM11` grouping & 50-row pagination, `Visualizations` WebGL fallback & `prefers-reduced-motion`, `20×20` (`840` modes) speed benchmark, and table/drawer/route accessibility semantics.
  - `tests/integration/reportPage.test.jsx` — Task E Output ordering, propagating-only toggle, shared Mode Explorer search summary, numeric propagation CSV export, Team `localStorage` print header, Flowchart decision node, Complexity & Observations tabs.

## Traceability Matrix (PDF Tasks A–E)
| Task | UI Route(s) | Primary Module(s) | Test File(s) |
|---|---|---|---|
| Task A (Validation & TE/TM Generation) | `/app`, `/app/report` | `src/utils/validators.js`, `src/engine/modeGenerator.js`, `src/algorithms/duplicatePrevention.js` | `tests/engine/validators.test.js`, `tests/engine/modeGenerator.test.js` |
| Task B (Cutoff & Merge Sort Ranking) | `/app`, `/app/cutoff`, `/app/report` | `src/engine/cutoffCalculator.js`, `src/algorithms/mergeSort.js` | `tests/engine/cutoffCalculator.test.js`, `tests/algorithms/mergeSort.test.js`, `tests/integration/analysisPages.test.jsx` |
| Task C (Propagation & Extrema) | `/app/propagation` | `src/engine/propagationCalculator.js`, `src/visualizations/FrequencyCharts.jsx` | `tests/engine/propagationCalculator.test.js`, `tests/integration/analysisPages.test.jsx` |
| Task D (Normalized Map & Binary Search) | `/app/modes`, `/app/propagation`, `/app/report` | `src/algorithms/modeSearch.js`, `src/algorithms/binarySearch.js`, `src/algorithms/frequencyFilter.js` | `tests/algorithms/binarySearchAndFilters.test.js`, `tests/integration/analysisPages.test.jsx` |
| Task E (Output, Export & Visuals) | `/app/report`, `/app/visualizations`, `/app/theory` | `src/pages/Report.jsx`, `src/visualizations/FieldPattern.jsx`, `src/visualizations/Waveguide3D.jsx` | `tests/integration/reportPage.test.jsx`, `tests/integration/dashboard.test.jsx` |

## Analytical Fixtures & Boundary Cases
- **WR-90 @ 15 GHz** (`22.86 × 10.16 mm`, `3×3`): `TE10` dominant cutoff at `6.5571 GHz`; `3` propagating modes (`TE10`, `TE20`, `TE01`); `TE11 = TM11` degenerate pair at `16.1563 GHz`.
- **Square 40×40 @ 9 GHz** (`40 × 40 mm`, `3×3`): `TE10` and `TE01` degenerate dominant modes at `3.7474 GHz` (single-mode band: None); `10` propagating modes; tied `highestVp` (`TE21`, `TM21`).
- **20×20 Performance Case**: `mMax = 20, nMax = 20` produces `840` total modes, paginated across 17 pages at 50 rows/page.
- `f == fc` yields exact cutoff (`β = 0, vp = ∞, vg = 0`); `f < fcTE10` yields 0 propagating modes with clear empty state.
