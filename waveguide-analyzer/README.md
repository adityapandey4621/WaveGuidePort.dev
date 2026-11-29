# WaveGuide Analyzer

[![React](https://img.shields.io/badge/React-18-38BDF8)](#)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF)](#)
[![Tailwind](https://img.shields.io/badge/Tailwind-3-38B2AC)](#)
[![License](https://img.shields.io/badge/license-Project-blue)](#)

WaveGuide Analyzer is a browser-only rectangular-waveguide electromagnetic & DSA analysis platform (ECT 307 · IIIT Kota) covering Tasks A–E, paired with an Overstory-themed landing page (MIT template © Kedhareswer Naidu, see [`src/landing/LICENSE-overstory.txt`](src/landing/LICENSE-overstory.txt)), an interactive **Self-tests** suite (`/app/tests`), and a real-time **2D Port-to-Port Field Animator** (`/app/visualizations`).

> See the root [`README.md`](../README.md) for the complete plain-English glossary, architecture, Mermaid flowchart, pseudocode, commented source code, WR-90/WR-62 verified outputs, and observations.

## Routes
| Path | View | Navigation |
|---|---|---|
| `/` | Marketing & technical overview landing page (lazy-loaded) | Brand / Landing links |
| `/app` | Dashboard (config, presets, dominant mode, single-mode band, top-5 table) | Main nav |
| `/app/modes` | Mode Explorer (full TE/TM table, pagination, Map & binary search tools) | Main nav |
| `/app/cutoff` | Cutoff Analysis (spectrum bar chart, degeneracies, merge-sort explanation) | Main nav |
| `/app/propagation` | Propagation Analysis (β, α, vp, vg, Z_TE, Z_TM, extrema, sweep & probe) | Main nav |
| `/app/visualizations` | Real-time 2D field & propagation animator + on-demand 3D guide | Main nav |
| `/app/report` | Report (Algorithm, Complexity, SVG Flowchart, Task E Output, Team) | Main nav |
| `/app/theory` | Electromagnetic equations & DSA complexity reference | Main nav & footer |
| `/app/tests` | Interactive in-browser verification test runner | App footer ("Self-tests") |
| `*` | 404 NotFound view with navigation back to `/` and `/app` | Fallback route |

## Problem Statement coverage
- **A**: geometry validation (`a ≥ b > 0`), TE/TM generation, `Set` deduplication
- **B**: cutoff calculations, recursive merge-sort ranking (`O(N log N)`), dominant/top-5/degenerate groups
- **C**: propagating, cutoff, and evanescent regimes (`β`, `α`, `vp`, `vg`, `Z_TE`, `Z_TM`, linear extrema)
- **D**: `Map` exact normalized lookup (`O(1)` avg) and manual binary-search frequency/range queries
- **E**: complete tables, badges, CSV/print reports, and interactive 2D/3D visualizations

## Offline Fonts & Assets
Typography (`Bodoni Moda`, `Inter`, and `JetBrains Mono`) is self-hosted via `@fontsource/*` packages imported in [`src/main.jsx`](src/main.jsx) so the application renders offline with zero external font requests.

## Swapping Landing Visuals & Images
All template placeholder graphics in [`src/landing/OverstoryStudioLanding.tsx`](src/landing/OverstoryStudioLanding.tsx) are marked with `// TODO(images):` comments and `photo={null}` is passed so the Adobe Stock canopy photo is not rendered. See [`IMAGE_SWAP_TODO.md`](IMAGE_SWAP_TODO.md) for exact line numbers and suggested waveguide replacements (cross-section field plot, 3D guide render, dashboard screenshot, cutoff spectrum chart, and flowchart).

## Folder map
See [`ARCHITECTURE.md`](ARCHITECTURE.md) for module flow. Source is grouped under `src/landing`, `src/engine`, `src/algorithms`, `src/services`, `src/context`, `src/components`, `src/pages`, and `src/visualizations`.

## Local setup
```powershell
cd waveguide-analyzer
npm install
npm run dev
```

Production build & tests:
```powershell
npm run build
npm test
```

## Engine Integration
`src/services/analysisAdapter.js` connects directly to the pure electromagnetic engine and DSA modules (`src/engine/*`, `src/algorithms/*`) with no mock fallback. Errors during analysis are caught in `WaveguideContext` (`analysisError` / `retryAnalysis`) and presented via `ErrorBoundary` with a **Retry** button.
