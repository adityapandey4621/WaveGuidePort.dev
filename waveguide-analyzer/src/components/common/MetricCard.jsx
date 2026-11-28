import React from "react";

export default function MetricCard({ label, value, unit, note, accent = "text-cyan" }) {
  return (
    <section className="panel min-h-32 p-4">
      <div className="text-xs uppercase tracking-[0.12em] text-slate-500">{label}</div>
      <div className={`mt-3 font-mono text-2xl ${accent}`}>
        {value} {unit && <span className="text-sm text-slate-500">{unit}</span>}
      </div>
      {note && <div className="mt-2 text-xs text-slate-500">{note}</div>}
    </section>
  );
}
