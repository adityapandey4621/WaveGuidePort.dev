import React, { useEffect, useState } from "react";
import { Check, Copy, Download, Printer } from "lucide-react";
import { useWaveguide } from "../context/WaveguideContext";
import ErrorBoundary from "../components/common/ErrorBoundary";
import AssumptionsCard from "../components/common/AssumptionsCard";
import ModeDataTable from "../components/tables/ModeDataTable";
import { formatFreqGHz, formatImpedance, formatQuantity } from "../utils/formatters";

const TEAM_STORAGE_KEY = "wg-team-members";
const DEFAULT_TEAM = Array.from({ length: 5 }, () => ({ name: "", id: "", contribution: "" }));

function loadTeam() {
  try {
    const raw = window.localStorage.getItem(TEAM_STORAGE_KEY);
    if (!raw) return DEFAULT_TEAM;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length === 5) return parsed;
  } catch {
    // Ignore storage read error
  }
  return DEFAULT_TEAM;
}

const PSEUDOCODE = [
  {
    title: "1. Mode Generation & Set Deduplication (Task A)",
    code: `function generateModes(mMax, nMax):
  seen = new Set()
  modes = []
  for m from 0 to mMax:
    for n from 0 to nMax:
      if !(m == 0 && n == 0):
        key = "TE:" + m + ":" + n
        if !seen.has(key): seen.add(key); modes.push(TE(m, n))
      if m >= 1 && n >= 1:
        key = "TM:" + m + ":" + n
        if !seen.has(key): seen.add(key); modes.push(TM(m, n))
  return modes`
  },
  {
    title: "2. Recursive Merge Sort (Task B)",
    code: `function mergeSort(arr, compare):
  if arr.length < 2: return arr.slice()
  mid = floor(arr.length / 2)
  left = mergeSort(arr.slice(0, mid), compare)
  right = mergeSort(arr.slice(mid), compare)
  return merge(left, right, compare)  // fc ascending, then m, n, type`
  },
  {
    title: "3. Binary Search & Map Lookup (Task D)",
    code: `function findBelow(sorted, fHz):
  lo = 0; hi = sorted.length
  while lo < hi:
    mid = (lo + hi) >> 1
    if sorted[mid].fcHz < fHz: lo = mid + 1 else hi = mid
  return sorted.slice(0, lo)

function findByLabel(map, rawLabel):
  return map.get(normalize(rawLabel)) ?? null`
  }
];

const COMPLEXITY_ROWS = [
  { op: "Mode Generation + Set Deduplication", time: "O(M · N)", space: "O(M · N)", note: "Canonical key TE:m:n / TM:m:n" },
  { op: "Recursive Merge Sort", time: "O(N log N)", space: "O(N)", note: "Stable sort, deterministic tie-breakers" },
  { op: "Binary Search (below f)", time: "O(log N)", space: "O(1) search", note: "Lower-bound: strict fc < f" },
  { op: "Range Search [min, max]", time: "O(log N + K)", space: "O(K) output", note: "Lower + upper bound slice" },
  { op: "Map Exact Label Lookup", time: "O(1) avg", space: "O(N)", note: "Normalized label key (e.g. TE10)" },
  { op: "Propagating Count & Extrema", time: "O(N)", space: "O(K) ties", note: "Single linear pass over modes" }
];

