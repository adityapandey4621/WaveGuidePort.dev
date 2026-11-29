# Software Requirements Specification

## Scope
The application analyzes a homogeneous, lossless, air-filled rectangular metallic waveguide with broad inner dimension `a`, narrow inner dimension `b`, operating frequency `f`, and mode-index bounds.

## Task traceability

| Task | Requirement | Module | Acceptance criterion |
|---|---|---|---|
| A | Validate dimensions, frequency, and indices | `utils/validators.js`, `engine/modeGenerator.js` | Invalid input produces explicit errors; only valid TE/TM modes are generated |
| A | Deduplicate canonical modes | `algorithms/duplicatePrevention.js` | `(type,m,n)` appears once |
| B | Compute fc and kc | `engine/cutoffCalculator.js` | WR-90 analytical TE10 = 6.557 GHz, within test tolerance |
| B | Merge-sort cutoff records | `algorithms/mergeSort.js` | Ascending cutoff and deterministic type/index ties |
| B | Rank dominant/top-5/degenerate modes | `engine/cutoffCalculator.js` | Dominant is lowest nonzero fc; ties use numerical tolerance |
| C | Determine exact propagation regimes | `engine/propagationCalculator.js` | Propagating, cutoff, and evanescent outputs are mathematically distinct |
| C | Count and extrema | `engine/analysisEngine.js` | Linear traversal returns propagating count and tied extrema |
| D | Exact label search | `algorithms/modeSearch.js` | Whitespace/case is normalized in an average O(1) Map lookup |
| D | Frequency/range queries | `algorithms/frequencyFilter.js`, `binarySearch.js` | Strict below-frequency and inclusive cutoff ranges |
| E | Tables, cards, filters, status | React pages/components | Complete modes and propagation parameters remain legible and responsive |

## Inputs
`a_mm ≥ b_mm > 0`, `f_GHz > 0`, `mMax >= 0`, `nMax >= 0`, and `mMax+nMax >= 1`. Index bounds must be integers.

## Mode record
The canonical record includes `id`, `type`, `m`, `n`, `fcHz`, `fcGHz`, `kc`, `status`, `beta`, `alpha`, `vp`, `vg`, `zTE`, `zTM`, `isDominant`, and `degeneracyGroupId`.

## Verifiable output
The UI exposes the complete valid mode list, cutoff ranking, dominant card, top five, degeneracies, propagation status/count/extrema, full parameter table, exact search, frequency filter, and cutoff-range filter.
