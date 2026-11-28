import React, { useState, useEffect } from "react";
import { Play, CheckCircle2, XCircle, RefreshCw, ChevronDown, ChevronRight, Check, ShieldCheck } from "lucide-react";
import { generateModes } from "../engine/modeGenerator.js";
import { calculateCutoff, assignDegeneracyGroups } from "../engine/cutoffCalculator.js";
import { calculatePropagation } from "../engine/propagationCalculator.js";
import { mergeSort, defaultModeComparator } from "../algorithms/mergeSort.js";
import { lowerBound, upperBound } from "../algorithms/binarySearch.js";
import { findModesBelowFrequency, findModesInCutoffRange } from "../algorithms/frequencyFilter.js";
import { normalizeModeLabel, buildModeIndex, findModeByLabel } from "../algorithms/modeSearch.js";
import { analyzeWaveguide } from "../engine/analysisEngine.js";
import { PHYSICS_CONSTANTS } from "../engine/constants.js";

function executeAllTests() {
  const suites = [];
  const startTotal = performance.now();

  // Suite 1: Task A - Waveguide Geometry & Mode Generation
  {
    const suiteName = "Task A: Geometry & Mode Generation";
    const tests = [];
    const t0 = performance.now();

    // Test 1.1: Mode Generation Counts
    try {
      const modes = generateModes({ aMm: 22.86, bMm: 10.16, mMax: 2, nMax: 2 });
      const pass = modes.length === 12;
      tests.push({
        name: "Generate TE and TM modes up to m=2, n=2",
        expected: "12 valid modes (8 TE + 4 TM)",
        actual: `${modes.length} modes generated`,
        passed: pass
      });
    } catch (e) {
      tests.push({ name: "Generate TE and TM modes up to m=2, n=2", passed: false, actual: e.message });
    }

    // Test 1.2: Boundary Condition - TE00 excluded
    try {
      const modes = generateModes({ aMm: 22.86, bMm: 10.16, mMax: 3, nMax: 3 });
      const hasTE00 = modes.some((m) => m.type === "TE" && m.m === 0 && m.n === 0);
      tests.push({
        name: "Boundary Condition: TE00 mode is physically excluded",
        expected: "No TE00 mode",
        actual: hasTE00 ? "Found TE00" : "TE00 correctly excluded",
        passed: !hasTE00
      });
    } catch (e) {
      tests.push({ name: "Boundary Condition: TE00 excluded", passed: false, actual: e.message });
    }

    // Test 1.3: Boundary Condition - TMm0 and TM0n excluded
    try {
      const modes = generateModes({ aMm: 22.86, bMm: 10.16, mMax: 3, nMax: 3 });
      const hasTM0 = modes.some((m) => m.type === "TM" && (m.m === 0 || m.n === 0));
      tests.push({
        name: "Boundary Condition: TM modes with m=0 or n=0 vanish identically",
        expected: "No TMm0 or TM0n modes",
        actual: hasTM0 ? "Found invalid TM modes" : "All TM modes have m >= 1 and n >= 1",
        passed: !hasTM0
      });
    } catch (e) {
      tests.push({ name: "Boundary Condition: TM vanish", passed: false, actual: e.message });
    }

    // Test 1.4: Duplicate Prevention
    try {
      const modes = generateModes({ aMm: 22.86, bMm: 10.16, mMax: 3, nMax: 3 });
      const ids = modes.map((m) => m.id);
      const unique = new Set(ids);
      const pass = ids.length === unique.size;
      tests.push({
        name: "Hash Set Duplicate Prevention: Zero duplicate records",
        expected: "All unique mode identifiers",
        actual: `${ids.length} modes, ${unique.size} unique keys`,
        passed: pass
      });
    } catch (e) {
      tests.push({ name: "Duplicate Prevention", passed: false, actual: e.message });
    }

    suites.push({
      id: "suite-1",
      name: suiteName,
      duration: (performance.now() - t0).toFixed(2),
      tests,
      passed: tests.every((t) => t.passed)
    });
  }

  // Suite 2: Task B - Cutoff Frequency & WR-90 Reference Benchmark
  {
    const suiteName = "Task B: Cutoff Frequency & WR-90 Benchmark";
    const tests = [];
    const t0 = performance.now();

    const aM = 0.02286;
    const bM = 0.01016;

    try {
      const { fcGHz, kc } = calculateCutoff(aM, bM, 1, 0);
      const refGHz = 6.557;
      const pass = Math.abs(fcGHz - refGHz) < 0.002;
      tests.push({
        name: "WR-90 TE10 Analytical Cutoff Frequency",
        expected: `${refGHz} GHz ± 0.002 GHz`,
        actual: `${fcGHz.toFixed(4)} GHz`,
        passed: pass
      });

      const expectedKc = Math.PI / aM;
      const passKc = Math.abs(kc - expectedKc) < 1e-4;
      tests.push({
        name: "TE10 Transverse Wavenumber kc = π / a",
        expected: `${expectedKc.toFixed(3)} rad/m`,
        actual: `${kc.toFixed(3)} rad/m`,
        passed: passKc
      });
    } catch (e) {
      tests.push({ name: "WR-90 Cutoff", passed: false, actual: e.message });
    }

    suites.push({
      id: "suite-2",
      name: suiteName,
      duration: (performance.now() - t0).toFixed(2),
      tests,
      passed: tests.every((t) => t.passed)
    });
  }

  // Suite 3: Task B - Degeneracy Identification
  {
    const suiteName = "Task B: Mode Degeneracy Grouping";
    const tests = [];
    const t0 = performance.now();

    try {
      const aM = 0.02286;
      const bM = 0.01016;
      const te11 = { id: "TE11", type: "TE", m: 1, n: 1, ...calculateCutoff(aM, bM, 1, 1) };
      const tm11 = { id: "TM11", type: "TM", m: 1, n: 1, ...calculateCutoff(aM, bM, 1, 1) };

      const grouped = assignDegeneracyGroups([te11, tm11]);
      const passMatch = Math.abs(grouped[0].fcHz - grouped[1].fcHz) < 1e-6;
      const passGroup = grouped[0].degeneracyGroupId === grouped[1].degeneracyGroupId;
      const passFlag = grouped[0].isDegenerate && grouped[1].isDegenerate;

      tests.push({
        name: "TE11 and TM11 identical cutoff frequency match",
        expected: "Identical fcHz within floating tolerance",
        actual: `TE11: ${grouped[0].fcGHz.toFixed(3)} GHz, TM11: ${grouped[1].fcGHz.toFixed(3)} GHz`,
        passed: passMatch
      });

      tests.push({
        name: "Assign shared Degeneracy Group ID",
        expected: "Same groupId and isDegenerate = true",
        actual: `Group: ${grouped[0].degeneracyGroupId}, Count: ${grouped[0].degeneracyCount}`,
        passed: passGroup && passFlag
      });
    } catch (e) {
      tests.push({ name: "Degeneracy Grouping", passed: false, actual: e.message });
    }

    suites.push({
      id: "suite-3",
      name: suiteName,
      duration: (performance.now() - t0).toFixed(2),
      tests,
      passed: tests.every((t) => t.passed)
    });
  }

  // Suite 4: Task B - Custom Merge Sort Algorithm
  {
    const suiteName = "Task B: Recursive Merge Sort (O(N log N))";
    const tests = [];
    const t0 = performance.now();

    try {
      const sample = [
        { id: "TE20", fcHz: 13.11e9, m: 2, n: 0, type: "TE" },
        { id: "TE10", fcHz: 6.55e9, m: 1, n: 0, type: "TE" },
        { id: "TE01", fcHz: 14.75e9, m: 0, n: 1, type: "TE" },
        { id: "TM11", fcHz: 16.15e9, m: 1, n: 1, type: "TM" },
        { id: "TE11", fcHz: 16.15e9, m: 1, n: 1, type: "TE" }
      ];

      const sorted = mergeSort(sample, defaultModeComparator);

      const isAscending = sorted.every((m, idx) => idx === 0 || m.fcHz >= sorted[idx - 1].fcHz);
      tests.push({
        name: "Ascending Cutoff Frequency Sorting",
        expected: "TE10 < TE20 < TE01 < (TE11, TM11)",
        actual: sorted.map((m) => m.id).join(" → "),
        passed: isAscending
      });

      // Tie breaker check: TE before TM
      const te11Idx = sorted.findIndex((m) => m.id === "TE11");
      const tm11Idx = sorted.findIndex((m) => m.id === "TM11");
      const tieBreakerPass = te11Idx < tm11Idx;

      tests.push({
        name: "Deterministic 4-Tier Tie-Breaking (TE before TM on equal fc, m, n)",
        expected: "TE11 precedes TM11",
        actual: `TE11 index: ${te11Idx}, TM11 index: ${tm11Idx}`,
        passed: tieBreakerPass
      });
    } catch (e) {
      tests.push({ name: "Merge Sort", passed: false, actual: e.message });
    }

    suites.push({
      id: "suite-4",
      name: suiteName,
      duration: (performance.now() - t0).toFixed(2),
      tests,
      passed: tests.every((t) => t.passed)
    });
  }

  // Suite 5: Task C - Propagation Regimes & Physics Conservation
  {
    const suiteName = "Task C: Propagation Regimes & Physics Conservation";
    const tests = [];
    const t0 = performance.now();

    const c = PHYSICS_CONSTANTS.c;
    const aM = 0.02286;
    const kc = Math.PI / aM;
    const fcHz = (c * kc) / (2 * Math.PI); // ~6.557 GHz

    try {
      // 5.1 Propagating regime
      const prop10 = calculatePropagation(10.0e9, fcHz, "TE", kc);
      const isProp = prop10.status === "Propagating" && prop10.beta > 0 && prop10.alpha === 0;
      tests.push({
        name: "Propagating Regime (f = 10 GHz > fc = 6.56 GHz)",
        expected: "Status: Propagating, β > 0, α = 0",
        actual: `Status: ${prop10.status}, β: ${prop10.beta.toFixed(2)} rad/m, α: ${prop10.alpha}`,
        passed: isProp
      });

      // 5.2 Conservation vp * vg = c^2
      const product = prop10.vp * prop10.vg;
      const cSq = c * c;
      const conservationPass = Math.abs((product - cSq) / cSq) < 1e-7;
      tests.push({
        name: "Wave Velocity Energy Conservation (vp · vg = c²)",
        expected: `c² = ${cSq.toExponential(4)} m²/s²`,
        actual: `vp · vg = ${product.toExponential(4)} m²/s²`,
        passed: conservationPass
      });

      // 5.3 Evanescent regime
      const prop5 = calculatePropagation(5.0e9, fcHz, "TE", kc);
      const isEvan = prop5.status === "Evanescent" && prop5.alpha > 0 && prop5.beta === null;
      tests.push({
        name: "Evanescent Regime (f = 5 GHz < fc = 6.56 GHz)",
        expected: "Status: Evanescent, α > 0, β: null, reactive impedance",
        actual: `Status: ${prop5.status}, α: ${prop5.alpha.toFixed(2)} Np/m, ZTE: ${prop5.zTE}`,
        passed: isEvan
      });

      // 5.4 Cutoff boundary
      const propCut = calculatePropagation(fcHz, fcHz, "TE", kc);
      const isCut = propCut.status === "Cutoff" && propCut.beta === 0 && propCut.vp === Infinity;
      tests.push({
        name: "Cutoff Boundary Edge (f = fc)",
        expected: "Status: Cutoff, β = 0, vp = ∞, vg = 0",
        actual: `Status: ${propCut.status}, β: ${propCut.beta}, vp: ${propCut.vp}, vg: ${propCut.vg}`,
        passed: isCut
      });
    } catch (e) {
      tests.push({ name: "Propagation Regimes", passed: false, actual: e.message });
    }

    suites.push({
      id: "suite-5",
      name: suiteName,
      duration: (performance.now() - t0).toFixed(2),
      tests,
      passed: tests.every((t) => t.passed)
    });
  }

  // Suite 6: Task D - Exact Label Search & Binary Range Filtering
  {
    const suiteName = "Task D: Map Search & Binary Range Filters";
    const tests = [];
    const t0 = performance.now();

    try {
      const sortedModes = [
        { id: "TE10", fcHz: 6.55e9 },
        { id: "TE20", fcHz: 13.11e9 },
        { id: "TE01", fcHz: 14.75e9 },
        { id: "TE11", fcHz: 16.15e9 },
        { id: "TM11", fcHz: 16.15e9 },
        { id: "TE30", fcHz: 19.67e9 }
      ];

      // Map Exact Lookup
      const index = buildModeIndex(sortedModes);
      const foundTE10 = findModeByLabel(index, " te 10 ");
      const foundTM11 = findModeByLabel(index, "tm-11");
      const passMap = foundTE10?.id === "TE10" && foundTM11?.id === "TM11";

      tests.push({
        name: "O(1) Hash Map Mode Lookup (Normalized Labels)",
        expected: "Resolve ' te 10 ' to TE10 and 'tm-11' to TM11",
        actual: `Resolved: ${foundTE10?.id} and ${foundTM11?.id}`,
        passed: passMap
      });

      // Binary Search Filter below frequency
      const below15 = findModesBelowFrequency(sortedModes, 15.0e9);
      const passBelow = below15.length === 3 && below15[2].id === "TE01";
      tests.push({
        name: "Binary Search: Find modes with fc < 15 GHz (O(log N))",
        expected: "3 modes (TE10, TE20, TE01)",
        actual: `${below15.length} modes found: ${below15.map((m) => m.id).join(", ")}`,
        passed: passBelow
      });

      // Binary Search Range filter
      const inRange = findModesInCutoffRange(sortedModes, 13.0e9, 17.0e9);
      const passRange = inRange.length === 4 && inRange[0].id === "TE20" && inRange[3].id === "TM11";
      tests.push({
        name: "Binary Search: Range filter [13 GHz, 17 GHz] (O(log N + K))",
        expected: "4 modes (TE20, TE01, TE11, TM11)",
        actual: `${inRange.length} modes found: ${inRange.map((m) => m.id).join(", ")}`,
        passed: passRange
      });
    } catch (e) {
      tests.push({ name: "Search and Filters", passed: false, actual: e.message });
    }

    suites.push({
      id: "suite-6",
      name: suiteName,
      duration: (performance.now() - t0).toFixed(2),
      tests,
      passed: tests.every((t) => t.passed)
    });
  }

  // Suite 7: Task E - End-to-End Analysis Pipeline
  {
    const suiteName = "Task E: End-to-End Analysis Pipeline";
    const tests = [];
    const t0 = performance.now();

    try {
      const analysis = analyzeWaveguide({
        aMm: 22.86,
        bMm: 10.16,
        fGHz: 10.0,
        mMax: 3,
        nMax: 3
      });

      const passValid = analysis.valid && analysis.error === null;
      tests.push({
        name: "Pipeline Execution & Validation",
        expected: "valid: true, error: null",
        actual: `valid: ${analysis.valid}`,
        passed: passValid
      });

      const passDom = analysis.dominantMode?.id === "TE10" && analysis.dominantMode.isDominant === true;
      tests.push({
        name: "Dominant Mode Identification",
        expected: "TE10 is dominant",
        actual: `Dominant mode: ${analysis.dominantMode?.id}`,
        passed: passDom
      });

      const passPropCount = analysis.propagatingCount === 1 && analysis.propagatingModes[0].id === "TE10";
      tests.push({
        name: "Propagating Mode Count at 10 GHz",
        expected: "1 propagating mode (TE10)",
        actual: `${analysis.propagatingCount} mode(s) propagating`,
        passed: passPropCount
      });

      const passExtrema = analysis.extrema.highestVpMode?.id === "TE10" && analysis.extrema.lowestVgMode?.id === "TE10";
      tests.push({
        name: "Extrema: Mode with highest vp and lowest vg",
        expected: "TE10 identified as propagating extremum",
        actual: `highestVp: ${analysis.extrema.highestVpMode?.id}, lowestVg: ${analysis.extrema.lowestVgMode?.id}`,
        passed: passExtrema
      });
    } catch (e) {
      tests.push({ name: "End-to-End Pipeline", passed: false, actual: e.message });
    }

    suites.push({
      id: "suite-7",
      name: suiteName,
      duration: (performance.now() - t0).toFixed(2),
      tests,
      passed: tests.every((t) => t.passed)
    });
  }

  const totalDuration = (performance.now() - startTotal).toFixed(2);
  const totalAssertions = suites.reduce((acc, s) => acc + s.tests.length, 0);
  const passedAssertions = suites.reduce((acc, s) => acc + s.tests.filter((t) => t.passed).length, 0);
  const allPassed = passedAssertions === totalAssertions;

  return {
    suites,
    totalDuration,
    totalAssertions,
    passedAssertions,
    allPassed
  };
}

