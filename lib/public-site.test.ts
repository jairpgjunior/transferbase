import { describe, expect, it } from "vitest";
import { formatPrice, seatsLeft, seedSite } from "./public-site";
describe("public site seed", () => {
  it("published seed is public, draft needs secret", () => {
    expect(seedSite("vagalume")?.company_name).toContain("Vagalume");
    expect(seedSite("easy-transfer")).toBeNull();
    expect(seedSite("easy-transfer", "wrong")).toBeNull();
    expect(seedSite("easy-transfer", "gtm-easy-transfer-preview")?.routes[0].legs).toHaveLength(2);
  });
  it("price and seats", () => {
    expect(formatPrice(20000, "BRL", "pt-BR")).toContain("200");
    expect(seatsLeft({ capacity: 14, booked_count: 14 })).toBe(0);
  });
});
