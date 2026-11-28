# Architecture

## Layers
1. **Presentation:** React pages and components.
2. **State:** `useWaveguideState` holds inputs and derived shell state.
3. **Validation:** Pure utility guards normalize boundary data.
4. **Physics:** Pure engine modules perform SI calculations.
5. **DSA:** Pure algorithms rank, index, search, and deduplicate records.
6. **Visualization:** Three.js, Recharts, and 2D canvases consume derived records.

## Unidirectional flow
`Inputs -> Validators -> ModeGenerator + Set -> CutoffCalculator -> MergeSort -> PropagationCalculator -> Map/BinarySearch indexes -> React UI`

The engine must remain framework agnostic. React must never be imported from `src/engine` or `src/algorithms`.

## Phase roadmap
- Phase 1: setup, docs, rules, dashboard shell
- Phase 2: physics engine
- Phase 3: DSA modules
- Phase 4: numerical tests
- Phase 5: live dashboard
- Phase 6: mode/cutoff modules
- Phase 7: propagation/search modules
- Phase 8: 3D and 2D visualizations
- Phase 9: integration, responsiveness, accessibility
- Phase 10: docs synchronization and Vercel deployment
