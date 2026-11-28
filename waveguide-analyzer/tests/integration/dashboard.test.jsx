import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Dashboard from "../../src/pages/Dashboard";

describe("Phase 1 dashboard", () => {
  it("discloses sample WR-90 preview data", () => {
    render(<Dashboard />);
    expect(screen.getByText("SAMPLE WR-90 PREVIEW DATA")).toBeInTheDocument();
  });

  it("shows the input shell and dominant preview card", () => {
    render(<Dashboard />);
    expect(screen.getByText("Waveguide Configuration")).toBeInTheDocument();
    expect(screen.getByText("Dominant Mode")).toBeInTheDocument();
  });
});
