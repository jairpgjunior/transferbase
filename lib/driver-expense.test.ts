import { describe, expect, it } from "vitest";
import {
  canApprove,
  canEdit,
  canPay,
  canReject,
  canResubmit,
  expenseTotals,
  parseValor,
  validateDraft,
  validateFoto,
  type FuelExpense,
} from "./driver-expense";

const base: FuelExpense = {
  id: "1",
  valor: 100,
  litros: null,
  km: null,
  posto: "",
  data: "2027-01-02",
  viatura: "",
  status: "registrada",
  fotoNome: "recibo.jpg",
  fotoUrl: null,
  motivoRejeicao: "",
  metodoPagamento: "",
  dataPagamento: "",
  historico: [],
};

describe("parseValor", () => {
  it("aceita pt-BR com vírgula e milhar", () => {
    expect(parseValor("180,50")).toBe(180.5);
    expect(parseValor("1.234,56")).toBe(1234.56);
    expect(parseValor("R$ 90")).toBe(90);
  });
  it("rejeita texto e vazio", () => {
    expect(parseValor("")).toBeNull();
    expect(parseValor("abc")).toBeNull();
    expect(parseValor("10,999")).toBeNull();
  });
});

describe("validateDraft", () => {
  it("só foto e valor são obrigatórios", () => {
    expect(
      validateDraft({ fotoNome: "r.jpg", valor: "180,50", litros: "", km: "", data: "" }),
    ).toEqual({});
  });
  it("exige foto e valor maior que zero", () => {
    const errors = validateDraft({ fotoNome: "", valor: "0", litros: "", km: "", data: "" });
    expect(errors.foto).toContain("obrigatória");
    expect(errors.valor).toContain("maior que zero");
  });
  it("litros e km opcionais, mas válidos quando preenchidos", () => {
    const errors = validateDraft({
      fotoNome: "r.jpg",
      valor: "10",
      litros: "-2",
      km: "0",
      data: "2027-01-02",
    });
    expect(errors.litros).toBeTruthy();
    expect(errors.km).toBeTruthy();
  });
});

describe("validateFoto", () => {
  it("valida tipo e tamanho", () => {
    expect(validateFoto(null)).toContain("obrigatória");
    expect(validateFoto({ type: "application/pdf", size: 100 })).toContain("JPG");
    expect(validateFoto({ type: "image/jpeg", size: 9 * 1024 * 1024 })).toContain("8 MB");
    expect(validateFoto({ type: "image/png", size: 1000 })).toBe("");
  });
});

describe("status e totais", () => {
  it("editar só registrada, reenviar só rejeitada", () => {
    expect(canEdit("registrada")).toBe(true);
    expect(canEdit("aprovada")).toBe(false);
    expect(canEdit("paga")).toBe(false);
    expect(canResubmit("rejeitada")).toBe(true);
    expect(canApprove("registrada")).toBe(true);
    expect(canReject("aprovada")).toBe(false);
    expect(canPay("aprovada")).toBe(true);
    expect(canPay("registrada")).toBe(false);
  });
  it("em dívida soma registrada e aprovada. Pago soma paga", () => {
    const totals = expenseTotals([
      base,
      { ...base, id: "2", valor: 50, status: "aprovada" },
      { ...base, id: "3", valor: 70, status: "paga" },
      { ...base, id: "4", valor: 30, status: "rejeitada" },
    ]);
    expect(totals.emDivida).toBe(150);
    expect(totals.pago).toBe(70);
    expect(totals.aguardandoAprovacao).toBe(100);
  });
});
