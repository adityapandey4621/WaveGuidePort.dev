import React from "react";
import { PHYSICS_CONSTANTS } from "../../engine/constants";

const C_FORMATTED = String(PHYSICS_CONSTANTS.c).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const ETA0_OHMS = Math.sqrt(PHYSICS_CONSTANTS.mu0 / PHYSICS_CONSTANTS.epsilon0).toFixed(3);

export default function AssumptionsCard() {
  const items = [
    { label: "Medium", value: "Air-filled, lossless (εr = 1, μr = 1)" },
    { label: "Boundaries", value: "Perfectly conducting walls (PEC)" },
    { label: "Speed of light c", value: `${C_FORMATTED} m/s` },
    { label: "Free-space impedance η₀", value: `${ETA0_OHMS} Ω` }
  ];

  return (
    <section className="wg-card p-5 md:p-6">
      <div className="wg-kicker">Model Assumptions &amp; Physical Constants</div>
      <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="rounded-2xl border border-[var(--wg-line)] bg-[var(--wg-paper)] p-3.5">
            <dt className="text-xs font-medium text-[var(--wg-ink2)]">{item.label}</dt>
            <dd className="mt-1 font-mono text-xs font-semibold text-[var(--wg-ink)]">{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