const FLOWCHART_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 860 160" width="860" height="160">
  <rect width="860" height="160" rx="18" fill="#f4f6f0"/>
  <g font-family="Inter,system-ui,sans-serif" font-size="13" font-weight="600" fill="#10150d" text-anchor="middle">
    <rect x="20" y="48" width="120" height="64" rx="16" fill="#ffffff" stroke="#10150d" stroke-opacity="0.2"/>
    <text x="80" y="76">1. Input</text><text x="80" y="96" font-size="11" fill="#4b5546">a ≥ b &gt; 0, f</text>
    <path d="M140 80 H164" stroke="#3d6a12" stroke-width="2"/><polygon points="164,75 174,80 164,85" fill="#3d6a12"/>
    <rect x="174" y="48" width="130" height="64" rx="16" fill="#ffffff" stroke="#10150d" stroke-opacity="0.2"/>
    <text x="239" y="76">2. Generate</text><text x="239" y="96" font-size="11" fill="#4b5546">TE/TM + Set</text>
    <path d="M304 80 H328" stroke="#3d6a12" stroke-width="2"/><polygon points="328,75 338,80 328,85" fill="#3d6a12"/>
    <rect x="338" y="48" width="140" height="64" rx="16" fill="#c4dc52" stroke="#3d6a12" stroke-opacity="0.35"/>
    <text x="408" y="76">3. Merge Sort</text><text x="408" y="96" font-size="11" fill="#10150d">O(N log N)</text>
    <path d="M478 80 H502" stroke="#3d6a12" stroke-width="2"/><polygon points="502,75 512,80 502,85" fill="#3d6a12"/>
    <rect x="512" y="48" width="140" height="64" rx="16" fill="#ffffff" stroke="#10150d" stroke-opacity="0.2"/>
    <text x="582" y="76">4. Propagate</text><text x="582" y="96" font-size="11" fill="#4b5546">β, α, vp, vg, Z</text>
    <path d="M652 80 H676" stroke="#3d6a12" stroke-width="2"/><polygon points="676,75 686,80 676,85" fill="#3d6a12"/>
    <rect x="686" y="48" width="154" height="64" rx="16" fill="#ffffff" stroke="#10150d" stroke-opacity="0.2"/>
    <text x="763" y="76">5. Search &amp; Output</text><text x="763" y="96" font-size="11" fill="#4b5546">Map + Binary Search</text>
  </g>
