import { describe, expect, it } from "vitest";
import { BRAND_COLORS, brandInitial, onAccentColor } from "./brand";

describe("brandInitial", () => {
  it("uses the first letter, uppercased", () => {
    expect(brandInitial("Vagalume Transfers")).toBe("V");
    expect(brandInitial("  porto rides")).toBe("P");
  });
  it("falls back for empty names", () => {
    expect(brandInitial("")).toBe("?");
    expect(brandInitial("   ")).toBe("?");
  });
});

describe("onAccentColor", () => {
  it("puts white text on the default brand colours", () => {
    for (const colour of BRAND_COLORS) {
      expect(onAccentColor(colour)).toBe("#FFFFFF");
    }
  });
  it("puts ink text on light colours and white on invalid input", () => {
    expect(onAccentColor("#F0DCB0")).toBe("#17191F");
    expect(onAccentColor("not-a-colour")).toBe("#FFFFFF");
  });
});
