import React from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="wg-root grid min-h-screen place-items-center px-4 py-12">
      <section className="wg-card max-w-lg p-8 text-center">
        <div className="wg-kicker">404 · Route Not Found</div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">No mode exists at this path.</h1>
        <p className="mt-2 text-sm text-[var(--wg-ink2)]">
          The page you requested is outside the WaveGuide Analyzer routes.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/" className="wg-btn-primary">
            Go to Landing
          </Link>
          <Link to="/app" className="wg-btn-outline">
            Open Analyzer
          </Link>
        </div>
      </section>
    </div>
  );
}
