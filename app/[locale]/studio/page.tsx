import { setRequestLocale } from "next-intl/server";
import { BrandSetup } from "@/components/brand-setup";
import { RoutesManager } from "@/components/routes-manager";

/** Studio brand setup (screen 07, issue #22): operator onboarding. */
export default async function StudioPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <><BrandSetup /><RoutesManager /></>;
}
