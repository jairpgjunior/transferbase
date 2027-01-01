import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { LoginScreen } from "@/components/login-screen";

/** Login final: variante A (split foto destino), escolhida pelo Jair. */
export default async function LoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (<Suspense><LoginScreen /></Suspense>);
}
