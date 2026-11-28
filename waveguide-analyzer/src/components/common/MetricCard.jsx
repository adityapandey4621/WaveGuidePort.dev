import React from "react";

export default function MetricCard({ label, value, unit, note, accent = "text-[var(--wg-ink)]" }) {
  return (
    <section className="wg-card flex min-h-32 flex-col justify-between p-5">
      <div className="wg-kicker">{label}</div>
      <div className={`mt-3 font-mono text-2xl font-semibold tracking-tight ${accent}`}>
        {value}{" "}
        {unit ? <span className="text-sm font-normal text-[var(--wg-ink2)]">{unit}</span> : null}
      </div>
      {note ? <div className="mt-2 text-xs text-[var(--wg-ink2)]">{note}</div> : null}
    </section>
  );
}
