#!/usr/bin/env node

import * as esbuild from "esbuild";
import * as fs from "fs";
import * as path from "path";

const root = process.cwd();
const appsPath = path.join(root, "apps");

const appDirs = fs
  .readdirSync(appsPath)
  .filter((d) => {
    const p = path.join(appsPath, d);
    return fs.statSync(p).isDirectory();
  });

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
    const result = await esbuild.build({
      entryPoints: [srcFile],
      outfile: path.join(distDir, "app.js"),
      bundle: true,
      format: "esm",
      minify: true,
      target: "ES2020",
      external: [],
    });

    const fileSize = fs.statSync(path.join(distDir, "app.js")).size;
    const sizeKb = (fileSize / 1024).toFixed(1);
    console.log(`✓ ${appDir}: ${sizeKb} KB`);

    if (fileSize > 90 * 1024) {
      console.error(
        `❌ ${appDir}: ${sizeKb} KB (max 90 KB)`
      );
      process.exit(1);
    }
  } catch (err) {
    console.error(`❌ ${appDir}: build failed:`, err.message);
    process.exit(1);
  }
}
