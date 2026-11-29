import React from "react";
import { Link, Outlet } from "react-router-dom";
import Header from "./Header";
import ErrorBoundary from "../common/ErrorBoundary";
import { useWaveguide } from "../../context/WaveguideContext";

export default function AppLayout() {
  const { retryAnalysis } = useWaveguide();

  return (
    <div className="wg-root flex min-h-screen flex-col overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[var(--wg-ink)] focus:px-4 focus:py-2.5 focus:text-xs focus:font-semibold focus:text-[var(--wg-paper)]"
      >
        Skip to content
      </a>
      <Header />
      <main id="main-content" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-[1320px] flex-1 px-4 pb-14 pt-6 sm:px-6 focus:outline-none">
        <ErrorBoundary onRetry={retryAnalysis}>
          <Outlet />
        </ErrorBoundary>
      </main>
      <footer className="no-print border-t border-[var(--wg-line)] py-6 text-xs text-[var(--wg-ink2)]">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>WaveGuide Analyzer · ECT 307 · IIIT Kota</span>
            <span>
              Frontend designed &amp; built by <strong className="font-medium text-[var(--wg-ink)]">Rohit</strong>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/" className="hover:text-[var(--wg-ink)]">
              Landing
            </Link>
            <Link to="/app/theory" className="hover:text-[var(--wg-ink)]">
              Theory
            </Link>
            <Link to="/app/report" className="hover:text-[var(--wg-ink)]">
              Report
            </Link>
            <Link to="/app/tests" className="hover:text-[var(--wg-ink)]">
              Self-tests
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
