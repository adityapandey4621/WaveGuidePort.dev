# Verification Screenshots Checklist

Capture these 8 browser screenshots for final assignment submission across the two verification configurations.

## Automated Capture (Playwright)
Run after installing Playwright Chromium (`npx playwright install chromium`):
```powershell
# Terminal 1
npm run build && npm run preview
# Terminal 2
npm run capture -- --report
```
Use `npm run capture` (without `--report`) to regenerate the 12 landing page example WebP screenshots in `public/examples/`.

## Manual Capture Steps
If capturing manually, open each URL below in Chrome/Edge at `1440×900` in light theme and save the cropped main content area under the exact filenames below:

## Configuration 1: WR-90 @ 15 GHz (`a = 22.86 mm`, `b = 10.16 mm`, `f = 15.00 GHz`, `mMax = 3`, `nMax = 3`)
1. `wr90-15ghz-dashboard.png` — `/app?a=22.86&b=10.16&f=15.00&m=3&n=3` (Dashboard: dominant mode `TE10`, single-mode band `6.557–13.114 GHz`, 3 propagating modes, top 5 ranked)
2. `wr90-15ghz-cutoff.png` — `/app/cutoff?a=22.86&b=10.16&f=15.00&m=3&n=3` (Distinct cutoff spectrum with `TE10`, `TE20`, `TE01` propagating and `TE11 = TM11` degeneracy)
3. `wr90-15ghz-propagation.png` — `/app/propagation?a=22.86&b=10.16&f=15.00&m=3&n=3` (Dispersion sweep charts, `λc` / `λg` columns, propagation table, extrema)
4. `wr90-15ghz-report.png` — `/app/report?a=22.86&b=10.16&f=15.00&m=3&n=3` (Task E Output report with team header, TE/TM lists, cutoffs, propagating table, search results)

## Configuration 2: Square 40×40 @ 9 GHz (`a = 40 mm`, `b = 40 mm`, `f = 9.00 GHz`, `mMax = 3`, `nMax = 3`)
5. `square-40x40-9ghz-dashboard.png` — `/app?a=40&b=40&f=9.00&m=3&n=3` (Dashboard: `TE10 / TE01` degenerate dominant mode, `None (TE10 / TE01 degenerate)` band, 10 propagating modes)
6. `square-40x40-9ghz-cutoff.png` — `/app/cutoff?a=40&b=40&f=9.00&m=3&n=3` (Degenerate groups and distinct cutoff spectrum)
7. `square-40x40-9ghz-propagation.png` — `/app/propagation?a=40&b=40&f=9.00&m=3&n=3` (10 propagating modes, tied velocity extrema, dispersion sweep)
8. `square-40x40-9ghz-report.png` — `/app/report?a=40&b=40&f=9.00&m=3&n=3` (Complete Task E Output report & observations)
