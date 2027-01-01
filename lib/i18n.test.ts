import { describe, expect, it } from "vitest";
import ptBR from "../messages/pt-BR.json";
import en from "../messages/en.json";
import es from "../messages/es.json";

function keys(obj: Record<string, unknown>, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === "object"
      ? keys(v as Record<string, unknown>, `${prefix}${k}.`)
      : [`${prefix}${k}`],
  );
}

describe("i18n dictionaries", () => {
  it("pt-BR, en and es have identical keys", () => {
    expect(keys(ptBR).sort()).toEqual(keys(en).sort());
    expect(keys(ptBR).sort()).toEqual(keys(es).sort());
  });
  it("no empty translations", () => {
    for (const dict of [ptBR, en, es]) {
      for (const k of keys(dict)) {
        const value = k.split(".").reduce<unknown>(
          (acc, part) => (acc as Record<string, unknown>)[part],
          dict,
        );
        expect(typeof value === "string" && value.length > 0, k).toBe(true);
      }
    }
  });
});
