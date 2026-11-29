import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const BASE_URL = (process.env.BASE_URL || "http://localhost:4173").replace(/\/+$/, "");
const ROOT_DIR = process.cwd();
const EXAMPLES_DIR = path.join(ROOT_DIR, "public", "examples");
const REPORT_DIR = path.join(ROOT_DIR, "docs", "screenshots");
const MAX_WEBP_BYTES = 110 * 1024;

const EXAMPLE_SPECS = [
  { id: "wr90", query: "a=22.86&b=10.16&f=10&m=3&n=3" },
  { id: "square", query: "a=40&b=40&f=9&m=3&n=3" },
  { id: "wr62", query: "a=15.799&b=7.899&f=15&m=3&n=3" }
];

const REPORT_SPECS = [
  { file: "wr90-15ghz-dashboard.png", route: "/app?a=22.86&b=10.16&f=15.00&m=3&n=3" },
  { file: "wr90-15ghz-cutoff.png", route: "/app/cutoff?a=22.86&b=10.16&f=15.00&m=3&n=3" },
  { file: "wr90-15ghz-propagation.png", route: "/app/propagation?a=22.86&b=10.16&f=15.00&m=3&n=3" },
  { file: "wr90-15ghz-report.png", route: "/app/report?a=22.86&b=10.16&f=15.00&m=3&n=3" },
  { file: "square-40x40-9ghz-dashboard.png", route: "/app?a=40&b=40&f=9.00&m=3&n=3" },
  { file: "square-40x40-9ghz-cutoff.png", route: "/app/cutoff?a=40&b=40&f=9.00&m=3&n=3" },
  { file: "square-40x40-9ghz-propagation.png", route: "/app/propagation?a=40&b=40&f=9.00&m=3&n=3" },
  { file: "square-40x40-9ghz-report.png", route: "/app/report?a=40&b=40&f=9.00&m=3&n=3" }
];

async function verifyServerReachable() {
  try {
    const res = await fetch(`${BASE_URL}/`);
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} from ${BASE_URL}`);
    }
  } catch (err) {
    console.error(
      `[capture] Could not reach preview server at ${BASE_URL}.\n` +
        `Start it first in another terminal:\n` +
        `  npm run build && npm run preview\n` +
        `Reason: ${err?.message || err}`
    );
    process.exit(1);
  }
}

async function launchBrowser() {
  const attempts = [
    { headless: true },
    { headless: true, channel: "chrome" },
    { headless: true, channel: "msedge" }
  ];
  let lastErr;
  for (const opts of attempts) {
    try {
      return await chromium.launch(opts);
    } catch (err) {
      lastErr = err;
    }
  }
  console.error(
    `[capture] Failed to launch Chromium via Playwright.\n` +
      `Run: npx playwright install chromium\n` +
      `Details: ${lastErr?.message || lastErr}`
  );
  process.exit(1);
}

async function waitForMainReady(page) {
  await page.waitForSelector("#main-content", { state: "visible", timeout: 15000 });
  await page.waitForSelector("#main-content h1, #main-content h2, #main-content table", { timeout: 15000 });
  await page.evaluate(() => document.fonts?.ready);
  await page.waitForTimeout(450);
}

async function captureClippedWebP(page, cdp) {
  const box = await page.evaluate(() => {
    const main = document.querySelector("#main-content");
    if (!main) return { x: 0, y: 0, width: 1440, height: 900 };
    const r = main.getBoundingClientRect();
    const x = Math.max(0, Math.floor(r.left));
    const y = Math.max(0, Math.floor(r.top));
    const width = Math.max(320, Math.min(1440 - x, Math.ceil(r.width)));
    const height = Math.max(420, Math.min(820, Math.ceil(r.height)));
    return { x, y, width, height };
  });

  for (const quality of [80, 70, 60, 50]) {
    const { data } = await cdp.send("Page.captureScreenshot", {
      format: "webp",
      quality,
      clip: { ...box, scale: 1 }
    });
    const buf = Buffer.from(data, "base64");
    if (buf.byteLength <= MAX_WEBP_BYTES || quality === 50) {
      return buf;
    }
  }
  throw new Error("Unable to encode WebP screenshot");
}

async function captureExamples(browser) {
  await fs.mkdir(EXAMPLES_DIR, { recursive: true });
  const views = [
    { key: "dashboard", path: "/app" },
    { key: "cutoff", path: "/app/cutoff" }
  ];

  for (const scheme of ["light", "dark"]) {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
      colorScheme: scheme
    });
    await context.addInitScript((themeValue) => {
      try {
        window.localStorage.setItem("wg-theme", themeValue);
      } catch {
        // Ignore storage error
      }
    }, scheme);

    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);

    for (const ex of EXAMPLE_SPECS) {
      for (const view of views) {
        const url = `${BASE_URL}${view.path}?${ex.query}`;
        await page.goto(url, { waitUntil: "networkidle" });
        await waitForMainReady(page);
        const buf = await captureClippedWebP(page, cdp);
        const filename = `${ex.id}-${view.key}-${scheme}.webp`;
        const dest = path.join(EXAMPLES_DIR, filename);
        await fs.writeFile(dest, buf);
        console.log(`[capture] saved public/examples/${filename} (${(buf.byteLength / 1024).toFixed(1)} KB)`);
      }
    }

    await context.close();
  }
}

async function captureReport(browser) {
  await fs.mkdir(REPORT_DIR, { recursive: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    colorScheme: "light"
  });
  await context.addInitScript(() => {
    try {
      window.localStorage.setItem("wg-theme", "light");
    } catch {
      // Ignore storage error
    }
  });

  const page = await context.newPage();
  for (const spec of REPORT_SPECS) {
    await page.goto(`${BASE_URL}${spec.route}`, { waitUntil: "networkidle" });
    await waitForMainReady(page);
    const main = page.locator("#main-content");
    const dest = path.join(REPORT_DIR, spec.file);
    await main.screenshot({ path: dest, type: "png" });
    const stat = await fs.stat(dest);
    console.log(`[capture] saved docs/screenshots/${spec.file} (${(stat.size / 1024).toFixed(1)} KB)`);
  }
  await context.close();
}

async function main() {
  const isReport = process.argv.includes("--report");
  await verifyServerReachable();
  const browser = await launchBrowser();
  try {
    if (isReport) {
      await captureReport(browser);
    } else {
      await captureExamples(browser);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error("[capture] Error:", err);
  process.exit(1);
});
