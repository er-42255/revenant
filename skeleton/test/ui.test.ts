import { describe, it, expect } from "vitest";
import {
  RvDropzone,
  RvCrypt,
  RvGrave,
  RvRising,
  RvLayToRest,
  RvHauntedWeek,
  RvLoadChart,
  defineRevenantElements,
} from "../src/ui/index";

describe("UI Kit custom elements", () => {
  it("defineRevenantElements registers all elements", () => {
    defineRevenantElements();
    expect(customElements.get("rv-dropzone")).toBeDefined();
    expect(customElements.get("rv-crypt")).toBeDefined();
    expect(customElements.get("rv-grave")).toBeDefined();
    expect(customElements.get("rv-rising")).toBeDefined();
    expect(customElements.get("rv-haunted-week")).toBeDefined();
    expect(customElements.get("rv-load-chart")).toBeDefined();
    expect(customElements.get("rv-lay-to-rest")).toBeDefined();
  });

  it("RvDropzone creates shadow DOM", () => {
    const el = new RvDropzone();
    expect(el.shadowRoot).not.toBeNull();
  });

  it("RvCrypt creates shadow DOM", () => {
    const el = new RvCrypt();
    expect(el.shadowRoot).not.toBeNull();
  });

  it("RvGrave renders name from attribute", () => {
    const el = new RvGrave();
    el.setAttribute("name", "Dusk Manor Press");
    el.setAttribute("cadence", "monthly");
    el.connectedCallback();
    expect(el.shadowRoot?.innerHTML).toContain("Dusk Manor Press");
  });

  it("RvGrave renders via .data property", () => {
    const el = new RvGrave();
    el.data = { key: "test-key", label: "Nightly Chronicle", amount: 9.99, cadence: "monthly" };
    el.connectedCallback();
    expect(el.shadowRoot?.innerHTML).toContain("Nightly Chronicle");
  });

  it("RvRising creates shadow DOM", () => {
    const el = new RvRising();
    expect(el.shadowRoot).not.toBeNull();
  });

  it("RvRising shows countdown for future date", () => {
    const el = new RvRising();
    // Set a date 10 days from now
    const future = new Date(Date.now() + 10 * 86_400_000).toISOString().slice(0, 10);
    el.setAttribute("label", "Wraith TV");
    el.setAttribute("date", future);
    el.connectedCallback();
    const html = el.shadowRoot?.innerHTML ?? "";
    expect(html).toContain("day");
  });

  it("RvLayToRest creates shadow DOM", () => {
    const el = new RvLayToRest();
    expect(el.shadowRoot).not.toBeNull();
  });

  it("RvLayToRest renders name attribute", () => {
    const el = new RvLayToRest();
    el.setAttribute("name", "Specter Stream");
    el.connectedCallback();
    expect(el.shadowRoot?.innerHTML).toContain("Specter Stream");
  });

  it("RvHauntedWeek creates shadow DOM", () => {
    const el = new RvHauntedWeek();
    expect(el.shadowRoot).not.toBeNull();
  });

  it("RvHauntedWeek renders a grid with weekData", () => {
    const el = new RvHauntedWeek();
    el.weekData = [{ day: 1, hour: 10, label: "Ghoul Standup", count: 2 }];
    el.connectedCallback();
    expect(el.shadowRoot?.innerHTML).toContain("Ghoul Standup");
  });

  it("RvLoadChart creates shadow DOM", () => {
    const el = new RvLoadChart();
    expect(el.shadowRoot).not.toBeNull();
  });

  it("RvLoadChart renders bars from chartData", () => {
    const el = new RvLoadChart();
    el.chartData = [{ week: "W1", value: 5, label: "Specter charges" }];
    el.connectedCallback();
    expect(el.shadowRoot?.innerHTML).toContain("Specter charges");
  });

  it("RvGrave accepts datetime next attribute and shows en-US date", () => {
    const el = new RvGrave();
    el.setAttribute("name", "Specter Sync");
    el.setAttribute("cadence", "weekly");
    el.setAttribute("next", "2026-12-08T09:00:00");
    el.connectedCallback();
    const html = el.shadowRoot?.innerHTML ?? "";
    expect(html).toContain("Dec 8, 2026");
  });

  it("RvGrave shows 'unknown' instead of throwing on a next value that is not a date", () => {
    const el = new RvGrave();
    el.setAttribute("name", "Specter Sync");
    el.setAttribute("next", "Jan 31, 2027");
    expect(() => el.connectedCallback()).not.toThrow();
    expect(el.shadowRoot?.innerHTML ?? "").toContain("unknown");
  });

  it("RvLoadChart sets bar heights through the CSSOM (no inline style in its markup)", () => {
    const el = new RvLoadChart();
    el.chartData = [2, 4, 8, 6, 1, 3, 5, 7].map((value, i) => ({ week: `W${i + 1}`, value, label: `${value} hrs` }));
    el.connectedCallback();
    const bars = Array.from(el.shadowRoot?.querySelectorAll<HTMLElement>(".bar") ?? []);
    expect(bars).toHaveLength(8);
    expect(bars[2].style.height).toBe("100%");
    expect(bars.every((b) => parseFloat(b.style.height) > 0)).toBe(true);
  });
  it("RvGrave shows findings inside the card through its finding slot", () => {
    const el = new RvGrave();
    el.setAttribute("name", "Moonlit Streaming");
    el.innerHTML = '<span slot="finding">This zombie got hungrier</span>';
    el.connectedCallback();
    const slot = el.shadowRoot?.querySelector('.body slot[name="finding"]');
    expect(slot).not.toBeNull();
    expect(el.shadowRoot?.querySelector(".actions slot")).toBeNull();
  });

  it("RvGrave takes its labels from attributes, and an empty keep-label hides that button", () => {
    const el = new RvGrave();
    el.setAttribute("name", "Duskaline 20 mg");
    el.setAttribute("cadence", "fourweekly");
    el.setAttribute("next-label", "Runs out");
    el.setAttribute("lay-label", "Refill reminder");
    el.setAttribute("keep-label", "");
    el.connectedCallback();
    const html = el.shadowRoot?.innerHTML ?? "";
    expect(html).toContain("Runs out");
    expect(html).toContain("Refill reminder");
    expect(html).toContain("every four weeks");
    expect(el.shadowRoot?.querySelector(".btn-keep")).toBeNull();
  });

  it("RvDropzone accept=ics names one format and filters the picker", () => {
    const el = new RvDropzone();
    el.setAttribute("accept", "ics");
    el.connectedCallback();
    expect(el.shadowRoot?.innerHTML ?? "").toContain("ICS calendar file");
    expect(el.shadowRoot?.innerHTML ?? "").not.toContain("CSV or ICS");
    expect(el.querySelector("input")?.accept).toBe(".ics,text/calendar");
  });

  it("RvLayToRest uses the app's heading and checklist, and hides empty buttons", () => {
    const el = new RvLayToRest();
    el.setAttribute("name", "Lanternol 5 mg");
    el.setAttribute("heading", "Refill reminder");
    el.setAttribute("steps", "Count what is left|Ask for the refill");
    el.setAttribute("legend", "Before it runs out");
    el.setAttribute("confirm-label", "");
    el.setAttribute("keep-label", "");
    el.connectedCallback();
    const html = el.shadowRoot?.innerHTML ?? "";
    expect(html).toContain("Refill reminder: Lanternol 5 mg");
    expect(el.shadowRoot?.querySelectorAll("li")).toHaveLength(2);
    expect(html).toContain("Before it runs out");
    expect(html).not.toContain("Cancellation checklist");
    expect(el.shadowRoot?.querySelector("#confirm-btn")).toBeNull();
    expect(el.shadowRoot?.querySelector("#keep-btn")).toBeNull();
  });

  it("RvHauntedWeek shows the hours that hold meetings, at least 08:00 to 18:00", () => {
    const el = new RvHauntedWeek();
    el.weekData = [{ day: 1, hour: 7, label: "Early sync", count: 1 }];
    el.connectedCallback();
    const rows = Array.from(el.shadowRoot?.querySelectorAll('table[role="grid"] tbody tr') ?? []);
    expect(rows).toHaveLength(12);
    expect(rows[0].textContent).toContain("07:00");
    expect(rows[rows.length - 1].textContent).toContain("18:00");
  });
});
