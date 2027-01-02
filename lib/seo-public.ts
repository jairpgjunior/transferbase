import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { localizeSite, type PublicSite } from "@/lib/public-site";
export const PUBLIC_KEYS = ["draftPreview","fixedPrice","pickupWindow","included","notIncluded","seatsLeft","waitlist","seeRoute","book","comingSoon","faqTitle","faqPriceQ","faqPriceA","faqPickupQ","faqPickupA","faqLegsQ","faqLegsA","routeHeadline","routeDescription","seoTitle","seoDescription"];
export async function publicCopy(locale: string) {
  const tr = await getTranslations({ locale, namespace: "publicSite" });
  return Object.fromEntries(PUBLIC_KEYS.map((k) => [k, tr(k)]));
}
export function localePath(locale: string, path: string) {
  return locale === "pt-BR" ? path : `/${locale}${path}`;
}
export function seoMetadata(site: PublicSite, locale: string, path: string, t: Record<string,string>): Metadata {
  const local = localizeSite(site, locale, t);
  const route = local.routes[0];
  const fill = (s: string) => route ? s.replace("{origin}", route.origin).replace("{destination}", route.destination) : s;
  const title = route ? `${fill(t.seoTitle)}. ${site.company_name}` : site.company_name;
  const description = route ? fill(t.seoDescription) : local.description ?? undefined;
  return {
    title, description,
    alternates: {
      canonical: localePath(locale, path),
      languages: { "pt-BR": path, en: `/en${path}`, es: `/es${path}`, "x-default": path },
    },
    openGraph: { title, description, locale: locale.replace("-", "_"), type: "website" },
    robots: site.status === "draft" ? { index: false, follow: false } : undefined,
  };
}
export function faqJsonLd(t: Record<string,string>) {
  return { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: [
    [t.faqPriceQ,t.faqPriceA],[t.faqPickupQ,t.faqPickupA],[t.faqLegsQ,t.faqLegsA],
  ].map(([name,text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) };
}
