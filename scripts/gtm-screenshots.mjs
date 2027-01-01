// GTM free report pipeline: desktop + 390x844 screenshots per client.
// Usage: node scripts/gtm-screenshots.mjs <client-name> <url> [outDir]
// Checks horizontal overflow and touch targets under 44px.
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
const [client, url, outDir = "docs/gtm/screenshots"] = process.argv.slice(2);
if (!client || !url) { console.error("Usage: node scripts/gtm-screenshots.mjs <client> <url> [outDir]"); process.exit(1); }
await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined });
for (const [name, viewport] of [["desktop", { width: 1440, height: 900 }], ["mobile-390x844", { width: 390, height: 844 }]]) {
  const page = await browser.newPage({ viewport, isMobile: name.startsWith("mobile"), hasTouch: name.startsWith("mobile") });
  await page.goto(url, { waitUntil: "networkidle" });
  const audit = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    smallTargets: [...document.querySelectorAll("a,button")].filter(el => { const r = el.getBoundingClientRect(); return r.width > 0 && (r.width < 44 || r.height < 44); }).length,
  }));
  await page.screenshot({ path: `${outDir}/${client}-${name}.png`, fullPage: true });
  console.log(client, name, JSON.stringify(audit));
  await page.close();
}
await browser.close();
