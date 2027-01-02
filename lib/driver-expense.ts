/**
 * Driver fuel expense prototype logic (issue #17).
 * Jair decision 2 Jan 2027: only receipt photo and amount are required.
 * Litres and odometer are optional. Status flow is registrada, aprovada,
 * paga or rejeitada. Pure functions so unit tests cover the rules and the
 * prototype UI stays a thin shell. No Supabase, storage or seed involved.
 */

export type ExpenseStatus = "registrada" | "aprovada" | "paga" | "rejeitada";

export type FuelExpense = {
  id: string;
  valor: number;
  litros: number | null;
  km: number | null;
  posto: string;
  data: string;
  viatura: string;
  status: ExpenseStatus;
  fotoNome: string;
  fotoUrl: string | null;
  motivoRejeicao: string;
  metodoPagamento: string;
  dataPagamento: string;
  historico: string[];
};

export const MAX_FOTO_BYTES = 8 * 1024 * 1024;
export const FOTO_TIPOS = ["image/jpeg", "image/png", "image/webp"];

/** Parses pt-BR money input such as "180", "180,50" or "1.234,56". */
export function parseValor(raw: string): number | null {
  const clean = raw.replace(/R\$/g, "").replace(/\s/g, "").trim();
  if (!clean) return null;
  const normalized = clean.includes(",")
    ? clean.replace(/\./g, "").replace(",", ".")
    : clean;
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

export function parseOpcional(raw: string): number | null {
  const clean = raw.trim().replace(",", ".");
  if (!clean) return null;
  const value = Number(clean);
  return Number.isFinite(value) && value > 0 ? value : Number.NaN;
}

export type DraftErrors = Partial<
  Record<"foto" | "valor" | "litros" | "km" | "data", string>
>;

export function validateFoto(file: { type: string; size: number } | null): string {
  if (!file) return "Adicione a foto do recibo. Ela é obrigatória.";
  if (!FOTO_TIPOS.includes(file.type))
    return "Formato não aceito. Envie uma foto JPG, PNG ou WebP.";
  if (file.size > MAX_FOTO_BYTES)
    return "Foto muito grande. O limite é 8 MB. Tire outra foto ou reduza o tamanho.";
  if (file.size === 0) return "A foto está vazia. Escolha outra foto do recibo.";
  return "";
}

export function validateDraft(input: {
  fotoNome: string;
  valor: string;
  litros: string;
  km: string;
  data: string;
}): DraftErrors {
  const errors: DraftErrors = {};
  if (!input.fotoNome) errors.foto = "Adicione a foto do recibo. Ela é obrigatória.";
  const valor = parseValor(input.valor);
  if (valor === null) errors.valor = "Informe o valor do recibo. Ex.: 180,50.";
  else if (valor <= 0) errors.valor = "O valor precisa ser maior que zero.";
  else if (valor > 10000) errors.valor = "Valor acima do limite de R$ 10.000,00. Confira o recibo.";
  if (Number.isNaN(parseOpcional(input.litros)))
    errors.litros = "Litros precisa ser maior que zero, ou deixe vazio.";
  if (Number.isNaN(parseOpcional(input.km)))
    errors.km = "Quilometragem precisa ser maior que zero, ou deixe vazio.";
  if (input.data && !/^\d{4}-\d{2}-\d{2}$/.test(input.data))
    errors.data = "Data inválida.";
  return errors;
}

export function expenseTotals(expenses: FuelExpense[]) {
  const sum = (statuses: ExpenseStatus[]) =>
    expenses
      .filter((e) => statuses.includes(e.status))
      .reduce((acc, e) => acc + e.valor, 0);
  return {
    emDivida: sum(["registrada", "aprovada"]),
    aguardandoAprovacao: sum(["registrada"]),
    aprovadaAPagar: sum(["aprovada"]),
    pago: sum(["paga"]),
    rejeitada: sum(["rejeitada"]),
  };
}

/** Driver edits only while registrada. Rejeitada is corrected and resent. */
export function canEdit(status: ExpenseStatus): boolean {
  return status === "registrada";
}
export function canResubmit(status: ExpenseStatus): boolean {
  return status === "rejeitada";
}
export function canApprove(status: ExpenseStatus): boolean {
  return status === "registrada";
}
export function canReject(status: ExpenseStatus): boolean {
  return status === "registrada";
}
export function canPay(status: ExpenseStatus): boolean {
  return status === "aprovada";
}

export function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function formatData(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}
