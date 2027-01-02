"use client";
import dynamic from "next/dynamic";

// Protótipo apenas: estado no cliente, sem seed nem Supabase.
const PickupPrototype = dynamic(
  () => import("@/components/pickup-prototype").then((m) => m.PickupPrototype),
  { ssr: false, loading: () => <main className="mx-auto w-full max-w-6xl px-5 py-16"><p className="font-semibold">Rio de Janeiro para Ilha Grande</p></main> },
);

export function PickupPrototypeClient(props: { locale: string }) {
  return <PickupPrototype {...props} />;
}