export default function TestRunner() {
  const [results, setResults] = useState(null);
  const [running, setRunning] = useState(false);
  const [expandedSuites, setExpandedSuites] = useState({ "suite-1": true, "suite-2": true });

  const runTests = () => {
    setRunning(true);
    setTimeout(() => {
      const res = executeAllTests();
      setResults(res);
      setRunning(false);
    }, 150);
  };

  useEffect(() => {
    runTests();
  }, []);

  const toggleSuite = (id) => {
    setExpandedSuites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const expandAll = () => {
    if (!results) return;
    const all = {};
    results.suites.forEach((s) => {
      all[s.id] = true;
    });
    setExpandedSuites(all);
  };

  const collapseAll = () => {
    setExpandedSuites({});
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="panel flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-cyan" size={22} />
            <h1 className="text-lg font-bold text-slate-100">Interactive Backend & DSA Test Suite</h1>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Executes and validates all analytical physics formulas, boundary conditions, and custom DSA modules directly in your browser.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={runTests}
            disabled={running}
            className="flex items-center gap-2 rounded-md bg-cyan px-4 py-2 font-medium text-obsidian shadow transition hover:bg-cyan/90 disabled:opacity-50"
          >
            {running ? <RefreshCw className="animate-spin" size={16} /> : <Play size={16} />}
            <span>{running ? "Running Tests..." : "Run All Tests"}</span>
          </button>
        </div>
      </div>

      {/* Summary Metrics */}
      {results && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="panel p-4">
            <div className="text-xs text-slate-400">Overall Suite Status</div>
            <div className="mt-2 flex items-center gap-2">
              {results.allPassed ? (
                <>
                  <CheckCircle2 className="text-emerald" size={24} />
                  <span className="text-xl font-bold text-emerald">ALL PASSING</span>
                </>
              ) : (
                <>
                  <XCircle className="text-rose-500" size={24} />
                  <span className="text-xl font-bold text-rose-500">FAILURES DETECTED</span>
                </>
              )}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              {results.suites.length} test suites executed
            </div>
          </div>

          <div className="panel p-4">
            <div className="text-xs text-slate-400">Total Assertions Passed</div>
            <div className="mt-2 text-2xl font-bold font-mono text-cyan">
              {results.passedAssertions} <span className="text-sm font-normal text-slate-400">/ {results.totalAssertions}</span>
            </div>
            <div className="mt-1 text-xs text-slate-500">
              {((results.passedAssertions / results.totalAssertions) * 100).toFixed(0)}% passing rate
            </div>
          </div>

          <div className="panel p-4">
            <div className="text-xs text-slate-400">Execution Benchmark</div>
            <div className="mt-2 text-2xl font-bold font-mono text-slate-100">
              {results.totalDuration} <span className="text-sm font-normal text-slate-400">ms</span>
            </div>
            <div className="mt-1 text-xs text-slate-500">In-browser zero overhead</div>
          </div>

          <div className="panel p-4">
            <div className="text-xs text-slate-400">DSA Algorithms Tested</div>
            <div className="mt-2 text-sm font-semibold text-slate-200">
              MergeSort · BinarySearch · Map · Set
            </div>
            <div className="mt-1 text-xs text-slate-500">Pure custom implementations</div>
          </div>
        </div>
      )}

      {/* Controls to expand/collapse */}
      <div className="flex items-center justify-between px-1">
        <h2 className="text-sm font-semibold text-slate-300">Detailed Test Suites</h2>
        <div className="flex gap-3 text-xs text-cyan">
          <button onClick={expandAll} className="hover:underline">Expand All</button>
          <span className="text-slate-600">|</span>
          <button onClick={collapseAll} className="hover:underline">Collapse All</button>
        </div>
      </div>

      {/* Test Suites Accordion */}
      {results && (
        <div className="space-y-3">
          {results.suites.map((suite) => {
            const isExpanded = !!expandedSuites[suite.id];
            return (
              <div key={suite.id} className="panel overflow-hidden border border-hairline">
                <button
                  onClick={() => toggleSuite(suite.id)}
                  className="flex w-full items-center justify-between p-4 text-left hover:bg-slate-800/30 transition"
                >
                  <div className="flex items-center gap-3">
                    {suite.passed ? (
                      <CheckCircle2 className="text-emerald shrink-0" size={18} />
                    ) : (
                      <XCircle className="text-rose-500 shrink-0" size={18} />
                    )}
                    <span className="font-semibold text-sm text-slate-200">{suite.name}</span>
                    <span className="rounded border border-hairline px-2 py-0.5 font-mono text-[11px] text-slate-400">
                      {suite.tests.filter((t) => t.passed).length}/{suite.tests.length} pass
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="font-mono">{suite.duration} ms</span>
                    {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-hairline bg-slate-950/40 p-4 space-y-3">
                    {suite.tests.map((test, idx) => (
                      <div
                        key={idx}
                        className="rounded border border-hairline/60 bg-panel/70 p-3 text-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-slate-200">{test.name}</span>
                          <span
                            className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                              test.passed
                                ? "bg-emerald/10 text-emerald border border-emerald/30"
                                : "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                            }`}
                          >
                            {test.passed ? "Passed" : "Failed"}
                          </span>
                        </div>
                        {test.expected && (
                          <div className="text-slate-400">
                            <span className="text-slate-500">Expected:</span> {test.expected}
                          </div>
                        )}
                        {test.actual && (
                          <div className="text-cyan font-mono">
                            <span className="text-slate-500 font-sans">Observed:</span> {test.actual}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
