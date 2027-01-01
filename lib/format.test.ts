import { describe, expect, it } from "vitest";
import { formatPrice } from "./format";

describe("formatPrice", () => {
  it("formats euro cents", () => {
    expect(formatPrice(7600)).toContain("76");
  });

  it("formats zero", () => {
    expect(formatPrice(0)).toContain("0");
  });
});
