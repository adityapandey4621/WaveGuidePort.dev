# WaveGuide Analyzer

[![React](https://img.shields.io/badge/React-18-38BDF8)](#)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF)](#)
[![Tailwind](https://img.shields.io/badge/Tailwind-3-38B2AC)](#)

WaveGuide Analyzer is a browser-only rectangular-waveguide electromagnetic & DSA analysis platform (ECT 307 · IIIT Kota) covering Tasks A–E, paired with an Overstory-themed landing page (MIT template © Kedhareswer Naidu, see [`src/landing/LICENSE-overstory.txt`](src/landing/LICENSE-overstory.txt)), an interactive **Self-tests** suite (`/app/tests`), and a real-time **2D Port-to-Port Field Animator** (`/app/visualizations`).

> See the root [`README.md`](../README.md) for the full project introduction and coursework context.

## Routes
| Path | View | Navigation |
|---|---|---|
| `/` | Overstory-themed landing page with engine-computed preset previews | Brand / Landing links |
| `/app` | Dashboard (config, presets, dominant mode, single-mode band, top-5 table) | Main nav |
| `/app/modes` | Mode Explorer (paginated TE/TM table, Map & binary search tools) | Main nav |
| `/app/cutoff` | Cutoff Analysis (distinct cutoff spectrum chart, degeneracies, merge-sort explanation) | Main nav |
| `/app/propagation` | Propagation Analysis (`β`, `α`, `vp`, `vg`, `Z_TE`, `Z_TM`, `λc`, `λg`, extrema, sweep & probe) | Main nav |
| `/app/visualizations` | Real-time 2D field & propagation animator + lazy 3D guide (`prefers-reduced-motion` aware) | Main nav |
| `/app/report` | Submission Report (Output, Flowchart SVG/PNG, Algorithm, Complexity, Team, Observations) | Main nav |
| `/app/theory` | Electromagnetic equations, `a×b` cross-section diagram, `TE10/TE20/TE11/TM11` thumbnails | Main nav & footer |
| `/app/tests` | Interactive in-browser verification test runner | App footer (`Self-tests`) |
| `*` | 404 NotFound view with navigation back to `/` and `/app` | Fallback route |

## Traceability Matrix (Tasks A–E)
| Problem Statement Task | UI Page(s) | Engine / Algorithm Module(s) | Test File(s) |
|---|---|---|---|
| **Task A** — Input validation & TE/TM generation with `Set` dedup | [Dashboard](src/pages/Dashboard.jsx), [Report](src/pages/Report.jsx) | `src/utils/validators.js`, `src/engine/modeGenerator.js`, `src/algorithms/duplicatePrevention.js` | `tests/engine/validators.test.js`, `tests/engine/modeGenerator.test.js`, `tests/integration/dashboard.test.jsx` |
| **Task B** — `kc`, `fc`, recursive Merge Sort (`O(N log N)`), dominant, top-5, degeneracies | [Dashboard](src/pages/Dashboard.jsx), [CutoffAnalysis](src/pages/CutoffAnalysis.jsx), [Report](src/pages/Report.jsx) | `src/engine/cutoffCalculator.js`, `src/algorithms/mergeSort.js` | `tests/engine/cutoffCalculator.test.js`, `tests/algorithms/mergeSort.test.js`, `tests/integration/analysisPages.test.jsx` |
| **Task C** — `β`, `α`, `vp`, `vg`, `Z_TE`, `Z_TM`, counts & tied extrema | [PropagationAnalysis](src/pages/PropagationAnalysis.jsx), [FrequencyCharts](src/visualizations/FrequencyCharts.jsx) | `src/engine/propagationCalculator.js`, `src/engine/analysisEngine.js` | `tests/engine/propagationCalculator.test.js`, `tests/engine/analysisEngine.test.js`, `tests/integration/analysisPages.test.jsx` |
| **Task D** — `Map` exact lookup (`O(1)`) & manual binary search (`fc < f`, `[min, max]`) | [ModeExplorer](src/pages/ModeExplorer.jsx), [PropagationAnalysis](src/pages/PropagationAnalysis.jsx), [Report](src/pages/Report.jsx) | `src/algorithms/modeSearch.js`, `src/algorithms/binarySearch.js`, `src/algorithms/frequencyFilter.js` | `tests/algorithms/binarySearchAndFilters.test.js`, `tests/integration/analysisPages.test.jsx`, `tests/integration/reportPage.test.jsx` |
| **Task E** — Output tables, CSV/Print report, flowchart, 2D/3D field plots | [Report](src/pages/Report.jsx), [Visualizations](src/pages/Visualizations.jsx), [Theory](src/pages/Theory.jsx) | `src/services/analysisAdapter.js`, `src/components/tables/ModeDataTable.jsx`, `src/visualizations/FieldPattern.jsx` | `tests/integration/reportPage.test.jsx`, `tests/integration/dashboard.test.jsx`, `tests/integration/analysisPages.test.jsx` |

## Local Setup & Commands
Requires Node.js `>= 18` (`"engines": { "node": ">=18" }`).

```powershell
cd waveguide-analyzer
npm ci
npm test
npm run build
npm run preview
```

To regenerate the landing page WebP example screenshots (`public/examples/*.webp`) or assignment submission PNGs (`docs/screenshots/*.png`):
```powershell
npx playwright install chromium
# Terminal 1
npm run build && npm run preview
# Terminal 2
npm run capture
npm run capture -- --report
```

- **Offline typography:** `Bodoni Moda`, `Inter`, and `JetBrains Mono` are self-hosted via `@fontsource/*` packages imported in [`src/main.jsx`](src/main.jsx) with zero external font requests.
- **Engine boundary:** `src/services/analysisAdapter.js` connects directly to pure engine and DSA modules (`src/engine/*`, `src/algorithms/*`) with no mock fallback. Errors in `WaveguideContext` are surfaced through `ErrorBoundary` with a **Retry** button.

## Deployment (Vercel)
- **Root Directory:** `waveguide-analyzer`
- **Install Command:** `npm ci`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Routing:** [`vercel.json`](vercel.json) rewrites `/(.*)` to `/index.html` so deep routes such as `/app/propagation` and `/app/report` load directly.

## Credits
- **Frontend UI & Integration:** Frontend designed & built by **Rohit**
- **Engine, Electromagnetic Solver, DSA Modules & 2D Field Animator:** **Aditya Pandey** (`adityapandey4621`)
- **Landing Template:** Overstory Studio Landing (MIT © Kedhareswer Naidu, [`src/landing/LICENSE-overstory.txt`](src/landing/LICENSE-overstory.txt))

