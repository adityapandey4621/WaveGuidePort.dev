import React from "react";
import SampleDataBanner from "../components/common/SampleDataBanner";

export default function ModeExplorer() {
  return (
    <>
      <SampleDataBanner />
      <div className="grid gap-5 xl:grid-cols-[320px_1fr]">
        <section className="panel p-4">
          <h2 className="text-sm font-semibold">Mode Search</h2>
          <input className="field mt-3" aria-label="Exact mode search" placeholder="TE10 / TM11" />
          <label className="mt-5 block text-xs text-slate-400">Cutoff range
            <div className="mt-1 grid grid-cols-2 gap-2"><input className="field" placeholder="Min GHz" /><input className="field" placeholder="Max GHz" /></div>
          </label>
        </section>
        <section className="panel p-6">
          <div className="text-sm text-slate-400">Full generated TE/TM mode list</div>
          <div className="mt-8 border border-dashed border-hairline py-16 text-center text-sm text-slate-500">Live mode generation arrives in Phase 2.</div>
        </section>
      </div>
    </>
  );
}
