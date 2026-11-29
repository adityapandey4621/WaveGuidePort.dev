import React, { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import OverstoryStudioLanding from "./OverstoryStudioLanding";

// TODO(contact): Set VITE_CONTACT_EMAIL in environment or replace with ECT 307 group contact email.
const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || "";

const LANDING_LINKS = [
  { label: "Features", href: "#services" },
  { label: "Examples", href: "#work" },
  { label: "Process", href: "#process" },
  { label: "FAQ", href: "#faq" },
  { label: "Analyzer", href: "/app" }
];

const HERO_CONFIG = {
  lead: "Analyze Rectangular",
  words: ["Cutoff", "Phase", "Group", "Modes"],
  tail: "Waveguides.",
  trusted: "Built for ECT 307 · IIIT Kota",
  cue: "Scroll"
};

const MANIFESTO_CONFIG = {
  kicker: "ECT 307 · Rectangular Waveguide Engine",
  text: "Enter dimensions a, b and frequency f to generate valid TE and TM modes, [chart] then compute cutoff frequency, β, vp, vg, and wave impedances Z. Modes are ranked with recursive merge sort [leaf] and queried via manual binary search."
};

const SERVICES_CONFIG = {
  kicker: "Tasks A–E",
  title: "Five deterministic stages from geometry to verified report.",
  text: "Every stage pairs SI-unit electromagnetics with explicit data structures running locally in your browser.",
  items: [
    {
      title: "A · Mode generation",
      art: "brand",
      time: "O(M·N)",
      text: "Validate a ≥ b > 0, f > 0, and non-negative integer mode bounds, then generate canonical TE and TM modes with Set deduplication.",
      tags: ["TE", "TM", "Set dedup"]
    },
    {
      title: "B · Cutoff & ranking",
      art: "product",
      time: "O(N log N)",
      text: "Compute cutoff wavenumber kc and cutoff frequency fc, sort ascending with recursive merge sort, and group degenerate modes.",
      tags: ["Merge sort", "Dominant", "Degeneracies"]
    },
    {
      title: "C · Propagation",
      art: "code",
      time: "O(N)",
      text: "Classify Propagating, At Cutoff, and Evanescent regimes to compute β, α, vp, vg, Z_TE, Z_TM, and linear-pass extrema.",
      tags: ["β, α", "vp, vg", "Z_TE, Z_TM"]
    },
    {
      title: "D · Search & filter",
      art: "site",
      time: "O(log N)",
      text: "Normalize labels for average O(1) Map lookup and run manual binary search for strict below-frequency and inclusive range queries.",
      tags: ["Map lookup", "Binary search", "Range filter"]
    },
    {
      title: "E · Output & report",
      art: "system",
      time: "Task E",
      text: "Present complete parameter tables, cutoff spectrum charts, 2D/3D field plots, CSV downloads, and print-ready assignment output.",
      tags: ["Tables", "CSV", "Print"]
    }
  ]
};

const WORK_CONFIG = {
  kicker: "Verified benchmarks",
  title: "Reference waveguides ready to inspect.",
  next: "Try your own guide",
  items: [
    {
      client: "WR-90",
      mark: "scribe",
      kind: "22.86 × 10.16 mm · X-band",
      title: "Standard X-band rectangular waveguide with TE10 dominant propagation.",
      metric: "6.557 GHz",
      metricLabel: "TE10 cutoff frequency",
      year: "Preset",
      mock: "dashboard",
      tint: ["#cfe3d8", "#86b49a"],
      href: "/app?preset=wr90"
    },
    {
      client: "Square 40×40",
      mark: "venn",
      kind: "40.00 × 40.00 mm · Degenerate",
      title: "Equal broad and narrow walls where TE10 and TE01 share the same cutoff.",
      metric: "3.747 GHz",
      metricLabel: "TE10 / TE01 degenerate fc",
      year: "Preset",
      mock: "dashboard",
      tint: ["#e9e2cf", "#c9a865"],
      href: "/app?preset=square"
    },
    {
      client: "WR-62",
      mark: "watch",
      kind: "15.799 × 7.899 mm · Ku-band",
      title: "Compact Ku-band waveguide with dominant TE10 mode starting at 9.488 GHz.",
      metric: "9.488 GHz",
      metricLabel: "TE10 cutoff frequency",
      year: "Preset",
      mock: "dashboard",
      tint: ["#d4e0ee", "#7d9cc4"],
      href: "/app?preset=wr62"
    }
  ]
};

const PROCESS_CONFIG = {
  kicker: "Execution flow",
  title: "Five pure steps from waveguide dimensions to searchable results.",
  steps: [
    {
      name: "Input",
      when: "01 · Validate",
      title: "Input",
      text: "Parse millimeter dimensions a ≥ b > 0, GHz frequency f > 0, and integer mode index bounds m_max, n_max."
    },
    {
      name: "Generate",
      when: "02 · Task A",
      title: "Generate",
      text: "Enumerate valid TE (m, n ≥ 0 except 0,0) and TM (m, n ≥ 1) records guarded by a Set canonical key."
    },
    {
      name: "Sort",
      when: "03 · Task B",
      title: "Sort",
      text: "Rank all cutoff frequencies in ascending order with recursive merge sort O(N log N) and tag degenerate groups."
    },
    {
      name: "Propagate",
      when: "04 · Task C",
      title: "Propagate",
      text: "Solve β, α, vp, vg, Z_TE, and Z_TM cleanly at cutoff singularities and gather extrema in one O(N) scan."
    },
    {
      name: "Search",
      when: "05 · Task D",
      title: "Search",
      text: "Query exact modes via normalized Map lookup O(1) or filter cutoff bands via manual binary search O(log N)."
    }
  ]
};

const FAQ_CONFIG = {
  kicker: "Fundamentals",
  title: "Common questions on rectangular waveguides.",
  text: "Built for ECT 307 (Microwave Engineering) at IIIT Kota. Open the analyzer to test any geometry live.",
  items: [
    {
      q: "What is cutoff?",
      a: "The cutoff frequency fc is the minimum frequency required for a given TE or TM mode to propagate without exponential attenuation: fc = (c/2)·√((m/a)² + (n/b)²)."
    },
    {
      q: "What is an evanescent mode?",
      a: "A mode driven below its cutoff frequency (f < fc). Its phase constant vanishes and fields decay exponentially with attenuation constant α = √(kc² − k²), carrying reactive rather than real average power."
    },
    {
      q: "Why do TM10 and TM01 not exist?",
      a: "TM modes depend on axial Ez ∝ sin(mπx/a)sin(nπy/b) to satisfy zero tangential electric field on all four walls. When m = 0 or n = 0, Ez and all derived transverse components vanish identically."
    },
    {
      q: "What is a degenerate mode?",
      a: "Two or more distinct modes that share the same cutoff frequency. TE11 and TM11 are always degenerate in rectangular waveguides, and TE10/TE01 become degenerate when a = b."
    },
    {
      q: "Why merge sort?",
      a: "Recursive merge sort guarantees O(N log N) time and stable ordering on equal-cutoff ties without calling Array.prototype.sort(), keeping cutoff ranking deterministic for binary search."
    }
  ]
};

const CTA_CONFIG = {
  title: "Open the analyzer",
  text: "Inspect TE and TM mode tables, cutoff spectra, propagation parameters, and interactive field plots in your browser.",
  button: "Launch analyzer"
};

const FOOTER_CONFIG = {
  columns: [
    {
      title: "Analyzer",
      links: [
        { label: "Dashboard", href: "/app" },
        { label: "Modes", href: "/app/modes" },
        { label: "Cutoff", href: "/app/cutoff" },
        { label: "Propagation", href: "/app/propagation" }
      ]
    },
    {
      title: "Learn",
      links: [
        { label: "Theory", href: "/app/theory" },
        { label: "Visualizations", href: "/app/visualizations" },
        { label: "Report", href: "/app/report" }
      ]
    },
    {
      title: "Project",
      links: [
        { label: "ECT 307 · IIIT Kota" },
        { label: "Features", href: "#services" },
        { label: "Examples", href: "#work" },
        { label: "FAQ", href: "#faq" }
      ]
    }
  ],
  city: "Kota",
  timeZone: "Asia/Kolkata",
  note: "ECT 307 · IIIT Kota · Made with love by Aditya and Rohit"
};

export default function LandingPage() {
  const navigate = useNavigate();

  const handleLaunch = useCallback(() => {
    navigate("/app");
  }, [navigate]);

  const handleLinkClick = useCallback(
    (event) => {
      const anchor = event.target.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (href && href.startsWith("/app") && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
        event.preventDefault();
        navigate(href);
      }
    },
    [navigate]
  );

  return (
    <div onClick={handleLinkClick}>
      <OverstoryStudioLanding
        brand="WaveGuide"
        season="summer"
        theme="auto"
        themeToggle={true}
        photo={null}
        email={CONTACT_EMAIL}
        status="Runs in your browser · TE/TM mode analysis"
        hero={HERO_CONFIG}
        links={LANDING_LINKS}
        logos={[]}
        manifesto={MANIFESTO_CONFIG}
        stats={null}
        services={SERVICES_CONFIG}
        work={WORK_CONFIG}
        process={PROCESS_CONFIG}
        quotes={null}
        pricing={null}
        faq={FAQ_CONFIG}
        cta={CTA_CONFIG}
        footer={FOOTER_CONFIG}
        onBook={handleLaunch}
      />
    </div>
  );
}
