import { describe, it, expect } from "vitest";
import { normalize } from "../src/normalize";

describe("normalize", () => {
  it("lowercases and trims", () => {
    expect(normalize("  Aspirin  ")).toBe("ASPIRIN");
  });

  it("is idempotent", () => {
    const input = "Lisinopril";
    expect(normalize(normalize(input))).toBe(normalize(input));
  });

  it("handles empty strings", () => {
    expect(normalize("")).toBe("");
  });

  it("collapses whitespace", () => {
    expect(normalize("  Multi  Word  Name  ")).toBe("MULTI WORD NAME");
  });
});
