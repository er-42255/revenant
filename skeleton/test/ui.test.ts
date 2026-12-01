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
});
