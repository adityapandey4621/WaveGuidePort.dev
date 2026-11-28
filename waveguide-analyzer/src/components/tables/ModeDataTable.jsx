import React from "react";
import StatusBadge from "../common/StatusBadge";

export default function ModeDataTable({ modes = [] }) {
  if (!modes || modes.length === 0) {
    return (
      <div className="p-8 text-center text-sm text-slate-500">
        No modes generated or matching the criteria.
      </div>
    );
  }

  return (
    <div className="technical-scrollbar overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="border-b border-hairline">
          <tr>
            {["Mode", "Type", "Cutoff (fc)", "Status", "β (rad/m)", "α (Np/m)", "vp (m/s)", "vg (m/s)"].map((column) => (
              <th key={column} className="table-head px-4 py-3">{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {modes.map((mode) => {
            const betaDisplay = typeof mode.beta === "number" ? mode.beta.toFixed(2) : (mode.beta || "N/A");
            const alphaDisplay = typeof mode.alpha === "number" ? mode.alpha.toFixed(2) : (mode.alpha || "N/A");
            const vpDisplay = typeof mode.vp === "number" ? (mode.vp === Infinity ? "∞" : mode.vp.toExponential(2)) : (mode.vp || "N/A");
            const vgDisplay = typeof mode.vg === "number" ? mode.vg.toExponential(2) : (mode.vg || "N/A");
            const cutoffDisplay = mode.fc || (typeof mode.fcGHz === "number" ? `${mode.fcGHz.toFixed(3)} GHz` : "—");

            return (
              <tr key={mode.id} className="border-b border-hairline/70 hover:bg-slate-800/20">
                <td className="px-4 py-3 font-mono text-cyan">
                  {mode.type}<sub>{mode.m}{mode.n}</sub>
                  {mode.isDominant && (
                    <span className="ml-2 rounded border border-cyan/40 bg-cyan/10 px-1.5 py-0.5 text-[10px] text-cyan">
                      DOMINANT
                    </span>
                  )}
                  {mode.isDegenerate && (
                    <span className="ml-1.5 rounded border border-amber/40 bg-amber/10 px-1 py-0.5 text-[10px] text-amber">
                      DEG
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-slate-400">{mode.type}</td>
                <td className="px-4 py-3 font-mono">{cutoffDisplay}</td>
                <td className="px-4 py-3"><StatusBadge status={mode.status} /></td>
                <td className="px-4 py-3 font-mono text-slate-400">{betaDisplay}</td>
                <td className="px-4 py-3 font-mono text-slate-400">{alphaDisplay}</td>
                <td className="px-4 py-3 font-mono text-slate-400">{vpDisplay}</td>
                <td className="px-4 py-3 font-mono text-slate-400">{vgDisplay}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

