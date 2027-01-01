import { Suspense } from "react";
import { setRequestLocale } from "next-intl/server";
import { BookingPrototypeClient } from "@/components/booking-prototype-client";
export const instant = false;
async function Inner({params,searchParams}:{params:Promise<{locale:string}>;searchParams:Promise<Record<string,string|undefined>>}) {
  const {locale}=await params; setRequestLocale(locale);
  const initial=await searchParams;
  return <BookingPrototypeClient locale={locale} initial={initial}/>;
}
export default function Page(props:{params:Promise<{locale:string}>;searchParams:Promise<Record<string,string|undefined>>}) {
  return <Suspense><Inner {...props}/></Suspense>;
}
