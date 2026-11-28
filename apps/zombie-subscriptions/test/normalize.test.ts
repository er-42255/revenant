import { describe, it, expect } from "vitest";
import { normalize, NORMALIZE_EXAMPLES } from "../src/normalize";

describe("normalize", () => {
  it("should return empty string for empty input", () => {
    expect(normalize("")).toBe("");
  });

  it("should uppercase the input", () => {
    expect(normalize("moonlit streaming")).toBe("MOONLIT STREAMING");
  });

  it("should strip POS prefix", () => {
    expect(normalize("POS MOONLIT STREAMING")).toBe("MOONLIT STREAMING");
  });

  it("should strip PAYPAL prefix", () => {
    expect(normalize("PAYPAL *CRYPTCLOUD 12345ABC")).toBe("CRYPTCLOUD");
  });

  it("should strip trailing reference numbers", () => {
    expect(normalize("ACH HEXBOX MUSIC 5678")).toBe("HEXBOX MUSIC");
  });

  it("should collapse multiple spaces", () => {
    expect(normalize("DOUBLE   SPACE")).toBe("DOUBLE SPACE");
  });

  it("should handle all examples", () => {
    for (const { input, expected } of NORMALIZE_EXAMPLES) {
      expect(normalize(input)).toBe(expected);
    }
  });

  it("idempotence: normalize(normalize(x)) === normalize(x)", () => {
    const testStrings = [
      "POS MOONLIT STREAMING",
      "PAYPAL *CRYPTCLOUD 12345ABC",
      "ACH HEXBOX MUSIC 5678",
      "   DOUBLE  SPACE  ",
      "",
      "GOOGLE *GHOUL GAZETTE",
      "simple text",
      "123 456 REF",
    ];

    for (const s of testStrings) {
      const once = normalize(s);
      const twice = normalize(once);
      expect(twice).toBe(once);
    }
  });
});
