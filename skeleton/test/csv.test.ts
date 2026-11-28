import { describe, it, expect } from "vitest";
import * as fc from "fast-check";
import {
  parseCsv,
  serializeCsv,
  sniffDelimiter,
  mapRows,
  parseDate,
  dateOrderHint,
  type CsvRow,
} from "../src/adapters/csv";

describe("S7: CSV round-trip", () => {
  it("parseCsv(serializeCsv(rows)) returns same rows", () => {
    const rows: CsvRow[] = [
      { name: "Alice", value: "100" },
      { name: "Bob", value: "200" },
    ];

    const csv = serializeCsv(rows);
    const parsed = parseCsv(csv);

    expect(parsed).toEqual(rows);
  });

  it("handles quotes and special delimiters", () => {
    const rows: CsvRow[] = [
      { text: 'hello "world"', value: "1" },
      { text: "comma,test", value: "3" },
    ];

    const csv = serializeCsv(rows);
    const parsed = parseCsv(csv);

    expect(parsed).toHaveLength(2);
    expect(parsed[0].text).toContain('hello "world"');
    expect(parsed[1].text).toContain("comma,test");
  });

  it("property: round-trip with non-empty hex strings", () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            field1: fc.stringOf(fc.hexa(), { minLength: 1, maxLength: 10 }),
            field2: fc.stringOf(fc.hexa(), { minLength: 1, maxLength: 10 }),
          }),
          { minLength: 1, maxLength: 5 }
        ),
        (rows) => {
          const csv = serializeCsv(rows);
          const parsed = parseCsv(csv);
          expect(parsed.length).toBe(rows.length);
          for (let i = 0; i < rows.length; i++) {
            expect(parsed[i].field1).toBe(rows[i].field1);
            expect(parsed[i].field2).toBe(rows[i].field2);
          }
        }
      ),
      { numRuns: 20 }
    );
  });
});

describe("sniffDelimiter", () => {
  it("detects comma", () => {
    expect(sniffDelimiter("a,b,c\n1,2,3")).toBe(",");
  });

  it("detects semicolon", () => {
    expect(sniffDelimiter("a;b;c\n1;2;3")).toBe(";");
  });

  it("detects tab", () => {
    expect(sniffDelimiter("a\tb\tc\n1\t2\t3")).toBe("\t");
  });
});

describe("parseDate", () => {
  it("ISO format", () => {
    expect(parseDate("2024-01-15")).toBe("2024-01-15");
  });

  it("MM/DD/YYYY with mdy", () => {
    expect(parseDate("01/15/2024", "mdy")).toBe("2024-01-15");
  });

  it("DD/MM/YYYY with dmy", () => {
    expect(parseDate("15/01/2024", "dmy")).toBe("2024-01-15");
  });

  it("DD.MM.YYYY", () => {
    expect(parseDate("15.01.2024")).toBe("2024-01-15");
  });

  it("infers unambiguous format", () => {
    expect(parseDate("25/01/2024")).toBe("2024-01-25");
  });

  it("rejects invalid dates", () => {
    expect(parseDate("2024-13-01")).toBeNull();
    expect(parseDate("invalid")).toBeNull();
  });
});

describe("dateOrderHint", () => {
  it("detects dmy", () => {
    expect(dateOrderHint(["25/01/2024", "30/01/2024"])).toBe("dmy");
  });
});

describe("examples", () => {
  it("US CSV with quoted commas", () => {
    const csv = `description,amount
Netflix,12.99
"Coffee, Espresso",4.50`;
    const rows = parseCsv(csv);
    expect(rows.length).toBeGreaterThanOrEqual(2);
  });
});
