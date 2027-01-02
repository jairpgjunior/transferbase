import type { Metadata } from "next";
import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { CheckoutPrototype } from "@/components/checkout-prototype";

export const metadata: Metadata = {
  title: "Protótipo de checkout. Total completo, depósito e Pix",
  description:
    "Protótipo Transferbase do checkout Rio de Janeiro para Ilha Grande com total completo, depósito de 50%, Pix e cartão simulados.",
  robots: { index: false, follow: false },
};

export const instant = false;

async function Inner({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const sp = await searchParams;
  const variant = sp.variant === "b" || sp.variant === "c" ? sp.variant : "a";
  return <CheckoutPrototype variant={variant} />;
}

export default function Page(props: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  return (
    <Suspense>
      <Inner {...props} />
    </Suspense>
  );
}
