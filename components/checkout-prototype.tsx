"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Logo } from "@/components/logo";
import {
  ADULT, BAG, CHILD_SEAT, GALEAO, PIX_SECONDS, brl, checkoutTotals as totals,
  type CheckoutSel as Sel,
} from "@/lib/checkout-prototype-pricing";

/**
 * Checkout prototype A B C (issue #56, Jair 2 Jan 2027).
 * Total completo sem surpresa antes de pagar: adulto, criança com lugar
 * (50%), criança de colo (grátis, sem lugar), mala extra, taxa turística
 * e zona do aeroporto do Galeão. Depósito de 50% agora ou total agora,
 * resto com vencimento claro. Pix QR simulado com expiração e copiar
 * código, cartão simulado com recusa, estados confirmado, pendente e
 * expirado, recibo e próximos passos.
 * Nada real: sem Supabase, sem Stripe, sem seed. Pix via Stripe é
 * hipótese a validar para a conta do operador no Brasil. Alternativas
 * locais serão pesquisadas depois. A nota de validação fica visível.
 * Valores em centavos para o total bater certo ao vivo.
 */
type Variant = "a" | "b" | "c";
type Status = "idle" | "pix-pending" | "pix-expired" | "card-error" | "confirmed";

const card =
  "rounded-[24px] border border-[#E1E5E9] bg-white p-5 shadow-[0_10px_30px_rgba(23,25,31,0.06)] sm:p-6";
const btnPrimary =
  "tb-press inline-flex min-h-14 w-full cursor-pointer items-center justify-center rounded-full bg-[#0B6FC2] px-6 py-3 text-base font-bold text-white transition hover:bg-[#095a9e] disabled:cursor-not-allowed disabled:opacity-50";
const btnGhost =
  "tb-press inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-[#C9D2DA] bg-white px-5 py-2.5 font-bold text-[#17191F] transition hover:bg-[#E6EEF4] disabled:cursor-not-allowed disabled:opacity-50";

function Stepper({
  label, hint, value, min, max, onChange, disabled, testId,
}: {
  label: string; hint: string; value: number; min: number; max: number;
  onChange: (v: number) => void; disabled?: boolean; testId: string;
}) {
  const btn =
    "flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#C9D2DA] bg-white text-xl font-bold transition hover:bg-[#E6EEF4] disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <div className="min-w-0">
        <p className="font-bold">{label}</p>
        <p className="text-sm text-[#555C69]">{hint}</p>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" aria-label={`Diminuir ${label}`} disabled={disabled || value <= min}
          onClick={() => onChange(value - 1)} className={btn}>−</button>
        <span data-testid={testId} aria-live="polite" className="w-8 text-center text-lg font-bold">{value}</span>
        <button type="button" aria-label={`Aumentar ${label}`} disabled={disabled || value >= max}
          onClick={() => onChange(value + 1)} className={btn}>+</button>
      </div>
    </div>
  );
}

function QrSimulated({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    let h = 2166136261;
    const out: boolean[] = [];
    for (let i = 0; i < 21 * 21; i++) {
      h ^= seed.charCodeAt(i % seed.length) + i;
      h = Math.imul(h, 16777619);
      out.push(((h >>> 13) & 1) === 1);
    }
    return out;
  }, [seed]);
  const finder = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width={7} height={7} fill="#17191F" />
      <rect x={x + 1} y={y + 1} width={5} height={5} fill="#fff" />
      <rect x={x + 2} y={y + 2} width={3} height={3} fill="#17191F" />
    </g>
  );
  return (
    <svg role="img" aria-label="QR Code Pix simulado" viewBox="0 0 21 21"
      className="h-44 w-44 rounded-2xl border border-[#E1E5E9] bg-white p-0" shapeRendering="crispEdges">
      <rect width={21} height={21} fill="#fff" />
      {cells.map((on, i) => {
        const x = i % 21, y = Math.floor(i / 21);
        const inFinder = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
        return on && !inFinder ? <rect key={i} x={x} y={y} width={1} height={1} fill="#17191F" /> : null;
      })}
      {finder(0, 0)}{finder(14, 0)}{finder(0, 14)}
    </svg>
  );
}

