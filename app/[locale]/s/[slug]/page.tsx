export const instant = false;
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { PublicSiteView } from "@/components/public-site";
import { getPublicSite } from "@/lib/get-public-site";
import { localizeSite } from "@/lib/public-site";
import { faqJsonLd, publicCopy, seoMetadata } from "@/lib/seo-public";
type Props = { params: Promise<{ locale: string; slug: string }>; searchParams: Promise<{ draft?: string }> };
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { locale, slug } = await params; const { draft } = await searchParams;
  const site = await getPublicSite(slug, draft);
  if (!site) return { title: "transferbase" };
  return seoMetadata(site, locale, `/s/${slug}`, await publicCopy(locale));
}
export default async function Page({ params, searchParams }: Props) {
  const { locale, slug } = await params; const { draft } = await searchParams;
  setRequestLocale(locale);
  const site = await getPublicSite(slug, draft);
  if (!site) notFound();
  const t = await publicCopy(locale);
  const local = localizeSite(site, locale, t);
  const jsonLd = [{ "@context": "https://schema.org", "@type": "TravelAgency", name: site.company_name, description: local.description }, faqJsonLd(t)];
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /><PublicSiteView site={local} locale={locale} t={t} /></>;
}
