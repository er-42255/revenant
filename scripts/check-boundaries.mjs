#!/usr/bin/env node

import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

const root = process.cwd();
const skeletonPath = path.join(root, "skeleton", "src");
const appsPath = path.join(root, "apps");

// Check that apps only import from skeleton/src/index.ts or @revenant/skeleton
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

  for (const file of files) {
    const content = fs.readFileSync(file, "utf-8");
    const imports = content.match(
      /from\s+["']([^"']*skeleton[^"']*)['"]/g
    ) || [];

    for (const imp of imports) {
      const match = imp.match(/from\s+["']([^"']+)['"]/);
      if (!match) continue;

      const importPath = match[1];
      
      // Allow @revenant/skeleton package imports (they resolve to skeleton/src/index.ts)
      if (importPath === "@revenant/skeleton") {
        continue;
      }
      
      // Allow relative paths to skeleton/src/index.ts
      if (
        !importPath.endsWith("skeleton/src/index.ts") &&
        !importPath.endsWith("skeleton/src/index")
      ) {
        console.error(
          `❌ ${file}: deep import not allowed: ${importPath}`
        );
        process.exit(1);
      }
    }
  }
}

console.log("✓ All app imports are from skeleton/src/index.ts or @revenant/skeleton");
