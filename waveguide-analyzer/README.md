# WaveGuide Analyzer

[![React](https://img.shields.io/badge/React-18-38BDF8)](#)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF)](#)
[![Tailwind](https://img.shields.io/badge/Tailwind-3-38B2AC)](#)
[![License](https://img.shields.io/badge/license-Project-blue)](#)

WaveGuide Analyzer is a browser-only rectangular-waveguide analysis platform (ECT 307 · IIIT Kota) with an explicit Task A–E architecture. The frontend shell, Overstory-themed landing page, routing, visualizations, and `analysisAdapter` boundary are implemented; live Phase-2/3 physics and DSA modules plug into `src/services/analysisAdapter.js`.

## Routes
| Path | View | Loading |
|---|---|---|
| `/` | Marketing & technical overview landing page | Lazy-loaded (`React.lazy`) |
| `/app` | Dashboard (config, presets, dominant mode, single-mode band, top-5 table) | Lazy-loaded |
| `/app/modes` | Mode Explorer (full TE/TM table, pagination, Map & binary search tools) | Lazy-loaded |
| `/app/cutoff` | Cutoff Analysis (spectrum bar chart, degeneracies, merge-sort explanation) | Lazy-loaded |
| `/app/propagation` | Propagation Analysis (β, α, vp, vg, Z_TE, Z_TM, extrema, sweep & probe) | Lazy-loaded |
| `/app/visualizations` | 2D transverse-field canvas & on-demand 3D waveguide geometry | Lazy-loaded |
| `/app/report` | Report (Algorithm, Complexity, SVG Flowchart, Task E Output, Team) | Lazy-loaded |
| `/app/theory` | Electromagnetic equations & DSA complexity reference | Lazy-loaded |
| `*` | 404 NotFound view with navigation back to `/` and `/app` | Lazy-loaded |

## Problem Statement coverage
- **A**: geometry validation (`a ≥ b > 0`), TE/TM generation, `Set` deduplication
- **B**: cutoff calculations, recursive merge-sort ranking (`O(N log N)`), dominant/top-5/degenerate groups
- **C**: propagating, cutoff, and evanescent regimes (`β`, `α`, `vp`, `vg`, `Z_TE`, `Z_TM`, linear extrema)
- **D**: `Map` exact normalized lookup (`O(1)` avg) and manual binary-search frequency/range queries
- **E**: complete tables, badges, CSV/print reports, and interactive visualizations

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

Production build:
```powershell
npm run build
npm run preview
```

Tests:
```powershell
npm test
```

## Roadmap
Phases follow [`TASK_TRACKER.md`](TASK_TRACKER.md). When the Phase-2/3 engine is not yet connected (`analyzeWaveguide` throws `"not implemented"`), `src/services/analysisAdapter.js` falls back to `src/services/mockAnalysis.js` and surfaces a persistent `MOCK DATA – engine not connected` banner (`isMock: true`).
