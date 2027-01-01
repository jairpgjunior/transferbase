import { describe, expect, it } from "vitest";
import { parseIdentifier } from "./identifier";

describe("parseIdentifier", () => {
  it("detects and normalises emails", () => {
    expect(parseIdentifier("  Voce@Empresa.com.BR ")).toEqual({
      kind: "email",
      value: "voce@empresa.com.br",
    });
  });

  it("rejects invalid emails", () => {
    expect(parseIdentifier("voce@empresa")).toBeNull();
    expect(parseIdentifier("@empresa.com")).toBeNull();
  });

  it("adds +55 to Brazilian numbers without country code", () => {
    expect(parseIdentifier("(11) 98765-4321")).toEqual({
      kind: "phone",
      value: "+5511987654321",
    });
    expect(parseIdentifier("11 3456-7890")).toEqual({
      kind: "phone",
      value: "+551134567890",
    });
  });

  it("keeps explicit country codes", () => {
    expect(parseIdentifier("+351 912 345 678")).toEqual({
      kind: "phone",
      value: "+351912345678",
    });
  });

  it("rejects garbage and too-short numbers", () => {
    expect(parseIdentifier("")).toBeNull();
    expect(parseIdentifier("abc")).toBeNull();
    expect(parseIdentifier("123")).toBeNull();
    expect(parseIdentifier("+0123")).toBeNull();
  });
});
// edge: >254-char email rejected (QA roteiro)
import { parseIdentifier as parse2 } from "./identifier";
describe("long email edge", () => {
  it("rejects >254 chars", () => { expect(parse2("x".repeat(300) + "@example.com")).toBeNull(); });
});
