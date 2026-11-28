import React from "react";

const styles = {
  Propagating: "border-emerald/30 bg-emerald/10 text-emerald",
  "At Cutoff": "border-amber/30 bg-amber/10 text-amber",
  Evanescent: "border-rose/30 bg-rose/10 text-rose"
};

export default function StatusBadge({ status = "Evanescent" }) {
  return (
    <span className={`inline-flex rounded-full border px-2 py-1 text-xs ${styles[status] ?? styles.Evanescent}`}>
      {status}
    </span>
  );
}
