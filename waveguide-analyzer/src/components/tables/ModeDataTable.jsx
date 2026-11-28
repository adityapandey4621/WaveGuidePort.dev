import React from "react";
import StatusBadge from "../common/StatusBadge";
import ModeLabel from "../common/ModeLabel";
import { formatFreqGHz, formatImpedance, formatQuantity } from "../../utils/formatters";

export default function ModeDataTable({ modes = [], showImpedance = false, showRank = false, rankOffset = 0 }) {
  if (!modes || !modes.length) {
    return (
      <div className="px-5 py-10 text-center text-sm text-[var(--wg-ink2)]">
        No modes match the current configuration or filter.
      </div>
    );
  }

  return (
    <div className="technical-scrollbar overflow-x-auto">
      <table className="w-full min-w-[780px] text-left text-sm">
        <thead className="border-b border-[var(--wg-line)]">
          <tr>
            {showRank ? <th className="table-head px-4 py-3">#</th> : null}
            <th className="table-head px-4 py-3">Mode</th>
            <th className="table-head px-4 py-3">Type</th>
            <th className="table-head px-4 py-3">Cutoff (fc)</th>
            <th className="table-head px-4 py-3">Status</th>
            <th className="table-head px-4 py-3">β (rad/m)</th>
            <th className="table-head px-4 py-3">α (Np/m)</th>
            <th className="table-head px-4 py-3">vp (m/s)</th>
            <th className="table-head px-4 py-3">vg (m/s)</th>
            {showImpedance ? (
              <>
                <th className="table-head px-4 py-3">Z_TE (Ω)</th>
                <th className="table-head px-4 py-3">Z_TM (Ω)</th>
              </>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {modes.map((mode, idx) => {
            const fcText = mode.fcGHz !== undefined ? formatFreqGHz(mode.fcGHz) : mode.fc || "N/A";
            const isTE = mode.type === "TE";
            return (
              <tr
                key={mode.id}
                className="border-b border-[var(--wg-line)] last:border-b-0 hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
              >
                {showRank ? (
                  <td className="px-4 py-3 font-mono text-xs text-[var(--wg-ink2)]">{rankOffset + idx + 1}</td>
                ) : null}
                <td className="px-4 py-3 text-[var(--wg-accent-fg)]">
                  <ModeLabel mode={mode} />
                  {mode.isDominant ? (
                    <span className="ml-2 rounded-full bg-[var(--wg-soft)] px-2 py-0.5 font-sans text-[10px] font-semibold text-[#10150d]">
                      Dominant
                    </span>
                  ) : null}
                  {mode.isDegenerate ? (
                    <span className="ml-1.5 rounded-full border border-[var(--wg-cutoff-border)] bg-[var(--wg-cutoff-bg)] px-2 py-0.5 font-sans text-[10px] font-semibold text-[var(--wg-cutoff-fg)]">
                      DEG
                    </span>
                  ) : null}
                </td>
                <td className="px-4 py-3 text-[var(--wg-ink2)]">{mode.type}</td>
                <td className="px-4 py-3 font-mono">{fcText}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={mode.status} />
                </td>
                <td className="px-4 py-3 font-mono text-[var(--wg-ink2)]">{formatQuantity(mode.beta, 2)}</td>
                <td className="px-4 py-3 font-mono text-[var(--wg-ink2)]">{formatQuantity(mode.alpha, 2)}</td>
                <td className="px-4 py-3 font-mono text-[var(--wg-ink2)]">{formatQuantity(mode.vp, 2)}</td>
                <td className="px-4 py-3 font-mono text-[var(--wg-ink2)]">{formatQuantity(mode.vg, 2)}</td>
                {showImpedance ? (
                  <>
                    <td className={`px-4 py-3 font-mono ${isTE ? "font-semibold text-[var(--wg-ink)]" : "text-[var(--wg-ink2)]"}`}>
                      {formatImpedance(mode.zTE)}
                      {isTE ? "*" : ""}
                    </td>
                    <td className={`px-4 py-3 font-mono ${!isTE ? "font-semibold text-[var(--wg-ink)]" : "text-[var(--wg-ink2)]"}`}>
                      {formatImpedance(mode.zTM)}
                      {!isTE ? "*" : ""}
                    </td>
                  </>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
