import React, { useEffect, useMemo, useState } from "react";
import { Check, Copy, Search } from "lucide-react";
import { useWaveguide } from "../context/WaveguideContext";
import { modesBelow, modesInRange, searchMode } from "../services/analysisAdapter";
import SampleDataBanner from "../components/common/SampleDataBanner";
import ModeDataTable from "../components/tables/ModeDataTable";
import ModeLabel from "../components/common/ModeLabel";
import StatusBadge from "../components/common/StatusBadge";
import { formatFreqGHz } from "../utils/formatters";

const PAGE_SIZE = 50;

export default function ModeExplorer() {
  const { analysis } = useWaveguide();
  const [filter, setFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [copied, setCopied] = useState(false);

  // Tool 1: Exact label search
  const [exactQuery, setExactQuery] = useState("TE10");

  // Tool 2: Cutoff below specified frequency (defaults to operating f)
  const [belowInput, setBelowInput] = useState(() => String(analysis?.input?.fGHz ?? 10));
  const [belowTouched, setBelowTouched] = useState(false);

  useEffect(() => {
    if (!belowTouched && analysis?.input?.fGHz !== undefined) {
      setBelowInput(String(analysis.input.fGHz));
    }
  }, [analysis?.input?.fGHz, belowTouched]);

  // Tool 3: Cutoff range [min, max]
  const [minInput, setMinInput] = useState("6.0");
  const [maxInput, setMaxInput] = useState("18.0");

  const filterCounts = useMemo(() => {
    const modes = analysis?.modes || [];
    return {
      ALL: modes.length,
      TE: modes.filter((m) => m.type === "TE").length,
      TM: modes.filter((m) => m.type === "TM").length,
      Propagating: modes.filter((m) => m.status === "Propagating").length,
      "At Cutoff": modes.filter((m) => m.status === "At Cutoff").length,
      Evanescent: modes.filter((m) => m.status === "Evanescent").length
    };
  }, [analysis]);

  const filteredModes = useMemo(() => {
    const modes = analysis?.modes || [];
    switch (filter) {
      case "TE":
      case "TM":
        return modes.filter((m) => m.type === filter);
      case "Propagating":
      case "At Cutoff":
      case "Evanescent":
        return modes.filter((m) => m.status === filter);
      default:
        return modes;
    }
  }, [analysis, filter]);

  const totalPages = Math.max(1, Math.ceil(filteredModes.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageModes = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredModes.slice(start, start + PAGE_SIZE);
  }, [filteredModes, safePage]);

  useEffect(() => {
    setPage(1);
  }, [filter, analysis]);

  const exactTrimmed = exactQuery.trim();
  const exactMatch = useMemo(() => {
    if (!analysis || !exactTrimmed) return null;
    return searchMode(analysis, exactTrimmed);
  }, [analysis, exactTrimmed]);

  const belowNum = Number(belowInput);
  const belowValid = belowInput.trim() !== "" && Number.isFinite(belowNum) && belowNum > 0;
  const belowResults = useMemo(() => {
    if (!analysis || !belowValid) return [];
    return modesBelow(analysis, belowNum);
  }, [analysis, belowValid, belowNum]);

  const minNum = Number(minInput);
  const maxNum = Number(maxInput);
  const rangeNumbersValid =
    minInput.trim() !== "" && maxInput.trim() !== "" && Number.isFinite(minNum) && Number.isFinite(maxNum);
  const rangeOrderError = rangeNumbersValid && minNum > maxNum ? "Minimum cutoff must be ≤ maximum cutoff." : null;
  const rangeResults = useMemo(() => {
    if (!analysis || !rangeNumbersValid || rangeOrderError) return [];
    return modesInRange(analysis, minNum, maxNum);
  }, [analysis, rangeNumbersValid, rangeOrderError, minNum, maxNum]);

  const copyModeList = () => {
    const lines = filteredModes.map((m) => `${m.id}\t${m.type}\t${m.fcGHz.toFixed(3)} GHz\t${m.status}`).join("\n");
    const done = () => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(lines).then(done, done);
    } else {
      done();
    }
  };

  const chips = [
    ["ALL", "All"],
    ["TE", "TE"],
    ["TM", "TM"],
    ["Propagating", "Propagating"],
    ["At Cutoff", "At Cutoff"],
    ["Evanescent", "Evanescent"]
  ];

  return (
    <div className="space-y-5">
      <SampleDataBanner show={Boolean(analysis?.isMock)} />

      <div className="grid gap-5 xl:grid-cols-3">
        {/* Exact search */}
        <section className="wg-card p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Exact Mode Search</h2>
            <span className="wg-pill border border-[var(--wg-line)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--wg-accent-fg)]">
              Map · O(1) avg
            </span>
          </div>
          <label className="mt-3 block text-xs text-[var(--wg-ink2)]">
            Mode label (e.g. te 10, TM_11)
            <div className="relative mt-1.5">
              <input
                type="text"
                className="wg-field pr-9"
                aria-label="Exact mode search"
                placeholder="te 10 or TM_11"
                value={exactQuery}
                onChange={(e) => setExactQuery(e.target.value)}
              />
              <Search size={15} className="pointer-events-none absolute right-3 top-3 text-[var(--wg-ink2)]" />
            </div>
          </label>
          <div aria-live="polite" className="mt-3 text-xs">
            {!exactTrimmed ? (
              <p className="text-[var(--wg-ink2)]">Enter a mode label to look up its record.</p>
            ) : exactMatch ? (
              <div className="rounded-2xl border border-[var(--wg-line)] bg-[var(--wg-paper)] p-3">
                <div className="flex items-center justify-between gap-2">
                  <ModeLabel mode={exactMatch} className="text-sm text-[var(--wg-accent-fg)]" />
                  <StatusBadge status={exactMatch.status} />
                </div>
                <p className="mt-1.5 font-mono text-[var(--wg-ink2)]">
                  fc = {formatFreqGHz(exactMatch.fcGHz)} · (m={exactMatch.m}, n={exactMatch.n})
                </p>
              </div>
            ) : (
              <p role="status" className="rounded-2xl border border-[var(--wg-evan-border)] bg-[var(--wg-evan-bg)] p-3 text-[var(--wg-evan-fg)]">
                Mode not found for &ldquo;{exactTrimmed}&rdquo;.
              </p>
            )}
          </div>
        </section>

        {/* Below frequency binary search */}
        <section className="wg-card p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Cutoff Below Frequency</h2>
            <span className="wg-pill border border-[var(--wg-line)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--wg-accent-fg)]">
              Binary Search · O(log N)
            </span>
          </div>
          <label className="mt-3 block text-xs text-[var(--wg-ink2)]">
            Strict threshold f (GHz, fc &lt; f)
            <input
              type="number"
              step="0.1"
              className="wg-field mt-1.5"
              aria-label="Below frequency threshold GHz"
              value={belowInput}
              onChange={(e) => {
                setBelowTouched(true);
                setBelowInput(e.target.value);
              }}
            />
          </label>
          <div aria-live="polite" className="mt-3 text-xs">
            {!belowValid ? (
              <p className="text-[var(--wg-evan-fg)]">Enter a positive frequency in GHz.</p>
            ) : (
              <>
                <div className="font-mono text-[var(--wg-ink2)]">
                  Matches: <strong className="text-[var(--wg-ink)]">{belowResults.length}</strong> mode(s)
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {belowResults.length ? (
                    belowResults.slice(0, 12).map((m) => (
                      <span key={m.id} className="wg-pill border border-[var(--wg-line)] px-2.5 py-0.5 font-mono">
                        {m.id} ({m.fcGHz.toFixed(2)})
                      </span>
                    ))
                  ) : (
                    <span className="text-[var(--wg-ink2)]">No modes with fc below {belowNum} GHz.</span>
                  )}
                </div>
              </>
            )}
          </div>
        </section>

        {/* Cutoff range binary search */}
        <section className="wg-card p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Cutoff Range [min, max]</h2>
            <span className="wg-pill border border-[var(--wg-line)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--wg-accent-fg)]">
              Range · O(log N + K)
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <label className="block text-xs text-[var(--wg-ink2)]">
              Min GHz
              <input
                type="number"
                step="0.1"
                className="wg-field mt-1.5"
                aria-label="Cutoff range min GHz"
                value={minInput}
                onChange={(e) => setMinInput(e.target.value)}
              />
            </label>
            <label className="block text-xs text-[var(--wg-ink2)]">
              Max GHz
              <input
                type="number"
                step="0.1"
                className="wg-field mt-1.5"
                aria-label="Cutoff range max GHz"
                value={maxInput}
                onChange={(e) => setMaxInput(e.target.value)}
              />
            </label>
          </div>
          <div aria-live="polite" className="mt-3 text-xs">
            {!rangeNumbersValid ? (
              <p className="text-[var(--wg-evan-fg)]">Enter numeric min and max GHz bounds.</p>
            ) : rangeOrderError ? (
              <p role="alert" className="rounded-2xl border border-[var(--wg-evan-border)] bg-[var(--wg-evan-bg)] p-2.5 text-[var(--wg-evan-fg)]">
                {rangeOrderError}
              </p>
            ) : (
              <>
                <div className="font-mono text-[var(--wg-ink2)]">
                  Matches: <strong className="text-[var(--wg-ink)]">{rangeResults.length}</strong> mode(s)
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {rangeResults.length ? (
                    rangeResults.slice(0, 12).map((m) => (
                      <span key={m.id} className="wg-pill border border-[var(--wg-line)] px-2.5 py-0.5 font-mono">
                        {m.id} ({m.fcGHz.toFixed(2)})
                      </span>
                    ))
                  ) : (
                    <span className="text-[var(--wg-ink2)]">No modes in [{minNum}, {maxNum}] GHz.</span>
                  )}
                </div>
              </>
            )}
          </div>
        </section>
      </div>

      {/* Full TE/TM mode list */}
      <section className="wg-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--wg-line)] px-5 py-4">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter modes">
            {chips.map(([key, label]) => {
              const active = filter === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(key)}
                  className={`wg-pill border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? "border-transparent bg-[var(--wg-ink)] text-[var(--wg-paper)]"
                      : "border-[var(--wg-line)] text-[var(--wg-ink2)] hover:border-[var(--wg-ink)] hover:text-[var(--wg-ink)]"
                  }`}
                >
                  {label} ({filterCounts[key] ?? 0})
                </button>
              );
            })}
          </div>
          <button type="button" onClick={copyModeList} className="wg-btn-outline text-xs">
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span aria-live="polite">{copied ? "Copied list" : "Copy list"}</span>
          </button>
        </div>

        <ModeDataTable modes={pageModes} showRank rankOffset={(safePage - 1) * PAGE_SIZE} />

        {totalPages > 1 ? (
          <div className="flex items-center justify-between border-t border-[var(--wg-line)] px-5 py-3 text-xs text-[var(--wg-ink2)]">
            <span>
              Page {safePage} of {totalPages} ({filteredModes.length} modes)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="wg-btn-outline px-3 py-1 text-xs disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="wg-btn-outline px-3 py-1 text-xs disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
