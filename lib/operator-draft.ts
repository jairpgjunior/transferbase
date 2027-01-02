export type DraftRoute = {
  id: string;
  origin: string;
  destination: string;
  time: string;
  priceBrl: number;
  seats: number;
};

export type OperatorDraft = {
  operatorName: string;
  contactEmail: string;
  expiresAt: string;
  routes: DraftRoute[];
};

export type ParseResult =
  | { ok: true; draft: OperatorDraft }
  | { ok: false; error: string };

/** Fixture só do protótipo. Não é seed e não toca em Supabase. */
export const EXAMPLE_DRAFT: OperatorDraft = {
  operatorName: "Ilha Grande Transfers (exemplo)",
  contactEmail: "operador@exemplo.com.br",
  expiresAt: "2027-01-20T23:59:00-03:00",
  routes: [
    { id: "rio-jacarei", origin: "Copacabana, Rio de Janeiro", destination: "Conceição de Jacareí, Mangaratiba", time: "08:00", priceBrl: 180, seats: 14 },
    { id: "galeao-angra", origin: "Aeroporto do Galeão, Rio de Janeiro", destination: "Angra dos Reis", time: "10:30", priceBrl: 220, seats: 14 },
    { id: "jacarei-rio", origin: "Conceição de Jacareí, Mangaratiba", destination: "Copacabana, Rio de Janeiro", time: "16:00", priceBrl: 180, seats: 14 },
  ],
};

export function parseOperatorDraft(text: string): ParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: "JSON inválido. Confira vírgulas e aspas e tente de novo." };
  }
  const d = raw as Partial<OperatorDraft>;
  if (!d || typeof d !== "object" || !Array.isArray(d.routes) || d.routes.length === 0) {
    return { ok: false, error: "Draft sem rotas. O JSON precisa de uma lista routes com pelo menos uma rota." };
  }
  for (const r of d.routes as DraftRoute[]) {
    if (!r.origin || !r.destination || !r.time || typeof r.priceBrl !== "number" || r.priceBrl <= 0) {
      return { ok: false, error: "Rota incompleta. Cada rota precisa de origem, destino, horário e preço maior que zero." };
    }
  }
  return {
    ok: true,
    draft: {
      operatorName: String(d.operatorName ?? ""),
      contactEmail: String(d.contactEmail ?? ""),
      expiresAt: String(d.expiresAt ?? ""),
      routes: (d.routes as DraftRoute[]).map((r, i) => ({
        id: String(r.id ?? `rota-${i + 1}`),
        origin: String(r.origin),
        destination: String(r.destination),
        time: String(r.time),
        priceBrl: Number(r.priceBrl),
        seats: Number(r.seats ?? 14),
      })),
    },
  };
}

export function isDraftExpired(draft: OperatorDraft, now = new Date()): boolean {
  const t = Date.parse(draft.expiresAt);
  return Number.isFinite(t) && t < now.getTime();
}
