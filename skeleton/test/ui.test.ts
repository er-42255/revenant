import { describe, it, expect } from "vitest";
import {
  RvDropzone,
  RvCrypt,
  RvGrave,
  RvRising,
  RvLayToRest,
  defineRevenantElements,
} from "../src/ui/index";

describe("UI Kit custom elements", () => {
  it("defineRevenantElements registers all elements", () => {
    defineRevenantElements();

    expect(customElements.get("rv-dropzone")).toBeDefined();
    expect(customElements.get("rv-crypt")).toBeDefined();
    expect(customElements.get("rv-grave")).toBeDefined();
    expect(customElements.get("rv-rising")).toBeDefined();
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

  it("RvGrave can render data", () => {
    const el = new RvGrave();
    el.data = {
      key: "test",
      label: "Test",
      amount: 100,
      cadence: "weekly",
    };

    expect(el.shadowRoot?.innerHTML).toContain("Test");
  });

  it("RvRising creates shadow DOM", () => {
    const el = new RvRising();
    expect(el.shadowRoot).not.toBeNull();
  });

  it("RvLayToRest creates shadow DOM", () => {
    const el = new RvLayToRest();
    expect(el.shadowRoot).not.toBeNull();
  });
});
