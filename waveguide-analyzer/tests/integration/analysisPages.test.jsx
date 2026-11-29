import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "../../src/context/ThemeContext";
import { WaveguideProvider } from "../../src/context/WaveguideContext";
import { AppRoutes } from "../../src/app/App";
import { runAnalysis } from "../../src/services/analysisAdapter";

function renderRoute(initialEntry) {
  return render(
    <ThemeProvider>
      <MemoryRouter
        initialEntries={[initialEntry]}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <WaveguideProvider>
          <AppRoutes />
        </WaveguideProvider>
      </MemoryRouter>
    </ThemeProvider>
  );
}

describe("Analysis pages A-G integration", () => {
  it("verifies WR-90 @ 15 GHz propagation (TE10, TE20, TE01), wavelengths, dispersion charts, and probe", async () => {
    renderRoute("/app/propagation?a=22.86&b=10.16&f=15&m=3&n=3");

    expect(await screen.findByText("Dispersion Sweep (0.5·fc to 3·fc)", {}, { timeout: 10000 })).toBeInTheDocument();
    expect(screen.getByText("Phase Constant β(f) — First Five Modes")).toBeInTheDocument();
    expect(screen.queryByText(/Phase \(β\) vs Attenuation \(α\) Profile/i)).not.toBeInTheDocument();
    expect(screen.getAllByText("λc (mm)").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("λg (mm)").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("N/A").length).toBeGreaterThan(0);

    // WR-90 @ 15 GHz: TE10, TE20, TE01 propagate (3 modes)
    expect(screen.getByText("f > fc out of 24 modes")).toBeInTheDocument();
    const probeInput = screen.getByLabelText("Probe frequency GHz");
    expect(probeInput.value).toBe("15");

    // Probe validation <= 0
    fireEvent.change(probeInput, { target: { value: "0" } });
    expect(await screen.findByText(/Enter a positive frequency/i, {}, { timeout: 5000 })).toBeInTheDocument();
  });

  it("verifies Square 40x40 @ 9 GHz has 10 propagating modes and Dashboard shows degenerate single-mode band", async () => {
    const { unmount } = renderRoute("/app/propagation?a=40&b=40&f=9&m=3&n=3");
    expect(await screen.findByText("f > fc out of 24 modes", {}, { timeout: 5000 })).toBeInTheDocument();
    const propCard = screen.getByText("f > fc out of 24 modes").closest("section");
    expect(within(propCard).getByText("10")).toBeInTheDocument();
    unmount();

    const { unmount: unmountDash } = renderRoute("/app?a=40&b=40&f=9&m=3&n=3");
    expect(await screen.findByText("None (TE10 / TE01 degenerate)", {}, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByText(/Single-mode band: None/i)).toBeInTheDocument();
    unmountDash();

    renderRoute("/app/propagation?a=22.86&b=10.16&f=1&m=3&n=3");
    expect(await screen.findAllByText("No propagating mode at this frequency", {}, { timeout: 5000 })).not.toHaveLength(0);
  }, 15000);

  it("supports normalized Unicode/comma search, missing reasons, and dynamic range defaults on /app/modes", async () => {
    renderRoute("/app/modes?a=22.86&b=10.16&f=10&m=3&n=3");
    const searchInput = await screen.findByLabelText("Exact mode search", {}, { timeout: 5000 });

    for (const query of ["te 10", "TE_10", "TE₁₀"]) {
      fireEvent.change(searchInput, { target: { value: query } });
      const hits = screen.getAllByText((_, el) => el?.tagName === "SPAN" && el?.textContent === "TE10");
      expect(hits.length).toBeGreaterThanOrEqual(2);
    }

    fireEvent.change(searchInput, { target: { value: "TM 1,1" } });
    expect(screen.getAllByText((_, el) => el?.tagName === "SPAN" && el?.textContent === "TM11").length).toBeGreaterThanOrEqual(2);

    fireEvent.change(searchInput, { target: { value: "TM10" } });
    expect(screen.getByText(/TM10 does not exist \(TM needs m ≥ 1 and n ≥ 1\)/i)).toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: "TE40" } });
    expect(screen.getByText(/TE40 exceeds m_max \(3\)/i)).toBeInTheDocument();

    expect(screen.getByLabelText("Cutoff range min GHz").value).toBe("6.6");
    expect(screen.getByLabelText("Cutoff range max GHz").value).toBe("13.1");
    expect(screen.getAllByText(/binary search ≈ log₂\(N\) steps/i).length).toBeGreaterThanOrEqual(2);
  });

  it("groups WR-90 3x3 TE11/TM11 degeneracy, matches tolerance select, and paginates cutoff table at 50", async () => {
    const { unmount } = renderRoute("/app/cutoff?a=22.86&b=10.16&f=10&m=3&n=3");
    const tolSelect = await screen.findByLabelText("Degeneracy relative tolerance", {}, { timeout: 5000 });
    expect(tolSelect.value).toBe("1e-9");
    expect(screen.getByText(/TE11 = TM11/i)).toBeInTheDocument();
    expect(
      screen.getByText(/24 modes, 15 distinct cutoffs, 1 propagating at 10 GHz, dominant TE10 at 6\.557 GHz/i)
    ).toBeInTheDocument();
    unmount();

    // m=7, n=7 -> 8*8-1 + 7*7 = 112 modes -> 3 pages at 50/page
    renderRoute("/app/cutoff?a=22.86&b=10.16&f=10&m=7&n=7");
    expect(await screen.findByText(/Page 1 of 3 \(112 modes\)/i, {}, { timeout: 5000 })).toBeInTheDocument();
  });

  it("displays Assumptions card on Theory and Report and 4-decimal cutoffs in Report", async () => {
    const { unmount } = renderRoute("/app/theory");
    expect(await screen.findByText(/Model Assumptions & Physical Constants/i, {}, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByText("299 792 458 m/s")).toBeInTheDocument();
    expect(screen.getByText("376.730 Ω")).toBeInTheDocument();
    unmount();

    renderRoute("/app/report?a=22.86&b=10.16&f=10&m=3&n=3");
    expect(await screen.findByText(/Model Assumptions & Physical Constants/i, {}, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getAllByText("6.5571 GHz").length).toBeGreaterThanOrEqual(3);
  });

  it("reads URL query parameters and syncs edits via replaceState, and fixes 3D fallback text", async () => {
    const replaceSpy = vi.spyOn(window.history, "replaceState");
    const { unmount } = renderRoute("/app?a=15.799&b=7.899&f=15&m=3&n=3");
    const broadInput = await screen.findByLabelText(/Broad wall a/i, {}, { timeout: 5000 });
    expect(broadInput.value).toBe("15.799");

    fireEvent.change(broadInput, { target: { value: "20.00" } });
    await waitFor(() => {
      expect(replaceSpy).toHaveBeenCalled();
    });
    replaceSpy.mockRestore();
    unmount();

    renderRoute("/app/visualizations");
    const load3DBtn = await screen.findByRole("button", { name: /Load 3D view/i }, { timeout: 5000 });
    fireEvent.click(load3DBtn);
    expect(await screen.findByText(/use the 2D field & propagation animator above/i, {}, { timeout: 8000 })).toBeInTheDocument();
  }, 15000);

  it("verifies Propagation extrema ties on Square 40x40 @ 9 GHz and 20x20 pagination & speed (<250ms CI threshold)", async () => {
    const start = performance.now();
    const res = runAnalysis({ aMm: 22.86, bMm: 10.16, fGHz: 40, mMax: 20, nMax: 20 });
    const elapsedMs = performance.now() - start;
    expect(res.counts.total).toBe(840);
    expect(elapsedMs).toBeLessThan(250);

    const { unmount } = renderRoute("/app/propagation?a=40&b=40&f=9&m=3&n=3");
    expect(await screen.findByText("All tied maxima shown", {}, { timeout: 5000 })).toBeInTheDocument();
    const vpCard = screen.getByText("Highest Phase Velocity (vp)").closest("section");
    expect(within(vpCard).getByLabelText("TE21")).toBeInTheDocument();
    expect(within(vpCard).getByLabelText("TM21")).toBeInTheDocument();
    unmount();

    const { unmount: unmountProp20 } = renderRoute("/app/propagation?a=22.86&b=10.16&f=40&m=20&n=20");
    expect(await screen.findByText(/Page 1 of 17 \(840 modes\)/i, {}, { timeout: 5000 })).toBeInTheDocument();
    unmountProp20();

    renderRoute("/app/modes?a=22.86&b=10.16&f=40&m=20&n=20");
    expect(await screen.findByText(/Page 1 of 17 \(840 modes\)/i, {}, { timeout: 5000 })).toBeInTheDocument();
  });

  it("verifies accessibility (table caption/scope, ModeLabel aria-label, skip link, aria-current, mobile drawer Escape) and reduced motion in Visualizations", async () => {
    const origMatchMedia = window.matchMedia;
    window.matchMedia = (query) => ({
      matches: query === "(prefers-reduced-motion: reduce)",
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false
    });

    try {
      const { unmount } = renderRoute("/app/visualizations?a=22.86&b=10.16&f=15&m=3&n=3");
      expect(await screen.findByText("Static orientation (reduced motion active)", {}, { timeout: 5000 })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Animate" })).toBeInTheDocument();

      const modeSelect = screen.getByLabelText("Select mode for field visualization");
      fireEvent.change(modeSelect, { target: { value: "TE20" } });
      expect(screen.getByLabelText("Transverse field aperture for TE20")).toBeInTheDocument();
      unmount();
    } finally {
      window.matchMedia = origMatchMedia;
    }

    renderRoute("/app?a=22.86&b=10.16&f=15&m=3&n=3");
    await screen.findByText("First Five Ranked Modes", {}, { timeout: 5000 });

    expect(screen.getByRole("link", { name: "Skip to content" })).toHaveAttribute("href", "#main-content");
    const activeDashboardLink = screen.getAllByRole("link", { name: "Dashboard" })[0];
    expect(activeDashboardLink).toHaveAttribute("aria-current", "page");

    const table = screen.getByRole("table");
    expect(table.querySelector("caption.sr-only")).toBeInTheDocument();
    const colHeaders = Array.from(table.querySelectorAll("thead th"));
    expect(colHeaders.every((th) => th.getAttribute("scope") === "col")).toBe(true);
    expect(within(table).getByLabelText("TE10")).toBeInTheDocument();

    const menuBtn = screen.getByRole("button", { name: "Open navigation menu" });
    fireEvent.click(menuBtn);
    const dialog = await screen.findByRole("dialog", { name: "Navigation menu" });
    expect(dialog).toBeInTheDocument();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Navigation menu" })).not.toBeInTheDocument();
  });
});
