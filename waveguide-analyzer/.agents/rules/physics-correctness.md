---
trigger: model_decision
description: Apply when implementing or modifying electromagnetic waveguide calculations, constants, units, or field equations.
---

# Physics correctness
- Internally use SI meters, Hz, radians per second, radians per meter, Farads per meter, and Henries per meter.
- Convert mm to m and GHz to Hz at boundaries.
- Require `a ≥ b > 0`, `f > 0`, non-negative integer indices, and `mMax+nMax >= 1`.
- TE generation permits `(m,n != 0,0)`; TM generation requires `m >= 1` and `n >= 1`.
- Never divide by beta near cutoff. Preserve Infinity/N/A distinctions and evanescent reactive impedances.
