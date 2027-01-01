"use client";
import dynamic from "next/dynamic";

// Prototype only: selection state lives in the URL and client state.
// Real booking page SSR is an architecture decision with Jair.
const BookingPrototype = dynamic(
  () => import("@/components/booking-prototype").then((m) => m.BookingPrototype),
  { ssr: false, loading: () => <main className="mx-auto w-full max-w-6xl px-5 py-16"><p className="font-semibold">Rio de Janeiro → Ilha Grande</p></main> },
);

export function BookingPrototypeClient(props: { locale: string; initial?: Record<string, string | undefined> }) {
  return <BookingPrototype {...props} />;
}
