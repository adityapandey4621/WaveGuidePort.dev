# Landing Image & Visual Swap Checklist

All template visuals are preserved as placeholders in [`src/landing/OverstoryStudioLanding.tsx`](src/landing/OverstoryStudioLanding.tsx) with `// TODO(images):` markers. Replace each touchpoint below when waveguide visual assets are ready.

| Touchpoint | Location (`OverstoryStudioLanding.tsx`) | Current Visual | Suggested Waveguide Replacement |
|---|---|---|---|
| `Mark` | [Line 895](src/landing/OverstoryStudioLanding.tsx#L895) | Abstract SaaS mark icons (`watch`, `slash`, `scribe`, `knot`, `venn`, `leaf`) | Rectangular waveguide cross-section icons, TE/TM mode glyphs, or IIIT Kota / ECT 307 emblem |
| `BrandMark` | [Line 945](src/landing/OverstoryStudioLanding.tsx#L945) | Ring-of-leaves studio SVG emblem | WaveGuide cross-section E-field vector / port emblem |
| `Logo` | [Line 957](src/landing/OverstoryStudioLanding.tsx#L957) | Partner logo lockup (`Mark` + wordmark) | Standard EIA waveguide preset badges (`WR-90`, `WR-62`, `Square`) if logo strip is enabled |
| `ServiceArt` | [Line 1096](src/landing/OverstoryStudioLanding.tsx#L1096) | 5 floating SaaS/UI preview SVG cards (`brand`, `product`, `site`, `code`, `system`) | Cross-section field plot, cutoff spectrum chart, propagation dispersion curve, binary search diagram, Task E report preview |
| `CaseMock` | [Line 1184](src/landing/OverstoryStudioLanding.tsx#L1184) | Generic SaaS dashboard/chat/doc/mobile mockups | Real WaveGuide Analyzer dashboard screenshots and WR-90 / Square / WR-62 cutoff spectrum charts |
| `GrowingTree` | [Line 1268](src/landing/OverstoryStudioLanding.tsx#L1268) | Animated 4-stage growing tree SVG beside Process steps | Animated 5-stage waveguide analysis pipeline flowchart (`Input -> Generate -> Sort -> Propagate -> Search`) |
| Manifesto `[team]` `[chart]` `[leaf]` | [Line 2003](src/landing/OverstoryStudioLanding.tsx#L2003) | Inline pill avatars (`MO/DR/PN`), growth sparkline, and leaf mark | Cross-section field thumbnail, cutoff spectrum sparkline, and 3D rectangular waveguide icon |
| `OVS_PHOTO` | [Line 2897](src/landing/OverstoryStudioLanding.tsx#L2897) | Embedded Adobe Stock `#303147850` canopy AVIF (`photo={null}` currently active) | Custom 3D rectangular waveguide render or RF microwave lab backdrop (delete `OVS_PHOTO` data URI once replaced) |
