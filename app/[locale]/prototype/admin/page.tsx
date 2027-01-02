import { setRequestLocale } from "next-intl/server";
import { AdminPrototype } from "@/components/admin-prototype";

export const instant = false;

export default async function Page(props: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const search = await props.searchParams;
  return <AdminPrototype initialVariant={search.variant} />;
}
