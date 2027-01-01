export const instant = false;
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/logo";
const PAGES = ["terms", "privacy", "contact", "pricing"] as const;
export function generateStaticParams(){return PAGES.map((page)=>({page}));}
type Props = { params: Promise<{ locale: string; page: string }> };
export default async function Page({ params }: Props) {
  const { locale, page } = await params;
  if (!PAGES.includes(page as (typeof PAGES)[number])) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("landing");
  const title = { terms: t("termsTitle"), privacy: t("privacyTitle"), contact: t("contactTitle"), pricing: t("pricingTitle") }[page as (typeof PAGES)[number]];
  return <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-background px-6 text-center text-ink"><Logo /><h1 className="text-4xl font-semibold">{title}</h1><p className="text-muted-foreground">{t("comingSoonCopy")}</p><Link href="/" className="rounded-full bg-ink px-6 py-3 font-bold text-white">{t("notFoundHome")}</Link></main>;
}
