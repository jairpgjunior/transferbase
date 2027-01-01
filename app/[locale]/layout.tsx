import type { Metadata } from "next";
import { Suspense } from "react";
import { Figtree } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { PostHogProvider } from "@/components/posthog-provider";
import "../globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: locale === "pt-BR" ? "/" : `/${locale}`,
      languages: { "pt-BR": "/", en: "/en", es: "/es", "x-default": "/" },
    },
    openGraph: {
      title: t("ogTitle"),
      description: t("description"),
      type: "website",
      locale: { "pt-BR": "pt_BR", en: "en_US", es: "es_ES" }[locale] ?? "pt_BR",
      alternateLocale: ["pt_BR", "en_US", "es_ES"].filter(
        (l) => l !== { "pt-BR": "pt_BR", en: "en_US", es: "es_ES" }[locale],
      ),
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return (
    <html lang={locale} className={`${figtree.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <NextIntlClientProvider><Suspense><PostHogProvider>{children}</PostHogProvider></Suspense></NextIntlClientProvider>
      </body>
    </html>
  );
}
