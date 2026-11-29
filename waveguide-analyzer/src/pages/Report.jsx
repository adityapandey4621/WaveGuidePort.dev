import React, { useEffect, useMemo, useState } from "react";
import { Check, Copy, Download, Printer } from "lucide-react";
import { useWaveguide } from "../context/WaveguideContext";
import { explainMissingMode, modesBelow, modesInRange, searchMode } from "../services/analysisAdapter";
import { PHYSICS_CONSTANTS } from "../engine/constants";
import ErrorBoundary from "../components/common/ErrorBoundary";
import AssumptionsCard from "../components/common/AssumptionsCard";
import ModeDataTable from "../components/tables/ModeDataTable";
import ModeLabel from "../components/common/ModeLabel";
import StatusBadge from "../components/common/StatusBadge";
import { formatFreqGHz, formatQuantity } from "../utils/formatters";

const TEAM_STORAGE_KEY = "wg-team-members";
const OBS_STORAGE_KEY = "wg-observations-notes";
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

function loadObservations() {
  try {
    return window.localStorage.getItem(OBS_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

function csvCellNumber(value, digits = 4) {
  if (value === null || value === undefined) return "N/A";
  if (value === Infinity) return "Infinity";
  if (value === -Infinity) return "-Infinity";
  if (typeof value === "number") {
    if (Number.isNaN(value)) return "N/A";
    if (value === 0) return "0";
    const abs = Math.abs(value);
    if (abs >= 1e5 || abs < 1e-3) return value.toExponential(digits);
    return value.toFixed(digits);
  }
  if (typeof value === "string") {
    return value.replace(/\s*Ω\s*$/i, "").trim();
  }
  return String(value);
}

const WRITTEN_ALGORITHM = [
  "Task A (Input & Mode Generation): Validate waveguide inner dimensions a ≥ b > 0 (mm), operating frequency f > 0 (GHz), and integer bounds 0 ≤ m_max, n_max ≤ 20 with m_max + n_max ≥ 1. Convert to SI meters and Hz. Generate TE(m,n) for m,n ≥ 0 excluding (0,0) and TM(m,n) for m,n ≥ 1, inserting each canonical key ('TE:m:n' / 'TM:m:n') into a Set to prevent duplicates.",
  "Task B (Cutoff & Merge Sort): Compute kc = √[(mπ/a)² + (nπ/b)²] and fc = (c·kc)/(2π) for every mode. Rank modes ascending by fc using recursive Merge Sort (tie-breaking on m, n, then TE before TM). Identify the dominant mode(s) at rank 0, extract the first five modes, and cluster degenerate modes within relative tolerance.",
  "Task C (Propagation & Extrema): Compare f against fc for each mode. If |f − fc|/fc ≤ 1e-9 mark Cutoff (β=0, vp=∞, vg=0, Z_TE=∞, Z_TM=0). If f > fc mark Propagating and compute β, vp, vg, λg=2π/β, Z_TE, Z_TM. If f < fc mark Evanescent and compute α and reactive impedances ±jX. Count regimes and find tied highest vp and lowest vg in a single O(N) scan.",
  "Task D (Search & Range Queries): Build an O(1) normalized Map index from mode labels ('te 10', 'TE₁₀', 'TM 1,1') to records. Execute strict below-frequency (fc < f) and inclusive cutoff-range [min, max] queries using manual binary search (lowerBound / upperBound) in O(log N + K).",
  "Task E (Submission Output & Exports): Present ordered TE/TM mode lists, 4-decimal sorted cutoffs, dominant/first-five summary, propagation counts and tables, tied velocity extrema, shared search results, CSV/text exports, flowchart, complexity analysis, team attribution, and print-ready formatting."
];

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
        if !seen.has(key):
          seen.add(key)
          modes.push({ type: "TE", m, n })
      if m >= 1 && n >= 1:
        key = "TM:" + m + ":" + n
        if !seen.has(key):
          seen.add(key)
          modes.push({ type: "TM", m, n })
  return modes`
  },
  {
    title: "2. Recursive Merge Sort (Task B)",
    code: `function mergeSort(arr, compare):
  if arr.length < 2: return arr.slice()
  mid = floor(arr.length / 2)
  left = mergeSort(arr.slice(0, mid), compare)
  right = mergeSort(arr.slice(mid), compare)
  return merge(left, right, compare)  // fc asc -> m -> n -> TE before TM`
  },
  {
    title: "3. Binary Search Lower/Upper Bound & Strict Below-f (Task D)",
    code: `function lowerBound(sorted, targetHz):
  lo = 0; hi = sorted.length
  while lo < hi:
    mid = floor((lo + hi) / 2)
    if sorted[mid].fcHz >= targetHz: hi = mid else lo = mid + 1
  return lo

function upperBound(sorted, targetHz):
  lo = 0; hi = sorted.length
  while lo < hi:
    mid = floor((lo + hi) / 2)
    if sorted[mid].fcHz > targetHz: hi = mid else lo = mid + 1
  return lo

function findModesBelowFrequency(sorted, fHz):
  return sorted.slice(0, lowerBound(sorted, fHz))  // strict fc < f`
  },
  {
    title: "4. Cutoff Range Query & Map Lookup (Task D)",
    code: `function findModesInCutoffRange(sorted, minHz, maxHz):
  if minHz > maxHz: return []
  start = lowerBound(sorted, minHz)
  end = upperBound(sorted, maxHz)
  return sorted.slice(start, end)

function findByLabel(modeIndexMap, rawLabel):
  return modeIndexMap.get(normalize(rawLabel)) ?? null`
  },
  {
    title: "5. Propagation Calculation — Three Regimes (Task C)",
    code: `function calculatePropagation(fHz, fcHz, type, kc):
  omega = 2 * PI * fHz; k = omega / c; eta = sqrt(mu0 / epsilon0)
  if abs(fHz - fcHz) / fcHz <= 1e-9:
    return { status: "Cutoff", beta: 0, alpha: 0, vp: Infinity, vg: 0, zTE: Infinity, zTM: 0 }
  if fHz > fcHz:
    factor = sqrt(1 - (fcHz / fHz)^2)
    beta = k * factor; vp = c / factor; vg = c * factor
    zTE = eta / factor; zTM = eta * factor
    return { status: "Propagating", beta, alpha: 0, vp, vg, zTE, zTM }
  alpha = kc * sqrt(1 - (fHz / fcHz)^2)
  return { status: "Evanescent", beta: null, alpha, vp: null, vg: null,
           zTE: "+j" + (omega * mu0 / alpha), zTM: "-j" + (alpha / (omega * epsilon0)) }`
  }
];

const COMPLEXITY_ROWS = [
  { op: "Mode Generation + Set Deduplication", time: "O(M · N)", space: "O(M · N)", note: "Canonical key TE:m:n / TM:m:n" },
  { op: "Recursive Merge Sort", time: "O(N log N)", space: "O(N)", note: "Stable sort, deterministic tie-breakers" },
  { op: "Binary Search (below f)", time: "O(log N)", space: "O(1) search", note: "Lower-bound: strict fc < f" },
  { op: "Range Search [min, max]", time: "O(log N + K)", space: "O(K) output", note: "Lower + upper bound slice" },
  { op: "Map Exact Label Lookup", time: "O(1) avg", space: "O(N)", note: "Normalized label key (e.g. TE10)" },
  { op: "Linear Scans (Count & Extrema)", time: "O(N)", space: "O(K) ties", note: "Single linear pass over modes" }
];

const FLOWCHART_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 1160" width="720" height="1160">
  <rect width="720" height="1160" rx="22" fill="#f4f6f0"/>
  <defs>
    <marker id="wg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#3d6a12"/>
    </marker>
  </defs>
  <g font-family="Inter,system-ui,sans-serif" font-size="13" font-weight="600" fill="#10150d" text-anchor="middle">
    <rect x="250" y="24" width="220" height="44" rx="22" fill="#0e1a10"/>
    <text x="360" y="51" fill="#edf1e6">Start</text>
    <path d="M360 68 V96" stroke="#3d6a12" stroke-width="2" marker-end="url(#wg-arrow)"/>

    <rect x="180" y="98" width="360" height="54" rx="14" fill="#ffffff" stroke="#10150d" stroke-opacity="0.24"/>
    <text x="360" y="122">Input &amp; validate</text>
    <text x="360" y="140" font-size="11" font-weight="500" fill="#4b5546">a ≥ b &gt; 0 mm, f &gt; 0 GHz, 0 ≤ m,n ≤ 20, m+n ≥ 1</text>
    <path d="M360 152 V180" stroke="#3d6a12" stroke-width="2" marker-end="url(#wg-arrow)"/>

    <rect x="180" y="182" width="360" height="54" rx="14" fill="#ffffff" stroke="#10150d" stroke-opacity="0.24"/>
    <text x="360" y="206">Generate TE / TM (Set dedupe)</text>
    <text x="360" y="224" font-size="11" font-weight="500" fill="#4b5546">TE(m,n) except (0,0) · TM(m,n) with m,n ≥ 1</text>
    <path d="M360 236 V264" stroke="#3d6a12" stroke-width="2" marker-end="url(#wg-arrow)"/>

    <rect x="180" y="266" width="360" height="54" rx="14" fill="#ffffff" stroke="#10150d" stroke-opacity="0.24"/>
    <text x="360" y="290">Compute kc &amp; cutoff fc</text>
    <text x="360" y="308" font-size="11" font-weight="500" fill="#4b5546">fc = (c / 2) · √[(m/a)² + (n/b)²]</text>
    <path d="M360 320 V348" stroke="#3d6a12" stroke-width="2" marker-end="url(#wg-arrow)"/>

    <rect x="180" y="350" width="360" height="54" rx="14" fill="#c4dc52" stroke="#3d6a12" stroke-opacity="0.45"/>
    <text x="360" y="374">Merge sort ascending by fc</text>
    <text x="360" y="392" font-size="11" font-weight="500" fill="#10150d">Recursive O(N log N) · stable tie-breakers</text>
    <path d="M360 404 V432" stroke="#3d6a12" stroke-width="2" marker-end="url(#wg-arrow)"/>

    <rect x="180" y="434" width="360" height="54" rx="14" fill="#ffffff" stroke="#10150d" stroke-opacity="0.24"/>
    <text x="360" y="458">Dominant / first five / degeneracy</text>
    <text x="360" y="476" font-size="11" font-weight="500" fill="#4b5546">Rank 0 dominant · top 5 · cluster fc ties</text>
    <path d="M360 488 V518" stroke="#3d6a12" stroke-width="2" marker-end="url(#wg-arrow)"/>

    <polygon points="360,520 465,575 360,630 255,575" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/>
    <text x="360" y="579" font-size="14" font-weight="700" fill="#92400e">f &gt; fc?</text>

    <path d="M255 575 H150 V638" fill="none" stroke="#10b981" stroke-width="2" marker-end="url(#wg-arrow)"/>
    <text x="195" y="564" font-size="12" fill="#047857">Yes</text>
    <rect x="35" y="640" width="230" height="72" rx="14" fill="#ecfdf5" stroke="#10b981" stroke-width="1.6"/>
    <text x="150" y="668" fill="#047857">Propagating regime</text>
    <text x="150" y="688" font-size="11" font-weight="500" fill="#10150d">β, vp, vg, λg, Z_TE, Z_TM</text>

    <path d="M465 575 H570 V638" fill="none" stroke="#ef4444" stroke-width="2" marker-end="url(#wg-arrow)"/>
    <text x="525" y="564" font-size="12" fill="#b91c1c">No</text>
    <rect x="455" y="640" width="230" height="72" rx="14" fill="#fef2f2" stroke="#ef4444" stroke-width="1.6"/>
    <text x="570" y="668" fill="#b91c1c">Evanescent / Cutoff</text>
    <text x="570" y="688" font-size="11" font-weight="500" fill="#10150d">α &gt; 0, ±jX (or β=0, vp=∞ at fc)</text>

    <path d="M150 712 V748 H360 V772" fill="none" stroke="#3d6a12" stroke-width="2" marker-end="url(#wg-arrow)"/>
    <path d="M570 712 V748 H360" fill="none" stroke="#3d6a12" stroke-width="2"/>

    <rect x="180" y="774" width="360" height="54" rx="14" fill="#ffffff" stroke="#10150d" stroke-opacity="0.24"/>
    <text x="360" y="798">Count propagating + extrema</text>
    <text x="360" y="816" font-size="11" font-weight="500" fill="#4b5546">Linear O(N) pass: counts, highest vp, lowest vg</text>
    <path d="M360 828 V856" stroke="#3d6a12" stroke-width="2" marker-end="url(#wg-arrow)"/>

    <rect x="180" y="858" width="360" height="54" rx="14" fill="#ffffff" stroke="#10150d" stroke-opacity="0.24"/>
    <text x="360" y="882">Search (name, below f, range)</text>
    <text x="360" y="900" font-size="11" font-weight="500" fill="#4b5546">Map O(1) lookup · binary search O(log N + K)</text>
    <path d="M360 912 V940" stroke="#3d6a12" stroke-width="2" marker-end="url(#wg-arrow)"/>

    <rect x="180" y="942" width="360" height="54" rx="14" fill="#ffffff" stroke="#10150d" stroke-opacity="0.24"/>
    <text x="360" y="966">Output tables, charts &amp; report</text>
    <text x="360" y="984" font-size="11" font-weight="500" fill="#4b5546">Task E summary, CSV export, print layout</text>
    <path d="M360 996 V1024" stroke="#3d6a12" stroke-width="2" marker-end="url(#wg-arrow)"/>

    <rect x="250" y="1026" width="220" height="44" rx="22" fill="#0e1a10"/>
    <text x="360" y="1053" fill="#edf1e6">End</text>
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

function downloadPngFromSvg(svgMarkup, filename, width = 720, height = 1160) {
  const svgBlob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svgBlob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob((pngBlob) => {
        if (pngBlob) {
          const pngUrl = URL.createObjectURL(pngBlob);
          const link = document.createElement("a");
          link.href = pngUrl;
          link.download = filename;
          link.click();
          URL.revokeObjectURL(pngUrl);
        }
      }, "image/png");
    }
    URL.revokeObjectURL(url);
  };
  img.onerror = () => URL.revokeObjectURL(url);
  img.src = url;
}

