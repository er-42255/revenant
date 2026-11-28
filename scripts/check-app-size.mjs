#!/usr/bin/env node

import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

const root = process.cwd();
const appsPath = path.join(root, "apps");

// Check that app TypeScript ≤ 400 non-blank lines (excluding tests)
// and no line longer than 100 characters
const appDirs = fs.readdirSync(appsPath).filter((d) => {
  const p = path.join(appsPath, d);
  return fs.statSync(p).isDirectory();
});

for (const appDir of appDirs) {
  const appSrcPath = path.join(appsPath, appDir, "src");
  if (!fs.existsSync(appSrcPath)) continue;

  const files = execSync(`find "${appSrcPath}" -name "*.ts" -type f`, {
    encoding: "utf-8",
  })
    .trim()
    .split("\n")
    .filter(Boolean);

  let totalLines = 0;
  let maxLineLength = 0;

  for (const file of files) {
    const content = fs.readFileSync(file, "utf-8");
    const lines = content.split("\n");

    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith("//")) {
        totalLines++;
      }
      if (line.length > maxLineLength) {
        maxLineLength = line.length;
      }
    }
  }

  if (totalLines > 400) {
    console.error(
      `❌ ${appDir}: ${totalLines} non-blank lines (max 400)`
    );
    process.exit(1);
  }

  if (maxLineLength > 100) {
    console.error(
      `❌ ${appDir}: max line length ${maxLineLength} chars (max 100)`
    );
    process.exit(1);
  }

  console.log(`✓ ${appDir}: ${totalLines} lines, max ${maxLineLength} chars`);
}
