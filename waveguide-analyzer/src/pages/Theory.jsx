import React from "react";
import AssumptionsCard from "../components/common/AssumptionsCard";

const FORMULAS = [
  {
    name: "Cutoff wavenumber",
    eq: "kc = √[(mπ / a)² + (nπ / b)²]",
    note: "Transverse eigenvalue determined by conducting wall boundary conditions (m, n)."
  },
  {
    name: "Cutoff frequency",
    eq: "fc = (c / 2) · √[(m / a)² + (n / b)²]",
    note: "Minimum frequency required for lossless propagation in an air-filled guide."
  },
  {
    name: "Phase constant (f > fc)",
    eq: "β = √(k² − kc²),   k = ω / c = 2πf / c",
    note: "Real axial wavenumber for propagating modes; β = 0 exactly at cutoff."
  },
  {
    name: "Attenuation constant (f < fc)",
    eq: "α = √(kc² − k²)",
    note: "Exponential field decay per unit length for evanescent modes."
  },
  {
    name: "Phase & group velocities",
    eq: "vp = ω / β,   vg = c² · β / ω",
    note: "Satisfy vp · vg = c². At cutoff, vp → ∞ and vg = 0."
  },
  {
    name: "Wave impedances (Z_TE, Z_TM)",
    eq: "Z_TE = ωμ₀ / β,   Z_TM = β / (ωε₀)",
    note: "Purely reactive below cutoff: Z_TE = +jωμ₀ / α, Z_TM = −jα / (ωε₀)."
  }
];

const COMPLEXITIES = [
  { name: "Mode generation & Set dedup", badge: "O(M · N)" },
  { name: "Recursive Merge Sort (stable)", badge: "O(N log N)" },
  { name: "Binary Search (below f)", badge: "O(log N)" },
  { name: "Range Binary Search [min, max]", badge: "O(log N + K)" },
  { name: "Exact Map Label Lookup", badge: "O(1) avg" },
  { name: "Linear Count & Extrema", badge: "O(N)" }
];

export default function Theory() {
  return (
    <div className="space-y-5">
      <section className="wg-card p-6">
        <div className="wg-kicker">Electromagnetic Formulation · ECT 307</div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Rectangular Waveguide Equations &amp; Boundary Rules
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-[var(--wg-ink2)]">
          Homogeneous, lossless, air-filled metallic waveguide with broad dimension <code>a</code> and narrow
          dimension <code>b</code> (<code>a ≥ b &gt; 0</code>). TE modes allow <code>m, n ≥ 0</code> excluding{" "}
          <code>(0, 0)</code>; TM modes require <code>m ≥ 1</code> and <code>n ≥ 1</code> because{" "}
          <code>Ez ∝ sin(mπx/a)sin(nπy/b)</code> vanishes otherwise.
        </p>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="wg-card p-6">
          <h2 className="text-base font-semibold">Core Equations</h2>
          <dl className="mt-4 space-y-4">
            {FORMULAS.map((item) => (
              <div key={item.name} className="rounded-2xl border border-[var(--wg-line)] bg-[var(--wg-paper)] p-4">
                <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--wg-ink2)]">{item.name}</dt>
                <dd className="mt-1.5 font-mono text-sm font-medium text-[var(--wg-accent-fg)]">{item.eq}</dd>
                <dd className="mt-1 text-xs text-[var(--wg-ink2)]">{item.note}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="wg-card p-6">
          <h2 className="text-base font-semibold">DSA Complexity Guarantees</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {COMPLEXITIES.map((item) => (
              <div
                key={item.name}
                className="flex flex-col justify-between rounded-2xl border border-[var(--wg-line)] bg-[var(--wg-paper)] p-4"
              >
                <span className="text-xs font-medium text-[var(--wg-ink2)]">{item.name}</span>
                <span className="mt-3 self-start rounded-full bg-[var(--wg-soft)] px-3 py-1 font-mono text-xs font-semibold text-[#10150d]">
                  {item.badge}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <AssumptionsCard />
    </div>
  );
}
