import React, { useCallback, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import OverstoryStudioLanding from "./OverstoryStudioLanding";
import { preloadAppChunks } from "../app/App";
import { runAnalysis } from "../services/analysisAdapter";

// TODO(contact): Set VITE_CONTACT_EMAIL in environment or replace with ECT 307 group contact email.
const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || "";
const CREDIT_URL = "";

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
  kicker: "What it does",
  title: "Everything you need to understand a rectangular waveguide.",
  text: "Enter a guide's size and a frequency. WaveGuide finds every TE and TM mode, shows which ones can carry a signal, and explains the numbers behind them.",
  items: [
    {
      title: "A · Find every mode",
      art: "brand",
      text: "Lists all valid TE and TM modes up to the m and n limits you choose. Duplicates are prevented, and modes that cannot exist, such as TM10, are never generated.",
      youGet: "a complete, labelled mode table.",
      time: "O(M·N), Set-based dedupe",
      detail: "Validates a ≥ b > 0, f > 0, and integer index limits up to 20, checking canonical keys before inserting records.",
      tags: ["TE", "TM", "Set dedup"]
    },
    {
      title: "B · Rank by cutoff",
      art: "product",
      text: "Sorts modes by cutoff frequency, names the dominant mode (the first one that can propagate), lists the first five, and flags modes that share the same cutoff.",
      youGet: "a sorted cutoff table and degenerate-mode groups.",
      time: "merge sort, O(N log N)",
      detail: "Recursive divide-and-conquer merge sort guarantees O(N log N) time with deterministic tie-breaking for degenerate pairs.",
      tags: ["Merge sort", "Dominant", "Degeneracies"]
    },
    {
      title: "C · See what propagates",
      art: "code",
      text: "At your operating frequency every mode is marked Propagating, At cutoff or Evanescent. Propagating modes get their phase constant, phase and group velocity, guide wavelength and wave impedance.",
      youGet: "a status for every mode plus the full parameter table.",
      time: "O(N)",
      detail: "Evaluates wavelengths λc and λg, guards exact cutoffs against divide-by-zero, and collects all tied extrema in one linear pass.",
      tags: ["β, α", "vp, vg", "Z_TE, Z_TM"]
    },
    {
      title: "D · Search and filter",
      art: "site",
      text: "Look up a mode by name (TE10, TM11), list every mode whose cutoff is below a frequency, or find the modes inside a frequency range.",
      youGet: "instant answers on the sorted mode list.",
      time: "Map lookup O(1), binary search O(log N)",
      detail: "Accepts spacing/underscores/Unicode subscripts (e.g. TE₁₀ or TM 1,1) and explains why invalid queries like TM10 cannot exist.",
      tags: ["Map lookup", "Binary search", "Range filter"]
    },
    {
      title: "E · Report-ready output",
      art: "system",
      text: "Sorted tables, a flowchart, pseudocode and CSV export on one page, ready to print or save as PDF.",
      youGet: "everything needed for the submission.",
      time: "Task E",
      detail: "Includes numeric CSV downloads, copyable console output, vector SVG/PNG flowchart export, team headers, and auto-generated observations.",
      tags: ["Tables", "CSV", "Print"]
    }
  ]
};

