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
export function formatPrice(cents: number, currency: string, locale: string) {
  return new Intl.NumberFormat(locale, { style: "currency", currency }).format(cents / 100);
}
export function seatsLeft(d: { capacity: number; booked_count: number }) {
  return Math.max(0, d.capacity - d.booked_count);
}
const MODE: Record<string, Record<string, string>> = {
  van: { "pt-BR": "Van", en: "Van", es: "Van" },
  barco: { "pt-BR": "Barco", en: "Boat", es: "Barco" },
  boat: { "pt-BR": "Barco", en: "Boat", es: "Barco" },
};
/** Operator free text is source-language (pt-BR). Other locales get generated
 * localized SEO copy from route data so pages never mix languages. */
export function localizeSite(site: PublicSite, locale: string, t: Record<string, string>): PublicSite {
  const route = site.routes[0];
  const fill = (s: string) => route ? s.replaceAll("{origin}", route.origin).replaceAll("{destination}", route.destination) : s.replaceAll("{origin}", site.company_name).replaceAll("{destination}", "").replace(/\s+(para|to|a)\s*,/, ",");
  return {
    ...site,
    headline: locale === "pt-BR" && site.headline ? site.headline : fill(t.routeHeadline ?? site.company_name),
    description: locale === "pt-BR" && site.description ? site.description : fill(t.routeDescription ?? ""),
    routes: site.routes.map((r) => ({
      ...r,
      legs: r.legs.map((leg) => ({ ...leg, mode: MODE[leg.mode.toLowerCase()]?.[locale] ?? leg.mode })),
    })),
  };
}
