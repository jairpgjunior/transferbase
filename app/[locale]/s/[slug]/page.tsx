export const instant = false;
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PublicSiteView } from "@/components/public-site";
import { getPublicSite } from "@/lib/get-public-site";
type Props = { params: Promise<{ locale: string; slug: string }>; searchParams: Promise<{ draft?: string }> };
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params; const { draft } = await searchParams;
  const site = await getPublicSite(slug, draft);
  if (!site) return { title: "transferbase" };
  return { title: `${site.company_name}. ${site.headline ?? ""}`, description: site.description ?? undefined,
    alternates: { canonical: `/s/${slug}`, languages: { "pt-BR": `/s/${slug}`, en: `/en/s/${slug}`, es: `/es/s/${slug}` } },
    robots: site.status === "draft" ? { index: false, follow: false } : undefined };
}
export default async function Page({ params, searchParams }: Props) {
  const { locale, slug } = await params; const { draft } = await searchParams;
  setRequestLocale(locale);
  const site = await getPublicSite(slug, draft);
  if (!site) notFound();
  const tr = await getTranslations("publicSite");
  const t = Object.fromEntries(["draftPreview","fixedPrice","pickupWindow","included","notIncluded","seatsLeft","waitlist","seeRoute","book","comingSoon"].map(k=>[k,tr(k)]));
  const jsonLd = { "@context": "https://schema.org", "@type": "TravelAgency", name: site.company_name, description: site.description };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /><PublicSiteView site={site} locale={locale} t={t} /></>;
}
