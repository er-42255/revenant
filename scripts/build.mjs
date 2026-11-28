#!/usr/bin/env node
/**
 * Build script: emits skeleton/dist/kit.js and apps/<app>/dist/app.js
 * No page loads .ts files directly.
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