function buildWorkConfig() {
  const wr90 = runAnalysis({ aMm: 22.86, bMm: 10.16, fGHz: 10.0, mMax: 3, nMax: 3 });
  const square = runAnalysis({ aMm: 40, bMm: 40, fGHz: 9.0, mMax: 3, nMax: 3 });
  const wr62 = runAnalysis({ aMm: 15.799, bMm: 7.899, fGHz: 15.0, mMax: 3, nMax: 3 });

  const formatMetric = (res) => `${res.modes[0].fcGHz.toFixed(3)} GHz`;
  const domText = (res) =>
    res.dominant.length > 1 ? res.dominant.slice().sort().reverse().join(" / ") : res.dominant[0];

  const wr90Fc = formatMetric(wr90);
  const squareFc = formatMetric(square);
  const wr62Fc = formatMetric(wr62);

  return {
    kicker: "Worked examples",
    title: "Three real waveguides, analysed by the engine.",
    text: "These are screenshots of the analyzer's actual output. Open any example to explore it live.",
    next: "Try your own guide",
    items: [
      {
        id: "wr90",
        client: "WR-90",
        mark: "scribe",
        kind: "X-band · 22.86 × 10.16 mm @ 10 GHz",
        bandChip: "X-band · 22.86 × 10.16 mm @ 10 GHz",
        title: `WR-90 · X-band · 22.86 × 10.16 mm @ 10 GHz`,
        description: `The standard X-band guide (8.2–12.4 GHz). Its dominant ${domText(wr90)} mode starts at ${wr90Fc} and it is the only mode that propagates across the whole band, because TE20 does not start until 13.114 GHz. At 15 GHz TE20 and TE01 join it.`,
        metric: wr90Fc,
        metricLabel: `${domText(wr90)} cutoff frequency`,
        year: "10 GHz",
        dominant: domText(wr90),
        cutoffs: wr90.modes.slice(0, 8).map((m) => ({ id: m.id, fcGHz: m.fcGHz, status: m.status })),
        facts: {
          dominant: domText(wr90),
          cutoff: wr90Fc,
          propagatingLabel: "Propagating at 10 GHz",
          propagating: `${wr90.counts.propagating} of ${wr90.counts.total}`
        },
        alts: {
          dashboard: `WaveGuide dashboard for a WR-90 guide at 10 GHz: dominant mode ${domText(wr90)}, cutoff ${wr90Fc}, ${wr90.counts.propagating} propagating mode`,
          cutoff: `WaveGuide cutoff spectrum for a WR-90 guide at 10 GHz: dominant mode ${domText(wr90)}, cutoff ${wr90Fc}, ${wr90.counts.propagating} propagating mode`
        },
        tint: ["#cfe3d8", "#86b49a"],
        href: "/app?a=22.86&b=10.16&f=10&m=3&n=3"
      },
      {
        id: "square",
        client: "Square · 40 × 40 mm @ 9 GHz",
        mark: "venn",
        kind: "Degenerate · 40 × 40 mm @ 9 GHz",
        bandChip: "40 × 40 mm @ 9 GHz",
        title: "Square · 40 × 40 mm @ 9 GHz",
        description: `With equal walls, ${domText(square)} share one cutoff at ${squareFc}, so the guide has two dominant modes. This is the classic example of degenerate modes; ten modes propagate at 9 GHz.`,
        metric: squareFc,
        metricLabel: `${domText(square)} (degenerate)`,
        year: "9 GHz",
        dominant: `${domText(square)} (degenerate)`,
        cutoffs: square.modes.slice(0, 8).map((m) => ({ id: m.id, fcGHz: m.fcGHz, status: m.status })),
        facts: {
          dominant: `${domText(square)} (degenerate)`,
          cutoff: squareFc,
          propagatingLabel: "Propagating at 9 GHz",
          propagating: `${square.counts.propagating} of ${square.counts.total}`
        },
        alts: {
          dashboard: `WaveGuide dashboard for a Square 40×40 mm guide at 9 GHz: dominant ${domText(square)} (degenerate), cutoff ${squareFc}, ${square.counts.propagating} propagating modes`,
          cutoff: `WaveGuide cutoff spectrum for a Square 40×40 mm guide at 9 GHz: dominant ${domText(square)} (degenerate), cutoff ${squareFc}, ${square.counts.propagating} propagating modes`
        },
        tint: ["#e9e2cf", "#c9a865"],
        href: "/app?a=40&b=40&f=9&m=3&n=3"
      },
      {
        id: "wr62",
        client: "WR-62",
        mark: "watch",
        kind: "Ku-band · 15.799 × 7.899 mm @ 15 GHz",
        bandChip: "Ku-band · 15.799 × 7.899 mm @ 15 GHz",
        title: "WR-62 · Ku-band · 15.799 × 7.899 mm @ 15 GHz",
        description: `A smaller guide with a higher cutoff: ${domText(wr62)} starts at ${wr62Fc} and is the only mode that propagates up to 18 GHz, since TE20 and TE01 start at about 18.98 GHz.`,
        metric: wr62Fc,
        metricLabel: `${domText(wr62)} cutoff frequency`,
        year: "15 GHz",
        dominant: domText(wr62),
        cutoffs: wr62.modes.slice(0, 8).map((m) => ({ id: m.id, fcGHz: m.fcGHz, status: m.status })),
        facts: {
          dominant: domText(wr62),
          cutoff: wr62Fc,
          propagatingLabel: "Propagating at 15 GHz",
          propagating: `${wr62.counts.propagating} of ${wr62.counts.total}`
        },
        alts: {
          dashboard: `WaveGuide dashboard for a WR-62 guide at 15 GHz: dominant mode ${domText(wr62)}, cutoff ${wr62Fc}, ${wr62.counts.propagating} propagating mode`,
          cutoff: `WaveGuide cutoff spectrum for a WR-62 guide at 15 GHz: dominant mode ${domText(wr62)}, cutoff ${wr62Fc}, ${wr62.counts.propagating} propagating mode`
        },
        tint: ["#d4e0ee", "#7d9cc4"],
        href: "/app?a=15.799&b=7.899&f=15&m=3&n=3"
      }
    ]
  };
}

