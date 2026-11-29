import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, Moon, Sun, X } from "lucide-react";
import { routes } from "../../app/routes";
import { useTheme } from "../../context/ThemeContext";
import { useWaveguide } from "../../context/WaveguideContext";
import BrandMark from "../common/BrandMark";

export default function Header() {
  const { scheme, toggleScheme } = useTheme();
  const { rawInputs } = useWaveguide();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const menuBtnRef = useRef(null);
  const drawerPanelRef = useRef(null);

  const closeDrawer = () => {
    setDrawerOpen(false);
    window.requestAnimationFrame(() => menuBtnRef.current?.focus());
  };

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const panel = drawerPanelRef.current;
    const focusables = panel
      ? Array.from(panel.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      : [];
    focusables[0]?.focus();

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeDrawer();
        return;
      }
      if (e.key === "Tab" && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  return (
    <>
      <header className="no-print sticky top-3 z-40 mx-auto w-full max-w-[1320px] px-3 sm:px-6">
        <div className="flex h-14 items-center justify-between gap-3 rounded-full border border-[var(--wg-line)] bg-[var(--wg-card)]/85 px-4 shadow-sm backdrop-blur-md">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2 tracking-tight text-[var(--wg-ink)]">
              <BrandMark className="h-7 w-7 text-[var(--wg-accent-fg)]" />
              <span className="font-serif text-lg font-normal tracking-tight">WaveGuide</span>
            </Link>
            <span className="hidden rounded-full border border-[var(--wg-line)] px-3 py-1 font-mono text-xs text-[var(--wg-ink2)] sm:inline-flex">
              {rawInputs.a || "—"} × {rawInputs.b || "—"} mm · {rawInputs.f || "—"} GHz
            </span>
          </div>

          <nav aria-label="Analyzer routes" className="hidden items-center gap-1 lg:flex">
            {routes.map((route) => (
              <NavLink
                key={route.path}
                to={route.path}
                end={route.path === "/app"}
                className={({ isActive }) =>
                  `rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive
                      ? "bg-[var(--wg-ink)] text-[var(--wg-paper)]"
                      : "text-[var(--wg-ink2)] hover:text-[var(--wg-ink)]"
                  }`
                }
              >
                {route.shortLabel}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleScheme}
              aria-label={scheme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              className="grid h-10 w-10 place-items-center rounded-full border border-[var(--wg-line)] text-[var(--wg-ink)] hover:border-[var(--wg-ink)]"
            >
              {scheme === "dark" ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
            </button>
            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              className="grid h-10 w-10 place-items-center rounded-full border border-[var(--wg-line)] text-[var(--wg-ink)] lg:hidden"
            >
              <Menu size={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        <nav
          aria-label="Analyzer tabs"
          className="technical-scrollbar mt-2 flex items-center gap-1.5 overflow-x-auto pb-1 lg:hidden"
        >
          {routes.map((route) => (
            <NavLink
              key={route.path}
              to={route.path}
              end={route.path === "/app"}
              className={({ isActive }) =>
                `inline-flex min-h-[40px] shrink-0 items-center rounded-full border px-3.5 py-2 text-xs font-medium ${
                  isActive
                    ? "border-transparent bg-[var(--wg-ink)] text-[var(--wg-paper)]"
                    : "border-[var(--wg-line)] bg-[var(--wg-card)] text-[var(--wg-ink2)]"
                }`
              }
            >
              {route.shortLabel}
            </NavLink>
          ))}
        </nav>
      </header>

      {drawerOpen ? (
        <div className="no-print fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <button
            type="button"
            aria-label="Close navigation backdrop"
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={closeDrawer}
          />
          <div
            ref={drawerPanelRef}
            className="fixed inset-y-0 right-0 z-10 flex w-72 flex-col justify-between border-l border-[var(--wg-line)] bg-[var(--wg-paper)] p-5"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-semibold">WaveGuide Analyzer</span>
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={closeDrawer}
                  className="grid h-10 w-10 place-items-center rounded-full border border-[var(--wg-line)]"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
              <div className="mt-3 rounded-2xl border border-[var(--wg-line)] bg-[var(--wg-card)] px-3 py-2 font-mono text-xs text-[var(--wg-ink2)]">
                {rawInputs.a || "—"} × {rawInputs.b || "—"} mm · {rawInputs.f || "—"} GHz
              </div>
              <nav aria-label="Mobile navigation" className="mt-5 flex flex-col gap-1.5">
                {routes.map((route) => (
                  <NavLink
                    key={route.path}
                    to={route.path}
                    end={route.path === "/app"}
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                      `inline-flex min-h-[40px] items-center rounded-full px-4 py-2 text-sm font-medium ${
                        isActive
                          ? "bg-[var(--wg-ink)] text-[var(--wg-paper)]"
                          : "text-[var(--wg-ink2)] hover:bg-[var(--wg-card)] hover:text-[var(--wg-ink)]"
                      }`
                    }
                  >
                    {route.label}
                  </NavLink>
                ))}
              </nav>
            </div>
            <Link
              to="/"
              onClick={() => setDrawerOpen(false)}
              className="wg-btn-outline min-h-[40px] w-full justify-center"
            >
              Back to landing
            </Link>
          </div>
        </div>
      ) : null}
    </>
  );
}
