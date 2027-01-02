import { Suspense } from "react";
import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { DriverExpensePrototype } from "@/components/driver-expense-prototype";

export const instant = false;

export const metadata: Metadata = {
  title: "Protótipo. Despesa de combustível do motorista. Transferbase",
  description:
    "Protótipo com 3 variantes para registrar despesa de combustível com foto do recibo e valor, aprovar, rejeitar com motivo e marcar como paga.",
  robots: { index: false, follow: false },
};

async function Inner({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const query = await searchParams;
  const variant = query.variant === "b" || query.variant === "c" ? query.variant : "a";
  return <DriverExpensePrototype initialVariant={variant} />;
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
