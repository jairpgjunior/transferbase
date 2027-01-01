import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://transferbase.app";
const locales = ["", "/en", "/es"];
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = locales.map((l) => ({ url: `${base}${l || "/"}`, changeFrequency: "weekly", priority: 1 }));
  try {
    const supabase = await createClient();
    if (supabase) {
      const { data: sites } = await supabase.from("sites").select("id,slug,updated_at").eq("status", "published");
      for (const site of sites ?? []) {
        for (const l of locales) entries.push({ url: `${base}${l}/s/${site.slug}`, lastModified: site.updated_at, changeFrequency: "weekly", priority: 0.9 });
        const { data: routes } = await supabase.from("routes").select("slug,updated_at").eq("site_id", site.id).eq("status", "published");
        for (const r of routes ?? []) for (const l of locales) entries.push({ url: `${base}${l}/s/${site.slug}/routes/${r.slug}`, lastModified: r.updated_at, changeFrequency: "weekly", priority: 0.8 });
      }
    }
  } catch { /* sitemap still serves platform pages */ }
  return entries;
}