function buildAutoObservations(analysis) {
  if (!analysis) return [];
  const { input, modes, dominant, degeneracyGroups, counts, extrema, singleModeBand } = analysis;
  const domFc = modes[0]?.fcGHz;
  const facts = [];

  facts.push(
    `Dominant mode(s): ${dominant.join(", ") || "N/A"} at fc = ${domFc !== undefined ? domFc.toFixed(4) : "N/A"} GHz for a = ${input.aMm} mm, b = ${input.bMm} mm.`
  );

  if (dominant.length > 1) {
    facts.push(
      `Single-mode band: None — dominant modes (${dominant.join(" / ")}) are degenerate at ${domFc?.toFixed(4)} GHz.`
    );
  } else if (singleModeBand.lowGHz !== null) {
    facts.push(
      `Single-mode operating band: ${singleModeBand.lowGHz.toFixed(4)} to ${singleModeBand.highGHz.toFixed(4)} GHz (width ${(singleModeBand.highGHz - singleModeBand.lowGHz).toFixed(4)} GHz).`
    );
  }

  facts.push(
    degeneracyGroups.length
      ? `Degenerate groups (${degeneracyGroups.length}): ${degeneracyGroups.map((g) => `${g.id} [${g.modeIds.join(" = ")} @ ${g.fcGHz.toFixed(4)} GHz]`).join("; ")}.`
      : "Degenerate groups: None detected within current mode bounds."
  );

  facts.push(
    `At f = ${input.fGHz} GHz: ${counts.propagating} Propagating, ${counts.atCutoff} At Cutoff, ${counts.evanescent} Evanescent (total ${counts.total} modes).`
  );

  const firstProp = modes.find((m) => m.status === "Propagating" && Number.isFinite(m.vp) && Number.isFinite(m.vg));
  if (firstProp) {
    const cSq = PHYSICS_CONSTANTS.c * PHYSICS_CONSTANTS.c;
    const prod = firstProp.vp * firstProp.vg;
    const relErr = Math.abs(prod - cSq) / cSq;
    facts.push(
      `Dispersion conservation check (${firstProp.id}): vp · vg = ${prod.toExponential(4)} m²/s² vs c² = ${cSq.toExponential(4)} m²/s² (relative error ${relErr.toExponential(2)}).`
    );
  } else {
    facts.push("Dispersion conservation check: No propagating mode exists at this frequency (all modes below or at cutoff).");
  }

  facts.push(
    counts.propagating > 0
      ? `Velocity extrema: Highest vp = ${extrema.highestVp.join(", ")}; Lowest vg = ${extrema.lowestVg.join(", ")}.`
      : "Velocity extrema: None (no propagating mode at operating frequency)."
  );

  return facts;
}

