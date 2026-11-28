import { describe, it, expect } from "vitest";
import { normalize } from "../src/normalize";

describe("normalize", () => {
  it("strips common prefixes", () => {
    expect(normalize("FWD: Weekly Sync")).toBe("weekly sync");
    expect(normalize("Re: Team Meeting")).toBe("team meeting");
    expect(normalize("Updated: Sprint Planning")).toBe("sprint planning");
  });

  it("strips bracketed markers", () => {
    expect(normalize("[External] Client Call")).toBe("client call");
    expect(normalize("[Internal] Budget Review")).toBe("budget review");
    expect(normalize("[Optional] Office Hours")).toBe("office hours");
  });

  it("strips ticket IDs", () => {
    expect(normalize("Weekly Sync PROJ-1234")).toBe("weekly sync");
    expect(normalize("Meeting #456")).toBe("meeting");
    expect(normalize("Review TICKET-789")).toBe("review");
  });

  it("is idempotent: normalize(normalize(x)) === normalize(x)", () => {
    const examples = [
      "FWD: Weekly Sync PROJ-123",
      "[External] [Internal] Meeting #456",
      "Updated: Sprint Planning JIRA-999",
      "NORMAL MEETING",
      "",
      "   Weekly   Sync  ",
      "[EXTERNAL] FWD: Updated Meeting #123",
    ];

    for (const example of examples) {
      const once = normalize(example);
      const twice = normalize(once);
      expect(twice).toBe(once);
    }
  });

  it("lowercases and collapses whitespace", () => {
    expect(normalize("WEEKLY   SYNC")).toBe("weekly sync");
    expect(normalize("  Meeting  ")).toBe("meeting");
  });

  it("handles empty input", () => {
    expect(normalize("")).toBe("");
    expect(normalize("   ")).toBe("");
  });
});
