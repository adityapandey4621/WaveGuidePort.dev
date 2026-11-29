import React, { useEffect, useRef } from "react";
import AssumptionsCard from "../components/common/AssumptionsCard";
import { evaluateNormalizedField } from "../visualizations/FieldPattern";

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

const THUMB_MODES = [
  { id: "TE10", type: "TE", m: 1, n: 0, note: "Dominant · 1 half-wave along a" },
  { id: "TE20", type: "TE", m: 2, n: 0, note: "2 half-waves along a" },
  { id: "TE11", type: "TE", m: 1, n: 1, note: "1×1 hybrid transverse pattern" },
  { id: "TM11", type: "TM", m: 1, n: 1, note: "Axial Ez peak at center" }
];

function ModeThumbnail({ type, m, n, id, note }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    let ctx = null;
    try {
      ctx = cv.getContext("2d");
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    const w = cv.width;
    const h = cv.height;
    const aM = 0.02286;
    const bM = 0.01016;
    const scalars = new Float32Array(w * h);
    let maxVal = 1e-12;
    for (let j = 0; j < h; j += 1) {
      const v = 1 - (j + 0.5) / h;
      for (let i = 0; i < w; i += 1) {
        const u = (i + 0.5) / w;
        const f = evaluateNormalizedField(type, m, n, aM, bM, u, v);
        scalars[j * w + i] = f.scalar;
        if (Math.abs(f.scalar) > maxVal) maxVal = Math.abs(f.scalar);
      }
    }

    const img = ctx.createImageData(w, h);
    for (let idx = 0; idx < w * h; idx += 1) {
      const val = Math.max(-1, Math.min(1, scalars[idx] / maxVal));
      const mag = Math.abs(val);
      const p = idx * 4;
      if (val >= 0) {
        img.data[p] = Math.round(14 + mag * 182);
        img.data[p + 1] = Math.round(26 + mag * 194);
        img.data[p + 2] = Math.round(16 + mag * 66);
      } else {
        img.data[p] = Math.round(14 + mag * 220);
        img.data[p + 1] = Math.round(26 + mag * 50);
        img.data[p + 2] = Math.round(16 + mag * 56);
      }
      img.data[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, [type, m, n]);

  return (
    <div className="rounded-2xl border border-[var(--wg-line)] bg-[var(--wg-paper)] p-3">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <span className="font-mono text-xs font-semibold text-[var(--wg-accent-fg)]">
          {type}
          <sub>
            {m}
            {n}
          </sub>
        </span>
        <span className="text-[11px] text-[var(--wg-ink2)]">{note}</span>
      </div>
      <canvas
        ref={canvasRef}
        width={136}
        height={64}
        className="w-full rounded-xl border border-[var(--wg-line)] bg-[#0e1a10]"
        aria-label={`${id} cross-section field thumbnail`}
      />
    </div>
  );
}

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
          <h2 className="text-base font-semibold">Waveguide Cross-Section (a, b, x, y)</h2>
          <p className="mt-1 text-xs text-[var(--wg-ink2)]">
            Conducting PEC walls enclose 0 ≤ x ≤ a and 0 ≤ y ≤ b; waves propagate along +z out of the page.
          </p>
          <div className="mt-4 flex justify-center rounded-2xl border border-[var(--wg-line)] bg-[var(--wg-paper)] p-4">
            <svg
              viewBox="0 0 340 190"
              className="w-full max-w-[340px]"
              role="img"
              aria-label="Rectangular waveguide cross-section diagram showing broad wall a along x, narrow wall b along y, and conducting walls"
            >
              <defs>
                <marker id="wg-dim" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#3d6a12" />
                </marker>
              </defs>
              {/* Coordinate axes */}
              <path d="M58 142 H310" stroke="#3d6a12" strokeWidth="1.6" markerEnd="url(#wg-dim)" />
              <path d="M58 142 V18" stroke="#3d6a12" strokeWidth="1.6" markerEnd="url(#wg-dim)" />
              <text x="316" y="146" fontSize="12" fontFamily="JetBrains Mono, monospace" fill="#3d6a12">x</text>
              <text x="53" y="14" fontSize="12" fontFamily="JetBrains Mono, monospace" fill="#3d6a12">y</text>

              {/* Conducting guide walls */}
              <rect x="58" y="42" width="210" height="100" fill="#c4dc52" fillOpacity="0.22" stroke="#10150d" strokeWidth="3.5" />
              <text x="163" y="96" textAnchor="middle" fontSize="12" fontFamily="Inter, sans-serif" fill="#4b5546">
                Air-filled interior (ε₀, μ₀)
              </text>

              {/* Broad wall a dimension */}
              <path d="M58 164 H268" stroke="#10150d" strokeWidth="1.4" markerStart="url(#wg-dim)" markerEnd="url(#wg-dim)" />
              <text x="163" y="180" textAnchor="middle" fontSize="12" fontFamily="JetBrains Mono, monospace" fill="#10150d">
                Broad wall a (x ∈ [0, a])
              </text>

              {/* Narrow wall b dimension */}
              <path d="M34 42 V142" stroke="#10150d" strokeWidth="1.4" markerStart="url(#wg-dim)" markerEnd="url(#wg-dim)" />
              <text
                x="20"
                y="92"
                textAnchor="middle"
                transform="rotate(-90 20 92)"
                fontSize="12"
                fontFamily="JetBrains Mono, monospace"
                fill="#10150d"
              >
                b (y ∈ [0, b])
              </text>

              <circle cx="58" cy="142" r="3.5" fill="#3d6a12" />
              <text x="42" y="156" fontSize="11" fontFamily="JetBrains Mono, monospace" fill="#4b5546">
                (0,0)
              </text>
            </svg>
          </div>
        </section>

        <section className="wg-card p-6">
          <h2 className="text-base font-semibold">Transverse Field Thumbnails (TE10, TE20, TE11, TM11)</h2>
          <p className="mt-1 text-xs text-[var(--wg-ink2)]">
            Evaluated analytically via FieldPattern boundary functions on WR-90 (22.86 × 10.16 mm).
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {THUMB_MODES.map((m) => (
              <ModeThumbnail key={m.id} {...m} />
            ))}
          </div>
        </section>
      </div>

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