export default function Report() {
  const { analysis, analysisError, retryAnalysis, applyCustomConfig, searchQueries } = useWaveguide();
  const [tab, setTab] = useState("output");
  const [copiedCodeIdx, setCopiedCodeIdx] = useState(-1);
  const [copiedReport, setCopiedReport] = useState(false);
  const [copiedObs, setCopiedObs] = useState("");
  const [showAllPropagation, setShowAllPropagation] = useState(false);
  const [team, setTeam] = useState(loadTeam);
  const [obsNotes, setObsNotes] = useState(loadObservations);

  useEffect(() => {
    try {
      window.localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(team));
    } catch {
      // Ignore storage error
    }
  }, [team]);

  useEffect(() => {
    try {
      window.localStorage.setItem(OBS_STORAGE_KEY, obsNotes);
    } catch {
      // Ignore storage error
    }
  }, [obsNotes]);

  const updateMember = (idx, field, value) => {
    setTeam((prev) => prev.map((member, i) => (i === idx ? { ...member, [field]: value } : member)));
  };

  const teModes = useMemo(() => (analysis?.modes || []).filter((m) => m.type === "TE"), [analysis]);
  const tmModes = useMemo(() => (analysis?.modes || []).filter((m) => m.type === "TM"), [analysis]);
  const firstFiveModes = useMemo(() => (analysis?.modes || []).slice(0, 5), [analysis]);
  const propagatingModes = useMemo(
    () => (analysis?.modes || []).filter((m) => m.status === "Propagating"),
    [analysis]
  );

  const exactTrimmed = searchQueries.exact.trim();
  const exactMatch = useMemo(() => {
    if (!analysis || !exactTrimmed) return null;
    return searchMode(analysis, exactTrimmed);
  }, [analysis, exactTrimmed]);
  const exactMissingReason = useMemo(() => {
    if (!exactTrimmed || exactMatch) return "";
    return explainMissingMode(exactTrimmed, analysis);
  }, [exactTrimmed, exactMatch, analysis]);

  const belowNum = Number(searchQueries.below);
  const belowValid = searchQueries.below.trim() !== "" && Number.isFinite(belowNum) && belowNum > 0;
  const belowResults = useMemo(() => {
    if (!analysis || !belowValid) return [];
    return modesBelow(analysis, belowNum);
  }, [analysis, belowValid, belowNum]);

  const minNum = Number(searchQueries.rangeMin);
  const maxNum = Number(searchQueries.rangeMax);
  const rangeValid =
    searchQueries.rangeMin.trim() !== "" &&
    searchQueries.rangeMax.trim() !== "" &&
    Number.isFinite(minNum) &&
    Number.isFinite(maxNum) &&
    minNum <= maxNum;
  const rangeResults = useMemo(() => {
    if (!analysis || !rangeValid) return [];
    return modesInRange(analysis, minNum, maxNum);
  }, [analysis, rangeValid, minNum, maxNum]);

  const autoFacts = useMemo(() => buildAutoObservations(analysis), [analysis]);

  const downloadCutoffCsv = () => {
    if (!analysis) return;
    const header = "Rank,Mode,Type,m,n,kc_rad_m,fc_GHz,Degeneracy_Group";
    const rows = analysis.modes.map((m, idx) =>
      [
        idx + 1,
        `"${m.id}"`,
        m.type,
        m.m,
        m.n,
        csvCellNumber(m.kc, 4),
        m.fcGHz.toFixed(4),
        `"${m.degeneracyGroupId || "None"}"`
      ].join(",")
    );
    triggerDownload("waveguide-cutoff.csv", [header, ...rows].join("\n"), "text/csv;charset=utf-8");
  };

  const downloadPropagationCsv = () => {
    if (!analysis) return;
    const header =
      "Mode,Type,m,n,fc_GHz,Status,beta_rad_m,alpha_Np_m,vp_m_s,vg_m_s,lambda_c_mm,lambda_g_mm,Z_TE_Ohm,Z_TM_Ohm";
    const rows = analysis.modes.map((m) =>
      [
        `"${m.id}"`,
        m.type,
        m.m,
        m.n,
        m.fcGHz.toFixed(4),
        `"${m.status}"`,
        csvCellNumber(m.beta, 4),
        csvCellNumber(m.alpha, 4),
        csvCellNumber(m.vp, 4),
        csvCellNumber(m.vg, 4),
        csvCellNumber(m.lambdaCMm, 4),
        csvCellNumber(m.lambdaGMm, 4),
        `"${csvCellNumber(m.zTE, 4)}"`,
        `"${csvCellNumber(m.zTM, 4)}"`
      ].join(",")
    );
    triggerDownload("waveguide-propagation.csv", [header, ...rows].join("\n"), "text/csv;charset=utf-8");
  };

  const copyReportText = () => {
    if (!analysis) return;
    const pad = (str, w) => String(str).padEnd(w, " ");
    const lines = [
      "============================================================",
      "WAVEGUIDE ANALYZER — RECTANGULAR WAVEGUIDE REPORT (ECT 307)",
      "============================================================",
      `Dimensions : a = ${analysis.input.aMm} mm, b = ${analysis.input.bMm} mm`,
      `Frequency  : f = ${analysis.input.fGHz} GHz | Bounds: mMax=${analysis.input.mMax}, nMax=${analysis.input.nMax}`,
      "",
      `[TASK A] Valid Modes (${analysis.counts.total} total)`,
      `  TE (${teModes.length}): ${teModes.map((m) => m.id).join(", ")}`,
      `  TM (${tmModes.length}): ${tmModes.map((m) => m.id).join(", ")}`,
      "",
      "[TASK B] Cutoff Ranking & Degeneracies",
      `  Dominant : ${analysis.dominant.join(", ")} (fc = ${analysis.modes[0]?.fcGHz.toFixed(4) ?? "N/A"} GHz)`,
      `  Top 5    : ${firstFiveModes.map((m) => `${m.id}(${m.fcGHz.toFixed(4)})`).join(", ")}`,
      `  Degenerate Groups: ${
        analysis.degeneracyGroups.length
          ? analysis.degeneracyGroups.map((g) => `${g.id}: ${g.modeIds.join("=")}`).join("; ")
          : "None"
      }`,
      "",
      "[TASK C] Propagation Summary",
      `  Counts : ${analysis.counts.propagating} Propagating | ${analysis.counts.atCutoff} At Cutoff | ${analysis.counts.evanescent} Evanescent`,
      `  Highest vp: ${analysis.extrema.highestVp.length ? analysis.extrema.highestVp.join(", ") : "None"}`,
      `  Lowest  vg: ${analysis.extrema.lowestVg.length ? analysis.extrema.lowestVg.join(", ") : "None"}`,
      "",
      "Mode     fc(GHz)   Status        beta(rad/m)  vp(m/s)     vg(m/s)     lambda_g(mm)",
      ...propagatingModes.map((m) =>
        [
          pad(m.id, 9),
          pad(m.fcGHz.toFixed(4), 10),
          pad(m.status, 14),
          pad(formatQuantity(m.beta, 2), 13),
          pad(formatQuantity(m.vp, 2), 12),
          pad(formatQuantity(m.vg, 2), 12),
          formatQuantity(m.lambdaGMm, 2)
        ].join("")
      ),
      "",
      "[TASK D] Shared Search Results",
      `  Exact (${exactTrimmed || "—"}): ${exactMatch ? `${exactMatch.id} fc=${exactMatch.fcGHz.toFixed(4)} GHz (${exactMatch.status})` : exactMissingReason || "N/A"}`,
      `  Below f (< ${searchQueries.below} GHz): ${belowResults.length} mode(s) [${belowResults.map((m) => m.id).join(", ")}]`,
      `  Range [${searchQueries.rangeMin}, ${searchQueries.rangeMax}] GHz: ${rangeResults.length} mode(s) [${rangeResults.map((m) => m.id).join(", ")}]`
    ].join("\n");

    const done = () => {
      setCopiedReport(true);
      window.setTimeout(() => setCopiedReport(false), 1800);
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(lines).then(done, done);
    else done();
  };

  if (analysisError) {
    return <ErrorBoundary error={analysisError} onRetry={retryAnalysis} />;
  }

  const filledTeam = team.filter((m) => m.name.trim() || m.id.trim() || m.contribution.trim());
  const reportDate = new Date().toISOString().slice(0, 10);
  const displayedPropagation = showAllPropagation ? analysis?.modes || [] : propagatingModes;

  const tabs = [
    ["output", "Output"],
    ["algorithm", "Algorithm"],
    ["complexity", "Complexity"],
    ["flowchart", "Flowchart"],
    ["team", "Team"],
    ["observations", "Observations"]
  ];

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
            Square 40×40 @ 9 GHz (3×3)
          </button>
        </div>
      </div>

      {tab === "algorithm" ? (
        <section className="space-y-4">
          <article className="wg-card p-5">
            <h2 className="text-base font-semibold">Written Algorithm (Tasks A–E)</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-[var(--wg-ink2)]">
              {WRITTEN_ALGORITHM.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </article>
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
        <div className="space-y-4">
          <section className="wg-card overflow-hidden">
            <div className="border-b border-[var(--wg-line)] px-5 py-4">
              <h2 className="text-base font-semibold">Algorithmic Complexity Summary</h2>
            </div>
            <div className="technical-scrollbar overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <caption className="sr-only">Algorithmic time and space complexity summary table</caption>
                <thead className="border-b border-[var(--wg-line)]">
                  <tr>
                    <th scope="col" className="table-head px-5 py-3">Operation</th>
                    <th scope="col" className="table-head px-5 py-3">Time</th>
                    <th scope="col" className="table-head px-5 py-3">Space</th>
                    <th scope="col" className="table-head px-5 py-3">Notes</th>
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

          <section className="wg-card p-5 text-sm leading-relaxed text-[var(--wg-ink2)]">
            <h3 className="text-base font-semibold text-[var(--wg-ink)]">Why Merge Sort: T(N) = 2T(N/2) + O(N) = O(N log N)</h3>
            <p className="mt-2">
              Recursive Merge Sort splits the mode array of length <code className="font-mono">N</code> into two equal
              halves at each recursion level (depth <code className="font-mono">log₂ N</code>) and merges them in{" "}
              <code className="font-mono">O(N)</code> linear time, yielding the recurrence{" "}
              <code className="font-mono">T(N) = 2T(N/2) + O(N) = O(N log N)</code> in best, average, and worst cases
              by Master Theorem Case 2. Unlike <code className="font-mono">O(N²)</code> quadratic sorts (Bubble,
              Insertion, Selection) or naive QuickSort (which degrades to <code className="font-mono">O(N²)</code> on
              nearly sorted or tie-heavy inputs), Merge Sort stays deterministic and stable so degenerate modes preserve
              exact tie-breaker order for binary search.
            </p>
          </section>
        </div>
      ) : null}

      {tab === "flowchart" ? (
        <section className="wg-card p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">Analysis Pipeline Flowchart</h2>
              <p className="text-xs text-[var(--wg-ink2)]">
                Complete vertical control flow from validation through propagation branch &amp; Task D/E output
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => triggerDownload("waveguide-flowchart.svg", FLOWCHART_SVG, "image/svg+xml")}
                className="wg-btn-outline text-xs"
              >
                <Download size={14} />
                Download SVG
              </button>
              <button
                type="button"
                onClick={() => downloadPngFromSvg(FLOWCHART_SVG, "waveguide-flowchart.png")}
                className="wg-btn-outline text-xs"
              >
                <Download size={14} />
                Download PNG
              </button>
            </div>
          </div>
          <div
            role="img"
            aria-label="Vertical flowchart of Tasks A through E: Start, Input & Validate, Generate TE/TM with Set dedup, Compute fc, Merge Sort, Dominant and First Five, Decision f > fc, Propagation vs Evanescent, Count and Extrema, Search Tasks D, Output Report, End."
            className="flex justify-center overflow-x-auto rounded-2xl border border-[var(--wg-line)] bg-[#f4f6f0] p-3"
            dangerouslySetInnerHTML={{ __html: FLOWCHART_SVG }}
          />
        </section>
      ) : null}

      {tab === "team" ? (
        <section className="wg-card p-6">
          <h2 className="text-base font-semibold">Project Team (ECT 307 · IIIT Kota)</h2>
          <p className="mt-1 text-xs text-[var(--wg-ink2)]">
            Saved locally in your browser via <code>localStorage</code>. Empty by default; rendered in the Output print
            header.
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

      {tab === "observations" ? (
        <div className="space-y-4">
          <section className="wg-card p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">Auto-Generated Analysis Facts</h2>
                <p className="text-xs text-[var(--wg-ink2)]">
                  Computed directly from the live electromagnetic engine for the active configuration
                </p>
              </div>
              <button
                type="button"
                className="wg-btn-outline text-xs"
                onClick={() => {
                  const text = autoFacts.map((f) => `- ${f}`).join("\n");
                  navigator.clipboard?.writeText(text);
                  setCopiedObs("facts");
                  window.setTimeout(() => setCopiedObs(""), 1600);
                }}
              >
                {copiedObs === "facts" ? <Check size={13} /> : <Copy size={13} />}
                {copiedObs === "facts" ? "Copied facts" : "Copy auto-facts"}
              </button>
            </div>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-[var(--wg-ink)]">
              {autoFacts.map((fact) => (
                <li key={fact} className="font-mono text-xs leading-relaxed">
                  {fact}
                </li>
              ))}
            </ul>
          </section>

          <section className="wg-card p-5 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold">Group Conclusions &amp; Notes</h2>
                <p className="text-xs text-[var(--wg-ink2)]">
                  Draft or edit observations for your final submission (persisted in localStorage)
                </p>
              </div>
              <button
                type="button"
                className="wg-btn-outline text-xs"
                onClick={() => {
                  const combined = [...autoFacts.map((f) => `- ${f}`), obsNotes].filter(Boolean).join("\n\n");
                  navigator.clipboard?.writeText(combined);
                  setCopiedObs("all");
                  window.setTimeout(() => setCopiedObs(""), 1600);
                }}
              >
                {copiedObs === "all" ? <Check size={13} /> : <Copy size={13} />}
                {copiedObs === "all" ? "Copied all" : "Copy conclusions"}
              </button>
            </div>
            <textarea
              aria-label="Group observations and conclusions"
              rows={6}
              className="wg-field mt-3 font-sans text-sm"
              placeholder="Write your group's observations and conclusions here..."
              value={obsNotes}
              onChange={(e) => setObsNotes(e.target.value)}
            />
          </section>
        </div>
      ) : null}

      {tab === "output" ? (
        <div className="space-y-5">
          {/* Print & Submission Header */}
          <section className="wg-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="wg-kicker">ECT 307 · Rectangular Waveguide Submission Report</div>
                <h1 className="mt-1 text-lg font-semibold">Task E Assignment Output Report</h1>
                <p className="mt-1 font-mono text-xs text-[var(--wg-ink2)]">
                  {analysis
                    ? `Geometry: a = ${analysis.input.aMm} mm, b = ${analysis.input.bMm} mm | Frequency: f = ${analysis.input.fGHz} GHz | Bounds: (${analysis.input.mMax}, ${analysis.input.nMax}) | Date: ${reportDate}`
                    : "No valid analysis loaded"}
                </p>
              </div>
              <div className="no-print flex flex-wrap gap-2">
                <button type="button" onClick={downloadCutoffCsv} className="wg-btn-outline text-xs">
                  <Download size={14} />
                  CSV (Cutoff)
                </button>
                <button type="button" onClick={downloadPropagationCsv} className="wg-btn-outline text-xs">
                  <Download size={14} />
                  CSV (Propagation)
                </button>
                <button type="button" onClick={copyReportText} className="wg-btn-outline text-xs">
                  {copiedReport ? <Check size={14} /> : <Copy size={14} />}
                  {copiedReport ? "Copied text" : "Copy as text"}
                </button>
                <button type="button" onClick={() => window.print()} className="wg-btn-primary text-xs">
                  <Printer size={14} />
                  Print
                </button>
              </div>
            </div>

            <div className="mt-4 border-t border-[var(--wg-line)] pt-3">
              <div className="text-xs font-semibold text-[var(--wg-ink2)]">Team Members</div>
              {filledTeam.length ? (
                <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {filledTeam.map((m, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-[var(--wg-line)] bg-[var(--wg-paper)] px-3 py-2 text-xs"
                    >
                      <span className="font-semibold text-[var(--wg-ink)]">{m.name || "Unnamed"}</span>
                      {m.id ? <span className="ml-1.5 font-mono text-[var(--wg-ink2)]">({m.id})</span> : null}
                      {m.contribution ? <div className="mt-0.5 text-[var(--wg-ink2)]">{m.contribution}</div> : null}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-xs text-[var(--wg-ink2)]">
                  No team members entered yet (add up to 5 members in the Team tab).
                </p>
              )}
            </div>
          </section>

          {analysis ? (
            <>
              {/* 1. Task A: TE Mode List & TM Mode List */}
              <div className="grid gap-4 md:grid-cols-2">
                <section className="wg-card p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold">TE Mode List ({teModes.length})</h2>
                    <span className="font-mono text-xs text-[var(--wg-ink2)]">m, n ≥ 0 excluding (0,0)</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {teModes.map((m) => (
                      <span
                        key={m.id}
                        className="wg-pill border border-[var(--wg-line)] bg-[var(--wg-paper)] px-2.5 py-0.5 font-mono text-xs"
                      >
                        {m.id}
                      </span>
                    ))}
                  </div>
                </section>

                <section className="wg-card p-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold">TM Mode List ({tmModes.length})</h2>
                    <span className="font-mono text-xs text-[var(--wg-ink2)]">m ≥ 1 and n ≥ 1</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {tmModes.length ? (
                      tmModes.map((m) => (
                        <span
                          key={m.id}
                          className="wg-pill border border-[var(--wg-line)] bg-[var(--wg-paper)] px-2.5 py-0.5 font-mono text-xs"
                        >
                          {m.id}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-[var(--wg-ink2)]">No TM modes for current bounds.</span>
                    )}
                  </div>
                </section>
              </div>

              {/* 2. Task B: Sorted Cutoff Table (4 decimals) */}
              <section className="wg-card print-page-break overflow-hidden">
                <div className="flex items-center justify-between border-b border-[var(--wg-line)] px-5 py-4">
                  <div>
                    <h2 className="text-base font-semibold">Sorted Cutoff Table (4 decimals)</h2>
                    <p className="text-xs text-[var(--wg-ink2)]">Ascending merge-sorted cutoff ranking</p>
                  </div>
                  <span className="font-mono text-xs text-[var(--wg-ink2)]">{analysis.counts.total} modes</span>
                </div>
                <div className="technical-scrollbar overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <caption className="sr-only">Sorted cutoff frequency table to 4 decimal places</caption>
                    <thead className="border-b border-[var(--wg-line)]">
                      <tr>
                        <th scope="col" className="table-head px-4 py-3">#</th>
                        <th scope="col" className="table-head px-4 py-3">Mode</th>
                        <th scope="col" className="table-head px-4 py-3">Type</th>
                        <th scope="col" className="table-head px-4 py-3">kc (rad/m)</th>
                        <th scope="col" className="table-head px-4 py-3">fc (GHz)</th>
                        <th scope="col" className="table-head px-4 py-3">Degeneracy</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analysis.modes.map((m, idx) => (
                        <tr key={m.id} className="border-b border-[var(--wg-line)] last:border-b-0">
                          <td className="px-4 py-2.5 font-mono text-xs text-[var(--wg-ink2)]">{idx + 1}</td>
                          <td className="px-4 py-2.5 text-[var(--wg-accent-fg)]">
                            <ModeLabel mode={m} />
                          </td>
                          <td className="px-4 py-2.5 text-[var(--wg-ink2)]">{m.type}</td>
                          <td className="px-4 py-2.5 font-mono text-[var(--wg-ink2)]">{m.kc.toFixed(3)}</td>
                          <td className="px-4 py-2.5 font-mono">{m.fcGHz.toFixed(4)} GHz</td>
                          <td className="px-4 py-2.5 font-mono text-xs text-[var(--wg-ink2)]">
                            {m.isDegenerate ? m.degeneracyGroupId : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* 3. Task B: Dominant Mode + First Five Modes Table */}
              <div className="space-y-4">
                <section className="wg-card p-5 text-sm">
                  <div className="wg-kicker">Task A &amp; B · Dominant Mode &amp; Degeneracies</div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-xs text-[var(--wg-ink2)]">Dominant mode(s): </span>
                      <strong className="font-mono text-[var(--wg-accent-fg)]">{analysis.dominant.join(", ")}</strong>
                      <span className="ml-2 font-mono text-xs text-[var(--wg-ink2)]">
                        (fc = {analysis.modes[0]?.fcGHz.toFixed(4)} GHz)
                      </span>
                    </div>
                    <div className="font-mono text-xs text-[var(--wg-ink2)]">
                      Degenerate groups:{" "}
                      <strong className="text-[var(--wg-ink)]">
                        {analysis.degeneracyGroups.length
                          ? analysis.degeneracyGroups.map((g) => `${g.id} (${g.modeIds.join("=")})`).join("; ")
                          : "None"}
                      </strong>
                    </div>
                  </div>
                </section>

                <section className="wg-card overflow-hidden">
                  <div className="border-b border-[var(--wg-line)] px-5 py-4">
                    <h2 className="text-base font-semibold">First Five Modes</h2>
                  </div>
                  <ModeDataTable modes={firstFiveModes} showRank fcDigits={4} />
                </section>
              </div>

              {/* 4. Task C: Propagation Status Counts */}
              <section className="wg-card print-page-break p-5">
                <div className="wg-kicker">Task C · Propagation Status Counts</div>
                <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-xs">
                  <span className="rounded-full border border-[var(--wg-prop-border)] bg-[var(--wg-prop-bg)] px-3 py-1 text-[var(--wg-prop-fg)]">
                    Propagating: {analysis.counts.propagating}
                  </span>
                  <span className="rounded-full border border-[var(--wg-cutoff-border)] bg-[var(--wg-cutoff-bg)] px-3 py-1 text-[var(--wg-cutoff-fg)]">
                    At Cutoff: {analysis.counts.atCutoff}
                  </span>
                  <span className="rounded-full border border-[var(--wg-evan-border)] bg-[var(--wg-evan-bg)] px-3 py-1 text-[var(--wg-evan-fg)]">
                    Evanescent: {analysis.counts.evanescent}
                  </span>
                  <span className="rounded-full border border-[var(--wg-line)] px-3 py-1 text-[var(--wg-ink2)]">
                    Total: {analysis.counts.total}
                  </span>
                  <span className="rounded-full border border-[var(--wg-line)] px-3 py-1 text-[var(--wg-ink2)]">
                    Single-mode band:{" "}
                    {analysis.dominant.length > 1
                      ? "None (degenerate)"
                      : analysis.singleModeBand.lowGHz !== null
                        ? `${analysis.singleModeBand.lowGHz.toFixed(4)} – ${analysis.singleModeBand.highGHz.toFixed(4)} GHz`
                        : "N/A"}
                  </span>
                </div>
              </section>

              {/* 5. Task C: Propagation Table (PROPAGATING modes only + toggle) */}
              <section className="wg-card overflow-hidden">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--wg-line)] px-5 py-4">
                  <div>
                    <h2 className="text-base font-semibold">
                      Task E · {showAllPropagation ? "Complete Propagation Table" : "Propagating Modes Table"}
                    </h2>
                    <p className="text-xs text-[var(--wg-ink2)]">
                      Showing {displayedPropagation.length} of {analysis.counts.total} modes (β, vp, vg, Z_TE, Z_TM, λc, λg)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAllPropagation((v) => !v)}
                    className="no-print wg-btn-outline text-xs"
                  >
                    {showAllPropagation
                      ? `Show propagating only (${propagatingModes.length})`
                      : `Show all modes (${analysis.counts.total})`}
                  </button>
                </div>
                {displayedPropagation.length ? (
                  <ModeDataTable modes={displayedPropagation} showRank showWavelengths showImpedance fcDigits={4} />
                ) : (
                  <div className="px-5 py-6 text-sm text-[var(--wg-ink2)]">
                    No propagating mode at f = {analysis.input.fGHz} GHz. Toggle &ldquo;Show all modes&rdquo; to inspect
                    evanescent parameters.
                  </div>
                )}
              </section>

              {/* 6. Task C: Extrema Card */}
              <section className="wg-card p-5 text-sm">
                <div className="wg-kicker">Task C · Velocity Extrema (Propagating Modes)</div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 font-mono text-xs">
                  <div className="rounded-2xl border border-[var(--wg-line)] bg-[var(--wg-paper)] p-3.5">
                    <div className="text-[var(--wg-ink2)]">Highest Phase Velocity (vp)</div>
                    <div className="mt-1 font-semibold text-[var(--wg-ink)]">
                      {analysis.extrema.highestVp.length ? analysis.extrema.highestVp.join(", ") : "No propagating mode"}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-[var(--wg-line)] bg-[var(--wg-paper)] p-3.5">
                    <div className="text-[var(--wg-ink2)]">Lowest Group Velocity (vg)</div>
                    <div className="mt-1 font-semibold text-[var(--wg-ink)]">
                      {analysis.extrema.lowestVg.length ? analysis.extrema.lowestVg.join(", ") : "No propagating mode"}
                    </div>
                  </div>
                </div>
              </section>

              {/* 7. Task D: Search Results Card (shared from Mode Explorer) */}
              <section className="wg-card print-page-break p-5 text-sm">
                <div className="wg-kicker">Task D · Search &amp; Filter Summary (Shared with Mode Explorer)</div>
                <div className="mt-3 grid gap-3 lg:grid-cols-3 text-xs">
                  <div className="rounded-2xl border border-[var(--wg-line)] bg-[var(--wg-paper)] p-3.5">
                    <div className="font-semibold text-[var(--wg-ink)]">Exact Search: &ldquo;{exactTrimmed || "—"}&rdquo;</div>
                    {exactMatch ? (
                      <div className="mt-2 flex items-center justify-between gap-2 font-mono">
                        <span>
                          {exactMatch.id} · {exactMatch.fcGHz.toFixed(4)} GHz
                        </span>
                        <StatusBadge status={exactMatch.status} />
                      </div>
                    ) : (
                      <p className="mt-2 text-[var(--wg-evan-fg)]">{exactMissingReason || "No query entered."}</p>
                    )}
                  </div>

                  <div className="rounded-2xl border border-[var(--wg-line)] bg-[var(--wg-paper)] p-3.5">
                    <div className="font-semibold text-[var(--wg-ink)]">
                      Below Frequency (fc &lt; {searchQueries.below || "—"} GHz)
                    </div>
                    <p className="mt-2 font-mono text-[var(--wg-ink2)]">
                      {belowValid
                        ? `${belowResults.length} match(es): ${belowResults.length ? belowResults.map((m) => m.id).join(", ") : "None"}`
                        : "Invalid threshold"}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[var(--wg-line)] bg-[var(--wg-paper)] p-3.5">
                    <div className="font-semibold text-[var(--wg-ink)]">
                      Cutoff Range [{searchQueries.rangeMin || "—"}, {searchQueries.rangeMax || "—"}] GHz
                    </div>
                    <p className="mt-2 font-mono text-[var(--wg-ink2)]">
                      {rangeValid
                        ? `${rangeResults.length} match(es): ${rangeResults.length ? rangeResults.map((m) => m.id).join(", ") : "None"}`
                        : "Invalid range"}
                    </p>
                  </div>
                </div>
              </section>

              <AssumptionsCard />
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
