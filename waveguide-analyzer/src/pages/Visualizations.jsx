import React from "react";
import SampleDataBanner from "../components/common/SampleDataBanner";

export default function Visualizations() {
  return (
    <>
      <SampleDataBanner />
      <div className="grid gap-5 xl:grid-cols-2">
        <section className="panel p-6"><h2 className="text-sm font-semibold">3D Waveguide</h2><div className="mt-5 grid h-72 place-items-center border border-dashed border-hairline text-sm text-slate-500">Three.js / R3F studio shell</div></section>
        <section className="panel p-6"><h2 className="text-sm font-semibold">Transverse Field</h2><div className="mt-5 grid h-72 place-items-center border border-dashed border-hairline text-sm text-slate-500">2D field pattern shell</div></section>
      </div>
    </>
  );
}
