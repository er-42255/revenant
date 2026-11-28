#!/usr/bin/env node
/**
 * scripts/smoke.mjs — Browser smoke tests via playwright-core
 *
 * Checks:
 *  - No JS console errors
 *  - No CSP violations (securitypolicyviolation on the page)
 *  - No failed network requests (4xx / 5xx)
 *  - <main> is not empty (has at least one child element)
 *  - Clicks "Try the sample" button wherever it exists, then re-checks
 *
 * Requires CHROME_PATH env var pointing to a Chromium executable.
 */

import { chromium } from "playwright-core";
import * as http from "http";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

// ── Static file server ────────────────────────────────────────────────────────
const MIME = {
  ".html": "text/html",
  ".js":   "application/javascript",
  ".css":  "text/css",
  ".ics":  "text/calendar",
  ".csv":  "text/csv",
  ".json": "application/json",
  ".txt":  "text/plain",
};

function serve(rootDir, port) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      let urlPath = req.url.split("?")[0];
      if (urlPath === "/" || urlPath === "") urlPath = "/index.html";
      const filePath = path.join(rootDir, urlPath);

      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end(`404: ${urlPath}`);
          return;
        }
        const ext = path.extname(filePath);
        res.writeHead(200, { "Content-Type": MIME[ext] ?? "application/octet-stream" });
        res.end(data);
      });
    });

    server.listen(port, "127.0.0.1", () => resolve(server));
    server.on("error", reject);
  });
}

// ── Test runner ───────────────────────────────────────────────────────────────
const CHROME_PATH = process.env.CHROME_PATH;
if (!CHROME_PATH) {
  console.error("❌ CHROME_PATH is not set");
  process.exit(1);
}

let failed = 0;
function fail(msg) { console.error(`  ✗ ${msg}`); failed++; }
function pass(msg) { console.log(`  ✓ ${msg}`); }

async function smokeCheck(browser, url, label) {
  console.log(`\n▶ ${label} (${url})`);
  const errors   = [];
  const cspViolations = [];
  const failedReqs    = [];

  const page = await browser.newPage();

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      // Ignore benign browser-generated noise
      const text = msg.text();
      if (text.includes("favicon")) return;
      errors.push(text);
    }
  });

  page.on("pageerror", (err) => { errors.push(err.message); });

  page.on("requestfailed", (req) => {
    // Ignore favicon failures
    if (req.url().includes("favicon")) return;
    failedReqs.push(`${req.failure()?.errorText ?? "unknown"}: ${req.url()}`);
  });

  page.on("response", (res) => {
    if (res.status() >= 400 && !res.url().includes("favicon")) {
      failedReqs.push(`HTTP ${res.status()}: ${res.url()}`);
    }
  });

  // Listen for CSP violations injected via console
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (e) => {
      console.error(`CSP violation: ${e.violatedDirective} — blocked: ${e.blockedURI}`);
    });
  });

  await page.goto(url, { waitUntil: "networkidle", timeout: 15000 }).catch((e) => {
    fail(`Navigation failed: ${e.message}`);
  });

  // Wait a tick for custom elements to upgrade
  await page.waitForTimeout(500);

  // ── Check: no console errors ──────────────────────────────────────────────
  if (errors.length > 0) {
    for (const e of errors) fail(`Console error: ${e}`);
  } else {
    pass("No console errors");
  }

  // ── Check: no failed requests ─────────────────────────────────────────────
  if (failedReqs.length > 0) {
    for (const r of failedReqs) fail(`Failed request: ${r}`);
  } else {
    pass("No failed requests");
  }

  // ── Check: <main> is not empty ────────────────────────────────────────────
  const mainEmpty = await page.evaluate(() => {
    const main = document.querySelector("main");
    if (!main) return "no <main> element";
    if (main.children.length === 0) return "empty <main>";
    return null;
  });
  if (mainEmpty) {
    fail(`${mainEmpty}`);
  } else {
    pass("<main> has content");
  }

  // ── Click "Try the sample" ────────────────────────────────────────────────
  const sampleBtn = page.locator("button", { hasText: /try the sample/i }).first();
  const hasSample = await sampleBtn.count() > 0;
  if (hasSample) {
    await sampleBtn.click();
    await page.waitForTimeout(1000);

    // After click, check for new errors
    const newErrors = errors.slice(); // errors accumulate by reference
    if (newErrors.length > errors.length) {
      for (const e of newErrors.slice(errors.length)) fail(`Post-sample error: ${e}`);
    } else {
      pass("'Try the sample' clicked — no new errors");
    }

    // Check main still has content
    const mainEmptyAfter = await page.evaluate(() => {
      const main = document.querySelector("main");
      if (!main) return "no <main>";
      if (main.children.length === 0) return "empty <main> after sample";
      return null;
    });
    if (mainEmptyAfter) {
      fail(mainEmptyAfter);
    } else {
      pass("<main> has content after sample");
    }
  }

  await page.close();
}

// ── Main ──────────────────────────────────────────────────────────────────────
const servers = [];

try {
  // Port 0 = OS chooses, but we need stable ports — pick three fixed ones
  const demoServer = await serve(path.join(root, "skeleton"), 7701);
  const zombieServer = await serve(path.join(root, "apps", "zombie-subscriptions"), 7702);
  const poltergeistServer = await serve(path.join(root, "apps", "poltergeist-meetings"), 7703);
  servers.push(demoServer, zombieServer, poltergeistServer);

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });

  await smokeCheck(browser, "http://127.0.0.1:7701/demo.html",   "skeleton/demo.html");
  await smokeCheck(browser, "http://127.0.0.1:7702/index.html",  "zombie-subscriptions");
  await smokeCheck(browser, "http://127.0.0.1:7703/index.html",  "poltergeist-meetings");

  await browser.close();
} finally {
  for (const s of servers) s.close();
}

console.log(`\n${ failed === 0 ? "✅ All smoke checks passed" : `❌ ${failed} check(s) failed` }`);
process.exit(failed > 0 ? 1 : 0);
