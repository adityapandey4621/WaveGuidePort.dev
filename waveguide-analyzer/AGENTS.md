# Antigravity Agent Constitution

## Project identity
WaveGuide Analyzer is a browser-only rectangular-waveguide engineering platform. It combines Maxwell-equation calculations, explicit DSA routines, and a dark scientific instrument UI.

## Mandatory pre-edit reading order
1. `PROJECT_SPEC.md`
2. `PHYSICS_AND_FORMULAS.md`
3. `DSA_IMPLEMENTATION.md`
4. `ARCHITECTURE.md`
5. Applicable files under `.agents/rules/`

## Physics correctness mandate
- Use SI units internally: meters, Hz, radians per second, and radians per meter.
- Convert user-facing mm and GHz at engine boundaries only.
- Enforce `a > b > 0`, positive frequency, and integer non-negative mode bounds.
- Use TE indices with `m,n >= 0` except `(0,0)`; use TM with both indices greater than zero.
- Never divide by beta at or near cutoff. Represent cutoff by `beta = 0`, `vp = Infinity`, `vg = 0`, and the appropriate symbolic impedance.
- Evanescent modes have real attenuation `alpha` and purely reactive impedances.

## DSA purity mandate
- Mode generation uses an explicit `Set` canonical signature.
- Exact labels use a `Map` normalized to `TE10` format.
- Mode ranking uses the repository merge sort, not `Array.prototype.sort()`.
- Frequency and cutoff-range searches use manual binary search.
- Propagating counting and extrema use explicit linear traversal.

## Module boundaries
`src/engine/` and `src/algorithms/` are framework-agnostic ES6 modules. They must not import React, DOM APIs, or UI state. React components may call engines and algorithms but pure modules must never import presentation code.

## Coding and testing
- Document public functions with JSDoc parameter and return types.
- No fabricated physics values. Phase-1 preview values must be visibly disclosed as sample data.
- Analytical fixtures include WR-90, cutoff boundaries, degeneracies, and zero-propagating cases.

## Definition of done
A task is done only when implementation is complete, focused tests pass, build succeeds, documentation reflects behavior, and the UI does not disguise sample data as live analysis.
