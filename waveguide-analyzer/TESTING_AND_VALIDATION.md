# Testing and Validation

## Test layers
- Unit: constants, validation, mode generation, cutoff, propagation
- Algorithm: merge sort, binary search, Map lookup, Set deduplication
- Integration: input-to-record pipeline and UI state
- UI: controlled inputs, route shell, sample banner, and responsive tables

## Analytical references
WR-90 inner dimensions are `22.86 mm` by `10.16 mm`. The ideal air-filled TE10 cutoff is approximately `6.557 GHz`.

## Boundary cases
- `f == fc` must produce cutoff, not division by zero.
- `f < fc` must produce evanescent values and reactive impedances.
- `f <= fcTE10` must yield no propagating modes.
- A `a == 2*b` geometry may produce geometric degeneracies.
- `TE11` and `TM11` must share cutoff and form a degeneracy pair.
- Merge sort must be stable with deterministic tie-breaking.
