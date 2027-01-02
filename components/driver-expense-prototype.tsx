"use client";

import { useMemo, useRef, useState } from "react";
import {
  Banknote,
  Camera,
  Car,
  Check,
  ChevronRight,
  Clock,
  Fuel,
  Pencil,
  ReceiptText,
  Send,
  Wallet,
  X,
} from "lucide-react";
import { Logo } from "@/components/logo";
import {
  canApprove,
  canEdit,
  canPay,
  canReject,
  canResubmit,
  expenseTotals,
  formatBRL,
  formatData,
  parseOpcional,
  parseValor,
  validateDraft,
  validateFoto,
  type DraftErrors,
  type ExpenseStatus,
  type FuelExpense,
} from "@/lib/driver-expense";

/**
 * Prototype E, issue #17. Driver fuel expense, 3 variants, bottom switcher.
 * A: formulário único. B: passos com foto primeiro. C: lista e detalhe.
 * Local state only. Photo is a local preview, nothing is uploaded, no
 * Supabase, no storage, no seed. Example rows live only in this component
 * so Jair can click the full flow: registrada, aprovada, paga, rejeitada.
 * Decision 2 Jan 2027: only receipt photo and amount are required.
 */

type Variant = "a" | "b" | "c";
type Role = "motorista" | "operador";

const HOJE = "2027-01-02";
const VIATURAS = ["Van Sprinter. Placa RIO2A47", "Van Transit. Placa RIO8B12", "Carro de apoio. Placa RIO5C90"];
const METODOS = ["Pix", "Transferência bancária", "Dinheiro", "Cartão da empresa"];

const STATUS_LABEL: Record<ExpenseStatus, string> = {
  registrada: "Registrada",
  aprovada: "Aprovada",
  paga: "Paga",
  rejeitada: "Rejeitada",
};
const STATUS_CLASS: Record<ExpenseStatus, string> = {
  registrada: "bg-amber-100 text-amber-900",
  aprovada: "bg-[#E6EEF4] text-[#0B6FC2]",
  paga: "bg-emerald-100 text-emerald-900",
  rejeitada: "bg-rose-100 text-rose-900",
};

const EXEMPLOS: FuelExpense[] = [
  {
    id: "ex-registrada",
    valor: 342.9,
    litros: 58.4,
    km: 148230,
    posto: "Posto Atlântica, Copacabana",
    data: "2027-01-02",
    viatura: VIATURAS[0],
    status: "registrada",
    fotoNome: "recibo-posto-atlantica.jpg",
    fotoUrl: null,
    motivoRejeicao: "",
    metodoPagamento: "",
    dataPagamento: "",
    historico: ["Registrada pelo motorista em 02/01/2027."],
  },
  {
    id: "ex-aprovada",
    valor: 289.5,
    litros: 49.1,
    km: 147980,
    posto: "Posto Jacareí, Mangaratiba",
    data: "2027-01-01",
    viatura: VIATURAS[0],
    status: "aprovada",
    fotoNome: "recibo-jacarei.jpg",
    fotoUrl: null,
    motivoRejeicao: "",
    metodoPagamento: "",
    dataPagamento: "",
    historico: ["Registrada em 01/01/2027.", "Aprovada pelo operador em 01/01/2027."],
  },
  {
    id: "ex-paga",
    valor: 410,
    litros: 69.8,
    km: 147410,
    posto: "Posto Galeão, Ilha do Governador",
    data: "2026-12-30",
    viatura: VIATURAS[1],
    status: "paga",
    fotoNome: "recibo-galeao.jpg",
    fotoUrl: null,
    motivoRejeicao: "",
    metodoPagamento: "Pix",
    dataPagamento: "2026-12-31",
    historico: [
      "Registrada em 30/12/2026.",
      "Aprovada pelo operador em 30/12/2026.",
      "Paga via Pix em 31/12/2026.",
    ],
  },
  {
    id: "ex-rejeitada",
    valor: 198.75,
    litros: null,
    km: null,
    posto: "Posto sem nome no recibo",
    data: "2026-12-29",
    viatura: "",
    status: "rejeitada",
    fotoNome: "recibo-borrado.jpg",
    fotoUrl: null,
    motivoRejeicao: "Foto borrada. Não dá para ler o valor nem o posto. Envie outra foto.",
    metodoPagamento: "",
    dataPagamento: "",
    historico: ["Registrada em 29/12/2026.", "Rejeitada pelo operador em 29/12/2026."],
  },
];

type Draft = {
  fotoNome: string;
  fotoUrl: string | null;
  valor: string;
  litros: string;
  km: string;
  posto: string;
  data: string;
  viatura: string;
};
const DRAFT_VAZIO: Draft = {
  fotoNome: "",
  fotoUrl: null,
  valor: "",
  litros: "",
  km: "",
  posto: "",
  data: HOJE,
  viatura: "",
};

