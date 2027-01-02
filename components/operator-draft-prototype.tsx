"use client";

import { useMemo, useState } from "react";
import {
  EXAMPLE_DRAFT,
  isDraftExpired,
  parseOperatorDraft,
  type DraftRoute,
  type OperatorDraft,
} from "@/lib/operator-draft";

type Variant = "a" | "b" | "c";
type LinkState = "none" | "active" | "revoked";

const btn =
  "inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full px-5 py-2 text-sm font-bold transition active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-50";
const primary = `${btn} bg-[#0B6FC2] text-white hover:bg-[#095a9e]`;
const secondary = `${btn} border border-[#C9D2DA] bg-white text-[#17191F] hover:border-[#0B6FC2]`;
const input =
  "min-h-[44px] w-full rounded-2xl border border-[#C9D2DA] bg-white px-4 py-2 text-base text-[#17191F] outline-none focus:border-[#0B6FC2]";
const card = "rounded-[24px] bg-white p-5 shadow-[0_2px_16px_rgba(23,25,31,.06)] sm:p-6";

function money(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function OperatorDraftPrototype({ variant }: { variant: Variant }) {
  const [operatorName, setOperatorName] = useState("");
  const [email, setEmail] = useState("");
  const [jsonText, setJsonText] = useState("");
  const [draft, setDraft] = useState<OperatorDraft | null>(null);
  const [routes, setRoutes] = useState<DraftRoute[]>([]);
  const [error, setError] = useState("");
  const [expired, setExpired] = useState(false);
  const [token, setToken] = useState("");
  const [linkState, setLinkState] = useState<LinkState>("none");
  const [copied, setCopied] = useState(false);
  const [clientView, setClientView] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [askConfirm, setAskConfirm] = useState(false);
  const [published, setPublished] = useState(false);
  const [step, setStep] = useState(0);
  const [notice, setNotice] = useState("");

  const previewLink = useMemo(
    () =>
      token
        ? `${typeof window !== "undefined" ? window.location.origin : ""}/prototype/operator-draft?variant=${variant}&preview=${token}`
        : "",
    [token, variant],
  );

  const onboardingDone = operatorName.trim().length > 1 && /.+@.+\..+/.test(email);
  const imported = draft !== null && !expired;
  const previewDone = linkState === "active";

  function importDraft(text: string) {
    const r = parseOperatorDraft(text);
    if (!r.ok) {
      setError(r.error);
      setDraft(null);
      return;
    }
    setError("");
    setDraft(r.draft);
    setRoutes(r.draft.routes);
    setExpired(isDraftExpired(r.draft));
    if (r.draft.operatorName) setOperatorName(r.draft.operatorName);
    if (r.draft.contactEmail) setEmail(r.draft.contactEmail);
    setNotice("Draft importado. Revise rotas, preços e horários.");
    if (variant === "a") setStep(2);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(previewLink);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = previewLink;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  }

  function generatePreview() {
    setToken(`pv_${Math.random().toString(36).slice(2, 10)}`);
    setLinkState("active");
    setPublished(false);
    setNotice("Preview privado gerado. Só quem tem o link vê esta página.");
    if (variant === "a") setStep(3);
  }

  const onboarding = (
    <section className={card} aria-label="Dados do operador">
      <h2 className="text-lg font-semibold">1. Dados do operador</h2>
      <p className="mt-1 text-sm text-[#555C69]">Quem vai receber o site. Nada fica público nesta etapa.</p>
      <div className="mt-4 grid gap-3">
        <label className="grid gap-1 text-sm font-semibold">
          Nome do operador
          <input className={input} value={operatorName} onChange={(e) => setOperatorName(e.target.value)} placeholder="Ex.: Ilha Grande Transfers" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          E-mail do operador
          <input className={input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="operador@empresa.com.br" />
        </label>
      </div>
    </section>
  );

  const importer = (
    <section className={card} aria-label="Importar draft">
      <h2 className="text-lg font-semibold">2. Importar draft da GTM</h2>
      <p className="mt-1 text-sm text-[#555C69]">Cole o JSON ou envie o arquivo. O exemplo abaixo é só fixture deste protótipo.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className={secondary} onClick={() => setJsonText(JSON.stringify(EXAMPLE_DRAFT, null, 2))}>
          Usar exemplo Rio e Ilha Grande
        </button>
        <label className={`${secondary} cursor-pointer`}>
          Enviar arquivo JSON
          <input
            type="file"
            accept=".json,application/json"
            className="sr-only"
            aria-label="Enviar arquivo JSON"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) setJsonText(await f.text());
            }}
          />
        </label>
      </div>
      <label className="mt-4 grid gap-1 text-sm font-semibold">
        JSON do draft
        <textarea
          className={`${input} min-h-[150px] font-mono text-sm`}
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          placeholder='{"operatorName":"...","routes":[...]}'
        />
      </label>
      {error && (
        <p role="alert" className="mt-3 rounded-2xl bg-[#FDECEC] p-4 text-sm font-semibold text-[#8F1D1D]">{error}</p>
      )}
      <button type="button" className={`${primary} mt-4 w-full sm:w-auto`} onClick={() => importDraft(jsonText)}>
        Importar draft
      </button>
      <div className="mt-4 flex flex-wrap gap-2 border-t border-[#E1E5E9] pt-4">
        <span className="w-full text-xs font-bold uppercase tracking-wide text-[#555C69]">Testar estados de erro</span>
        <button type="button" className={secondary} onClick={() => { setJsonText("{json quebrado"); importDraft("{json quebrado"); }}>
          Simular JSON inválido
        </button>
        <button
          type="button"
          className={secondary}
          onClick={() => {
            const old = { ...EXAMPLE_DRAFT, expiresAt: "2026-12-20T23:59:00-03:00" };
            setJsonText(JSON.stringify(old, null, 2));
            importDraft(JSON.stringify(old));
          }}
        >
          Simular draft expirado
        </button>
      </div>
    </section>
  );

  const review = (
    <section className={card} aria-label="Revisar rotas importadas">
      <h2 className="text-lg font-semibold">3. Revisar rotas, preços e horários</h2>
      {expired ? (
        <div role="alert" className="mt-3 rounded-2xl bg-[#FFF3D6] p-4 text-sm text-[#6B4E00]">
          <p className="font-bold">Draft expirado.</p>
          <p className="mt-1">Este draft passou da validade e não pode virar preview. Peça um draft novo à GTM.</p>
          <button type="button" className={`${secondary} mt-3`} onClick={() => { setExpired(false); setDraft(null); setJsonText(""); setError(""); if (variant === "a") setStep(1); }}>
            Pedir novo draft
          </button>
        </div>
      ) : !imported ? (
        <p className="mt-2 text-sm text-[#555C69]">Importe um draft para ver as rotas aqui. Você pode corrigir preço e horário antes do preview.</p>
      ) : (
        <ul className="mt-4 grid gap-3">
          {routes.map((r, i) => (
            <li key={r.id} className="rounded-2xl border border-[#E1E5E9] p-4">
              <p className="font-semibold">{r.origin} → {r.destination}</p>
              <p className="text-sm text-[#555C69]">{r.seats} lugares por saída</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <label className="grid gap-1 text-sm font-semibold">
                  {`Horário da rota ${i + 1}`}
                  <input
                    className={input}
                    type="time"
                    value={r.time}
                    onChange={(e) => setRoutes(routes.map((x) => (x.id === r.id ? { ...x, time: e.target.value } : x)))}
                  />
                </label>
                <label className="grid gap-1 text-sm font-semibold">
                  {`Preço da rota ${i + 1} (R$)`}
                  <input
                    className={input}
                    type="number"
                    min={1}
                    value={r.priceBrl}
                    onChange={(e) => setRoutes(routes.map((x) => (x.id === r.id ? { ...x, priceBrl: Number(e.target.value) } : x)))}
                  />
                </label>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );

  const preview = (
    <section className={card} aria-label="Preview privado">
      <h2 className="text-lg font-semibold">4. Preview privado</h2>
      <p className="mt-1 text-sm text-[#555C69]">Link com token, só para o operador aprovar. Nada fica público.</p>
      {linkState === "revoked" ? (
        <div role="alert" className="mt-3 rounded-2xl bg-[#FDECEC] p-4 text-sm text-[#8F1D1D]">
          <p className="font-bold">Link revogado.</p>
          <p className="mt-1">Quem abrir o link antigo vê esta mensagem. Gere um preview novo quando quiser.</p>
        </div>
      ) : previewDone ? (
        <div className="mt-4 grid gap-3">
          <label className="grid gap-1 text-sm font-semibold">
            Link privado do preview
            <input className={input} readOnly value={previewLink} />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primary} onClick={copyLink}>{copied ? "Link copiado ✓" : "Copiar link privado"}</button>
            <button type="button" className={secondary} onClick={() => setClientView(true)}>Ver como cliente</button>
            <button type="button" className={secondary} onClick={() => { setLinkState("revoked"); setClientView(false); }}>Revogar link</button>
          </div>
          {copied && <p role="status" className="text-sm font-semibold text-[#0B6FC2]">Link copiado para a área de transferência.</p>}
        </div>
      ) : null}
      {linkState !== "active" && (
        <button type="button" className={`${primary} mt-4`} disabled={!imported || !onboardingDone} onClick={generatePreview}>
          Gerar preview privado
        </button>
      )}
      {(!imported || !onboardingDone) && linkState !== "active" && (
        <p className="mt-2 text-sm text-[#555C69]">Preencha os dados do operador e importe um draft válido para gerar o preview.</p>
      )}
    </section>
  );

  const publish = (
    <section className={card} aria-label="Ativar e publicar">
      <h2 className="text-lg font-semibold">5. Ativar e publicar</h2>
      {published ? (
        <p role="status" className="mt-3 rounded-2xl bg-[#E4F4E8] p-4 font-semibold text-[#14532D]">
          Site publicado para {operatorName}. O operador já pode receber reservas.
        </p>
      ) : askConfirm ? (
        <div className="mt-3 grid gap-3">
          <p className="text-sm text-[#555C69]">Publicar deixa rotas, preços e horários visíveis para viajantes. Confirme só depois da aprovação do operador.</p>
          <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-2xl border border-[#E1E5E9] p-3 text-sm font-semibold">
            <input type="checkbox" className="h-5 w-5 cursor-pointer" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} />
            Confirmo que revisei rotas, preços e horários
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primary} disabled={!confirm} onClick={() => setPublished(true)}>Confirmar publicação</button>
            <button type="button" className={secondary} onClick={() => setAskConfirm(false)}>Voltar</button>
          </div>
        </div>
      ) : (
        <>
          <p className="mt-1 text-sm text-[#555C69]">Só publica depois do preview aprovado e da sua confirmação.</p>
          <button type="button" className={`${primary} mt-4`} disabled={!previewDone} onClick={() => setAskConfirm(true)}>
            Publicar site
          </button>
          {!previewDone && <p className="mt-2 text-sm text-[#555C69]">Gere o preview privado antes de publicar.</p>}
        </>
      )}
    </section>
  );

  const client = (
    <section className="overflow-hidden rounded-[28px] bg-white shadow-[0_18px_40px_rgba(23,25,31,.14)]" aria-label="Visão do cliente">
      <div className="bg-[#0B6FC2] p-6 text-white">
        <p className="text-xs font-bold uppercase tracking-wide">Preview privado. Só com o link.</p>
        <h2 className="mt-1 text-2xl font-semibold">{operatorName || "Operador"}</h2>
        <p className="text-sm opacity-90">Transfers entre o Rio de Janeiro e Ilha Grande, com reserva online.</p>
      </div>
      {linkState === "revoked" ? (
        <p role="alert" className="p-6 font-semibold text-[#8F1D1D]">Link revogado. Peça um link novo ao operador.</p>
      ) : (
        <ul className="grid gap-3 p-5">
          {routes.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E1E5E9] p-4">
              <div>
                <p className="font-semibold">{r.origin} → {r.destination}</p>
                <p className="text-sm text-[#555C69]">Saída às {r.time}. {r.seats} lugares.</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold">{money(r.priceBrl)}</p>
                <button type="button" className={primary} onClick={() => setNotice("Reserva desativada no preview privado. Publique o site para vender.")}>
                  Reservar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="px-5 pb-5">
        <button type="button" className={secondary} onClick={() => setClientView(false)}>Voltar para revisão</button>
      </div>
    </section>
  );

  const steps = [onboarding, importer, review, preview, publish];
  const stepNames = ["Operador", "Importar", "Revisar", "Preview", "Publicar"];
  const checks = [onboardingDone, imported, imported, previewDone, published];
  const variantName = { a: "Variante A. Assistente em passos", b: "Variante B. Importar e revisar lado a lado", c: "Variante C. Checklist guiado" }[variant];

  return (
    <main className="min-h-screen bg-[#F2F4F5] px-4 pb-[140px] pt-8 text-[#17191F]">
      <div className="mx-auto w-full max-w-5xl">
        <p className="text-xs font-bold uppercase tracking-wide text-[#0B6FC2]">Protótipo. Issue #57.</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Draft do operador e preview privado</h1>
        <p className="mt-2 max-w-2xl text-[#555C69]">{variantName}. Mesmo conteúdo nas três variantes. Troque no fundo da página e compare.</p>
        {notice && <p role="status" className="mt-4 rounded-2xl bg-[#E6EEF4] p-4 text-sm font-semibold">{notice}</p>}

        <div className="mt-6">
          {clientView ? client : variant === "a" ? (
            <div className="grid gap-4">
              <ol className="flex flex-wrap gap-2" aria-label="Passos">
                {stepNames.map((n, i) => (
                  <li key={n}>
                    <button
                      type="button"
                      aria-current={step === i ? "step" : undefined}
                      className={`${btn} ${step === i ? "bg-[#17191F] text-white" : "bg-white text-[#555C69] border border-[#E1E5E9]"}`}
                      onClick={() => setStep(i)}
                    >
                      {i + 1}. {n}
                    </button>
                  </li>
                ))}
              </ol>
              {steps[step]}
              <div className="flex justify-between gap-2">
                <button type="button" className={secondary} disabled={step === 0} onClick={() => setStep(step - 1)}>Passo anterior</button>
                <button type="button" className={primary} disabled={step === 4} onClick={() => setStep(step + 1)}>Próximo passo</button>
              </div>
            </div>
          ) : variant === "b" ? (
            <div className="grid items-start gap-4 lg:grid-cols-2">
              <div className="grid gap-4">{onboarding}{importer}</div>
              <div className="grid gap-4 lg:sticky lg:top-4">{review}{preview}{publish}</div>
            </div>
          ) : (
            <ol className="grid gap-4" aria-label="Checklist">
              {steps.map((s, i) => (
                <li key={stepNames[i]} className="flex gap-3">
                  <span
                    aria-hidden
                    className={`mt-5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${checks[i] ? "bg-[#0B6FC2] text-white" : "bg-white text-[#555C69] border border-[#C9D2DA]"}`}
                  >
                    {checks[i] ? "✓" : i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="mb-1 text-sm font-bold">{checks[i] ? "Feito. " : "A fazer. "}{stepNames[i]}</p>
                    {s}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      <nav aria-label="Variantes do protótipo" className="fixed inset-x-0 bottom-0 z-10 border-t border-[#E1E5E9] bg-white/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2">
          <span className="hidden text-sm font-bold sm:block">Variante</span>
          <div className="flex flex-1 justify-center gap-2">
            {(["a", "b", "c"] as Variant[]).map((v) => (
              <a
                key={v}
                href={`?variant=${v}`}
                aria-current={variant === v ? "page" : undefined}
                className={`${btn} min-w-[72px] ${variant === v ? "bg-[#0B6FC2] text-white" : "border border-[#C9D2DA] bg-white"}`}
              >
                {v.toUpperCase()}
              </a>
            ))}
          </div>
          <span className="hidden text-xs text-[#555C69] sm:block">Protótipo #57</span>
        </div>
      </nav>
    </main>
  );
}
