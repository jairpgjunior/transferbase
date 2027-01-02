import type { MetadataRoute } from "next";
const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://transferbase.app";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/studio", "/en/studio", "/es/studio", "/dashboard", "/en/dashboard", "/es/dashboard", "/login", "/en/login", "/es/login", "/auth/"] }, sitemap: `${base}/sitemap.xml` };
}
