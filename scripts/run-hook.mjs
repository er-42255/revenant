#!/usr/bin/env node

import { spawn } from "child_process";
import { platform } from "os";

const args = process.argv.slice(2);
const hookName = args[0];
const sepIdx = args.indexOf("--");
if (sepIdx === -1) {
  console.error("Usage: run-hook.mjs <name> -- <command...>");
  process.exit(1);
}

const command = args.slice(sepIdx + 1);
const isWin = platform() === "win32";
const shell = isWin ? "cmd.exe" : "/bin/sh";
const shellArgs = isWin ? ["/c", command.join(" ")] : ["-c", command.join(" ")];

const proc = spawn(shell, shellArgs, {
  stdio: "inherit",
  cwd: process.cwd(),
});

proc.on("exit", (code) => {
  process.exit(code || 0);
});