const inputCls =
  "h-12 w-full rounded-2xl border border-[#8A919D] bg-white px-4 text-base text-[#17191F] outline-none focus:border-[#0B6FC2] focus:ring-2 focus:ring-[#0B6FC2]/30 aria-[invalid=true]:border-rose-600";
const labelCls = "block text-sm font-bold text-[#17191F]";
const hintCls = "mt-1 text-sm text-[#555C69]";
const errorCls = "mt-1 text-sm font-semibold text-rose-700";
const primaryCls =
  "tb-press inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#0B6FC2] px-6 py-3 text-base font-bold text-white disabled:cursor-not-allowed disabled:opacity-50";
const secondaryCls =
  "tb-press inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-[#E1E5E9] bg-white px-5 py-3 text-base font-bold text-[#17191F]";

function StatusBadge({ status }: { status: ExpenseStatus }) {
  return (
    <span className={`inline-flex min-h-8 items-center rounded-full px-3 py-1 text-sm font-bold ${STATUS_CLASS[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

function ReceiptPreview({ expense, grande }: { expense: FuelExpense; grande?: boolean }) {
  if (expense.fotoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={expense.fotoUrl}
        alt={`Foto do recibo de ${formatBRL(expense.valor)}`}
        className={`${grande ? "h-56" : "h-28"} w-full rounded-2xl object-cover`}
      />
    );
  }
  return (
    <div
      role="img"
      aria-label={`Foto do recibo de ${formatBRL(expense.valor)}`}
      className={`${grande ? "h-56" : "h-28"} flex w-full flex-col justify-between rounded-2xl bg-[#E6EEF4] p-4 text-[#17191F]`}
    >
      <span className="flex items-center gap-2 text-sm font-bold">
        <ReceiptText className="size-5 text-[#0B6FC2]" aria-hidden /> Recibo de combustível
      </span>
      <span className="space-y-1" aria-hidden>
        <span className="block h-2 w-3/4 rounded bg-white" />
        <span className="block h-2 w-1/2 rounded bg-white" />
        <span className="block h-2 w-2/3 rounded bg-white" />
      </span>
      <span className="text-lg font-bold">{formatBRL(expense.valor)}</span>
    </div>
  );
}

export function DriverExpensePrototype({ initialVariant }: { initialVariant: Variant }) {
  const [variant, setVariant] = useState<Variant>(initialVariant);
  const [role, setRole] = useState<Role>("motorista");
  const [expenses, setExpenses] = useState<FuelExpense[]>(EXEMPLOS);
  const [draft, setDraft] = useState<Draft>(DRAFT_VAZIO);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string>(EXEMPLOS[0].id);
  const [showFormC, setShowFormC] = useState(false);
  const [step, setStep] = useState(1);
  const [feedback, setFeedback] = useState("");
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [motivo, setMotivo] = useState("");
  const [motivoError, setMotivoError] = useState("");
  const [payingId, setPayingId] = useState<string | null>(null);
  const [metodo, setMetodo] = useState(METODOS[0]);
  const [dataPagamento, setDataPagamento] = useState(HOJE);
  const fileRef = useRef<HTMLInputElement>(null);
  const formTopRef = useRef<HTMLDivElement>(null);

  const totals = useMemo(() => expenseTotals(expenses), [expenses]);
  const selected = expenses.find((e) => e.id === selectedId) ?? expenses[0];
  const editing = editingId ? expenses.find((e) => e.id === editingId) : undefined;
  const fila = expenses.filter((e) => e.status === "registrada" || e.status === "aprovada");

  function chooseVariant(next: Variant) {
    setVariant(next);
    const url = new URL(window.location.href);
    url.searchParams.set("variant", next);
    window.history.replaceState(null, "", url.toString());
  }

  function onFoto(file: File | undefined) {
    if (!file) return;
    const fotoError = validateFoto(file);
    if (fotoError) {
      setErrors((prev) => ({ ...prev, foto: fotoError }));
      return;
    }
    if (draft.fotoUrl) URL.revokeObjectURL(draft.fotoUrl);
    setDraft((prev) => ({ ...prev, fotoNome: file.name, fotoUrl: URL.createObjectURL(file) }));
    setErrors((prev) => ({ ...prev, foto: undefined }));
  }

  function startEdit(expense: FuelExpense) {
    setEditingId(expense.id);
    setSelectedId(expense.id);
    setShowFormC(true);
    setStep(1);
    setFeedback("");
    setDraft({
      fotoNome: expense.fotoNome,
      fotoUrl: expense.fotoUrl,
      valor: expense.valor.toFixed(2).replace(".", ","),
      litros: expense.litros ? String(expense.litros).replace(".", ",") : "",
      km: expense.km ? String(expense.km) : "",
      posto: expense.posto,
      data: expense.data,
      viatura: expense.viatura,
    });
    setErrors({});
    requestAnimationFrame(() =>
      formTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }

  function cancelEdit() {
    setEditingId(null);
    setShowFormC(false);
    setDraft(DRAFT_VAZIO);
    setErrors({});
    setStep(1);
  }

  function submit() {
    const found = validateDraft(draft);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setFeedback("");
      if (variant === "b") setStep(found.foto ? 1 : 2);
      return;
    }
    const valor = parseValor(draft.valor) ?? 0;
    const litros = parseOpcional(draft.litros);
    const km = parseOpcional(draft.km);
    if (editing) {
      const reenviada = editing.status === "rejeitada";
      setExpenses((prev) =>
        prev.map((e) =>
          e.id === editing.id
            ? {
                ...e,
                valor,
                litros: litros || null,
                km: km || null,
                posto: draft.posto.trim(),
                data: draft.data || HOJE,
                viatura: draft.viatura,
                fotoNome: draft.fotoNome,
                fotoUrl: draft.fotoUrl,
                status: "registrada" as ExpenseStatus,
                motivoRejeicao: "",
                historico: [
                  ...e.historico,
                  reenviada
                    ? "Corrigida e reenviada pelo motorista em 02/01/2027."
                    : "Editada pelo motorista em 02/01/2027.",
                ],
              }
            : e,
        ),
      );
      setFeedback(
        reenviada
          ? "Despesa corrigida e reenviada. Status: registrada. O operador vai revisar de novo."
          : "Alterações salvas. Status: registrada.",
      );
      setSelectedId(editing.id);
    } else {
      const nova: FuelExpense = {
        id: `despesa-${Date.now()}`,
        valor,
        litros: litros || null,
        km: km || null,
        posto: draft.posto.trim(),
        data: draft.data || HOJE,
        viatura: draft.viatura,
        status: "registrada",
        fotoNome: draft.fotoNome,
        fotoUrl: draft.fotoUrl,
        motivoRejeicao: "",
        metodoPagamento: "",
        dataPagamento: "",
        historico: ["Registrada pelo motorista em 02/01/2027."],
      };
      setExpenses((prev) => [nova, ...prev]);
      setSelectedId(nova.id);
      setFeedback("Despesa registrada. O operador vai revisar e aprovar para pagamento.");
    }
    setEditingId(null);
    setShowFormC(false);
    setDraft(DRAFT_VAZIO);
    setStep(1);
  }

  function updateExpense(id: string, patch: Partial<FuelExpense>, history: string, message: string) {
    setExpenses((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...patch, historico: [...e.historico, history] } : e)),
    );
    setFeedback(message);
    setRejectingId(null);
    setPayingId(null);
    setMotivo("");
    setMotivoError("");
  }

  function confirmReject(expense: FuelExpense) {
    if (motivo.trim().length < 5) {
      setMotivoError("Escreva o motivo da rejeição. O motorista precisa saber o que corrigir.");
      return;
    }
    updateExpense(
      expense.id,
      { status: "rejeitada", motivoRejeicao: motivo.trim() },
      "Rejeitada pelo operador em 02/01/2027.",
      `Despesa de ${formatBRL(expense.valor)} rejeitada. O motorista vê o motivo e pode corrigir.`,
    );
  }

  function confirmPay(expense: FuelExpense) {
    updateExpense(
      expense.id,
      { status: "paga", metodoPagamento: metodo, dataPagamento },
      `Paga via ${metodo} em ${formatData(dataPagamento)}.`,
      `Despesa de ${formatBRL(expense.valor)} marcada como paga via ${metodo}.`,
    );
  }

  const fotoField = (
    <div>
      <span className={labelCls} id="foto-label">
        Foto do recibo <span className="text-rose-700">obrigatória</span>
      </span>
      <p className={hintCls}>JPG, PNG ou WebP, até 8 MB. No protótipo a foto fica só neste aparelho.</p>
      <input
        ref={fileRef}
        id="foto-recibo"
        data-testid="foto-recibo"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        aria-labelledby="foto-label"
        onChange={(event) => onFoto(event.target.files?.[0])}
      />
      {draft.fotoNome ? (
        <div className="mt-3 space-y-3">
          {draft.fotoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={draft.fotoUrl} alt="Prévia da foto do recibo" className="h-52 w-full rounded-3xl object-cover" />
          ) : (
            <div role="img" aria-label="Prévia da foto do recibo" className="flex h-52 w-full items-center justify-center rounded-3xl bg-[#E6EEF4] p-4 text-center font-bold">
              <ReceiptText className="mr-2 size-6 text-[#0B6FC2]" aria-hidden /> {draft.fotoNome}
            </div>
          )}
          <p className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
            <Check className="size-5" aria-hidden /> Foto pronta: {draft.fotoNome}
          </p>
          <button type="button" className={secondaryCls} onClick={() => fileRef.current?.click()}>
            <Camera className="size-5" aria-hidden /> Trocar foto
          </button>
        </div>
      ) : (
        <label
          htmlFor="foto-recibo"
          className="tb-press mt-3 flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-[#0B6FC2] bg-[#E6EEF4] p-6 text-center"
        >
          <Camera className="size-10 text-[#0B6FC2]" aria-hidden />
          <span className="text-lg font-bold">Tirar ou escolher foto do recibo</span>
          <span className="text-sm text-[#555C69]">Toque aqui. Sem foto a despesa não é enviada.</span>
        </label>
      )}
      {errors.foto ? (
        <p className={errorCls} role="alert">{errors.foto}</p>
      ) : null}
    </div>
  );

  const valorField = (
    <div>
      <label className={labelCls} htmlFor="valor">
        Valor do recibo <span className="text-rose-700">obrigatório</span>
      </label>
      <div className="relative mt-2">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-bold text-[#555C69]">R$</span>
        <input
          id="valor"
          inputMode="decimal"
          placeholder="0,00"
          value={draft.valor}
          aria-invalid={Boolean(errors.valor)}
          onChange={(e) => setDraft({ ...draft, valor: e.target.value })}
          className={`${inputCls} pl-12 text-xl font-bold`}
        />
      </div>
      {errors.valor ? <p className={errorCls} role="alert">{errors.valor}</p> : null}
    </div>
  );

  const optionalFields = (
    <fieldset className="space-y-4 rounded-3xl bg-[#F2F4F5] p-4">
      <legend className="px-1 text-sm font-bold">Opcionais. Preencha só se ajudar</legend>
      <p className="text-sm text-[#555C69]">
        Litros, quilometragem, posto, data e viatura não bloqueiam o envio. Eles ajudam o operador a conferir sem pedir foto nova.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="litros">Litros <span className="font-semibold text-[#555C69]">opcional</span></label>
          <input id="litros" inputMode="decimal" placeholder="Ex.: 58,4" value={draft.litros} aria-invalid={Boolean(errors.litros)} onChange={(e) => setDraft({ ...draft, litros: e.target.value })} className={`${inputCls} mt-2`} />
          {errors.litros ? <p className={errorCls} role="alert">{errors.litros}</p> : null}
        </div>
        <div>
          <label className={labelCls} htmlFor="km">Quilometragem <span className="font-semibold text-[#555C69]">opcional</span></label>
          <input id="km" inputMode="numeric" placeholder="Ex.: 148230" value={draft.km} aria-invalid={Boolean(errors.km)} onChange={(e) => setDraft({ ...draft, km: e.target.value })} className={`${inputCls} mt-2`} />
          {errors.km ? <p className={errorCls} role="alert">{errors.km}</p> : null}
        </div>
        <div>
          <label className={labelCls} htmlFor="posto">Posto <span className="font-semibold text-[#555C69]">opcional</span></label>
          <input id="posto" placeholder="Nome e bairro do posto" value={draft.posto} onChange={(e) => setDraft({ ...draft, posto: e.target.value })} className={`${inputCls} mt-2`} />
        </div>
        <div>
          <label className={labelCls} htmlFor="data">Data <span className="font-semibold text-[#555C69]">opcional</span></label>
          <input id="data" type="date" value={draft.data} aria-invalid={Boolean(errors.data)} onChange={(e) => setDraft({ ...draft, data: e.target.value })} className={`${inputCls} mt-2`} />
          {errors.data ? <p className={errorCls} role="alert">{errors.data}</p> : null}
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls} htmlFor="viatura">Viatura <span className="font-semibold text-[#555C69]">opcional</span></label>
          <select id="viatura" value={draft.viatura} onChange={(e) => setDraft({ ...draft, viatura: e.target.value })} className={`${inputCls} mt-2`}>
            <option value="">Não informar agora</option>
            {VIATURAS.map((v) => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
        </div>
      </div>
    </fieldset>
  );

  const submitLabel = editing
    ? editing.status === "rejeitada"
      ? "Corrigir e reenviar"
      : "Salvar alterações"
    : "Enviar despesa";

  function expenseForm() {
    if (variant === "b") {
      const stepError =
        step === 1 && !draft.fotoNome
          ? "Adicione a foto do recibo para continuar."
          : step === 2 && (parseValor(draft.valor) ?? 0) <= 0
            ? "Informe um valor maior que zero para continuar."
            : "";
      return (
        <section aria-label="Nova despesa em passos" className="rounded-[28px] bg-white p-5 shadow-sm sm:p-6">
          <ol className="mb-5 grid grid-cols-3 gap-2 text-center text-sm font-bold" aria-label="Passos">
            {["1. Foto", "2. Valor", "3. Revisar"].map((label, index) => (
              <li key={label} aria-current={step === index + 1 ? "step" : undefined} className={`flex min-h-11 items-center justify-center rounded-full px-2 ${step === index + 1 ? "bg-[#0B6FC2] text-white" : "bg-[#E6EEF4] text-[#555C69]"}`}>
                {label}
              </li>
            ))}
          </ol>
          <h2 className="text-2xl font-semibold tracking-tight">
            {editing ? (editing.status === "rejeitada" ? "Corrigir despesa rejeitada" : "Editar despesa") : "Nova despesa de combustível"}
          </h2>
          <div className="mt-5 space-y-5">
            {step === 1 ? fotoField : null}
            {step === 2 ? (
              <>
                {valorField}
                {optionalFields}
              </>
            ) : null}
            {step === 3 ? (
              <div className="space-y-4">
                {draft.fotoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={draft.fotoUrl} alt="Prévia da foto do recibo" className="h-52 w-full rounded-3xl object-cover" />
                ) : (
                  <div role="img" aria-label="Prévia da foto do recibo" className="flex h-40 w-full items-center justify-center rounded-3xl bg-[#E6EEF4] p-4 text-center font-bold">{draft.fotoNome || "Sem foto"}</div>
                )}
                <dl className="grid grid-cols-2 gap-3 text-base">
                  <div className="rounded-2xl bg-[#F2F4F5] p-4"><dt className="text-sm text-[#555C69]">Valor</dt><dd className="text-xl font-bold">{formatBRL(parseValor(draft.valor) ?? 0)}</dd></div>
                  <div className="rounded-2xl bg-[#F2F4F5] p-4"><dt className="text-sm text-[#555C69]">Data</dt><dd className="font-bold">{formatData(draft.data || HOJE)}</dd></div>
                  <div className="rounded-2xl bg-[#F2F4F5] p-4"><dt className="text-sm text-[#555C69]">Litros</dt><dd className="font-bold">{draft.litros || "Não informado"}</dd></div>
                  <div className="rounded-2xl bg-[#F2F4F5] p-4"><dt className="text-sm text-[#555C69]">Posto</dt><dd className="font-bold">{draft.posto || "Não informado"}</dd></div>
                </dl>
                <p className="text-sm text-[#555C69]">Ao enviar, o status fica registrada até o operador aprovar.</p>
              </div>
            ) : null}
            <div className="flex flex-wrap gap-3">
              {step > 1 ? (
                <button type="button" className={secondaryCls} onClick={() => setStep(step - 1)}>Voltar</button>
              ) : null}
              {step < 3 ? (
                <button
                  type="button"
                  className={primaryCls}
                  onClick={() => {
                    if (stepError) {
                      setErrors(step === 1 ? { foto: stepError } : { valor: stepError });
                      return;
                    }
                    setErrors({});
                    setStep(step + 1);
                  }}
                >
                  Continuar <ChevronRight className="size-5" aria-hidden />
                </button>
              ) : (
                <button type="button" className={primaryCls} onClick={submit}>
                  <Send className="size-5" aria-hidden /> {submitLabel}
                </button>
              )}
              {editing ? (
                <button type="button" className={secondaryCls} onClick={cancelEdit}>Cancelar edição</button>
              ) : null}
            </div>
          </div>
        </section>
      );
    }
    return (
      <section aria-label="Formulário de despesa" className="rounded-[28px] bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-2xl font-semibold tracking-tight">
          {editing ? (editing.status === "rejeitada" ? "Corrigir despesa rejeitada" : "Editar despesa") : "Nova despesa de combustível"}
        </h2>
        <p className="mt-2 text-base text-[#555C69]">Só foto do recibo e valor são obrigatórios. O resto é opcional.</p>
        {editing?.status === "rejeitada" ? (
          <p className="mt-4 rounded-2xl bg-rose-50 p-4 font-semibold text-rose-900" role="alert">
            Motivo da rejeição: {editing.motivoRejeicao}
          </p>
        ) : null}
        <div className="mt-5 space-y-5">
          {fotoField}
          {valorField}
          {optionalFields}
          <div className="flex flex-wrap gap-3">
            <button type="button" className={primaryCls} onClick={submit}>
              <Send className="size-5" aria-hidden /> {submitLabel}
            </button>
            {editing ? (
              <button type="button" className={secondaryCls} onClick={cancelEdit}>Cancelar edição</button>
            ) : null}
          </div>
        </div>
      </section>
    );
  }

  function operatorActions(expense: FuelExpense) {
    if (role !== "operador") return null;
    return (
      <div className="mt-4 space-y-3">
        <div className="flex flex-wrap gap-2">
          {canApprove(expense.status) ? (
            <button
              type="button"
              aria-label={`Aprovar despesa de ${formatBRL(expense.valor)}`}
              className="tb-press inline-flex min-h-12 items-center gap-2 rounded-full bg-emerald-700 px-5 py-3 font-bold text-white"
              onClick={() =>
                updateExpense(
                  expense.id,
                  { status: "aprovada" },
                  "Aprovada pelo operador em 02/01/2027.",
                  `Despesa de ${formatBRL(expense.valor)} aprovada. Falta marcar o pagamento.`,
                )
              }
            >
              <Check className="size-5" aria-hidden /> Aprovar
            </button>
          ) : null}
          {canReject(expense.status) ? (
            <button
              type="button"
              aria-label={`Rejeitar despesa de ${formatBRL(expense.valor)}`}
              className="tb-press inline-flex min-h-12 items-center gap-2 rounded-full border border-rose-300 bg-white px-5 py-3 font-bold text-rose-800"
              onClick={() => {
                setRejectingId(expense.id);
                setPayingId(null);
              }}
            >
              <X className="size-5" aria-hidden /> Rejeitar
            </button>
          ) : null}
          {canPay(expense.status) ? (
            <button
              type="button"
              aria-label={`Marcar como paga a despesa de ${formatBRL(expense.valor)}`}
              className={primaryCls}
              onClick={() => {
                setPayingId(expense.id);
                setRejectingId(null);
              }}
            >
              <Wallet className="size-5" aria-hidden /> Marcar como paga
            </button>
          ) : null}
        </div>
        {rejectingId === expense.id ? (
          <div className="space-y-3 rounded-3xl bg-rose-50 p-4">
            <label className={labelCls} htmlFor={`motivo-${expense.id}`}>Motivo da rejeição <span className="text-rose-700">obrigatório</span></label>
            <textarea
              id={`motivo-${expense.id}`}
              value={motivo}
              rows={3}
              placeholder="Ex.: foto borrada, valor não confere, recibo duplicado"
              aria-invalid={Boolean(motivoError)}
              onChange={(e) => setMotivo(e.target.value)}
              className="w-full rounded-2xl border border-[#8A919D] bg-white px-4 py-3 text-base outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-200"
            />
            {motivoError ? <p className={errorCls} role="alert">{motivoError}</p> : null}
            <div className="flex flex-wrap gap-2">
              <button type="button" className="tb-press inline-flex min-h-12 items-center rounded-full bg-rose-700 px-5 py-3 font-bold text-white" onClick={() => confirmReject(expense)}>
                Confirmar rejeição
              </button>
              <button type="button" className={secondaryCls} onClick={() => setRejectingId(null)}>Voltar</button>
            </div>
          </div>
        ) : null}
        {payingId === expense.id ? (
          <div className="space-y-3 rounded-3xl bg-[#E6EEF4] p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={labelCls} htmlFor={`metodo-${expense.id}`}>Método de pagamento</label>
                <select id={`metodo-${expense.id}`} value={metodo} onChange={(e) => setMetodo(e.target.value)} className={`${inputCls} mt-2`}>
                  {METODOS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls} htmlFor={`data-pagamento-${expense.id}`}>Data do pagamento</label>
                <input id={`data-pagamento-${expense.id}`} type="date" value={dataPagamento} onChange={(e) => setDataPagamento(e.target.value)} className={`${inputCls} mt-2`} />
              </div>
            </div>
            <p className="text-sm text-[#555C69]">Registro manual no protótipo. Nenhum pagamento real é feito aqui.</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={primaryCls} onClick={() => confirmPay(expense)}>
                <Banknote className="size-5" aria-hidden /> Confirmar pagamento
              </button>
              <button type="button" className={secondaryCls} onClick={() => setPayingId(null)}>Voltar</button>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  function driverActions(expense: FuelExpense) {
    if (role !== "motorista") return null;
    if (canEdit(expense.status)) {
      return (
        <button type="button" aria-label={`Editar despesa de ${formatBRL(expense.valor)}`} className={`${secondaryCls} mt-4`} onClick={() => startEdit(expense)}>
          <Pencil className="size-5" aria-hidden /> Editar
        </button>
      );
    }
    if (canResubmit(expense.status)) {
      return (
        <button type="button" aria-label={`Corrigir despesa de ${formatBRL(expense.valor)}`} className={`${primaryCls} mt-4`} onClick={() => startEdit(expense)}>
          <Pencil className="size-5" aria-hidden /> Corrigir e reenviar
        </button>
      );
    }
    return (
      <p className="mt-4 text-sm font-semibold text-[#555C69]">
        {expense.status === "aprovada"
          ? "Aprovada pelo operador. Não pode mais editar."
          : "Paga. Não pode mais editar."}
      </p>
    );
  }

  function expenseDetail(expense: FuelExpense, grande = false) {
    return (
      <article className="rounded-[28px] bg-white p-5 shadow-sm" aria-label={`Despesa de ${formatBRL(expense.valor)}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-3xl font-bold tracking-tight">{formatBRL(expense.valor)}</p>
            <p className="mt-1 text-base text-[#555C69]">{expense.posto || "Posto não informado"} · {formatData(expense.data)}</p>
          </div>
          <StatusBadge status={expense.status} />
        </div>
        <div className="mt-4">
          <ReceiptPreview expense={expense} grande={grande} />
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-base">
          <div><dt className="text-sm text-[#555C69]">Litros</dt><dd className="font-bold">{expense.litros ? `${String(expense.litros).replace(".", ",")} L` : "Não informado"}</dd></div>
          <div><dt className="text-sm text-[#555C69]">Quilometragem</dt><dd className="font-bold">{expense.km ? `${expense.km.toLocaleString("pt-BR")} km` : "Não informada"}</dd></div>
          <div className="col-span-2"><dt className="text-sm text-[#555C69]">Viatura</dt><dd className="font-bold">{expense.viatura || "Não informada"}</dd></div>
          {expense.status === "paga" ? (
            <div className="col-span-2"><dt className="text-sm text-[#555C69]">Pagamento</dt><dd className="font-bold">{expense.metodoPagamento} em {formatData(expense.dataPagamento)}</dd></div>
          ) : null}
        </dl>
        {expense.status === "rejeitada" && expense.motivoRejeicao ? (
          <p className="mt-4 rounded-2xl bg-rose-50 p-4 font-semibold text-rose-900" role="alert">
            Motivo da rejeição: {expense.motivoRejeicao}
          </p>
        ) : null}
        <div className="mt-4 border-t border-[#E1E5E9] pt-4">
          <h3 className="text-sm font-bold">Histórico desta despesa</h3>
          <ul className="mt-2 space-y-1 text-sm text-[#555C69]">
            {expense.historico.map((item) => (
              <li key={item} className="flex gap-2"><Clock className="mt-0.5 size-4 shrink-0" aria-hidden /> {item}</li>
            ))}
          </ul>
        </div>
        {driverActions(expense)}
        {operatorActions(expense)}
      </article>
    );
  }

  const totalsBar = (
    <section aria-label="Totais do motorista" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div className="rounded-[24px] bg-[#17191F] p-4 text-white">
        <p className="text-sm font-semibold text-white/80">Em dívida com o motorista</p>
        <p className="mt-1 text-2xl font-bold" data-testid="total-em-divida">{formatBRL(totals.emDivida)}</p>
        <p className="text-sm text-white/80">Registradas e aprovadas</p>
      </div>
      <div className="rounded-[24px] bg-white p-4 shadow-sm">
        <p className="text-sm font-semibold text-[#555C69]">Aguardando aprovação</p>
        <p className="mt-1 text-2xl font-bold">{formatBRL(totals.aguardandoAprovacao)}</p>
      </div>
      <div className="rounded-[24px] bg-white p-4 shadow-sm">
        <p className="text-sm font-semibold text-[#555C69]">Aprovado a pagar</p>
        <p className="mt-1 text-2xl font-bold">{formatBRL(totals.aprovadaAPagar)}</p>
      </div>
      <div className="rounded-[24px] bg-emerald-700 p-4 text-white">
        <p className="text-sm font-semibold text-white/85">Já pago</p>
        <p className="mt-1 text-2xl font-bold" data-testid="total-pago">{formatBRL(totals.pago)}</p>
      </div>
    </section>
  );

  const historyList = (items: FuelExpense[], titulo: string) => (
    <section aria-label={titulo} className="space-y-4">
      <h2 className="text-2xl font-semibold tracking-tight">{titulo}</h2>
      {items.length === 0 ? (
        <p className="rounded-[24px] bg-white p-5 text-base text-[#555C69] shadow-sm">
          Nenhuma despesa aqui ainda.
        </p>
      ) : (
        items.map((expense) => <div key={expense.id}>{expenseDetail(expense)}</div>)
      )}
    </section>
  );

  return (
    <main className="min-h-screen bg-[#F2F4F5] pb-36 text-[#17191F]">
      <header className="border-b border-[#E1E5E9] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <Logo size="sm" />
          <span className="rounded-full bg-[#E6EEF4] px-4 py-2 text-sm font-bold text-[#0B6FC2]">Protótipo. Dados de exemplo neste aparelho</span>
        </div>
      </header>

      <div className="mx-auto max-w-6xl space-y-5 px-4 py-6">
        <div className="tb-rise">
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-[#0B6FC2]">
            <Fuel className="size-5" aria-hidden /> Motorista. Combustível
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">Despesas de combustível</h1>
          <p className="mt-2 max-w-2xl text-lg text-[#555C69]">
            Rui registra a despesa com foto do recibo e valor. O operador aprova, rejeita com motivo ou marca como paga.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-full bg-white p-2 shadow-sm" role="group" aria-label="Ver como">
          {(["motorista", "operador"] as Role[]).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={role === item}
              onClick={() => setRole(item)}
              className={`min-h-12 rounded-full px-4 py-3 text-base font-bold ${role === item ? "bg-[#17191F] text-white" : "bg-white text-[#555C69]"}`}
            >
              {item === "motorista" ? "Sou o motorista" : "Sou o operador"}
            </button>
          ))}
        </div>

        {totalsBar}

        {feedback ? (
          <p className="rounded-[24px] bg-emerald-50 p-4 text-base font-bold text-emerald-900" role="status">
            {feedback}
          </p>
        ) : null}

        <div ref={formTopRef} className="scroll-mt-4">
          {variant === "a" ? (
            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
              {role === "motorista" ? expenseForm() : (
                <section className="rounded-[28px] bg-white p-6 shadow-sm">
                  <h2 className="text-2xl font-semibold">Fila do operador</h2>
                  <p className="mt-2 text-base text-[#555C69]">
                    {fila.length} despesa(s) pedem ação. Aprove, rejeite com motivo ou marque como paga nos cartões ao lado.
                  </p>
                  <p className="mt-4 flex items-center gap-2 font-bold"><Car className="size-5 text-[#0B6FC2]" aria-hidden /> Motorista Rui. Van Sprinter</p>
                </section>
              )}
              {historyList(expenses, role === "operador" ? "Despesas para revisar e histórico" : "Meu histórico")}
            </div>
          ) : null}

          {variant === "b" ? (
            <div className="mx-auto max-w-2xl space-y-6">
              {role === "motorista" ? expenseForm() : (
                <section className="rounded-[28px] bg-white p-6 shadow-sm">
                  <h2 className="text-2xl font-semibold">Fila do operador</h2>
                  <p className="mt-2 text-base text-[#555C69]">Revise as despesas abaixo. Aprove, rejeite com motivo ou marque como paga.</p>
                </section>
              )}
              {historyList(expenses, role === "operador" ? "Despesas para revisar e histórico" : "Meu histórico")}
            </div>
          ) : null}

          {variant === "c" ? (
            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <section aria-label="Lista de despesas" className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-2xl font-semibold tracking-tight">Despesas</h2>
                  {role === "motorista" ? (
                    <button
                      type="button"
                      className={primaryCls}
                      onClick={() => {
                        cancelEdit();
                        setShowFormC(true);
                      }}
                    >
                      <Fuel className="size-5" aria-hidden /> Nova despesa
                    </button>
                  ) : null}
                </div>
                {expenses.map((expense) => (
                  <button
                    key={expense.id}
                    type="button"
                    aria-label={`Ver despesa de ${formatBRL(expense.valor)}, ${STATUS_LABEL[expense.status]}`}
                    aria-pressed={selected?.id === expense.id && !showFormC}
                    onClick={() => {
                      setSelectedId(expense.id);
                      setShowFormC(false);
                      setEditingId(null);
                    }}
                    className={`flex min-h-[76px] w-full items-center justify-between gap-3 rounded-[24px] bg-white p-4 text-left shadow-sm ${selected?.id === expense.id && !showFormC ? "ring-2 ring-[#0B6FC2]" : ""}`}
                  >
                    <span>
                      <span className="block text-xl font-bold">{formatBRL(expense.valor)}</span>
                      <span className="block text-sm text-[#555C69]">{expense.posto || "Posto não informado"} · {formatData(expense.data)}</span>
                    </span>
                    <StatusBadge status={expense.status} />
                  </button>
                ))}
              </section>
              <div>
                {showFormC && role === "motorista" ? expenseForm() : selected ? expenseDetail(selected, true) : null}
              </div>
            </div>
          ) : null}
        </div>

        <p className="text-sm text-[#555C69]">
          Protótipo para escolha do Jair. Nada é enviado para servidor, Supabase ou storage. A foto é só prévia local e os valores de exemplo somem ao recarregar.
        </p>
      </div>

      <nav
        aria-label="Variantes do protótipo"
        data-testid="variant-switcher"
        className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#17191F] p-2 shadow-[0_18px_40px_rgba(23,25,31,0.28)]"
      >
        {(
          [
            ["a", "A. Formulário"],
            ["b", "B. Passos"],
            ["c", "C. Lista"],
          ] as [Variant, string][]
        ).map(([item, label]) => (
          <button
            key={item}
            type="button"
            aria-label={`Variante ${label}`}
            aria-pressed={variant === item}
            onClick={() => chooseVariant(item)}
            className={`min-h-12 whitespace-nowrap rounded-full px-4 py-3 text-sm font-bold ${variant === item ? "bg-white text-[#17191F]" : "text-white"}`}
          >
            {label}
          </button>
        ))}
      </nav>
    </main>
  );
}
