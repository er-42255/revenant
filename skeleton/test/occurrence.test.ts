import { describe, it, expect } from "vitest";
import * as fc from "fast-check";
import { groupBy, type Occurrence } from "../src/core/occurrence";
import { parseAmount } from "../src/core/money";

describe("S8: Amount parsing", () => {
  it("parses US format: 1,234.56", () => {
    expect(parseAmount("1,234.56")).toBeCloseTo(1234.56, 7);
  });

  it("parses US format with $: $1,234.56", () => {
    expect(parseAmount("$1,234.56")).toBeCloseTo(1234.56, 7);
  });

  it("parses European format: 1.234,56", () => {
    expect(parseAmount("1.234,56")).toBeCloseTo(1234.56, 7);
  });

  it("parses European format with €: 1.234,56€", () => {
    expect(parseAmount("1.234,56€")).toBeCloseTo(1234.56, 7);
  });

  it("parses integers: 1234", () => {
    expect(parseAmount("1234")).toBe(1234);
  });

  it("parses simple decimals: 123.45", () => {
    expect(parseAmount("123.45")).toBeCloseTo(123.45, 7);
  });

  it("parses negative in parentheses: (123.45)", () => {
    expect(parseAmount("(123.45)")).toBeCloseTo(-123.45, 7);
  });

  it("parses negative with minus: -123.45", () => {
    expect(parseAmount("-123.45")).toBeCloseTo(-123.45, 7);
  });

  it("parses with leading/trailing whitespace", () => {
    expect(parseAmount("  $1,234.56  ")).toBeCloseTo(1234.56, 7);
  });

  it("parseAmount within 1e-9 for arbitrary formatted numbers", () => {
    fc.assert(
      fc.property(
        fc.tuple(
          fc.boolean(),
          fc.integer({ min: 0, max: 999999 }),
          fc.integer({ min: 0, max: 99 })
        ),
        ([isNeg, intPart, fracPart]) => {
          const expected = (isNeg ? -1 : 1) * (intPart + fracPart / 100);

          // Format as US style
          const usFormat = isNeg
            ? `($${intPart},${String(fracPart).padStart(2, "0")})`
            : `$${intPart},${String(fracPart).padStart(2, "0")}`;

          const result = parseAmount(usFormat);
          expect(Math.abs(result - expected)).toBeLessThan(1e-8);
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe("groupBy", () => {
  it("groups occurrences by key", () => {
    const occs: Occurrence[] = [
      {
        label: "A1",
        key: "a",
        date: "2024-01-01",
        amount: 10,
        unit: "money",
        source: "test",
      },
      {
        label: "A2",
        key: "a",
        date: "2024-02-01",
        amount: 10,
        unit: "money",
        source: "test",
      },
      {
        label: "B1",
        key: "b",
        date: "2024-01-01",
        amount: 20,
        unit: "money",
        source: "test",
      },
    ];

    const groups = groupBy(occs);
    expect(Object.keys(groups).sort()).toEqual(["a", "b"]);
    expect(groups.a).toHaveLength(2);
    expect(groups.b).toHaveLength(1);
  });

  it("skips keys in skipped set", () => {
    const occs: Occurrence[] = [
      {
        label: "A",
        key: "a",
        date: "2024-01-01",
        amount: 10,
        unit: "money",
        source: "test",
      },
      {
        label: "B",
        key: "b",
        date: "2024-01-01",
        amount: 20,
        unit: "money",
        source: "test",
      },
    ];

    const groups = groupBy(occs, new Set(["a"]));
    expect(Object.keys(groups)).toEqual(["b"]);
  });
});
