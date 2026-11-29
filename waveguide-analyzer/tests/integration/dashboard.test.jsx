import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "../../src/context/ThemeContext";
import { WaveguideProvider } from "../../src/context/WaveguideContext";
import { AppRoutes } from "../../src/app/App";
import OverstoryStudioLanding from "../../src/landing/OverstoryStudioLanding";
import ModeDataTable from "../../src/components/tables/ModeDataTable";
import { nearlyEqual } from "../../src/utils/numericalTolerance";
import * as analysisEngine from "../../src/engine/analysisEngine";

vi.mock("gsap", () => {
  const timeline = () => {
    const tl = {
      fromTo: () => tl,
      to: () => tl,
      set: () => tl,
      kill: () => { }
    };
    return tl;
  };
  const gsapMock = {
    registerPlugin: () => { },
    context: (fn) => {
      try {
        fn?.();
      } catch {
        // Ignore jsdom layout calls
      }
      return { revert: () => { } };
    },
    matchMedia: () => ({
      add: (_queries, cb) => {
        cb?.({ conditions: { motion: false, wide: false, fine: false } });
        return () => { };
      }
    }),
    utils: {
      selector: () => () => []
    },
    timeline,
    fromTo: () => ({ kill: () => { } }),
    to: () => ({ kill: () => { } }),
    set: () => { },
    quickTo: () => () => { },
    killTweensOf: () => { }
  };
  return { default: gsapMock, gsap: gsapMock };
});

