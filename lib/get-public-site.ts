import { createClient } from "@/lib/supabase/server";
import type { PublicSite } from "@/lib/public-site";
export async function getPublicSite(slug: string, draft?: string): Promise<PublicSite | null> {
  // Test fixture only, gated by env set in Playwright. Never seeded, GTM owns seed.
  if (process.env.E2E_FIXTURES === "1") {
    const { ilhaGrandeFixture } = await import("../e2e/fixtures-data/ilha-grande");
    return slug === ilhaGrandeFixture.slug ? ilhaGrandeFixture : null;
  }
  const supabase = await createClient();
  if (!supabase) return null;
  if (draft && /^[0-9a-f-]{36}$/i.test(draft)) {
    const { data } = await supabase.rpc("get_draft_site", { p_slug: slug, p_token: draft });
    if (data?.site) return { ...data.site, routes: data.routes ?? [] };
  }
  const { data: site } = await supabase.from("sites")
    .select("id,slug,company_name,brand_color,logo_path,status,headline,description,hero_image_url")
    .eq("slug", slug).eq("status", "published").maybeSingle();
  if (!site) return null;
  const { data: routes } = await supabase.from("routes")
    .select("id,slug,origin,destination,price_cents,currency,duration_minutes,pickup_window_minutes,legs,pickup_points,status,departures(id,starts_at,capacity,booked_count,waitlist_enabled)")
    .eq("site_id", site.id).eq("status", "published").order("created_at");
  return { ...site, routes: routes ?? [] } as PublicSite;
}
