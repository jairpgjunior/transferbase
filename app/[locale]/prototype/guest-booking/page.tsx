import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { GuestBookingPrototype } from "@/components/guest-booking-prototype";
export const instant = false;
async function Inner({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <GuestBookingPrototype />;
}
export default function Page(props: { params: Promise<{ locale: string }> }) {
  return <Suspense><Inner {...props} /></Suspense>;
}
