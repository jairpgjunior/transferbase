import { describe, expect, it } from "vitest";
import { ilhaGrandeFixture } from "../e2e/fixtures-data/ilha-grande";
import { formatPrice, localizeSite, seatsLeft } from "./public-site";
const en = { routeHeadline: "{origin} to {destination}, with no surprises.", routeDescription: "Fixed price per person." };
describe("Ilha Grande fixture, test only, never seeded", () => {
  it("localizes en copy and boat leg, no Portuguese UI text", () => {
    const site = localizeSite(ilhaGrandeFixture, "en", en);
    expect(site.headline).toContain("to Ilha Grande");
    expect(site.routes[0].legs[1].mode).toBe("Boat");
    expect(JSON.stringify(site)).not.toMatch(/preço fixo|Barco|incluídos|lista de espera/i);
  });
  it("keeps pt-BR operator copy", () => {
    expect(localizeSite(ilhaGrandeFixture, "pt-BR", en).headline).toContain("preço fixo");
  });
  it("price and seats", () => {
    expect(formatPrice(20000, "BRL", "en")).toContain("200");
    expect(seatsLeft({ capacity: 14, booked_count: 20 })).toBe(0);
  });
});
