import type { PublicSite } from "../../lib/public-site";
/** Real Rio to Ilha Grande example. Test fixture only. Never seeded. GTM owns seed data. */
export const ilhaGrandeFixture: PublicSite = {
  slug: "easy-transfer", company_name: "Easy Transfer Brazil", brand_color: "#0F766E", status: "published",
  headline: "Rio para Ilha Grande com preço fixo.",
  description: "Van e barco incluídos. Pickup com janela clara e lista de espera.",
  routes: [{
    slug: "rio-ilha-grande", origin: "Rio de Janeiro", destination: "Ilha Grande, Vila do Abraão",
    price_cents: 20000, currency: "BRL", duration_minutes: 240, pickup_window_minutes: 90,
    legs: [
      { mode: "Van", from: "Rio de Janeiro", to: "Conceição de Jacareí", included: true },
      { mode: "Barco", from: "Conceição de Jacareí", to: "Vila do Abraão", included: true },
    ],
    pickup_points: [{ name: "Zona Sul e Centro", window: "05:45-07:15" }],
    status: "published",
  }],
};
