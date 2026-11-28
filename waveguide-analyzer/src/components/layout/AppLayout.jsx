import React from "react";
import { Link, Outlet } from "react-router-dom";
import Header from "./Header";
import ErrorBoundary from "../common/ErrorBoundary";

export default function AppLayout() {
  return (
    <div className="wg-root flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 pb-14 pt-6 sm:px-6">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>
      <footer className="no-print border-t border-[var(--wg-line)] py-6 text-xs text-[var(--wg-ink2)]">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3 px-4 sm:px-6">
          <span>WaveGuide Analyzer · ECT 307 · IIIT Kota</span>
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
          </div>
        </div>
      </footer>
    </div>
  );
}
