import React from "react";
import StatusBadge from "../common/StatusBadge";

export default function ModeDataTable({ modes = [] }) {
  return (
    <div className="technical-scrollbar overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="border-b border-hairline">
          <tr>
            {["Mode", "Type", "Cutoff", "Status", "β", "α", "vp", "vg"].map((column) => (
              <th key={column} className="table-head px-4 py-3">{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {modes.map((mode) => (
            <tr key={mode.id} className="border-b border-hairline/70 hover:bg-slate-800/20">
              <td className="px-4 py-3 font-mono text-cyan">TE<sub>{mode.m}{mode.n}</sub></td>
              <td className="px-4 py-3 text-slate-400">{mode.type}</td>
              <td className="px-4 py-3 font-mono">{mode.fc}</td>
              <td className="px-4 py-3"><StatusBadge status={mode.status} /></td>
              <td className="px-4 py-3 font-mono text-slate-400">{mode.beta}</td>
              <td className="px-4 py-3 font-mono text-slate-400">{mode.alpha}</td>
              <td className="px-4 py-3 font-mono text-slate-400">{mode.vp}</td>
              <td className="px-4 py-3 font-mono text-slate-400">{mode.vg}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
