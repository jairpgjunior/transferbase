export type PublicRoute = {
  id?: string; slug: string; origin: string; destination: string;
  price_cents: number; currency: string; duration_minutes?: number | null;
  pickup_window_minutes: number; legs: { mode: string; from: string; to: string; included: boolean }[];
  pickup_points: { name: string; window: string }[]; status: string;
  departures?: { id: string; starts_at: string; capacity: number; booked_count: number; waitlist_enabled: boolean }[];
};
export type PublicSite = {
  id?: string; slug: string; company_name: string; brand_color: string;
  logo_path?: string | null; status: string; headline?: string | null;
  description?: string | null; hero_image_url?: string | null; routes: PublicRoute[];
};
const rioRoute = (price: number): PublicRoute => ({
  slug: "rio-ilha-grande", origin: "Rio de Janeiro", destination: "Ilha Grande, Vila do Abraão",
  price_cents: price * 100, currency: "BRL", duration_minutes: 240, pickup_window_minutes: 90,
  legs: [
    { mode: "Van", from: "Rio de Janeiro", to: "Conceição de Jacareí", included: true },
    { mode: "Barco", from: "Conceição de Jacareí", to: "Vila do Abraão", included: true },
  ],
  pickup_points: [
    { name: "Zona Sul e Centro", window: "05:45–07:15" },
    { name: "Zona Sul e Centro", window: "08:45–10:15" },
    { name: "Zona Sul e Centro", window: "12:45–14:45" },
  ],
  status: "published",
});
export const SEED_SITES: Record<string, PublicSite> = {
  vagalume: {
    slug: "vagalume", company_name: "Vagalume Transfers", brand_color: "#0B6FC2", status: "published",
    headline: "Porto para o Douro, sem fricção.",
    description: "Transfer partilhado com pickup claro, preço fixo e motorista ao vivo.",
    routes: [{
      slug: "porto-pinhao", origin: "Aeroporto do Porto", destination: "Pinhão, Douro",
      price_cents: 7600, currency: "EUR", duration_minutes: 150, pickup_window_minutes: 15,
      legs: [{ mode: "Van", from: "Aeroporto do Porto", to: "Pinhão", included: true }],
      pickup_points: [
        { name: "Aeroporto do Porto, Chegadas porta B", window: "08:30–08:45" },
        { name: "São Bento", window: "09:00–09:15" },
        { name: "Amarante, ponte São Gonçalo", window: "09:55–10:10" },
      ], status: "published",
    }],
  },
  "easy-transfer": { slug: "easy-transfer", company_name: "Easy Transfer Brazil", brand_color: "#0F766E", status: "draft", headline: "Rio para Ilha Grande com preço fixo.", description: "Van e barco incluídos. Pickup com janela clara e lista de espera.", routes: [rioRoute(200)] },
  "paradise-transfer": { slug: "paradise-transfer", company_name: "Paradise Transfer", brand_color: "#B4460F", status: "draft", headline: "Rio para Ilha Grande sem surpresas.", description: "Preço fixo por trecho. Van e barco incluídos.", routes: [rioRoute(240)] },
  "rupe-tour": { slug: "rupe-tour", company_name: "Rupe Tour", brand_color: "#6D3FC4", status: "draft", headline: "Rio e Paraty para Ilha Grande.", description: "Rotas com preço fixo, janelas de pickup e lista de espera.", routes: [rioRoute(240)] },
};
export const DRAFT_TOKENS: Record<string, string> = {
  "easy-transfer": "gtm-easy-transfer-preview",
  "paradise-transfer": "gtm-paradise-transfer-preview",
  "rupe-tour": "gtm-rupe-tour-preview",
};
export function seedSite(slug: string, draft?: string): PublicSite | null {
  const site = SEED_SITES[slug];
  if (!site) return null;
  if (site.status === "published") return site;
  return draft && DRAFT_TOKENS[slug] === draft ? site : null;
}
export function formatPrice(cents: number, currency: string, locale: string) {
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(cents / 100);
}
export function seatsLeft(d: { capacity: number; booked_count: number }) {
  return Math.max(0, d.capacity - d.booked_count);
}
