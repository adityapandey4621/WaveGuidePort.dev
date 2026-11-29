# Image & Asset Swap Tracker (`OverstoryStudioLanding.tsx`)

All `TODO(images)` visuals in `src/landing/OverstoryStudioLanding.tsx` and `src/landing/LandingPage.jsx` have been replaced with waveguide analyzer and DSP/DSA graphics in the Overstory forest/leaf palette (`#3d6a12`, `#c4dc52`, `#0e1a10`, `#f4f6f0`).

| Location | Status | Implemented Visual |
|---|---|---|
| `Mark` | Done | Replaced SaaS brand glyphs (`watch`, `slash`, `scribe`, `knot`, `venn`) with rectangular waveguide aperture / modal pattern icons |
| `BrandMark` | Done | Shared leaf + rectangular waveguide `BrandMark.jsx` (also used in Header, landing nav, and `public/favicon.svg`) |
| `Logo` | Done | Uses updated waveguide `Mark` emblems with preset/reference labels |
| `ServiceArt` | Done | 5 inline green-palette SVGs for Tasks A–E: `(m,n)` mode grid (`brand`), sorted cutoff spectrum bars (`product`), dispersion `β(f)` curve (`code`), binary-search strip (`site`), and report table preview (`system`) |
| `CaseMock` | Done | Replaced SaaS/healthcare/finance mocks (`Active crews`, `.app`, etc.) with `WaveGuide · <name>` analyzer miniatures showing the dominant mode label and first 8 engine-computed cutoff bars (`WR-90`, `Square 40×40`, `WR-62`) |
| `GrowingTree` | Done | Preserved the animated growing tree while labeling each stage along the pipeline (`Input → Generate → Sort → Propagate → Search`) |
| Manifesto inline `[chart]` / `[leaf]` | Done | Replaced team initials/abstract line with a tiny cutoff-spectrum sparkline and an `a×b` waveguide cross-section icon |
| `OVS_PHOTO` | Done | Removed ~200 KB embedded AVIF data URI and set `photo = null` (uses generated summer/night forest canopy) |
| `Theory.jsx` | Done | Added `a, b, x, y` cross-section diagram and `TE10`, `TE20`, `TE11`, `TM11` transverse field thumbnails reusing `FieldPattern.jsx`'s `evaluateNormalizedField` |
