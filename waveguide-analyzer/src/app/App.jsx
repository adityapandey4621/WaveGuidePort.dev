import React, { useState } from "react";
import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";
import Dashboard from "../pages/Dashboard";
import ModeExplorer from "../pages/ModeExplorer";
import CutoffAnalysis from "../pages/CutoffAnalysis";
import PropagationAnalysis from "../pages/PropagationAnalysis";
import TestRunner from "../pages/TestRunner";
import Visualizations from "../pages/Visualizations";
import Theory from "../pages/Theory";

const pages = {
  "/": Dashboard,
  "/modes": ModeExplorer,
  "/cutoff": CutoffAnalysis,
  "/propagation": PropagationAnalysis,
  "/tests": TestRunner,
  "/visualizations": Visualizations,
  "/theory": Theory
};


export default function App() {
  const [path, setPath] = useState("/");
  const Page = pages[path] ?? Dashboard;

  return (
    <div className="min-h-screen bg-obsidian text-slate-100">
      <Sidebar path={path} onNavigate={setPath} />
      <div className="lg:ml-64">
        <Header path={path} />
        <main className="mx-auto max-w-[1600px] p-4 md:p-6">
          <Page />
        </main>
      </div>
    </div>
  );
}
