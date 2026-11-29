import React from "react";
import StatusBadge from "../common/StatusBadge";
import ModeLabel from "../common/ModeLabel";
import { formatFreqGHz, formatImpedance, formatQuantity } from "../../utils/formatters";

const ModeDataTable = React.memo(function ModeDataTable({
  modes = [],
  showImpedance = false,
  showWavelengths = false,
  showRank = false,
  rankOffset = 0,
  fcDigits = 3,
  caption = "Waveguide modes analysis table"
}) {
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
        <caption className="sr-only">{caption}</caption>
        <thead className="border-b border-[var(--wg-line)]">
          <tr>
            {showRank ? <th scope="col" className="table-head px-4 py-3">#</th> : null}
            <th scope="col" className="table-head px-4 py-3">Mode</th>
            <th scope="col" className="table-head px-4 py-3">Type</th>
            <th scope="col" className="table-head px-4 py-3">Cutoff (fc)</th>
            <th scope="col" className="table-head px-4 py-3">Status</th>
            <th scope="col" className="table-head px-4 py-3">β (rad/m)</th>
            <th scope="col" className="table-head px-4 py-3">α (Np/m)</th>
            <th scope="col" className="table-head px-4 py-3">vp (m/s)</th>
            <th scope="col" className="table-head px-4 py-3">vg (m/s)</th>
            {showWavelengths ? (
              <>
                <th scope="col" className="table-head px-4 py-3">λc (mm)</th>
                <th scope="col" className="table-head px-4 py-3">λg (mm)</th>
              </>
            ) : null}
            {showImpedance ? (
              <>
                <th scope="col" className="table-head px-4 py-3">Z_TE (Ω)</th>
                <th scope="col" className="table-head px-4 py-3">Z_TM (Ω)</th>
              </>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {modes.map((mode, idx) => {
            const fcText = mode.fcGHz !== undefined ? formatFreqGHz(mode.fcGHz, fcDigits) : mode.fc || "N/A";
            const isTE = mode.type === "TE";
            const lambdaCMm =
              typeof mode.lambdaCMm === "number"
                ? mode.lambdaCMm
                : typeof mode.kc === "number" && mode.kc > 0
                  ? ((2 * Math.PI) / mode.kc) * 1000
                  : null;
            const isEvanescent = mode.status === "Evanescent";
            const lambdaGMm = isEvanescent
              ? null
              : typeof mode.lambdaGMm === "number"
                ? mode.lambdaGMm
                : mode.status === "Propagating" && typeof mode.beta === "number" && mode.beta > 0
                  ? ((2 * Math.PI) / mode.beta) * 1000
                  : mode.status === "At Cutoff" || mode.status === "Cutoff"
                    ? Infinity
                    : null;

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
                {showWavelengths ? (
                  <>
                    <td className="px-4 py-3 font-mono text-[var(--wg-ink2)]">{formatQuantity(lambdaCMm, 2)}</td>
                    <td className="px-4 py-3 font-mono text-[var(--wg-ink2)]">
                      {isEvanescent ? "N/A" : formatQuantity(lambdaGMm, 2)}
                    </td>
                  </>
                ) : null}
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
});

export default ModeDataTable;
