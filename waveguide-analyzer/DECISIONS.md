# Architectural Decision Records

## ADR-001: ES6+ JavaScript with JSDoc
JavaScript reduces build complexity and the project can retain framework-free pure modules with JSDoc contracts.

## ADR-002: Manual merge sort
Deterministic ranking and explicit traceability require a repository-owned merge sort. Native `Array.sort()` is not permitted for ranked mode arrays.

## ADR-003: SI normalization
All engine calculations use meters, Hz, radians, and SI constants. Millimeters and GHz are converted at UI boundaries.

## ADR-004: Cutoff representation
At cutoff, `vp` and `Z_TE` are represented symbolically with Infinity rather than by a zero-beta division. This is exact and avoids NaN output.

## ADR-005: Static browser architecture
The application is fully client-side so analysis remains reproducible and deployable as a static Vercel build.

## ADR-006: Explicit sample data
Phase-1 dashboard values are preview data marked by a persistent banner. This prevents placeholder physics from being mistaken for implementation output.

## ADR-007: Square waveguide support (a ≥ b > 0)
`src/utils/validators.js` currently enforces strict `a > b > 0` and must be updated to `a >= b > 0` by the engine owner. Until that change lands in the engine/validator layer, `src/services/analysisAdapter.js` retains the `runSquareEnginePipeline` shim for `a === b` inputs.
