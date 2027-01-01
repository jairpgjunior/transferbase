import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
// Catch-all so unknown paths render the localized [locale]/not-found
// instead of the root pt-BR 404 (GTM retest, 1 Jan 2027).
export const instant = false;
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "landing" });
  return { title: t("notFoundDocTitle"), robots: { index: false, follow: false } };
}
export default async function CatchAll() { await connection(); notFound(); }
