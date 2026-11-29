import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "../../src/context/ThemeContext";
import { WaveguideProvider } from "../../src/context/WaveguideContext";
import { AppRoutes } from "../../src/app/App";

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

describe("Report page (/app/report) submission features", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders Output sections, TE/TM lists, propagating-only toggle, and shared search results from Mode Explorer", async () => {
    renderRoute("/app/modes?a=22.86&b=10.16&f=15&m=3&n=3");
    const searchInput = await screen.findByLabelText("Exact mode search", {}, { timeout: 5000 });
    fireEvent.change(searchInput, { target: { value: "TE20" } });

    const reportNavLinks = screen.getAllByRole("link", { name: "Report" });
    fireEvent.click(reportNavLinks[0]);

    expect(await screen.findByText("Task E Assignment Output Report", {}, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.getByText("TE Mode List (15)")).toBeInTheDocument();
    expect(screen.getByText("TM Mode List (9)")).toBeInTheDocument();
    expect(screen.getByText("Sorted Cutoff Table (4 decimals)")).toBeInTheDocument();
    expect(screen.getByText("First Five Modes")).toBeInTheDocument();
    expect(screen.getByText(/Showing 3 of 24 modes/i)).toBeInTheDocument();
    expect(screen.getByText(/Exact Search: “TE20”/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Show all modes \(24\)/i }));
    expect(screen.getByText(/Showing 24 of 24 modes/i)).toBeInTheDocument();
  });

  it("persists Team tab members into localStorage and shows them in the Output print header", async () => {
    renderRoute("/app/report");
    await screen.findByText("Task E Assignment Output Report", {}, { timeout: 5000 });

    fireEvent.click(screen.getByRole("tab", { name: "Team" }));
    fireEvent.change(screen.getByLabelText("Member 1 name"), { target: { value: "Aarav Sharma" } });
    fireEvent.change(screen.getByLabelText("Member 1 ID"), { target: { value: "2023UEC1001" } });
    fireEvent.change(screen.getByLabelText("Member 1 contribution"), { target: { value: "Physics & DSA" } });

    fireEvent.click(screen.getByRole("tab", { name: "Output" }));
    expect(screen.getByText("Aarav Sharma")).toBeInTheDocument();
    expect(screen.getByText("(2023UEC1001)")).toBeInTheDocument();
    expect(screen.getByText("Physics & DSA")).toBeInTheDocument();
  });

  it("exports numeric propagation CSV without unit suffixes inside data cells", async () => {
    const originalBlob = globalThis.Blob;
    const blobPayloads = [];
    vi.spyOn(globalThis, "Blob").mockImplementation((parts, options) => {
      blobPayloads.push({ text: parts.join(""), options });
      return new originalBlob(parts, options);
    });
    const origCreateObjectURL = URL.createObjectURL;
    const origRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => "blob:mock-url");
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    try {
      renderRoute("/app/report?a=22.86&b=10.16&f=15&m=3&n=3");
      await screen.findByText("Task E Assignment Output Report", {}, { timeout: 5000 });

      fireEvent.click(screen.getByRole("button", { name: /CSV \(Propagation\)/i }));
      expect(blobPayloads.length).toBe(1);
      const lines = blobPayloads[0].text.split("\n");
      expect(lines[0]).toBe(
        "Mode,Type,m,n,fc_GHz,Status,beta_rad_m,alpha_Np_m,vp_m_s,vg_m_s,lambda_c_mm,lambda_g_mm,Z_TE_Ohm,Z_TM_Ohm"
      );
      const dataText = lines.slice(1).join("\n");
      expect(dataText).not.toMatch(/\bGHz\b|\bmm\b|Ω/);
      expect(lines[1]).toContain("6.5571");
    } finally {
      URL.createObjectURL = origCreateObjectURL;
      URL.revokeObjectURL = origRevokeObjectURL;
    }
  });

  it("renders Flowchart with decision node 'f > fc?', Algorithm, Complexity, and live Observations facts", async () => {
    renderRoute("/app/report?a=22.86&b=10.16&f=15&m=3&n=3");
    await screen.findByText("Task E Assignment Output Report", {}, { timeout: 5000 });

    fireEvent.click(screen.getByRole("tab", { name: "Flowchart" }));
    expect(screen.getByText("f > fc?")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Download SVG/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Download PNG/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Algorithm" }));
    expect(screen.getByText(/Written Algorithm \(Tasks A–E\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Propagation Calculation — Three Regimes/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Complexity" }));
    expect(screen.getAllByText(/T\(N\) = 2T\(N\/2\) \+ O\(N\) = O\(N log N\)/i).length).toBeGreaterThanOrEqual(2);

    fireEvent.click(screen.getByRole("tab", { name: "Observations" }));
    expect(screen.getByText(/3 Propagating, 0 At Cutoff, 21 Evanescent/i)).toBeInTheDocument();
    expect(screen.getByText(/Dispersion conservation check \(TE10\): vp · vg =/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Square 40×40 @ 9 GHz (3×3)" }));
    expect(await screen.findByText(/10 Propagating, 0 At Cutoff, 14 Evanescent/i, {}, { timeout: 5000 })).toBeInTheDocument();
  });
});