const PROCESS_CONFIG = {
  kicker: "How it works",
  title: "From four numbers to a full mode report in five steps.",
  steps: [
    {
      name: "Input",
      when: "Step 1 of 5",
      title: "Input",
      text: "Enter the broad wall a and narrow wall b in millimetres, the operating frequency in GHz, and how many mode orders (m, n) to check."
    },
    {
      name: "Generate",
      when: "Step 2 of 5",
      title: "Generate",
      text: "Builds every valid TE and TM mode. TE modes need (m, n) ≠ (0, 0); TM modes need both m and n to be at least 1."
    },
    {
      name: "Sort",
      when: "Step 3 of 5",
      title: "Sort",
      text: "Ranks all modes by cutoff frequency so the dominant mode, the first five, and any ties are easy to see."
    },
    {
      name: "Propagate",
      when: "Step 4 of 5",
      title: "Propagate",
      text: "Above its cutoff a mode propagates; below it, the mode fades out (evanescent). The analyzer computes β, velocities, wavelength and impedance, and handles the exact-cutoff case safely."
    },
    {
      name: "Search",
      when: "Step 5 of 5",
      title: "Search",
      text: "Find a mode by name, or list the modes whose cutoff is below a frequency or inside a range."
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
  tagline: "Rectangular waveguide analyzer for ECT 307",
  note: "ECT 307 · IIIT Kota"
};

export default function LandingPage() {
  const navigate = useNavigate();
  const workConfig = useMemo(() => buildWorkConfig(), []);

  useEffect(() => {
    if (import.meta.env?.MODE === "test") return undefined;
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => {
        preloadAppChunks();
      });
      return () => window.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(() => {
      preloadAppChunks();
    }, 300);
    return () => window.clearTimeout(timer);
  }, []);

  const warmAppChunks = useCallback(() => {
    preloadAppChunks();
  }, []);

  const handleLaunch = useCallback(() => {
    preloadAppChunks();
    navigate("/app");
  }, [navigate]);

  const handleLinkClick = useCallback(
    (event) => {
      const anchor = event.target.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (href && href.startsWith("/app") && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
        event.preventDefault();
        preloadAppChunks();
        navigate(href);
      }
    },
    [navigate]
  );

  return (
    <div onClick={handleLinkClick} onPointerEnter={warmAppChunks} onFocusCapture={warmAppChunks}>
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
        work={workConfig}
        process={PROCESS_CONFIG}
        quotes={null}
        pricing={null}
        faq={FAQ_CONFIG}
        cta={CTA_CONFIG}
        footer={FOOTER_CONFIG}
        creditName="Rohit"
        creditUrl={CREDIT_URL}
        onBook={handleLaunch}
      />
    </div>
  );
}
