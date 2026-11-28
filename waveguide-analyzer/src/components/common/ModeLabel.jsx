import React from "react";
import { formatModeIndices } from "../../utils/formatters";

export default function ModeLabel({ mode, className = "" }) {
  if (!mode) return null;
  if (mode.type && Number.isInteger(mode.m) && Number.isInteger(mode.n)) {
    return (
      <span className={`font-mono font-semibold ${className}`}>
        {mode.type}
        <sub>{formatModeIndices(mode.m, mode.n)}</sub>
      </span>
    );
  }
  return <span className={`font-mono font-semibold ${className}`}>{mode.id || ""}</span>;
}
