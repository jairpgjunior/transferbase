import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { OperatorDraftPrototype } from "@/components/operator-draft-prototype";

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
  return <OperatorDraftPrototype variant={variant} />;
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
