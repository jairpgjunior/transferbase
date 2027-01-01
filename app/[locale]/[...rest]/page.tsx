import { connection } from "next/server";
import { notFound } from "next/navigation";
// Catch-all so unknown paths render the localized [locale]/not-found
// instead of the root pt-BR 404 (GTM retest, 1 Jan 2027).
export const instant = false;
export default async function CatchAll() { await connection(); notFound(); }
