import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { PickupPrototypeClient } from "@/components/pickup-prototype-client";
export const instant = false;
async function Inner({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <PickupPrototypeClient locale={locale} />;
}
export default function Page(props: { params: Promise<{ locale: string }> }) {
  return (
    <Suspense>
      <Inner {...props} />
    </Suspense>
  );
}
