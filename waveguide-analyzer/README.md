# WaveGuide Analyzer

[![React](https://img.shields.io/badge/React-18-38BDF8)](#)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF)](#)
[![Tailwind](https://img.shields.io/badge/Tailwind-3-38B2AC)](#)
[![License](https://img.shields.io/badge/license-Project-blue)](#)

WaveGuide Analyzer is a research-grade rectangular-waveguide analysis platform with an explicit Task A-E architecture. Phase 1 provides the engineering foundation and dashboard shell; live physics and DSA modules are introduced in later phases.

## Problem Statement coverage
- A: geometry validation, TE/TM generation, Set deduplication
- B: cutoff calculations, merge-sort ranking, dominant/top-5/degenerate groups
- C: propagating, cutoff, and evanescent regimes
- D: Map exact lookup and binary-search frequency/range queries
- E: complete tables, badges, extrema, and interactive controls

## Folder map
See `ARCHITECTURE.md` for module flow. Source is grouped under `src/engine`, `src/algorithms`, `src/components`, `src/pages`, and `src/visualizations`.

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
Phases 2-10 follow `TASK_TRACKER.md`. Phase 1 preview values are intentionally sample data, not calculated physics.