</svg>`;

function triggerDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function Report() {
  const { analysis, analysisError, retryAnalysis, applyCustomConfig } = useWaveguide();
  const [tab, setTab] = useState("output");
  const [copiedCodeIdx, setCopiedCodeIdx] = useState(-1);
  const [copiedReport, setCopiedReport] = useState(false);
  const [team, setTeam] = useState(loadTeam);

  useEffect(() => {
    try {
      window.localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(team));
    } catch {
      // Ignore storage error
    }
  }, [team]);

  const updateMember = (idx, field, value) => {
    setTeam((prev) => prev.map((member, i) => (i === idx ? { ...member, [field]: value } : member)));
  };

  const downloadCsv = () => {
    if (!analysis) return;
    const header = "Mode,Type,m,n,fc_GHz,Status,beta_rad_m,alpha_Np_m,vp_m_s,vg_m_s,Z_TE_Ohm,Z_TM_Ohm";
    const rows = analysis.modes.map((m) =>
      [
        `"${m.id}"`,
        m.type,
        m.m,
        m.n,
        m.fcGHz.toFixed(4),
        `"${m.status}"`,
        formatQuantity(m.beta, 4),
        formatQuantity(m.alpha, 4),
        formatQuantity(m.vp, 4),
        formatQuantity(m.vg, 4),
        `"${formatImpedance(m.zTE)}"`,
        `"${formatImpedance(m.zTM)}"`
      ].join(",")
    );
    triggerDownload("waveguide-report.csv", [header, ...rows].join("\n"), "text/csv;charset=utf-8");
  };

  const copyReportText = () => {
    if (!analysis) return;
    const lines = [
      `WaveGuide Analyzer Report (ECT 307)`,
      `Geometry: a=${analysis.input.aMm} mm, b=${analysis.input.bMm} mm, f=${analysis.input.fGHz} GHz`,
      `Dominant: ${analysis.dominant.join(", ")}`,
      `Propagating: ${analysis.counts.propagating} of ${analysis.counts.total}`,
      ...analysis.modes.map((m) => `${m.id}\tfc=${formatFreqGHz(m.fcGHz, 4)}\t${m.status}`)
    ].join("\n");
    const done = () => {
      setCopiedReport(true);
      window.setTimeout(() => setCopiedReport(false), 1800);
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(lines).then(done, done);
    else done();
  };

  const tabs = [
    ["output", "Output"],
    ["algorithm", "Algorithm"],
    ["complexity", "Complexity"],
    ["flowchart", "Flowchart"],
    ["team", "Team"]
  ];

  if (analysisError) {
    return <ErrorBoundary error={analysisError} onRetry={retryAnalysis} />;
  }

  return (
    <div className="space-y-5">

      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Report sections">
          {tabs.map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`wg-pill border px-4 py-1.5 text-xs font-medium ${
                tab === key
                  ? "border-transparent bg-[var(--wg-ink)] text-[var(--wg-paper)]"
                  : "border-[var(--wg-line)] bg-[var(--wg-card)] text-[var(--wg-ink2)] hover:text-[var(--wg-ink)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => applyCustomConfig({ a: "22.86", b: "10.16", f: "15.00", mMax: "3", nMax: "3" })}
            className="wg-btn-outline text-xs"
          >
            WR-90 @ 15 GHz
          </button>
          <button
            type="button"
            onClick={() => applyCustomConfig({ a: "40", b: "40", f: "9.00", mMax: "3", nMax: "3" })}
            className="wg-btn-outline text-xs"
          >
            Square 40×40 @ 9 GHz
          </button>
        </div>
      </div>

      {tab === "algorithm" ? (
        <section className="space-y-4">
          {PSEUDOCODE.map((block, idx) => (
            <article key={block.title} className="wg-card p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold">{block.title}</h2>
                <button
                  type="button"
                  className="wg-btn-outline px-3 py-1 text-xs"
                  onClick={() => {
                    navigator.clipboard?.writeText(block.code);
                    setCopiedCodeIdx(idx);
                    window.setTimeout(() => setCopiedCodeIdx(-1), 1500);
                  }}
                >
                  {copiedCodeIdx === idx ? <Check size={13} /> : <Copy size={13} />}
                  {copiedCodeIdx === idx ? "Copied" : "Copy"}
                </button>
              </div>
              <pre className="technical-scrollbar mt-3 overflow-x-auto rounded-2xl border border-[var(--wg-line)] bg-[var(--wg-paper)] p-4 font-mono text-xs leading-relaxed">
                {block.code}
              </pre>
            </article>
          ))}
        </section>
      ) : null}

      {tab === "complexity" ? (
        <section className="wg-card overflow-hidden">
          <div className="border-b border-[var(--wg-line)] px-5 py-4">
            <h2 className="text-base font-semibold">Algorithmic Complexity Summary</h2>
          </div>
          <div className="technical-scrollbar overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-[var(--wg-line)]">
                <tr>
                  <th className="table-head px-5 py-3">Operation</th>
                  <th className="table-head px-5 py-3">Time</th>
                  <th className="table-head px-5 py-3">Space</th>
                  <th className="table-head px-5 py-3">Notes</th>
                </tr>
              </thead>
              <tbody>
                {COMPLEXITY_ROWS.map((row) => (
                  <tr key={row.op} className="border-b border-[var(--wg-line)] last:border-b-0">
                    <td className="px-5 py-3 font-medium">{row.op}</td>
                    <td className="px-5 py-3 font-mono text-[var(--wg-accent-fg)]">{row.time}</td>
                    <td className="px-5 py-3 font-mono text-[var(--wg-ink2)]">{row.space}</td>
                    <td className="px-5 py-3 text-xs text-[var(--wg-ink2)]">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {tab === "flowchart" ? (
        <section className="wg-card p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">Analysis Pipeline Flowchart</h2>
              <p className="text-xs text-[var(--wg-ink2)]">Unidirectional pure module flow</p>
            </div>
            <button
              type="button"
              onClick={() => triggerDownload("waveguide-flowchart.svg", FLOWCHART_SVG, "image/svg+xml")}
              className="wg-btn-outline text-xs"
            >
              <Download size={14} />
              Download SVG
            </button>
          </div>
          <div
            className="overflow-x-auto rounded-2xl border border-[var(--wg-line)] p-3"
            dangerouslySetInnerHTML={{ __html: FLOWCHART_SVG }}
          />
        </section>
      ) : null}

      {tab === "team" ? (
        <section className="wg-card p-6">
          <h2 className="text-base font-semibold">Project Team (ECT 307 · IIIT Kota)</h2>
          <p className="mt-1 text-xs text-[var(--wg-ink2)]">
            Saved locally in your browser via <code>localStorage</code>. Empty by default.
          </p>
          <div className="mt-4 space-y-3">
            {team.map((member, idx) => (
              <div
                key={idx}
                className="grid gap-3 rounded-2xl border border-[var(--wg-line)] bg-[var(--wg-paper)] p-3 sm:grid-cols-3"
              >
                <input
                  type="text"
                  className="wg-field font-sans"
                  placeholder={`Member ${idx + 1} name`}
                  aria-label={`Member ${idx + 1} name`}
                  value={member.name}
                  onChange={(e) => updateMember(idx, "name", e.target.value)}
                />
                <input
                  type="text"
                  className="wg-field"
                  placeholder="Student ID"
                  aria-label={`Member ${idx + 1} ID`}
                  value={member.id}
                  onChange={(e) => updateMember(idx, "id", e.target.value)}
                />
                <input
                  type="text"
                  className="wg-field font-sans"
                  placeholder="Contribution"
                  aria-label={`Member ${idx + 1} contribution`}
                  value={member.contribution}
                  onChange={(e) => updateMember(idx, "contribution", e.target.value)}
                />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {tab === "output" ? (
        <div className="space-y-5">
          <section className="wg-card flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <h1 className="text-lg font-semibold">Task E Assignment Output Report</h1>
              <p className="text-xs text-[var(--wg-ink2)]">
                {analysis
                  ? `a = ${analysis.input.aMm} mm, b = ${analysis.input.bMm} mm, f = ${analysis.input.fGHz} GHz, bounds (${analysis.input.mMax}, ${analysis.input.nMax})`
                  : "No valid analysis loaded"}
              </p>
            </div>
            <div className="no-print flex flex-wrap gap-2">
              <button type="button" onClick={downloadCsv} className="wg-btn-outline text-xs">
                <Download size={14} />
                Download CSV
              </button>
              <button type="button" onClick={copyReportText} className="wg-btn-outline text-xs">
                {copiedReport ? <Check size={14} /> : <Copy size={14} />}
                {copiedReport ? "Copied text" : "Copy as text"}
              </button>
              <button type="button" onClick={() => window.print()} className="wg-btn-primary text-xs">
                <Printer size={14} />
                Print report
              </button>
            </div>
          </section>

          {analysis ? (
            <>
              <div className="grid gap-4 md:grid-cols-2">
                <section className="wg-card p-5 text-sm">
                  <div className="wg-kicker">Task A &amp; B · Mode Generation &amp; Cutoff Ranking</div>
                  <ul className="mt-3 space-y-1.5 font-mono text-xs text-[var(--wg-ink2)]">
                    <li>Total generated modes: <strong className="text-[var(--wg-ink)]">{analysis.counts.total}</strong></li>
                    <li>Dominant mode(s): <strong className="text-[var(--wg-ink)]">{analysis.dominant.join(", ")}</strong></li>
                    <li>Top 5 ranked: <strong className="text-[var(--wg-ink)]">{analysis.topFive.join(", ")}</strong></li>
                    <li>
                      Degenerate groups:{" "}
                      <strong className="text-[var(--wg-ink)]">
                        {analysis.degeneracyGroups.length
                          ? analysis.degeneracyGroups.map((g) => `${g.id} (${g.modeIds.join("=")})`).join("; ")
                          : "None"}
                      </strong>
                    </li>
                  </ul>
                </section>

                <section className="wg-card p-5 text-sm">
                  <div className="wg-kicker">Task C &amp; D · Propagation &amp; Query Summary</div>
                  <ul className="mt-3 space-y-1.5 font-mono text-xs text-[var(--wg-ink2)]">
                    <li>
                      Status counts:{" "}
                      <strong className="text-[var(--wg-ink)]">
                        {analysis.counts.propagating} Propagating, {analysis.counts.atCutoff} At Cutoff,{" "}
                        {analysis.counts.evanescent} Evanescent
                      </strong>
                    </li>
                    <li>
                      Highest vp:{" "}
                      <strong className="text-[var(--wg-ink)]">
                        {analysis.extrema.highestVp.length ? analysis.extrema.highestVp.join(", ") : "None"}
                      </strong>
                    </li>
                    <li>
                      Lowest vg:{" "}
                      <strong className="text-[var(--wg-ink)]">
                        {analysis.extrema.lowestVg.length ? analysis.extrema.lowestVg.join(", ") : "None"}
                      </strong>
                    </li>
                    <li>
                      Single-mode band:{" "}
                      <strong className="text-[var(--wg-ink)]">
                        {analysis.singleModeBand.lowGHz !== null
                          ? `${analysis.singleModeBand.lowGHz.toFixed(4)} – ${analysis.singleModeBand.highGHz.toFixed(4)} GHz`
                          : "N/A"}
                      </strong>
                    </li>
                  </ul>
                </section>
              </div>

              <AssumptionsCard />

              <section className="wg-card overflow-hidden">
                <div className="border-b border-[var(--wg-line)] px-5 py-4">
                  <h2 className="text-base font-semibold">Task E · Complete Parameter Table</h2>
                </div>
                <ModeDataTable modes={analysis.modes} showRank showWavelengths showImpedance fcDigits={4} />
              </section>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
