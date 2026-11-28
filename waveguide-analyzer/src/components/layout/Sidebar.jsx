import React, { useState } from "react";
import { Activity, Box, Gauge, Layers3, Menu, Search, SquareFunction, ShieldCheck, X } from "lucide-react";
import { routes } from "../../app/routes";

const icons = [Gauge, Search, Layers3, Activity, ShieldCheck, Box, SquareFunction];


export default function Sidebar({ path, onNavigate }) {
  const [open, setOpen] = useState(false);
  const navigate = (next) => {
    onNavigate(next);
    setOpen(false);
  };

  return (
    <>
      <button aria-label="Open navigation" onClick={() => setOpen(true)} className="fixed left-4 top-4 z-40 rounded-md border border-hairline bg-panel p-2 lg:hidden">
        <Menu size={18} />
      </button>
      {open && <button aria-label="Close navigation" onClick={() => setOpen(false)} className="fixed inset-0 z-40 bg-black/60 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-hairline bg-[#0D131B] transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex h-16 items-center justify-between px-5">
          <button onClick={() => navigate("/")} className="flex items-center gap-3 text-left">
            <span className="grid h-9 w-9 place-items-center rounded-md border border-cyan/40 bg-cyan/10 text-cyan"><Activity size={18} /></span>
            <span>
              <span className="block font-semibold leading-tight">WaveGuide</span>
              <span className="block text-xs text-slate-500">Analyzer</span>
            </span>
          </button>
          <button aria-label="Close" onClick={() => setOpen(false)} className="lg:hidden"><X size={18} /></button>
        </div>
        <nav className="mt-4 space-y-1 px-3">
          {routes.map((route, index) => {
            const Icon = icons[index];
            const active = path === route.path;
            return (
              <button key={route.path} onClick={() => navigate(route.path)} className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm ${active ? "border border-cyan/20 bg-cyan/10 text-cyan" : "text-slate-400 hover:bg-slate-800/40 hover:text-slate-200"}`}>
                <Icon size={17} /><span>{route.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 border-t border-hairline p-4">
          <div className="text-xs text-slate-500">WR-90 PRESET</div>
          <div className="mt-1 font-mono text-sm text-slate-300">22.86 × 10.16 mm</div>
        </div>
      </aside>
    </>
  );
}
