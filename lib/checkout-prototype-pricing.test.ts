import { describe, expect, it } from "vitest";
import { checkoutTotals } from "./checkout-prototype-pricing";

describe("checkout prototype pricing (issue #56)", () => {
  it("total completo com criança, colo, mala, taxa e Galeão bate certo", () => {
    const t = checkoutTotals(
      { adults: 2, childSeat: 1, lap: 1, bags: 1, galeao: true },
      false,
    );
    // 480 + 120 + 0 + 30 + 36 + 120 = 786
    expect(t.total).toBe(78600);
    expect(t.lines.reduce((a, l) => a + l.cents, 0)).toBe(t.total);
    expect(t.dueNow).toBe(39300);
    expect(t.rest).toBe(39300);
  });

  it("colo não paga taxa nem zona do aeroporto", () => {
    const t = checkoutTotals(
      { adults: 1, childSeat: 0, lap: 1, bags: 0, galeao: true },
      true,
    );
    expect(t.total).toBe(24000 + 1200 + 4000);
    expect(t.rest).toBe(0);
  });

  it("sem Galeão e sem extras é só adulto mais taxa", () => {
    const t = checkoutTotals(
      { adults: 2, childSeat: 0, lap: 0, bags: 0, galeao: false },
      false,
    );
    expect(t.total).toBe(50400);
    expect(t.dueNow + t.rest).toBe(t.total);
  });
});
