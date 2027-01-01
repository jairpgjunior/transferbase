import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Logo } from "@/components/logo";
export default async function NotFound() {
  await getLocale();
  const t = await getTranslations("landing");
  return <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-background px-6 text-center text-ink"><Logo /><h1 className="text-4xl font-semibold">{t("notFoundTitle")}</h1><p className="text-muted-foreground">{t("notFoundCopy")}</p><Link href="/" className="rounded-full bg-ink px-6 py-3 font-bold text-white">{t("notFoundHome")}</Link></main>;
}