export function CheckoutPrototype({ variant }: { variant: Variant }) {
  const [sel, setSel] = useState<Sel>({ adults: 2, childSeat: 1, lap: 1, bags: 1, galeao: true });
  const [payFull, setPayFull] = useState(false);
  const [method, setMethod] = useState<"pix" | "card">("pix");
  const [status, setStatus] = useState<Status>("idle");
  const [step, setStep] = useState(1);
  const [pixLeft, setPixLeft] = useState(PIX_SECONDS);
  const [pixSeq, setPixSeq] = useState(0);
  const [copied, setCopied] = useState("");
  const [notice, setNotice] = useState("");
  const [cardNum, setCardNum] = useState("");
  const [cardExp, setCardExp] = useState("");
  const [cardCvc, setCardCvc] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardMsg, setCardMsg] = useState("");
  const [paidCents, setPaidCents] = useState(0);
  const [paidMethod, setPaidMethod] = useState("");
  const payRef = useRef<HTMLDivElement>(null);

  const t = totals(sel, payFull);
  const locked = status === "confirmed";
  const pixCode = `00020126580014BR.GOV.BCB.PIX0136transferbase-prototipo-${pixSeq}-${t.dueNow}52040000530398654${String(t.dueNow).padStart(8, "0")}5802BR5913ILHA GRANDE TRANSFERS6009RIO DE JANEIRO62070503***6304SIMU`;

  useEffect(() => {
    if (status !== "pix-pending") return;
    const id = setInterval(() => {
      setPixLeft((s) => {
        if (s <= 1) { setStatus("pix-expired"); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [status]);

  /** Qualquer mudança de valor invalida código Pix gerado. */
  function change(next: Partial<Sel> | { payFull: boolean }) {
    if ("payFull" in next) setPayFull(next.payFull);
    else setSel((s) => {
      const merged = { ...s, ...next };
      merged.lap = Math.min(merged.lap, merged.adults); // 1 colo por adulto
      return merged;
    });
    if (status === "pix-pending" || status === "pix-expired") {
      setStatus("idle");
      setNotice("Os valores mudaram. Gere um novo código Pix com o valor atualizado.");
    }
    if (status === "card-error") { setStatus("idle"); setCardMsg(""); }
  }

  async function copy(text: string, what: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
    } catch {
      setCopied("");
      setNotice("Não foi possível copiar automaticamente. Selecione o código e copie manualmente.");
    }
    setTimeout(() => setCopied(""), 3000);
  }

  function confirm(methodLabel: string) {
    setPaidCents(t.dueNow);
    setPaidMethod(methodLabel);
    setStatus("confirmed");
    setNotice("");
  }

  function payCard() {
    const digits = cardNum.replace(/\D/g, "");
    if (digits.length < 15) { setCardMsg("Confira o número do cartão. Ele parece incompleto."); return; }
    if (!/^\d{2}\/\d{2}$/.test(cardExp)) { setCardMsg("Validade no formato MM/AA, por exemplo 12/28."); return; }
    if (cardCvc.replace(/\D/g, "").length < 3) { setCardMsg("Informe o código de segurança de 3 dígitos."); return; }
    if (!cardName.trim()) { setCardMsg("Informe o nome impresso no cartão."); return; }
    if (digits.endsWith("0002")) {
      setStatus("card-error");
      setCardMsg("Cartão recusado pelo banco. Nenhum valor foi cobrado. Tente outro cartão ou pague com Pix.");
      return;
    }
    setCardMsg("");
    confirm("Cartão de crédito");
  }

  function reset() {
    setStatus("idle"); setStep(1); setNotice(""); setCardMsg("");
    setCardNum(""); setCardExp(""); setCardCvc(""); setCardName("");
  }

  const mmss = `${String(Math.floor(pixLeft / 60)).padStart(2, "0")}:${String(pixLeft % 60).padStart(2, "0")}`;

  const routeSummary = (
    <section className={card} aria-label="Resumo da rota">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Rio de Janeiro → Ilha Grande</h1>
          <p className="mt-1 text-sm text-[#555C69]">Van e barco em uma reserva. Ilha Grande Transfers.</p>
        </div>
        <span className="rounded-full bg-[#E6EEF4] px-3 py-1.5 text-xs font-bold text-[#0B6FC2]">Protótipo</span>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div><dt className="font-bold">Embarque</dt>
          <dd className="text-[#555C69]">{sel.galeao ? "Aeroporto do Galeão, Terminal 2, Ilha do Governador" : "Copacabana, Av. Atlântica, 1702, Posto 5"}</dd></div>
        <div><dt className="font-bold">Destino</dt>
          <dd className="text-[#555C69]">Vila do Abraão, píer principal, Ilha Grande</dd></div>
        <div><dt className="font-bold">Data e janela</dt>
          <dd className="text-[#555C69]">Sábado, 12 de junho de 2027. Janela de embarque das 06:30 às 08:00.</dd></div>
        <div><dt className="font-bold">Barco e chegada</dt>
          <dd className="text-[#555C69]">Barco às 11:30 em Conceição de Jacareí. Chegada prevista às 12:20.</dd></div>
      </dl>
      <p className="mt-4 rounded-2xl bg-[#FFF7E8] px-4 py-3 text-sm font-medium text-[#7A4A00]" role="note">
        Protótipo sem pagamento real. O Pix aparece como via Stripe, mas a disponibilidade
        para a conta do operador no Brasil ainda precisa de validação. Alternativas locais
        serão pesquisadas antes da decisão final.
      </p>
    </section>
  );

  const passengers = (
    <section className={card} aria-label="Passageiros e extras">
      <h2 className="text-lg font-semibold">Passageiros e extras</h2>
      <div className="divide-y divide-[#E1E5E9]">
        <Stepper label="Adultos" hint={`${brl(ADULT)} por pessoa`} value={sel.adults} min={1} max={8}
          disabled={locked} testId="count-adults" onChange={(v) => change({ adults: v })} />
        <Stepper label="Criança com lugar" hint={`5 a 11 anos. ${brl(CHILD_SEAT)} por criança, metade do adulto.`}
          value={sel.childSeat} min={0} max={6} disabled={locked} testId="count-child"
          onChange={(v) => change({ childSeat: v })} />
        <Stepper label="Criança de colo" hint="Até 4 anos, no colo de um adulto. Grátis e sem lugar."
          value={sel.lap} min={0} max={sel.adults} disabled={locked} testId="count-lap"
          onChange={(v) => change({ lap: v })} />
        <Stepper label="Mala extra de 23 kg" hint={`1 mala incluída por passageiro pagante. Extra de ${brl(BAG)} por mala.`}
          value={sel.bags} min={0} max={6} disabled={locked} testId="count-bags"
          onChange={(v) => change({ bags: v })} />
      </div>
      <label className="mt-2 flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-2xl bg-[#F2F4F5] px-4 py-3">
        <span>
          <span className="block font-bold">Embarque no aeroporto do Galeão</span>
          <span className="block text-sm text-[#555C69]">Zona do aeroporto: mais {brl(GALEAO)} por passageiro pagante. Criança de colo não paga.</span>
        </span>
        <input type="checkbox" checked={sel.galeao} disabled={locked}
          onChange={(e) => change({ galeao: e.target.checked })}
          className="h-6 w-6 shrink-0 cursor-pointer accent-[#0B6FC2]" />
      </label>
    </section>
  );

  const breakdown = (
    <section className={card} aria-label="Total completo" data-testid="breakdown">
      <h2 className="text-lg font-semibold">Total completo, sem surpresa</h2>
      <p className="mt-1 text-sm text-[#555C69]">Tudo que você paga está nesta lista, antes de pagar. Nada entra depois.</p>
      <ul className="mt-4 space-y-2.5 text-sm">
        {t.lines.map((l) => (
          <li key={l.id} className="flex items-baseline justify-between gap-3">
            <span>{l.label} <span className="text-[#555C69]">({l.detail})</span></span>
            <span className="font-semibold tabular-nums">{brl(l.cents)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex items-baseline justify-between border-t border-[#E1E5E9] pt-4">
        <span className="font-bold">Total da reserva</span>
        <span data-testid="checkout-total" className="text-2xl font-bold tabular-nums">{brl(t.total)}</span>
      </div>
      <fieldset className="mt-4" disabled={locked}>
        <legend className="font-bold">Quanto pagar agora</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <label className={`flex min-h-11 cursor-pointer items-start gap-2.5 rounded-2xl border p-3.5 ${!payFull ? "border-[#0B6FC2] bg-[#E6EEF4]" : "border-[#C9D2DA] bg-white"}`}>
            <input type="radio" name="pay-choice" checked={!payFull} onChange={() => change({ payFull: false })}
              className="mt-1 h-5 w-5 cursor-pointer accent-[#0B6FC2]" />
            <span>
              <span className="block font-bold">Depósito de 50% agora</span>
              <span className="block text-sm text-[#555C69]">{brl(Math.round(t.total / 2))} hoje para garantir os lugares.</span>
            </span>
          </label>
          <label className={`flex min-h-11 cursor-pointer items-start gap-2.5 rounded-2xl border p-3.5 ${payFull ? "border-[#0B6FC2] bg-[#E6EEF4]" : "border-[#C9D2DA] bg-white"}`}>
            <input type="radio" name="pay-choice" checked={payFull} onChange={() => change({ payFull: true })}
              className="mt-1 h-5 w-5 cursor-pointer accent-[#0B6FC2]" />
            <span>
              <span className="block font-bold">Total agora</span>
              <span className="block text-sm text-[#555C69]">{brl(t.total)} hoje e nada mais a pagar.</span>
            </span>
          </label>
        </div>
      </fieldset>
      <dl className="mt-4 space-y-1.5 rounded-2xl bg-[#F2F4F5] px-4 py-3 text-sm">
        <div className="flex justify-between"><dt className="font-bold">Você paga agora</dt>
          <dd data-testid="due-now" className="font-bold tabular-nums">{brl(t.dueNow)}</dd></div>
        <div className="flex justify-between"><dt>Resto</dt>
          <dd data-testid="rest" className="tabular-nums">{brl(t.rest)}</dd></div>
        {t.rest > 0 ? (
          <p className="pt-1 text-[#555C69]">
            O resto de {brl(t.rest)} vence até 48 horas antes do embarque, ou seja, até
            10 de junho de 2027. Enviamos o link de pagamento por WhatsApp e e-mail.
            Pode pagar com Pix ou cartão, mesmo se o depósito foi por outro método.
          </p>
        ) : (
          <p className="pt-1 text-[#555C69]">Reserva paga por inteiro. Nenhum valor vence depois.</p>
        )}
      </dl>
      <p className="mt-3 text-sm text-[#555C69]">
        Cancelamento grátis até 48 horas antes do embarque, com reembolso total do que foi pago.
      </p>
    </section>
  );

  const receipt = (
    <section className={card} aria-label="Recibo e próximos passos" data-testid="receipt">
      <p className="inline-flex rounded-full bg-[#E4F4EA] px-3 py-1.5 text-sm font-bold text-[#14632F]">Pagamento confirmado</p>
      <h2 className="mt-3 text-xl font-semibold">Reserva garantida</h2>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between gap-3"><dt>Código da reserva</dt>
          <dd className="font-bold">TB-2027-0612-IG</dd></div>
        <div className="flex justify-between gap-3"><dt>Pago agora ({paidMethod})</dt>
          <dd data-testid="receipt-paid" className="font-bold tabular-nums">{brl(paidCents)}</dd></div>
        <div className="flex justify-between gap-3"><dt>Total da reserva</dt>
          <dd className="tabular-nums">{brl(t.total)}</dd></div>
        <div className="flex justify-between gap-3"><dt>Resto a pagar</dt>
          <dd data-testid="receipt-rest" className="tabular-nums">{brl(t.total - paidCents)}</dd></div>
        {t.total - paidCents > 0 && (
          <p className="text-[#555C69]">Vence até 10 de junho de 2027, 48 horas antes do embarque. O link chega por WhatsApp e e-mail.</p>
        )}
      </dl>
      <h3 className="mt-5 font-bold">Próximos passos</h3>
      <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-sm text-[#333A45]">
        <li>Recibo e código da reserva enviados por e-mail e WhatsApp.</li>
        <li>Na véspera, o operador confirma o horário exato dentro da janela das 06:30 às 08:00.</li>
        <li>No dia, fique pronto no início da janela com documento com foto de todos os passageiros.</li>
        <li>Criança de colo viaja no colo do adulto. Mala extra já está paga e identificada na reserva.</li>
      </ol>
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className={btnGhost} onClick={() => copy("TB-2027-0612-IG", "codigo")}>
          {copied === "codigo" ? "Código copiado" : "Copiar código da reserva"}
        </button>
        <button type="button" className={btnGhost} onClick={reset}>Fazer nova simulação</button>
      </div>
    </section>
  );

  const payment = locked ? receipt : (
    <section className={card} aria-label="Pagamento" ref={payRef}>
      <h2 className="text-lg font-semibold">Pagar {brl(t.dueNow)} agora</h2>
      <div className="mt-3 grid grid-cols-2 gap-2" role="tablist" aria-label="Método de pagamento">
        {(["pix", "card"] as const).map((m) => (
          <button key={m} type="button" role="tab" aria-selected={method === m}
            onClick={() => { setMethod(m); if (status === "card-error") setStatus("idle"); }}
            className={`min-h-11 cursor-pointer rounded-full border px-4 py-2.5 font-bold transition ${method === m ? "border-[#0B6FC2] bg-[#0B6FC2] text-white" : "border-[#C9D2DA] bg-white hover:bg-[#E6EEF4]"}`}>
            {m === "pix" ? "Pix" : "Cartão"}
          </button>
        ))}
      </div>
      {notice && <p role="status" className="mt-3 rounded-2xl bg-[#E6EEF4] px-4 py-3 text-sm font-medium">{notice}</p>}

      {method === "pix" && (
        <div className="mt-4">
          <p className="text-sm text-[#555C69]">
            Pix via Stripe, na conta do operador. Disponibilidade no Brasil ainda em validação,
            por isso este fluxo é simulado e nenhum Pix real é gerado.
          </p>
          {status === "idle" && (
            <button type="button" className={`${btnPrimary} mt-4`}
              onClick={() => { setPixSeq((n) => n + 1); setPixLeft(PIX_SECONDS); setStatus("pix-pending"); setNotice(""); }}>
              Gerar código Pix de {brl(t.dueNow)}
            </button>
          )}
          {status === "pix-pending" && (
            <div className="mt-4 flex flex-col items-center gap-3 text-center" data-testid="pix-pending">
              <QrSimulated seed={pixCode} />
              <p className="font-bold" role="status">Aguardando pagamento</p>
              <p className="text-sm text-[#555C69]">
                Escaneie o QR Code ou copie o código. Expira em{" "}
                <span data-testid="pix-countdown" className="font-bold tabular-nums text-[#17191F]">{mmss}</span>.
                A confirmação costuma levar poucos segundos.
              </p>
              <p className="w-full break-all rounded-2xl bg-[#F2F4F5] px-3 py-2.5 text-left text-xs text-[#555C69]">{pixCode}</p>
              <button type="button" className={btnGhost} onClick={() => copy(pixCode, "pix")}>
                {copied === "pix" ? "Código Pix copiado" : "Copiar código Pix"}
              </button>
              <div className="mt-2 flex flex-wrap justify-center gap-2 border-t border-dashed border-[#C9D2DA] pt-4">
                <span className="w-full text-xs font-bold uppercase tracking-wide text-[#555C69]">Controles do protótipo</span>
                <button type="button" className={btnGhost} onClick={() => confirm("Pix")}>Simular pagamento confirmado</button>
                <button type="button" className={btnGhost} onClick={() => { setPixLeft(0); setStatus("pix-expired"); }}>Simular expiração</button>
              </div>
            </div>
          )}
          {status === "pix-expired" && (
            <div className="mt-4 rounded-2xl bg-[#FDECEC] px-4 py-4 text-center" data-testid="pix-expired" role="alert">
              <p className="font-bold text-[#8A1F1F]">Código Pix expirado</p>
              <p className="mt-1 text-sm text-[#8A1F1F]">Nenhum valor foi cobrado e os lugares seguem reservados por mais 30 minutos.</p>
              <button type="button" className={`${btnPrimary} mt-3`}
                onClick={() => { setPixSeq((n) => n + 1); setPixLeft(PIX_SECONDS); setStatus("pix-pending"); }}>
                Gerar novo código Pix
              </button>
            </div>
          )}
        </div>
      )}

      {method === "card" && (
        <div className="mt-4">
          <p className="text-sm text-[#555C69]">
            Cartão via Stripe, na conta do operador. Protótipo: use 4242 4242 4242 4242 para
            aprovar e 4000 0000 0000 0002 para ver a recusa.
          </p>
          <div className="mt-3 grid gap-3">
            <label className="block">
              <span className="mb-1 block text-sm font-bold">Número do cartão</span>
              <input inputMode="numeric" autoComplete="cc-number" value={cardNum} placeholder="4242 4242 4242 4242"
                onChange={(e) => setCardNum(e.target.value.replace(/[^\d]/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 "))}
                className="min-h-11 w-full rounded-2xl border border-[#8A919D] bg-white px-4 py-2.5" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1 block text-sm font-bold">Validade</span>
                <input inputMode="numeric" autoComplete="cc-exp" value={cardExp} placeholder="MM/AA"
                  onChange={(e) => {
                    const d = e.target.value.replace(/\D/g, "").slice(0, 4);
                    setCardExp(d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d);
                  }}
                  className="min-h-11 w-full rounded-2xl border border-[#8A919D] bg-white px-4 py-2.5" />
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-bold">Código de segurança</span>
                <input inputMode="numeric" autoComplete="cc-csc" value={cardCvc} placeholder="123"
                  onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, "").slice(0, 4))}
                  className="min-h-11 w-full rounded-2xl border border-[#8A919D] bg-white px-4 py-2.5" />
              </label>
            </div>
            <label className="block">
              <span className="mb-1 block text-sm font-bold">Nome no cartão</span>
              <input autoComplete="cc-name" value={cardName} placeholder="Como impresso no cartão"
                onChange={(e) => setCardName(e.target.value)}
                className="min-h-11 w-full rounded-2xl border border-[#8A919D] bg-white px-4 py-2.5" />
            </label>
          </div>
          {cardMsg && (
            <p role="alert" data-testid="card-message"
              className={`mt-3 rounded-2xl px-4 py-3 text-sm font-medium ${status === "card-error" ? "bg-[#FDECEC] text-[#8A1F1F]" : "bg-[#FFF7E8] text-[#7A4A00]"}`}>
              {cardMsg}
            </p>
          )}
          <button type="button" className={`${btnPrimary} mt-4`} onClick={payCard}>
            Pagar {brl(t.dueNow)} com cartão
          </button>
          {status === "card-error" && (
            <button type="button" className={`${btnGhost} mt-2 w-full`}
              onClick={() => { setMethod("pix"); setStatus("idle"); setCardMsg(""); }}>
              Pagar com Pix em vez disso
            </button>
          )}
        </div>
      )}
    </section>
  );

  const stepsBar = (
    <ol className="flex gap-2" aria-label="Passos do checkout">
      {["Passageiros e extras", "Revisar o total", "Pagar"].map((label, i) => (
        <li key={label} aria-current={step === i + 1 ? "step" : undefined}
          className={`flex min-h-11 flex-1 items-center justify-center rounded-full px-2 py-2 text-center text-sm font-bold ${step === i + 1 ? "bg-[#0B6FC2] text-white" : step > i + 1 ? "bg-[#E4F4EA] text-[#14632F]" : "bg-white text-[#555C69]"}`}>
          {i + 1}. {label}
        </li>
      ))}
    </ol>
  );

  return (
    <main className={`mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 ${variant === "c" ? "pb-56 lg:pb-36" : "pb-36"}`}>
      <header className="mb-5 flex items-center justify-between gap-3">
        <Logo />
        <p className="text-sm font-bold text-[#555C69]">Checkout. Variante {variant.toUpperCase()}</p>
      </header>

      {variant === "a" && (
        <div className="tb-rise mx-auto grid max-w-3xl gap-4">
          {routeSummary}{passengers}{breakdown}{payment}
        </div>
      )}

      {variant === "b" && (
        <div className="tb-rise mx-auto grid max-w-3xl gap-4">
          {routeSummary}
          {stepsBar}
          {step === 1 && <>{passengers}
            <button type="button" className={btnPrimary} onClick={() => setStep(2)}>
              Continuar. Total até aqui {brl(t.total)}
            </button></>}
          {step === 2 && <>{breakdown}
            <div className="flex gap-2">
              <button type="button" className={btnGhost} onClick={() => setStep(1)}>Voltar</button>
              <button type="button" className={btnPrimary} onClick={() => setStep(3)}>
                Revisado. Ir para o pagamento
              </button>
            </div></>}
          {step === 3 && <>
            <section className={card} aria-label="Resumo final">
              <div className="flex flex-wrap justify-between gap-2 text-sm">
                <span>Total da reserva <strong className="tabular-nums">{brl(t.total)}</strong></span>
                <span>Agora <strong className="tabular-nums">{brl(t.dueNow)}</strong></span>
                <span>Resto <strong className="tabular-nums">{brl(t.rest)}</strong></span>
              </div>
            </section>
            {payment}
            {!locked && <button type="button" className={btnGhost} onClick={() => setStep(2)}>Voltar e revisar o total</button>}
          </>}
        </div>
      )}

      {variant === "c" && (
        <div className="tb-rise grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="grid gap-4">{routeSummary}{passengers}{payment}</div>
          <div className="lg:sticky lg:top-6">{breakdown}</div>
        </div>
      )}

      {variant === "c" && !locked && (
        <div className="fixed inset-x-3 bottom-24 z-40 flex items-center justify-between gap-3 rounded-[24px] border border-[#E1E5E9] bg-white/97 px-4 py-3 shadow-[0_18px_40px_rgba(23,25,31,0.14)] lg:hidden">
          <div className="text-sm">
            <p className="font-bold tabular-nums">Total {brl(t.total)}</p>
            <p className="text-[#555C69]">Agora {brl(t.dueNow)}</p>
          </div>
          <button type="button"
            onClick={() => payRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
            className="tb-press inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-full bg-[#0B6FC2] px-5 py-2.5 font-bold text-white">
            Ir para o pagamento
          </button>
        </div>
      )}

      <nav aria-label="Variantes do protótipo"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-[#E1E5E9] bg-white/97 px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-xl items-center justify-center gap-2">
          <span className="hidden text-sm font-bold text-[#555C69] sm:block">Variante</span>
          {([["a", "A. Página única"], ["b", "B. Passos"], ["c", "C. Resumo fixo"]] as const).map(([v, label]) => (
            <a key={v} href={`/prototype/checkout?variant=${v}`} aria-current={variant === v ? "page" : undefined}
              className={`inline-flex min-h-11 cursor-pointer items-center rounded-full px-4 py-2.5 text-sm font-bold transition ${variant === v ? "bg-[#17191F] text-white" : "bg-[#F2F4F5] text-[#17191F] hover:bg-[#E6EEF4]"}`}>
              {label}
            </a>
          ))}
        </div>
      </nav>
    </main>
  );
}
