import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "../../src/context/ThemeContext";
import { WaveguideProvider } from "../../src/context/WaveguideContext";
import { AppRoutes } from "../../src/app/App";
import ModeDataTable from "../../src/components/tables/ModeDataTable";
import { nearlyEqual } from "../../src/utils/numericalTolerance";
import * as analysisEngine from "../../src/engine/analysisEngine";

vi.mock("gsap", () => {
  const timeline = () => {
    const tl = {
      fromTo: () => tl,
      to: () => tl,
      set: () => tl,
      kill: () => {}
    };
    return tl;
  };
  const gsapMock = {
    registerPlugin: () => {},
    context: (fn) => {
      try {
        fn?.();
      } catch {
        // Ignore jsdom layout calls
      }
      return { revert: () => {} };
    },
    matchMedia: () => ({
      add: (_queries, cb) => {
        cb?.({ conditions: { motion: false, wide: false, fine: false } });
        return () => {};
      }
    }),
    utils: {
      selector: () => () => []
    },
    timeline,
    fromTo: () => ({ kill: () => {} }),
    to: () => ({ kill: () => {} }),
    set: () => {},
    quickTo: () => () => {},
    killTweensOf: () => {}
  };
  return { default: gsapMock, gsap: gsapMock };
});

vi.mock("gsap/ScrollTrigger", () => ({
  ScrollTrigger: {
    batch: () => {},
    create: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    refresh: () => {}
  }
}));

function renderApp(initialEntries = ["/"]) {
  return render(
    <ThemeProvider>
      <MemoryRouter
        initialEntries={initialEntries}
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <WaveguideProvider>
          <AppRoutes />
        </WaveguideProvider>
      </MemoryRouter>
    </ThemeProvider>
  );
}

