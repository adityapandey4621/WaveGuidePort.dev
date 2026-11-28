import React from "react";
import SampleDataBanner from "../components/common/SampleDataBanner";

export default function Theory() {
  return (
    <>
      <SampleDataBanner />
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="panel p-6">
          <h2 className="text-sm font-semibold">Cutoff and propagation</h2>
          <dl className="mt-5 space-y-4 font-mono text-sm text-slate-300">
            <div><dt className="text-xs text-slate-500">Cutoff</dt><dd>fc = c/2 · √[(m/a)² + (n/b)²]</dd></div>
            <div><dt className="text-xs text-slate-500">Phase constant</dt><dd>β = √(k² − kc²)</dd></div>
            <div><dt className="text-xs text-slate-500">Attenuation</dt><dd>α = √(kc² − k²)</dd></div>
          </dl>
        </section>
        <section className="panel p-6">
          <h2 className="text-sm font-semibold">DSA Complexity</h2>
          <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
            <div className="rounded border border-hairline p-3"><dt className="text-slate-500">Merge Sort</dt><dd className="mt-1 font-mono text-cyan">O(N log N)</dd></div>
            <div className="rounded border border-hairline p-3"><dt className="text-slate-500">Binary Search</dt><dd className="mt-1 font-mono text-cyan">O(log N)</dd></div>
            <div className="rounded border border-hairline p-3"><dt className="text-slate-500">Map Lookup</dt><dd className="mt-1 font-mono text-cyan">O(1) avg</dd></div>
            <div className="rounded border border-hairline p-3"><dt className="text-slate-500">Linear Query</dt><dd className="mt-1 font-mono text-cyan">O(N)</dd></div>
          </dl>
        </section>
      </div>
    </>
  );
}
