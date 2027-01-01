export const instant = false;
import { notFound, redirect } from "next/navigation";
import { getPublicSite } from "@/lib/get-public-site";
type Props = { params: Promise<{ locale: string; slug: string; route: string }>; searchParams: Promise<{ draft?: string }> };
// Shortcut /s/[slug]/[route] redirects to canonical /s/[slug]/routes/[route].
export default async function Page({ params, searchParams }: Props) {
  const { locale, slug, route } = await params; const { draft } = await searchParams;
  const site = await getPublicSite(slug, draft);
  if (!site || !site.routes.some((r) => r.slug === route)) notFound();
  const prefix = locale === "pt-BR" ? "" : `/${locale}`;
  redirect(`${prefix}/s/${slug}/routes/${route}${draft ? `?draft=${draft}` : ""}`);
}