vi.mock("gsap/ScrollTrigger", () => ({
  ScrollTrigger: {
    batch: () => { },
    create: () => { },
    addEventListener: () => { },
    removeEventListener: () => { },
    refresh: () => { }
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
    expect(await screen.findByText("Waveguide Configuration", {}, { timeout: 12000 })).toBeInTheDocument();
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
    expect(screen.getByText(/TE Mode List/i)).toBeInTheDocument();
    expect(screen.getByText(/TM Mode List/i)).toBeInTheDocument();
    expect(screen.getByText(/Task A & B/i)).toBeInTheDocument();
    expect(screen.getByText(/Task C · Propagation Status Counts/i)).toBeInTheDocument();
    expect(screen.getByText(/Task D · Search & Filter Summary/i)).toBeInTheDocument();
    expect(screen.getByText(/Task E · Propagating Modes Table/i)).toBeInTheDocument();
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

  it("renders plain-language Features, Worked Examples screenshots with engine facts & fallback, and Process tree labels on / without SaaS remnants", async () => {
    renderApp(["/"]);
    await screen.findAllByText("Launch analyzer", {}, { timeout: 5000 });

    const pageText = document.body.textContent || "";
    expect(pageText).not.toMatch(/Active crews|ScribeAI|Salesive|watchup|ICD-10|Shared balance/i);

    // Part 1: Five feature descriptions + "You get:" visible without clicking
    expect(screen.getByText(/Lists all valid TE and TM modes up to the m and n limits you choose/i)).toBeVisible();
    expect(screen.getByText(/Sorts modes by cutoff frequency, names the dominant mode/i)).toBeVisible();
    expect(screen.getByText(/At your operating frequency every mode is marked Propagating/i)).toBeVisible();
    expect(screen.getByText(/Look up a mode by name \(TE10, TM11\)/i)).toBeVisible();
    expect(screen.getByText(/Sorted tables, a flowchart, pseudocode and CSV export on one page/i)).toBeVisible();
    expect(screen.getAllByText(/You get:/i)).toHaveLength(5);

    // Part 3: Three example cards with screenshots, engine-computed facts, Open links, and onError SVG fallback
    const wr90Img = screen.getByRole("img", {
      name: /WaveGuide dashboard for a WR-90 guide at 10 GHz: dominant mode TE10, cutoff 6\.557 GHz, 1 propagating mode/i
    });
    const sqImg = screen.getByRole("img", {
      name: /WaveGuide dashboard for a Square 40×40 mm guide at 9 GHz: dominant TE10 \/ TE01 \(degenerate\), cutoff 3\.747 GHz, 10 propagating modes/i
    });
    const wr62Img = screen.getByRole("img", {
      name: /WaveGuide dashboard for a WR-62 guide at 15 GHz: dominant mode TE10, cutoff 9\.488 GHz, 1 propagating mode/i
    });
    expect(wr90Img).toHaveAttribute("src", "/examples/wr90-dashboard-light.webp");
    expect(sqImg).toHaveAttribute("src", "/examples/square-dashboard-light.webp");
    expect(wr62Img).toHaveAttribute("src", "/examples/wr62-dashboard-light.webp");

    const openLinks = screen.getAllByRole("link", { name: /Open this example/i });
    expect(openLinks).toHaveLength(3);
    expect(openLinks[0]).toHaveAttribute("href", "/app?a=22.86&b=10.16&f=10&m=3&n=3");
    expect(openLinks[1]).toHaveAttribute("href", "/app?a=40&b=40&f=9&m=3&n=3");
    expect(openLinks[2]).toHaveAttribute("href", "/app?a=15.799&b=7.899&f=15&m=3&n=3");

    expect(pageText).toContain("6.557 GHz");
    expect(pageText).toContain("3.747 GHz");
    expect(pageText).toContain("9.488 GHz");
    expect(pageText).toContain("1 of 24");
    expect(pageText).toContain("10 of 24");

    // Verify onError triggers SVG spectrum miniature fallback
    fireEvent.error(wr90Img);
    expect(screen.getByRole("img", { name: /WR-90 mini cutoff spectrum, dominant TE10/i })).toBeInTheDocument();

    // Part 2: Process steps & tree stage labels
    expect(screen.getByText("Step 1 of 5")).toBeInTheDocument();
    expect(screen.getByText("Step 5 of 5")).toBeInTheDocument();
    const tree = screen.getByRole("img", { name: /Pipeline tree: Input, Generate, Sort, Propagate, Search/i });
    expect(tree).toHaveTextContent(/Input/);
    expect(tree).toHaveTextContent(/Generate/);
    expect(tree).toHaveTextContent(/Sort/);
    expect(tree).toHaveTextContent(/Propagate/);
    expect(tree).toHaveTextContent(/Search/);
  });

  it("renders Theory page cross-section diagram (a, b, x, y) and TE10/TE20/TE11/TM11 thumbnails", async () => {
    renderApp(["/app/theory"]);
    expect(await screen.findByText(/Waveguide Cross-Section/i, {}, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Rectangular waveguide cross-section diagram showing broad wall a/i })).toBeInTheDocument();
    expect(screen.getByLabelText("TE10 cross-section field thumbnail")).toBeInTheDocument();
    expect(screen.getByLabelText("TE20 cross-section field thumbnail")).toBeInTheDocument();
    expect(screen.getByLabelText("TE11 cross-section field thumbnail")).toBeInTheDocument();
    expect(screen.getByLabelText("TM11 cross-section field thumbnail")).toBeInTheDocument();
  });

  it("renders redesigned landing and app footers with landmarks, live IST clock, Back to top scroll, and creditUrl handling", async () => {
    const scrollSpy = vi.spyOn(window, "scrollTo").mockImplementation(() => { });

    const { unmount } = renderApp(["/"]);
    await screen.findAllByText("Launch analyzer", {}, { timeout: 5000 });

    const footer = document.querySelector("footer.ovs-foot");
    expect(footer).toBeInTheDocument();
    expect(within(footer).getByText(/Frontend designed & built by/i)).toBeInTheDocument();
    const rohitText = within(footer).getByText("Rohit");
    expect(rohitText.tagName).not.toBe("A");

    const timeEl = footer.querySelector("time");
    expect(timeEl).toBeInTheDocument();
    expect(timeEl.textContent).toMatch(/^\d{2}:\d{2}$/);
    expect(within(footer).getByText(/Kota ·/)).toBeInTheDocument();

    const analyzerNav = within(footer).getByRole("navigation", { name: "Analyzer" });
    expect(within(analyzerNav).getByRole("link", { name: "Dashboard" })).toHaveAttribute("href", "/app");
    expect(within(analyzerNav).getByRole("link", { name: "Modes" })).toHaveAttribute("href", "/app/modes");
    expect(within(analyzerNav).getByRole("link", { name: "Cutoff" })).toHaveAttribute("href", "/app/cutoff");
    expect(within(analyzerNav).getByRole("link", { name: "Propagation" })).toHaveAttribute("href", "/app/propagation");

    const learnNav = within(footer).getByRole("navigation", { name: "Learn" });
    expect(within(learnNav).getByRole("link", { name: "Theory" })).toHaveAttribute("href", "/app/theory");
    expect(within(learnNav).getByRole("link", { name: "Visualizations" })).toHaveAttribute("href", "/app/visualizations");
    expect(within(learnNav).getByRole("link", { name: "Report" })).toHaveAttribute("href", "/app/report");

    const projectNav = within(footer).getByRole("navigation", { name: "Project" });
    expect(within(projectNav).getByText("ECT 307 · IIIT Kota")).toBeInTheDocument();
    expect(within(projectNav).getByRole("link", { name: "Features" })).toHaveAttribute("href", "#services");
    expect(within(projectNav).getByRole("link", { name: "Examples" })).toHaveAttribute("href", "#work");
    expect(within(projectNav).getByRole("link", { name: "FAQ" })).toHaveAttribute("href", "#faq");

    fireEvent.click(within(footer).getByRole("button", { name: /Back to top/i }));
    expect(scrollSpy).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }));
    scrollSpy.mockRestore();
    unmount();

    const { unmount: unmountLinked } = render(
      <OverstoryStudioLanding
        brand="WaveGuide"
        creditName="Rohit"
        creditUrl="https://example.com/rohit"
        stats={null}
        quotes={null}
        pricing={null}
      />
    );
    const linkedRohit = screen.getByRole("link", { name: "Rohit" });
    expect(linkedRohit).toHaveAttribute("href", "https://example.com/rohit");
    expect(linkedRohit).toHaveAttribute("target", "_blank");
    expect(linkedRohit).toHaveAttribute("rel", "noopener noreferrer");
    unmountLinked();

    renderApp(["/app"]);
    const appFooter = await screen.findByRole("contentinfo", {}, { timeout: 5000 });
    expect(appFooter).toHaveTextContent(/Frontend designed & built by Rohit/i);
  });
});
