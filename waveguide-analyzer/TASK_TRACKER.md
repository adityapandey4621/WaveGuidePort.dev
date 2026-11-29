# Engineering Phase Tracker

## Phase 1 — Setup & Design Foundation
- [x] Repository structure and engineering documentation
- [x] Agent rule activation metadata (`PHYSICS_AND_FORMULAS.md`, `.agents/rules/*`)
- [x] Vite 5, React 18, Tailwind 3 (`darkMode: "class"`), Recharts, Lucide, and Three.js dependencies
- [x] Overstory-themed nature/leaf landing page and responsive dashboard shell
- [x] Self-hosted `@fontsource` fonts (`Bodoni Moda`, `Inter`, `JetBrains Mono`), `BrandMark`, `useDocumentTitle`, and footer `Self-tests` link

## Phase 2 — Pure Electromagnetic Engine
- [x] SI constants and reference geometry (`WR-90`, `WR-62`, `Square 40×40`)
- [x] TE/TM mode generation (`src/engine/modeGenerator.js`)
- [x] Cutoff frequency, wavenumber, and degeneracy grouping (`src/engine/cutoffCalculator.js`)
- [x] Propagation regime, wavelengths, and wave impedance calculations (`src/engine/propagationCalculator.js`)
- [x] End-to-end analysis pipeline (`src/engine/analysisEngine.js`)

## Phase 3 — Custom DSA Modules
- [x] Recursive Merge Sort (`O(N log N)` time, `O(N)` space, stable tie-breaking)
- [x] Manual lower-bound and upper-bound Binary Search (`O(log N)`)
- [x] Normalized `Map` lookup (`O(1)` avg)
- [x] Frequency and cutoff-range filters (`O(log N + K)`)
- [x] `Set` deduplication (`O(M·N)`)

## Phase 4 — Numerical & Engine Validation
- [x] WR-90, WR-62, and Square 40×40 fixtures
- [x] Cutoff (`f == fc`) and evanescent (`f < fc`) boundary tests
- [x] Degeneracy equivalence and merge sort stability tests

## Phase 5 — Live Dashboard & Error Recovery
- [x] Direct engine wiring via `analysisAdapter.js` and `WaveguideContext` (no mock/sample fallback)
- [x] Inline validation, `aria-describedby` error linking, `Swap a and b`, and `Reset`
- [x] `ErrorBoundary` recovery with **Retry** action and single-mode band hints

## Phase 6 — Mode Explorer & Cutoff Analysis
- [x] Normalized exact search with specific missing-mode explanations
- [x] Below-frequency and geometry-derived range binary search cards with `ModeDataTable` output
- [x] Distinct degenerate-grouped cutoff spectrum bar chart, relative tolerance selector (`1e-9`, `1e-6`, `1e-3`), and 50-row pagination

## Phase 7 — Propagation & Interactive Filters
- [x] 100-point engine dispersion sweep (`0.5·fc` to `3·fc`, log velocity axis) and 5-mode `β(f)` comparison
- [x] Propagating/Cutoff/Evanescent counts, tied `highestVp` / `lowestVg` extrema cards, `λc` / `λg` columns, and paginated table
- [x] Independent `Propagation at Another Frequency` probe with strict `fc < f` lower-bound lookup

## Phase 8 — Visualizations & Theory Reference
- [x] Real-time 2D transverse & longitudinal port-to-port animator (`FieldPattern.jsx`) and lazy 3D WebGL envelope with fallback (`Waveguide3D.jsx`)
- [x] Landing visuals swap (`CaseMock` analyzer previews, `ServiceArt` SVGs, `GrowingTree` pipeline stages, `OVS_PHOTO` removed)
- [x] `Theory.jsx` cross-section diagram (`a, b, x, y`) and `TE10/TE20/TE11/TM11` canvas thumbnails

## Phase 9 — Accessibility, Performance & Integration Quality
- [x] `<caption class="sr-only">` & `scope="col"` on tables, `ModeLabel` `aria-label`, skip-to-content link, drawer focus trap & `Escape`, `prefers-reduced-motion`, ≥40px touch targets
- [x] `React.memo` on heavy visualizations/tables, 50-row table pagination, and `/app` idle/hover chunk preloading
- [x] Complete unit + integration + accessibility + `20×20` performance test coverage

## Phase 10 — Report, Documentation & Vercel Release
- [x] Complete Task E Output report, Flowchart SVG/PNG export, Algorithm, Complexity, Team persistence, Observations, and `docs/screenshots/README.md`
- [x] Synchronized docs with PDF Task A–E Traceability Matrix
- [x] Vercel SPA config (`vercel.json`), `"engines": {"node": ">=18"}`, and clean `npm install -> npm test -> npm run build -> npm run preview` verification
