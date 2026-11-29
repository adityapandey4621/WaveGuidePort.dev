import React, { Suspense } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { ThemeProvider } from "../context/ThemeContext";
import { WaveguideProvider } from "../context/WaveguideContext";
import AppLayout from "../components/layout/AppLayout";
import useDocumentTitle from "../hooks/useDocumentTitle";
import { ROUTE_TITLES } from "./routes";

const loadLandingPage = () => import("../landing/LandingPage");
const loadDashboard = () => import("../pages/Dashboard");
const loadModeExplorer = () => import("../pages/ModeExplorer");
const loadCutoffAnalysis = () => import("../pages/CutoffAnalysis");
const loadPropagationAnalysis = () => import("../pages/PropagationAnalysis");
const loadVisualizations = () => import("../pages/Visualizations");
const loadTestRunner = () => import("../pages/TestRunner");
const loadReport = () => import("../pages/Report");
const loadTheory = () => import("../pages/Theory");
const loadNotFound = () => import("../pages/NotFound");

let appPreloaded = false;
export function preloadAppChunks() {
  if (appPreloaded) return Promise.resolve();
  appPreloaded = true;
  return Promise.allSettled([
    import("../components/layout/AppLayout"),
    loadDashboard(),
    loadModeExplorer(),
    loadCutoffAnalysis(),
    loadPropagationAnalysis(),
    loadReport()
  ]);
}

const LandingPage = React.lazy(loadLandingPage);
const Dashboard = React.lazy(loadDashboard);
const ModeExplorer = React.lazy(loadModeExplorer);
const CutoffAnalysis = React.lazy(loadCutoffAnalysis);
const PropagationAnalysis = React.lazy(loadPropagationAnalysis);
const Visualizations = React.lazy(loadVisualizations);
const TestRunner = React.lazy(loadTestRunner);
const Report = React.lazy(loadReport);
const Theory = React.lazy(loadTheory);
const NotFound = React.lazy(loadNotFound);

function PageSkeleton() {
  return (
    <div className="mx-auto max-w-[1320px] space-y-4 p-6" aria-busy="true" aria-label="Loading view">
      <div className="h-12 w-56 animate-pulse rounded-full bg-black/10 dark:bg-white/10" />
      <div className="h-44 w-full animate-pulse rounded-[24px] bg-black/5 dark:bg-white/5" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="h-28 animate-pulse rounded-[24px] bg-black/5 dark:bg-white/5" />
        <div className="h-28 animate-pulse rounded-[24px] bg-black/5 dark:bg-white/5" />
        <div className="h-28 animate-pulse rounded-[24px] bg-black/5 dark:bg-white/5" />
      </div>
    </div>
  );
}

export function AppRoutes() {
  const { pathname } = useLocation();
  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const pageTitle = Object.prototype.hasOwnProperty.call(ROUTE_TITLES, normalizedPath)
    ? ROUTE_TITLES[normalizedPath]
    : "Not Found";
  useDocumentTitle(pageTitle);

  return (
    <Suspense fallback={<PageSkeleton />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="modes" element={<ModeExplorer />} />
          <Route path="cutoff" element={<CutoffAnalysis />} />
          <Route path="propagation" element={<PropagationAnalysis />} />
          <Route path="visualizations" element={<Visualizations />} />
          <Route path="tests" element={<TestRunner />} />
          <Route path="report" element={<Report />} />
          <Route path="theory" element={<Theory />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <WaveguideProvider>
          <AppRoutes />
        </WaveguideProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
