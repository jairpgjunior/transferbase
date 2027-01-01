export const instant = false;
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { PublicSiteView } from "@/components/public-site";
import { getPublicSite } from "@/lib/get-public-site";
import { localizeSite } from "@/lib/public-site";
import { faqJsonLd, publicCopy, seoMetadata } from "@/lib/seo-public";
type Props = { params: Promise<{ locale: string; slug: string; routeSlug: string }>; searchParams: Promise<{ draft?: string }> };
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale, slug, routeSlug } = await params; const { draft } = await searchParams;
  const site = await getPublicSite(slug, draft);
  const route = site?.routes.find((r) => r.slug === routeSlug);
  if (!site || !route) return { title: "transferbase" };
  return seoMetadata({ ...site, routes: [route] }, locale, `/s/${slug}/routes/${routeSlug}`, await publicCopy(locale));
}
export default async function Page({ params, searchParams }: Props) {
  const { locale, slug, routeSlug } = await params; const { draft } = await searchParams;
  setRequestLocale(locale);
  const site = await getPublicSite(slug, draft);
  const route = site?.routes.find((r) => r.slug === routeSlug);
  if (!site || !route) notFound();
  const t = await publicCopy(locale);
  const local = localizeSite({ ...site, routes: [route] }, locale, t);
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "Trip", name: `${route.origin} → ${route.destination}`, provider: { "@type": "TravelAgency", name: site.company_name }, offers: { "@type": "Offer", price: route.price_cents / 100, priceCurrency: route.currency } },
    faqJsonLd(t),
  ];
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /><PublicSiteView site={local} locale={locale} t={t} /></>;
}
