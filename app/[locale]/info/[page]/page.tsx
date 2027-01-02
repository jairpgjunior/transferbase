import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/logo";
import { LocaleSwitcher } from "@/components/locale-switcher";
const PAGES = ["terms", "privacy", "contact", "pricing"] as const;
type PageKey = (typeof PAGES)[number];
export function generateStaticParams() { return PAGES.map((page) => ({ page })); }
type Props = { params: Promise<{ locale: string; page: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, page } = await params;
  if (!PAGES.includes(page as PageKey)) return {};
  const t = await getTranslations({ locale, namespace: "landing" });
  const title = { terms: t("termsTitle"), privacy: t("privacyTitle"), contact: t("contactTitle"), pricing: t("pricingTitle") }[page as PageKey];
  const prefix = locale === "pt-BR" ? "" : `/${locale}`;
  return { title: `${title}. transferbase`, alternates: { canonical: `${prefix}/info/${page}`, languages: { "pt-BR": `/info/${page}`, en: `/en/info/${page}`, es: `/es/info/${page}`, "x-default": `/info/${page}` } } };
}
export default async function Page({ params }: Props) {
  const { locale, page } = await params;
  if (!PAGES.includes(page as PageKey)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("landing");
  const info = await getTranslations("info");
  const title = { terms: t("termsTitle"), privacy: t("privacyTitle"), contact: t("contactTitle"), pricing: t("pricingTitle") }[page as PageKey];
  const body = info.raw(`${page}Body`) as string[];
  return (
    <main className="min-h-screen bg-background px-6 py-10 text-ink">
      <div className="mx-auto flex max-w-[760px] flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3"><Link href="/" aria-label="transferbase"><Logo /></Link><LocaleSwitcher /></div>
        <h1 className="text-4xl font-semibold">{title}</h1>
        {body.map((p) => <p key={p} className="text-lg leading-normal text-muted-foreground">{p}</p>)}
        {page === "contact" && <a className="cursor-pointer text-lg font-bold text-accent underline" href={`mailto:${info("contactEmail")}`}>{info("contactEmail")}</a>}
        <Link href="/" className="w-fit cursor-pointer rounded-full bg-ink px-6 py-3 font-bold text-white">{info("backHome")}</Link>
        <footer className="border-t border-hairline pt-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Logo size="sm" />
            {([["/info/pricing", t("footerPrice")], ["/info/terms", t("terms")], ["/info/privacy", t("privacy")], ["/info/contact", t("contact")]] as const).map(([href, label]) => (
              <Link key={href} href={href} className="cursor-pointer text-sm text-muted-foreground underline-offset-4 hover:text-ink hover:underline">{label}</Link>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">{t("copyright")}</p>
        </footer>
      </div>
    </main>
  );
}
