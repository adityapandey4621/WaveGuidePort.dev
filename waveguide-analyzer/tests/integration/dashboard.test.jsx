import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "../../src/context/ThemeContext";
import { WaveguideProvider } from "../../src/context/WaveguideContext";
import { AppRoutes } from "../../src/app/App";
import ModeDataTable from "../../src/components/tables/ModeDataTable";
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
      <MemoryRouter initialEntries={initialEntries}>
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
    const launchButtons = await screen.findAllByText("Launch analyzer");
    expect(launchButtons.length).toBeGreaterThan(0);

    const visibleText = Array.from(document.querySelectorAll("header, main, footer"))
      .map((el) => el.textContent || "")
      .join(" ");
    expect(visibleText).not.toMatch(/pricing|testimonial|studio/i);
    expect(screen.queryByText(/pricing|testimonial|studio/i)).not.toBeInTheDocument();

    fireEvent.click(launchButtons[0].closest("a"));
    expect(await screen.findByText("Waveguide Configuration")).toBeInTheDocument();
  });

  it("validates dimensions and swaps a and b when b > a", async () => {
    renderApp(["/app"]);
    const broadInput = await screen.findByLabelText(/Broad wall a/i);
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

  it("fills inputs from ?preset=square and preset buttons", async () => {
    renderApp(["/app?preset=square"]);
    const broadInput = await screen.findByLabelText(/Broad wall a/i);
    const narrowInput = screen.getByLabelText(/Narrow wall b/i);
    expect(broadInput.value).toBe("40");
    expect(narrowInput.value).toBe("40");

    fireEvent.click(screen.getByRole("button", { name: "WR-62" }));
    expect(broadInput.value).toBe("15.799");
    expect(narrowInput.value).toBe("7.899");
  });

  it("shows mock banner only when isMock is true", async () => {
    const spy = vi.spyOn(analysisEngine, "analyzeWaveguide");

    const { unmount } = renderApp(["/app"]);
    expect(await screen.findByText("MOCK DATA – engine not connected")).toBeInTheDocument();
    unmount();

    spy.mockReturnValue({
      isMock: false,
      input: { aMm: 22.86, bMm: 10.16, fGHz: 10, mMax: 3, nMax: 3 },
      modes: [
        {
          id: "TE10",
          type: "TE",
          m: 1,
          n: 0,
          fcGHz: 6.557,
          fcHz: 6.557e9,
          status: "Propagating",
          beta: 158.03,
          alpha: null,
          vp: 3.976e8,
          vg: 2.263e8,
          zTE: 499.7,
          zTM: 284.3,
          isDominant: true,
          degeneracyGroupId: "D1"
        }
      ],
      dominant: ["TE10"],
      topFive: ["TE10"],
      degeneracyGroups: [],
      counts: { propagating: 1, atCutoff: 0, evanescent: 0, total: 1 },
      extrema: { highestVp: ["TE10"], lowestVg: ["TE10"] },
      singleModeBand: { lowGHz: 6.557, highGHz: 13.114 }
    });

    renderApp(["/app"]);
    expect(await screen.findByText("Waveguide Configuration")).toBeInTheDocument();
    expect(screen.queryByText("MOCK DATA – engine not connected")).not.toBeInTheDocument();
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
    const searchInput = await screen.findByLabelText("Exact mode search");

    fireEvent.change(searchInput, { target: { value: "TM_11" } });
    const tmMatches = screen.getAllByText((_, el) => el?.tagName === "SPAN" && el?.textContent === "TM11");
    expect(tmMatches.length).toBeGreaterThanOrEqual(2);

    fireEvent.change(searchInput, { target: { value: "TE99" } });
    expect(screen.getByText(/Mode not found/i)).toBeInTheDocument();

    const minInput = screen.getByLabelText("Cutoff range min GHz");
    const maxInput = screen.getByLabelText("Cutoff range max GHz");
    fireEvent.change(minInput, { target: { value: "25" } });
    fireEvent.change(maxInput, { target: { value: "10" } });
    expect(screen.getByText(/Minimum cutoff must be ≤ maximum cutoff/i)).toBeInTheDocument();
  });

  it("shows empty-propagation state when operating frequency is below dominant cutoff", async () => {
    renderApp(["/app"]);
    const freqInput = await screen.findByLabelText(/Frequency f/i);
    fireEvent.change(freqInput, { target: { value: "1.0" } });

    await waitFor(() => {
      expect(screen.getByText("No propagating mode")).toBeInTheDocument();
    });
  });

  it("renders all Task E sections in Report Output tab", async () => {
    renderApp(["/app/report"]);
    expect(await screen.findByText("Task E Assignment Output Report")).toBeInTheDocument();
    expect(screen.getByText(/Task A & B/i)).toBeInTheDocument();
    expect(screen.getByText(/Task C & D/i)).toBeInTheDocument();
    expect(screen.getByText(/Task E · Complete Parameter Table/i)).toBeInTheDocument();
  });

  it("persists theme toggle to localStorage and document class", async () => {
    renderApp(["/app"]);
    const toggleBtn = await screen.findByRole("button", { name: /Switch to dark theme/i });
    fireEvent.click(toggleBtn);

    expect(window.localStorage.getItem("wg-theme")).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.getAttribute("data-scheme")).toBe("dark");
  });
});
