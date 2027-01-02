import { describe, expect, it } from "vitest";
import { EXAMPLE_DRAFT, isDraftExpired, parseOperatorDraft } from "./operator-draft";

describe("parseOperatorDraft", () => {
  it("aceita o exemplo Rio e Ilha Grande", () => {
    const r = parseOperatorDraft(JSON.stringify(EXAMPLE_DRAFT));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.draft.routes).toHaveLength(3);
  });
  it("rejeita JSON inválido e draft sem rotas", () => {
    expect(parseOperatorDraft("{quebrado").ok).toBe(false);
    expect(parseOperatorDraft('{"routes":[]}').ok).toBe(false);
  });
  it("deteta draft expirado", () => {
    expect(isDraftExpired({ ...EXAMPLE_DRAFT, expiresAt: "2020-01-01T00:00:00Z" })).toBe(true);
    expect(isDraftExpired(EXAMPLE_DRAFT, new Date("2027-01-02T00:00:00Z"))).toBe(false);
  });
});
