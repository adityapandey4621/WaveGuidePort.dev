# Physics and Formula Specification

## Geometry and constants
A rectangular waveguide has broad inner dimension `a` and narrow inner dimension `b`, with `a > b > 0`. Phase and cutoff constants use:

- `c = 299792458 m/s`
- `mu0 = 4*pi*1e-7 H/m`
- `epsilon0 = 1/(mu0*c^2) F/m`
- `omega = 2*pi*f`

User values enter as millimeters and GHz. Internally, `a_m = a_mm/1000`, `b_m = b_mm/1000`, and `f_Hz = f_GHz*1e9`.

## Cutoff

`kc = sqrt((m*pi/a)^2 + (n*pi/b)^2)`

`fc = c/2 * sqrt((m/a)^2 + (n/n_b)^2)` when not normalized incorrectly. The exact implemented form is:

`fc = c/2 * sqrt((m/a_m)^2 + (n/b_m)^2)`

## TE and TM boundary conditions
The transverse field must satisfy zero tangential electric field on the conducting walls:

- `E_tan = 0` at `x = 0,a`
- `E_tan = 0` at `y = 0,b`

TE modes have `m,n >= 0`, excluding `(0,0)`. TM modes require `m >= 1` and `n >= 1`; axial magnetic/electric conventions cause `TM_m0` and `TM_0n` to vanish identically.

## Exact regimes
For `f > fc + epsilon`: propagating.

`k = omega/c`

`beta = sqrt(k^2-kc^2) > 0`

`vp = omega/beta`

`vg = c^2*beta/omega`

`Z_TE = omega*mu0/beta`

`Z_TM = beta/(omega*epsilon0)`

For `|f-fc| <= epsilon`: cutoff. `beta = 0`, `vg = 0`, `vp = Infinity`, `Z_TE = Infinity`, and `Z_TM = 0`.

For `f < fc-epsilon`: evanescent.

`alpha = sqrt(kc^2-k^2) > 0`

`beta`, `vp`, and `vg` are `null`; `Z_TE = +j*omega*mu0/alpha` and `Z_TM = -j*alpha/(omega*epsilon0)`.
