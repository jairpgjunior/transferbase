import { notFound } from "next/navigation";
// Catch-all so unknown paths render the localized [locale]/not-found
// instead of the root pt-BR 404 (GTM retest, 1 Jan 2027).
export default function CatchAll() { notFound(); }
export const dynamic = "force-dynamic";
