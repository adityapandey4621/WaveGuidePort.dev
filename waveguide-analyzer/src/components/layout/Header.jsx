import React from "react";
import { Wifi } from "lucide-react";
import { routes } from "../../app/routes";

export default function Header({ path }) {
  const route = routes.find((item) => item.path === path) ?? routes[0];
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-hairline bg-obsidian/95 px-4 pl-16 backdrop-blur md:px-6 md:pl-6">
      <div>
        <div className="text-sm font-medium">{route.label}</div>
        <div className="font-mono text-xs text-slate-500">WR-90 · Air-filled · X-band</div>
      </div>
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Wifi size={14} className="text-emerald" />
        <span className="hidden sm:inline">Browser Engine</span>
      </div>
    </header>
  );
}