describe("WaveGuide Analyzer frontend integration", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders landing without pricing/testimonial/studio text and navigates to /app on Launch analyzer", async () => {
    renderApp(["/"]);
    const launchButtons = await screen.findAllByText("Launch analyzer", {}, { timeout: 5000 });
    expect(launchButtons.length).toBeGreaterThan(0);
    expect(launchButtons[0].closest("a")).toHaveAttribute("href", "/app");

    const visibleText = Array.from(document.querySelectorAll("header, main, footer"))
      .map((el) => el.textContent || "")
      .join(" ");
    expect(visibleText).not.toMatch(/pricing|testimonial|studio/i);
    expect(screen.queryByText(/pricing|testimonial|studio/i)).not.toBeInTheDocument();

    fireEvent.click(launchButtons[0].closest("a"));
    expect(await screen.findByText("Waveguide Configuration", {}, { timeout: 5000 })).toBeInTheDocument();
  });

  it("validates dimensions and swaps a and b when b > a", async () => {
    renderApp(["/app"]);
    const broadInput = await screen.findByLabelText(/Broad wall a/i, {}, { timeout: 5000 });
    const narrowInput = screen.getByLabelText(/Narrow wall b/i);

    fireEvent.change(broadInput, { target: { value: "10" } });
    fireEvent.change(narrowInput, { target: { value: "20" } });

    expect(await screen.findByText(/Dimensions require a ≥ b > 0/i)).toBeInTheDocument();
    const swapBtn = screen.getByRole("button", { name: /Swap a and b/i });
    fireEvent.click(swapBtn);

    expect(broadInput.value).toBe("20");
    expect(narrowInput.value).toBe("10");
    expect(screen.queryByText(/Dimensions require a ≥ b > 0/i)).not.toBeInTheDocument();
  });

  it("fills inputs from ?preset=square, preset chips, and Reset button", async () => {
    renderApp(["/app?preset=square"]);
    const broadInput = await screen.findByLabelText(/Broad wall a/i, {}, { timeout: 5000 });
    const narrowInput = screen.getByLabelText(/Narrow wall b/i);
    expect(broadInput.value).toBe("40");
    expect(narrowInput.value).toBe("40");

    fireEvent.click(screen.getByRole("button", { name: "WR-62" }));
    expect(broadInput.value).toBe("15.799");
    expect(narrowInput.value).toBe("7.899");

    fireEvent.click(screen.getByRole("button", { name: /Reset/i }));
    expect(broadInput.value).toBe("22.86");
    expect(narrowInput.value).toBe("10.16");
  });

  it("shows ErrorBoundary with Retry button when engine throws instead of mock data", async () => {
    const spy = vi.spyOn(analysisEngine, "analyzeWaveguide");
    spy.mockImplementation(() => {
      throw new Error("Simulated engine failure");
    });

    renderApp(["/app"]);
    expect(await screen.findByText("Unable to complete analysis", {}, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByText("Simulated engine failure")).toBeInTheDocument();

    spy.mockRestore();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(await screen.findByText("First Five Ranked Modes", {}, { timeout: 5000 })).toBeInTheDocument();
  });

  it("renders TM modes as TM (not TE)", () => {
    render(
      <ModeDataTable
        modes={[
          {
            id: "TM11",
            type: "TM",
            m: 1,
            n: 1,
            fcGHz: 16.156,
            status: "Evanescent",
            beta: null,
            alpha: 266.6,
            vp: null,
            vg: null
          }
        ]}
      />
    );
    expect(screen.getByText((_, el) => el?.tagName === "SPAN" && el?.textContent === "TM11")).toBeInTheDocument();
    expect(screen.queryByText((_, el) => el?.textContent === "TE11")).not.toBeInTheDocument();
  });

  it("handles exact search found/not found and range min>max validation on /app/modes", async () => {
    renderApp(["/app/modes"]);
    const searchInput = await screen.findByLabelText("Exact mode search", {}, { timeout: 5000 });
    expect(document.title).toBe("Modes · WaveGuide Analyzer");

    fireEvent.change(searchInput, { target: { value: "TM_11" } });
    const tmMatches = screen.getAllByText((_, el) => el?.tagName === "SPAN" && el?.textContent === "TM11");
    expect(tmMatches.length).toBeGreaterThanOrEqual(2);

    fireEvent.change(searchInput, { target: { value: "TE99" } });
    expect(screen.getByText(/TE99 exceeds m_max \(3\)/i)).toBeInTheDocument();

    const minInput = screen.getByLabelText("Cutoff range min GHz");
    const maxInput = screen.getByLabelText("Cutoff range max GHz");
    fireEvent.change(minInput, { target: { value: "25" } });
    fireEvent.change(maxInput, { target: { value: "10" } });
    expect(screen.getByText(/Minimum cutoff must be ≤ maximum cutoff/i)).toBeInTheDocument();
  });

  it("shows empty-propagation state when operating frequency is below dominant cutoff", async () => {
    renderApp(["/app"]);
    const freqInput = await screen.findByLabelText(/Frequency f/i, {}, { timeout: 5000 });
    fireEvent.change(freqInput, { target: { value: "1.0" } });

    await waitFor(() => {
      expect(screen.getByText("No propagating mode")).toBeInTheDocument();
    });
  });

  it("renders all Task E sections in Report Output tab", async () => {
    renderApp(["/app/report"]);
    expect(await screen.findByText("Task E Assignment Output Report", {}, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByText(/Task A & B/i)).toBeInTheDocument();
    expect(screen.getByText(/Task C & D/i)).toBeInTheDocument();
    expect(screen.getByText(/Task E · Complete Parameter Table/i)).toBeInTheDocument();
  });

  it("persists theme toggle to localStorage and document class", async () => {
    renderApp(["/app"]);
    const toggleBtn = await screen.findByRole("button", { name: /Switch to dark theme/i }, { timeout: 5000 });
    fireEvent.click(toggleBtn);

    expect(window.localStorage.getItem("wg-theme")).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.getAttribute("data-scheme")).toBe("dark");
  });

  it("links form errors with aria-describedby, omits min='any', shows 0-20 hints, and moves Self-tests to footer", async () => {
    renderApp(["/app"]);
    const broadInput = await screen.findByLabelText(/Broad wall a/i, {}, { timeout: 5000 });
    expect(broadInput.getAttribute("min")).toBeNull();
    expect(screen.getAllByText("0–20").length).toBe(2);

    fireEvent.change(broadInput, { target: { value: "-1" } });
    const errId = broadInput.getAttribute("aria-describedby");
    expect(errId).toBeTruthy();
    expect(document.getElementById(errId)).toHaveTextContent(/Broad wall a must be > 0 mm/i);

    const header = document.querySelector("header");
    expect(header.textContent).not.toMatch(/Test Runner/i);
    const footerLink = screen.getByRole("link", { name: "Self-tests" });
    expect(footerLink).toHaveAttribute("href", "/app/tests");
  });

  it("updates document.title per route and uses relative tolerance in nearlyEqual", async () => {
    expect(nearlyEqual(1e9, 1e9 + 0.5, 1e-9)).toBe(true);
    expect(nearlyEqual(1000, 1001, 1e-9)).toBe(false);

    const { unmount } = renderApp(["/"]);
    await screen.findAllByText("Launch analyzer", {}, { timeout: 5000 });
    expect(document.title).toBe("WaveGuide Analyzer");
    unmount();

    renderApp(["/app/report"]);
    await screen.findByText("Task E Assignment Output Report", {}, { timeout: 5000 });
    expect(document.title).toBe("Report · WaveGuide Analyzer");
  });
});
