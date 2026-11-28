import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";

describe("Task 8: Kiro kit and README", () => {
  it("Kiro kit steering files exist", () => {
    const files = [
      "skeleton/kiro-kit/steering/product.md",
      "skeleton/kiro-kit/steering/structure.md",
      "skeleton/kiro-kit/steering/tech.md",
    ];

    for (const file of files) {
      const full = path.join(process.cwd(), file);
      expect(fs.existsSync(full)).toBe(true);
    }
  });

  it("Kiro kit spec templates exist", () => {
    const files = [
      "skeleton/kiro-kit/spec-template/requirements.md",
      "skeleton/kiro-kit/spec-template/design.md",
      "skeleton/kiro-kit/spec-template/tasks.md",
    ];

    for (const file of files) {
      const full = path.join(process.cwd(), file);
      expect(fs.existsSync(full)).toBe(true);
    }
  });

  it("README exists with Kiro kit section", () => {
    const readme = path.join(process.cwd(), "README.md");
    expect(fs.existsSync(readme)).toBe(true);

    const content = fs.readFileSync(readme, "utf-8");
    expect(content).toContain("Build your own");
    expect(content).toContain("Kiro kit");
  });
});
