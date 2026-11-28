import React from "react";

const STATUS_STYLES = {
  Propagating: "border-[var(--wg-prop-border)] bg-[var(--wg-prop-bg)] text-[var(--wg-prop-fg)]",
  "At Cutoff": "border-[var(--wg-cutoff-border)] bg-[var(--wg-cutoff-bg)] text-[var(--wg-cutoff-fg)]",
  Cutoff: "border-[var(--wg-cutoff-border)] bg-[var(--wg-cutoff-bg)] text-[var(--wg-cutoff-fg)]",
  Evanescent: "border-[var(--wg-evan-border)] bg-[var(--wg-evan-bg)] text-[var(--wg-evan-fg)]"
};

export default function StatusBadge({ status = "Evanescent" }) {
  const display = status === "Cutoff" ? "At Cutoff" : status;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${
        STATUS_STYLES[status] ?? STATUS_STYLES.Evanescent
      }`}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{
          backgroundColor:
            display === "Propagating"
              ? "var(--wg-prop)"
              : display === "At Cutoff"
                ? "var(--wg-cutoff)"
                : "var(--wg-evan)"
        }}
        aria-hidden="true"
      />
      {display}
    </span>
  );
}
