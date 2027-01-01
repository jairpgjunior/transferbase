export const instant = false;
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PublicSiteView } from "@/components/public-site";
import { getPublicSite } from "@/lib/get-public-site";
type Props = { params: Promise<{ locale: string; slug: string; routeSlug: string }>; searchParams: Promise<{ draft?: string }> };
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug, routeSlug } = await params; const { draft } = await searchParams;
  const site = await getPublicSite(slug, draft);
  const route = site?.routes.find(r => r.slug === routeSlug);
  if (!site || !route) return { title: "transferbase" };
  return { title: `${route.origin} para ${route.destination}. ${site.company_name}`,
    description: site.description ?? undefined,
    alternates: { canonical: `/s/${slug}/routes/${routeSlug}`, languages: { "pt-BR": `/s/${slug}/routes/${routeSlug}`, en: `/en/s/${slug}/routes/${routeSlug}`, es: `/es/s/${slug}/routes/${routeSlug}` } },
    robots: site.status === "draft" ? { index: false, follow: false } : undefined };
}
export default async function Page({ params, searchParams }: Props) {
  const { locale, slug, routeSlug } = await params; const { draft } = await searchParams;
  setRequestLocale(locale);
  const site = await getPublicSite(slug, draft);
  const route = site?.routes.find(r => r.slug === routeSlug);
  if (!site || !route) notFound();
  const tr = await getTranslations("publicSite");
  const t = Object.fromEntries(["draftPreview","fixedPrice","pickupWindow","included","notIncluded","seatsLeft","waitlist","seeRoute","book","comingSoon"].map(k=>[k,tr(k)]));
  const jsonLd = { "@context": "https://schema.org", "@type": "Trip", name: `${route.origin} para ${route.destination}`, provider: { "@type": "TravelAgency", name: site.company_name }, offers: { "@type": "Offer", price: route.price_cents / 100, priceCurrency: route.currency } };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /><PublicSiteView site={{ ...site, routes: [route] }} locale={locale} t={t} /></>;
}
