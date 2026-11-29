# DSA Implementation Specification

## Mode record

| Field | Meaning |
|---|---|
| `id` | Canonical label, such as `TE10` |
| `type` | `TE` or `TM` |
| `m,n` | Integer mode indices |
| `fcHz,fcGHz,kc` | Cutoff and transverse wavenumber values |
| `status,beta,alpha,vp,vg,zTE,zTM` | Propagation state and parameters |
| `isDominant` | True for the unique lowest nonzero cutoff mode |
| `degeneracyGroupId` | Numerical-cutoff equivalence group |

## Duplicate prevention
Mode generation uses a `Set` keyed by `TE:${m}:${n}` or `TM:${m}:${n}`. Insert-before-append prevents duplicate records.

## Merge Sort
Sorting is implemented recursively. Each merge pass copies values into left/right runs and uses explicit comparison in cutoff, `m`, `n`, and type order. Time is `O(N log N)`, auxiliary space is `O(N)`. Native `Array.sort()` is prohibited for mode ranking.

## Binary Search
`findModesBelowFrequency(sortedModes, fHz)` is strict: `fcHz < fHz`. It uses a manual lower-bound search. Complexity is `O(log N)`.

`findModesInCutoffRange(sortedModes, minHz, maxHz)` uses manual lower-bound and upper-bound searches and copies `[first,last)` to a result. Complexity is `O(log N + K)`.

## Map lookup
Labels are normalized by removing whitespace and uppercasing. A `Map` maps canonical labels to mode records. Average lookup and insertion are `O(1)`.

## Linear extrema
The propagating count and highest `vp`/lowest `vg` queries each traverse the mode array once, giving `O(N)` time and `O(K)` auxiliary space for tied extrema.
