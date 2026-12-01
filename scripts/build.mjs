#!/usr/bin/env node
/**
 * Build script: emits skeleton/dist/kit.js and apps/<app>/dist/app.js,
 * then assembles site/ for GitHub Pages deployment.
 */

import * as esbuild from "esbuild";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

// ── 1. Skeleton kit bundle ───────────────────────────────────────────────────
const kitEntry = path.join(root, "skeleton", "src", "kit-entry.ts");
const kitOut   = path.join(root, "skeleton", "dist", "kit.js");
fs.mkdirSync(path.dirname(kitOut), { recursive: true });

await esbuild.build({
  entryPoints: [kitEntry],
  outfile: kitOut,
  bundle: true,
  format: "esm",
  minify: true,
  target: "ES2020",
});

const kitKb = (fs.statSync(kitOut).size / 1024).toFixed(1);
console.log(`✓ skeleton/dist/kit.js: ${kitKb} KB`);

// ── 2. App bundles ────────────────────────────────────────────────────────────
const appsPath = path.join(root, "apps");
const appDirs = fs
  .readdirSync(appsPath)
  .filter((d) => fs.statSync(path.join(appsPath, d)).isDirectory());

for (const appDir of appDirs) {
  const appPath = path.join(appsPath, appDir);
  const srcFile = path.join(appPath, "src", "main.ts");
  const distDir = path.join(appPath, "dist");

  if (!fs.existsSync(srcFile)) {
    console.log(`⊘ ${appDir}: no src/main.ts, skipping`);
    continue;
  }

  fs.mkdirSync(distDir, { recursive: true });

  try {
    await esbuild.build({
      entryPoints: [srcFile],
      outfile: path.join(distDir, "app.js"),
      bundle: true,
      format: "esm",
      minify: true,
      target: "ES2020",
    });

    const fileSize = fs.statSync(path.join(distDir, "app.js")).size;
    const sizeKb = (fileSize / 1024).toFixed(1);
    console.log(`✓ ${appDir}: ${sizeKb} KB`);

    if (fileSize > 90 * 1024) {
      console.error(`❌ ${appDir}: ${sizeKb} KB (max 90 KB)`);
      process.exit(1);
    }
  } catch (err) {
    console.error(`❌ ${appDir}: build failed:`, err.message);
    process.exit(1);
  }
}

// ── 3. Assemble site/ ─────────────────────────────────────────────────────────
const siteDir = path.join(root, "site");
fs.rmSync(siteDir, { recursive: true, force: true });
fs.mkdirSync(siteDir, { recursive: true });

/** Recursively copy src to dest. */
function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(s, d);
    } else {
      fs.copyFileSync(s, d);
    }
  }
}

/** Copy a file if it exists. */
function copyIfExists(src, dest) {
  if (fs.existsSync(src)) fs.copyFileSync(src, dest);
}

// Copy each app into site/<app-dir>/
for (const appDir of appDirs) {
  const appPath = path.join(appsPath, appDir);
  if (!fs.existsSync(path.join(appPath, "src", "main.ts"))) continue;

  const appSite = path.join(siteDir, appDir);
  fs.mkdirSync(path.join(appSite, "dist"), { recursive: true });

  fs.copyFileSync(path.join(appPath, "index.html"), path.join(appSite, "index.html"));
  fs.copyFileSync(path.join(appPath, "theme.css"), path.join(appSite, "theme.css"));
  fs.copyFileSync(
    path.join(appPath, "dist", "app.js"),
    path.join(appSite, "dist", "app.js")
  );
  copyIfExists(
    path.join(appPath, "favicon.svg"),
    path.join(appSite, "favicon.svg")
  );
}

// Copy skeleton demo into site/skeleton-demo/
const skeletonDemoSite = path.join(siteDir, "skeleton-demo");
fs.mkdirSync(path.join(skeletonDemoSite, "dist"), { recursive: true });
fs.copyFileSync(
  path.join(root, "skeleton", "demo.html"),
  path.join(skeletonDemoSite, "index.html")
);
fs.copyFileSync(
  path.join(root, "skeleton", "theme.css"),
  path.join(skeletonDemoSite, "theme.css")
);
fs.copyFileSync(kitOut, path.join(skeletonDemoSite, "dist", "kit.js"));
copyIfExists(
  path.join(root, "skeleton", "demo.js"),
  path.join(skeletonDemoSite, "demo.js")
);

// Write landing page
const landingHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy"
        content="default-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'none'">
  <title>REVENANT — What keeps coming back?</title>
  <style>
    :root {
      --bg: #0d1117; --bg2: #161b22; --fg: #e8dfd0;
      --accent: #4a7c59; --amber: #c8923a; --border: #30363d;
      --radius: 6px;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: var(--bg);
      color: var(--fg);
      font-family: system-ui, -apple-system, sans-serif;
      line-height: 1.6;
      min-height: 100vh;
    }
    .container { max-width: 900px; margin: 0 auto; padding: 3rem 1.5rem; }
    h1 { font-size: 2.5rem; font-weight: 800; color: var(--fg); margin: 0 0 0.5rem; }
    .tagline { color: var(--amber); font-size: 1.1rem; margin-bottom: 2.5rem; }
    .apps { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1.5rem; }
    .card {
      background: var(--bg2); border: 1px solid var(--border);
      border-radius: var(--radius); padding: 1.5rem;
      text-decoration: none; color: var(--fg);
      transition: border-color 0.15s, transform 0.15s;
      display: block;
    }
    .card:hover { border-color: var(--accent); transform: translateY(-2px); }
    .card:focus-visible { outline: 3px solid var(--amber); outline-offset: 2px; }
    .card-icon { font-size: 2.5rem; display: block; margin-bottom: 0.75rem; }
    .card h2 { margin: 0 0 0.4rem; font-size: 1.1rem; }
    .card p { margin: 0; font-size: 0.9rem; color: #9ca3af; }
    footer { margin-top: 3rem; font-size: 0.8rem; color: #6e7681; border-top: 1px solid var(--border); padding-top: 1rem; }
  </style>
</head>
<body>
  <div class="container">
    <h1>REVENANT</h1>
    <p class="tagline">Find what keeps coming back.</p>
    <div class="apps">
      <a class="card" href="zombie-subscriptions/">
        <span class="card-icon" aria-hidden="true">🧟</span>
        <h2>Zombie Subscriptions</h2>
        <p>Drop a bank CSV and see every subscription as a zombie rising from your account.</p>
      </a>
      <a class="card" href="poltergeist-meetings/">
        <span class="card-icon" aria-hidden="true">👻</span>
        <h2>Poltergeist Meetings</h2>
        <p>Drop a calendar .ics and see every recurring meeting haunting your week grid.</p>
      </a>
      <a class="card" href="wraith-refills/">
        <span class="card-icon" aria-hidden="true">💊</span>
        <h2>Wraith Refills</h2>
        <p>Drop a pharmacy CSV and see when each medication will run out.</p>
      </a>
      <a class="card" href="skeleton-demo/">
        <span class="card-icon" aria-hidden="true">🦴</span>
        <h2>UI Kit Demo</h2>
        <p>Explore the shared custom elements that power all three apps.</p>
      </a>
    </div>
    <footer>Files never leave your device. No upload, no server, no analytics.</footer>
  </div>
</body>
</html>
`;

fs.writeFileSync(path.join(siteDir, "index.html"), landingHtml);
console.log("✓ site/ assembled");
