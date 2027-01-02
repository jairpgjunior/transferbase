"use client";
import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Logo } from "@/components/logo";

// Protótipo descartável (issues #10, #12, #49). Fixture Rio para Ilha Grande.
// Nada de Supabase, nada de seed. Estado só no cliente para Jair escolher A, B ou C.

type Variant = "a" | "b" | "c";
type Screen = "book" | "confirmed" | "manage" | "waitlist" | "claim" | "account" | "linkError";
type WindowKey = "mais48" | "24a48" | "2a24" | "menos2";

const DEPARTURES = [
  { id: "0730", time: "07:30", label: "Van e barco", price: 185, seats: 4 },
  { id: "1000", time: "10:00", label: "Van e barco", price: 185, seats: 0 },
  { id: "1330", time: "13:30", label: "Van e barco", price: 195, seats: 2 },
] as const;
const PICKUPS = ["Aeroporto Galeão", "Copacabana. Hotel Windsor", "Barra da Tijuca. Terminal Alvorada"] as const;
const WINDOWS: { key: WindowKey; label: string; change: string; refund: number }[] = [
  { key: "mais48", label: "Faltam mais de 48h", change: "Alteração grátis.", refund: 100 },
  { key: "24a48", label: "Faltam 24h a 48h", change: "Alteração grátis até 24h antes.", refund: 70 },
  { key: "2a24", label: "Faltam 2h a 24h", change: "Alteração com taxa de R$ 25.", refund: 50 },
  { key: "menos2", label: "Faltam menos de 2h", change: "Sem alteração a menos de 2h da saída.", refund: 0 },
];
const TOKEN = "tok_demo_7f3a";
const btn = "inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full px-5 py-2 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50";
const primary = `${btn} bg-[#0B6FC2] text-white`;
const ghost = `${btn} border border-[#C9D2DB] bg-white text-[#17191F]`;
const card = "rounded-3xl border border-[#E1E5E9] bg-white p-5 shadow-sm";
const input = "min-h-11 w-full rounded-2xl border border-[#8A919D] bg-white px-4 py-2 text-base";

export function GuestBookingPrototype() {
  const router = useRouter();
  const params = useSearchParams();
  const variant: Variant = (["a", "b", "c"].includes(params.get("variant") ?? "") ? params.get("variant") : "a") as Variant;
  const [screen, setScreen] = useState<Screen>("book");
  const [step, setStep] = useState(1);
  const [dep, setDep] = useState<string>("0730");
  const [pickup, setPickup] = useState<string>(PICKUPS[1]);
  const [name, setName] = useState("Maria Silva");
  const [email, setEmail] = useState("maria@exemplo.com.br");
  const [guests, setGuests] = useState(2);
  const [copied, setCopied] = useState("");
  const [notice, setNotice] = useState("");
  const [win, setWin] = useState<WindowKey>("mais48");
  const [newDep, setNewDep] = useState("1330");
  const [newPickup, setNewPickup] = useState<string>(PICKUPS[0]);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [waitJoined, setWaitJoined] = useState(false);
  const [spot, setSpot] = useState<"none" | "open" | "accepted" | "expired">("none");
  const [claimed, setClaimed] = useState(false);
  const [linkKind, setLinkKind] = useState<"expirado" | "invalido">("expirado");

  const departure = DEPARTURES.find((d) => d.id === dep) ?? DEPARTURES[0];
  const total = departure.price * guests;
  const policy = WINDOWS.find((w) => w.key === win) ?? WINDOWS[0];
  const manageLink = useMemo(
    () => `https://exemplo.transferbase.app/gerir?token=${TOKEN}`,
    [],
  );

  function setVariant(v: Variant) {
    router.replace(`?variant=${v}`, { scroll: false });
  }
  async function copyLink() {
    try { await navigator.clipboard.writeText(manageLink); } catch { /* protótipo */ }
    setCopied("Link copiado.");
  }
  function book() {
    if (departure.seats === 0) { setScreen("waitlist"); return; }
    setCancelled(false); setScreen("confirmed");
    setNotice(`E-mail simulado enviado para ${email} com o link de gestão.`);
  }
  function joinWaitlist() { setWaitJoined(true); setNotice("Você entrou na lista de espera das 10:00. Avisamos se abrir vaga."); }
  function openManage(kind: "ok" | "expirado" | "invalido") {
    if (kind === "ok") { setScreen("manage"); setNotice("Gestão aberta pelo link do e-mail. Token válido."); }
    else { setLinkKind(kind); setScreen("linkError"); }
  }

  const policyBox = (
    <section aria-label="Política de alteração e cancelamento" className="rounded-2xl bg-[#E6EEF4] p-4 text-sm leading-6">
      <h3 className="font-bold">Política clara, antes de pagar</h3>
      <ul className="mt-1 list-disc pl-5">
        <li>Alterar horário ou ponto de embarque. Grátis até 24h antes. Taxa de R$ 25 entre 2h e 24h. Sem alteração a menos de 2h.</li>
        <li>Cancelar. Reembolso de 100% com mais de 48h. 70% entre 24h e 48h. 50% entre 2h e 24h. Sem reembolso a menos de 2h.</li>
      </ul>
      <label className="mt-3 block font-semibold" htmlFor="win">Simular tempo até a saída</label>
      <select id="win" className={`${input} mt-1 cursor-pointer`} value={win} onChange={(e) => setWin(e.target.value as WindowKey)}>
        {WINDOWS.map((w) => <option key={w.key} value={w.key}>{w.label}</option>)}
      </select>
      <p className="mt-2" role="status">{policy.change} Cancelar agora devolve {policy.refund}% de R$ {total}.</p>
    </section>
  );

  const departurePicker = (
    <fieldset>
      <legend className="font-bold">Horário. Rio de Janeiro para Ilha Grande</legend>
      <div className="mt-3 grid gap-3">
        {DEPARTURES.map((d) => (
          <label key={d.id} className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 ${dep === d.id ? "border-[#0B6FC2] bg-[#E6EEF4]" : "border-[#E1E5E9] bg-white"}`}>
            <span className="flex items-center gap-3">
              <input type="radio" name="dep" className="h-5 w-5 cursor-pointer" checked={dep === d.id} onChange={() => setDep(d.id)} />
              <span><strong className="text-lg">{d.time}</strong><span className="block text-sm text-[#555C69]">{d.label}. {d.seats > 0 ? `${d.seats} lugares livres` : "Lotado. Lista de espera"}</span></span>
            </span>
            <strong>R$ {d.price}</strong>
          </label>
        ))}
      </div>
    </fieldset>
  );

  const guestForm = (
    <div className="grid gap-4">
      <div>
        <label className="font-bold" htmlFor="pickup">Ponto de embarque</label>
        <select id="pickup" className={`${input} mt-1 cursor-pointer`} value={pickup} onChange={(e) => setPickup(e.target.value)}>
          {PICKUPS.map((p) => <option key={p}>{p}</option>)}
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="font-bold" htmlFor="name">Nome</label><input id="name" className={`${input} mt-1`} value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div><label className="font-bold" htmlFor="email">E-mail para o link de gestão</label><input id="email" type="email" className={`${input} mt-1`} value={email} onChange={(e) => setEmail(e.target.value)} /></div>
      </div>
      <div className="flex items-center gap-3">
        <span className="font-bold" id="guests-label">Passageiros</span>
        <button type="button" aria-label="Menos passageiros" className={ghost} onClick={() => setGuests(Math.max(1, guests - 1))}>−</button>
        <output aria-labelledby="guests-label" className="min-w-6 text-center font-bold">{guests}</output>
        <button type="button" aria-label="Mais passageiros" className={ghost} onClick={() => setGuests(Math.min(8, guests + 1))}>+</button>
      </div>
      <p className="text-sm text-[#555C69]">Reservar como convidado. Sem criar conta. Você recebe um link seguro por e-mail para alterar ou cancelar.</p>
    </div>
  );

  const summary = (
    <aside aria-label="Resumo" className={card}>
      <h2 className="text-lg font-bold">Rio de Janeiro para Ilha Grande</h2>
      <p className="mt-2 text-sm leading-6 text-[#555C69]">Sábado, 10 de janeiro. Saída {departure.time}. {pickup}. {guests} passageiro(s). Van e barco, janela de embarque de 15 minutos.</p>
      <p className="mt-3 flex justify-between border-t border-[#E1E5E9] pt-3"><span>Total</span><strong className="text-xl">R$ {total}</strong></p>
    </aside>
  );

  const bookScreen = variant === "a" ? (
    <div className="grid gap-5">
      <ol className="flex flex-wrap gap-2" aria-label="Etapas">
        {["1. Horário", "2. Seus dados", "3. Confirmar"].map((s, i) => (
          <li key={s} aria-current={step === i + 1 ? "step" : undefined} className={`rounded-full px-4 py-2 text-sm font-bold ${step === i + 1 ? "bg-[#17191F] text-white" : "bg-white text-[#555C69]"}`}>{s}</li>
        ))}
      </ol>
      <section className={card}>
        {step === 1 && departurePicker}
        {step === 2 && guestForm}
        {step === 3 && <div className="grid gap-4">{summary}{policyBox}</div>}
        <div className="mt-5 flex flex-wrap gap-3">
          {step > 1 && <button type="button" className={ghost} onClick={() => setStep(step - 1)}>Voltar</button>}
          {step < 3 && <button type="button" className={primary} onClick={() => setStep(step + 1)}>Continuar</button>}
          {step === 3 && <button type="button" className={primary} onClick={book}>{departure.seats === 0 ? "Entrar na lista de espera" : `Confirmar reserva. R$ ${total}`}</button>}
        </div>
      </section>
    </div>
  ) : variant === "b" ? (
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_340px]">
      <div className="grid gap-5">
        <section className={card}>{departurePicker}</section>
        <section className={card}>{guestForm}</section>
        {policyBox}
        <button type="button" className={`${primary} w-full sm:w-auto`} onClick={book}>{departure.seats === 0 ? "Horário lotado. Entrar na lista de espera" : `Confirmar reserva. R$ ${total}`}</button>
      </div>
      <div className="lg:sticky lg:top-6">{summary}</div>
    </div>
  ) : (
    <div className="mx-auto grid max-w-2xl gap-4">
      {[
        ["Operador", "Olá. Para Ilha Grande temos três saídas no sábado. Qual horário serve para você?"],
      ].map(([who, text]) => (
        <div key={text} className="max-w-[92%] rounded-3xl rounded-bl-md bg-white p-4 shadow-sm"><p className="text-xs font-bold text-[#0B6FC2]">{who}</p><p className="mt-1 leading-6">{text}</p></div>
      ))}
      <section className={card}>{departurePicker}</section>
      <div className="ml-auto max-w-[92%] rounded-3xl rounded-br-md bg-[#0B6FC2] p-4 text-white shadow-sm"><p className="leading-6">Escolhi {departure.time}, embarque em {pickup}, {guests} passageiro(s).</p></div>
      <section className={card}>{guestForm}</section>
      {policyBox}
      <button type="button" className={`${primary} w-full`} onClick={book}>{departure.seats === 0 ? "Entrar na lista de espera" : `Confirmar reserva. R$ ${total}`}</button>
    </div>
  );

  const confirmedScreen = (
    <section className={`${card} grid gap-4`}>
      <p className="text-sm font-bold text-[#0B6FC2]">Reserva confirmada como convidado</p>
      <h2 className="text-2xl font-bold">Tudo certo, {name.split(" ")[0]}.</h2>
      <p className="leading-6">Rio de Janeiro para Ilha Grande. Sábado, saída {departure.time}. Embarque em {pickup}. Total R$ {total}. Código TB-4821.</p>
      <div className="rounded-2xl bg-[#F2F4F5] p-4">
        <h3 className="font-bold">E-mail simulado</h3>
        <p className="mt-1 text-sm leading-6">Enviamos para {email} o link seguro de gestão. Guarde este link. Ele permite alterar horário e ponto de embarque, ou cancelar, sem conta.</p>
        <p className="mt-2 break-all rounded-xl bg-white p-3 text-sm">{manageLink}</p>
        <div className="mt-3 flex flex-wrap gap-3">
          <button type="button" className={ghost} onClick={copyLink}>Copiar link de gestão</button>
          <button type="button" className={primary} onClick={() => openManage("ok")}>Abrir gestão pelo link</button>
        </div>
        {copied && <p role="status" className="mt-2 font-semibold text-[#0B6FC2]">{copied}</p>}
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="button" className={ghost} onClick={() => setScreen("claim")}>Criar conta e guardar esta reserva</button>
        <button type="button" className={ghost} onClick={() => { setDep("1000"); setScreen("waitlist"); }}>Ver horário lotado e lista de espera</button>
      </div>
    </section>
  );

  const manageScreen = (
    <section className={`${card} grid gap-5`}>
      <div>
        <p className="text-sm font-bold text-[#0B6FC2]">Gestão pelo link do e-mail</p>
        <h2 className="mt-1 text-2xl font-bold">Sua reserva TB-4821</h2>
        <p className="mt-1 leading-6 text-[#555C69]">Saída atual {departure.time}. Embarque em {pickup}. {guests} passageiro(s). Total R$ {total}.</p>
      </div>
      {cancelled ? (
        <div className="rounded-2xl bg-[#E6EEF4] p-4" role="status">
          <h3 className="font-bold">Reserva cancelada.</h3>
          <p className="mt-1 leading-6">Reembolso de {policy.refund}% de R$ {total}, ou seja R$ {Math.round(total * policy.refund / 100)}, para o meio de pagamento original em até 7 dias úteis. E-mail simulado de confirmação enviado.</p>
          <button type="button" className={`${primary} mt-3`} onClick={() => { setCancelled(false); setScreen("book"); setStep(1); }}>Fazer nova reserva</button>
        </div>
      ) : (
        <>
          {policyBox}
          <fieldset disabled={win === "menos2"} className="grid gap-4 disabled:opacity-60">
            <legend className="font-bold">Alterar horário e ponto de embarque</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="font-bold" htmlFor="newDep">Novo horário</label>
                <select id="newDep" className={`${input} mt-1 cursor-pointer`} value={newDep} onChange={(e) => setNewDep(e.target.value)}>
                  {DEPARTURES.filter((d) => d.seats > 0).map((d) => <option key={d.id} value={d.id}>{d.time}. R$ {d.price} por pessoa</option>)}
                </select>
              </div>
              <div>
                <label className="font-bold" htmlFor="newPickup">Novo ponto de embarque</label>
                <select id="newPickup" className={`${input} mt-1 cursor-pointer`} value={newPickup} onChange={(e) => setNewPickup(e.target.value)}>
                  {PICKUPS.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <button type="button" className={`${primary} justify-self-start`} onClick={() => {
              setDep(newDep); setPickup(newPickup);
              setNotice(win === "2a24" ? "Reserva alterada. Taxa de R$ 25 cobrada. Novo e-mail simulado enviado." : "Reserva alterada sem taxa. Novo e-mail simulado enviado.");
            }}>Salvar alteração</button>
          </fieldset>
          {win === "menos2" && <p role="status" className="font-semibold">A menos de 2h da saída não dá para alterar. Fale com o operador pelo telefone do e-mail.</p>}
          <div className="border-t border-[#E1E5E9] pt-4">
            {!confirmCancel ? (
              <button type="button" className={ghost} onClick={() => setConfirmCancel(true)}>Cancelar reserva</button>
            ) : (
              <div className="grid gap-3 rounded-2xl bg-[#FFF4E5] p-4">
                <p className="leading-6"><strong>Confirmar cancelamento?</strong> {policy.label}. Reembolso de {policy.refund}%, ou seja R$ {Math.round(total * policy.refund / 100)}.</p>
                <div className="flex flex-wrap gap-3">
                  <button type="button" className={primary} onClick={() => { setCancelled(true); setConfirmCancel(false); }}>Sim, cancelar e reembolsar {policy.refund}%</button>
                  <button type="button" className={ghost} onClick={() => setConfirmCancel(false)}>Manter reserva</button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="button" className={ghost} onClick={() => setScreen("claim")}>Guardar na minha conta</button>
        <button type="button" className={ghost} onClick={() => openManage("expirado")}>Simular link expirado</button>
        <button type="button" className={ghost} onClick={() => openManage("invalido")}>Simular link inválido</button>
      </div>
    </section>
  );

  const waitlistScreen = (
    <section className={`${card} grid gap-4`}>
      <p className="text-sm font-bold text-[#0B6FC2]">Horário lotado</p>
      <h2 className="text-2xl font-bold">Lista de espera. Saída das 10:00</h2>
      <p className="leading-6">Rio de Janeiro para Ilha Grande. Se abrir vaga, avisamos por e-mail e você tem 30 minutos para aceitar. Sem cobrança para entrar na fila.</p>
      {!waitJoined ? (
        <button type="button" className={`${primary} justify-self-start`} onClick={joinWaitlist}>Entrar na lista de espera</button>
      ) : (
        <>
          <p role="status" className="rounded-2xl bg-[#E6EEF4] p-4 font-semibold">Você é a pessoa número 2 da fila das 10:00, para {guests} passageiro(s).</p>
          {spot === "none" && <button type="button" className={`${ghost} justify-self-start`} onClick={() => { setSpot("open"); setNotice("Vaga aberta simulada. E-mail enviado. Você tem 30 minutos para aceitar."); }}>Simular vaga abrindo</button>}
          {spot === "open" && (
            <div className="grid gap-3 rounded-2xl bg-[#EAF6EC] p-4">
              <p className="font-bold">Abriu vaga nas 10:00.</p>
              <p>Aceite em até 30 minutos. Depois disso a vaga passa para a próxima pessoa.</p>
              <div className="flex flex-wrap gap-3">
                <button type="button" className={primary} onClick={() => { setSpot("accepted"); setDep("1000"); setScreen("confirmed"); setNotice("Vaga aceita. Reserva das 10:00 confirmada e link de gestão enviado por e-mail simulado."); }}>Aceitar vaga das 10:00</button>
                <button type="button" className={ghost} onClick={() => { setSpot("expired"); setNotice("O prazo de 30 minutos acabou na simulação. A vaga foi para a próxima pessoa."); }}>Simular prazo vencido</button>
              </div>
            </div>
          )}
          {spot === "expired" && (
            <div className="grid gap-3" role="status">
              <p className="rounded-2xl bg-[#FFF4E5] p-4 font-semibold">Prazo vencido. Você continua na lista de espera se abrir outra vaga.</p>
              <button type="button" className={`${ghost} justify-self-start`} onClick={() => setSpot("open")}>Simular nova vaga</button>
            </div>
          )}
          {spot === "accepted" && <p role="status" className="font-semibold">Vaga aceita e convertida em reserva.</p>}
        </>
      )}
      <div className="flex flex-wrap gap-3">
        <button type="button" className={ghost} onClick={() => { setScreen("book"); setStep(1); }}>Escolher outro horário</button>
        <button type="button" className={ghost} onClick={() => setScreen("claim")}>Guardar lista de espera na conta</button>
      </div>
    </section>
  );

  const claimScreen = (
    <section className={`${card} grid gap-4`}>
      <p className="text-sm font-bold text-[#0B6FC2]">Depois da reserva</p>
      <h2 className="text-2xl font-bold">Guardar na sua conta</h2>
      <p className="leading-6">Entre com o mesmo e-mail da reserva para ligar a reserva e a lista de espera à sua conta. A ligação é feita pelo identificador da conta autenticada, nunca só pelo e-mail digitado. O e-mail fica como registro do momento da reserva.</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" className={primary} onClick={() => { setClaimed(true); setScreen("account"); setNotice("Conta ligada. Reserva e lista de espera agora aparecem em Minhas reservas."); }}>Entrar com Google e ligar reserva</button>
        <button type="button" className={ghost} onClick={() => { setClaimed(true); setScreen("account"); setNotice("Link de entrada simulado enviado. Conta ligada após o clique no e-mail."); }}>Receber link por e-mail e ligar</button>
      </div>
      <button type="button" className={`${ghost} justify-self-start`} onClick={() => setScreen("confirmed")}>Agora não. Continuar como convidado</button>
    </section>
  );

  const accountScreen = (
    <section className="grid gap-5">
      <div className={card}>
        <p className="text-sm font-bold text-[#0B6FC2]">Minha conta</p>
        <h2 className="mt-1 text-2xl font-bold">Minhas reservas</h2>
        <article className="mt-4 rounded-2xl border border-[#E1E5E9] p-4">
          <p className="font-bold">Rio de Janeiro para Ilha Grande. TB-4821</p>
          <p className="mt-1 text-sm leading-6 text-[#555C69]">Sábado, saída {departure.time}. Embarque em {pickup}. {cancelled ? "Cancelada." : "Confirmada."} Ligada à sua conta{claimed ? " após o login" : ""}.</p>
          {!cancelled && <button type="button" className={`${primary} mt-3`} onClick={() => setScreen("manage")}>Gerenciar reserva</button>}
        </article>
      </div>
      <div className={card}>
        <h2 className="text-xl font-bold">Minhas listas de espera</h2>
        {waitJoined || spot === "accepted" ? (
          <article className="mt-3 rounded-2xl border border-[#E1E5E9] p-4">
            <p className="font-bold">Saída das 10:00. Rio de Janeiro para Ilha Grande</p>
            <p className="mt-1 text-sm text-[#555C69]">{spot === "accepted" ? "Vaga aceita e convertida em reserva." : spot === "expired" ? "Prazo da última vaga vencido. Você segue na fila." : "Na fila, posição 2. Avisamos se abrir vaga."}</p>
            <button type="button" className={`${ghost} mt-3`} onClick={() => setScreen("waitlist")}>Ver lista de espera</button>
          </article>
        ) : (
          <p className="mt-2 text-[#555C69]">Nenhuma lista de espera nesta conta ainda.</p>
        )}
      </div>
    </section>
  );

  const linkErrorScreen = (
    <section className={`${card} grid gap-4`}>
      <p className="text-sm font-bold text-[#B45309]">{linkKind === "expirado" ? "Link expirado" : "Link inválido"}</p>
      <h2 className="text-2xl font-bold">{linkKind === "expirado" ? "Este link de gestão venceu." : "Não reconhecemos este link."}</h2>
      <p className="leading-6">{linkKind === "expirado"
        ? "Por segurança, links de gestão valem por tempo limitado. Peça um link novo para o e-mail da reserva, ou entre na sua conta para ver Minhas reservas."
        : "Confira se copiou o link inteiro do e-mail. Se o problema continuar, peça um link novo ou entre na sua conta."}</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" className={primary} onClick={() => setNotice(`Link novo simulado enviado para ${email}.`)}>Enviar link novo por e-mail</button>
        <button type="button" className={ghost} onClick={() => setScreen("claim")}>Entrar na conta</button>
        <button type="button" className={ghost} onClick={() => openManage("ok")}>Voltar com link válido</button>
      </div>
    </section>
  );

  const screens: Record<Screen, React.ReactNode> = {
    book: bookScreen, confirmed: confirmedScreen, manage: manageScreen,
    waitlist: waitlistScreen, claim: claimScreen, account: accountScreen, linkError: linkErrorScreen,
  };
  const variantName = variant === "a" ? "A. Etapas guiadas" : variant === "b" ? "B. Página única com resumo" : "C. Linha do tempo";

  return (
    <main className="min-h-screen bg-[#F2F4F5] pb-44 sm:pb-32 text-[#17191F]">
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Logo />
          <p className="rounded-full bg-white px-4 py-2 text-sm font-bold">Protótipo. {variantName}</p>
        </header>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl">Reservar sem conta. Gerenciar pelo link do e-mail.</h1>
        <p className="mt-2 max-w-2xl leading-6 text-[#555C69]">Exemplo Rio de Janeiro para Ilha Grande. Fluxo completo clicável para validação. Nada é cobrado e nenhum e-mail real é enviado.</p>
        <nav aria-label="Fluxo do protótipo" className="mt-5 flex flex-wrap gap-2">
          {([["book", "1. Reservar"], ["confirmed", "2. Confirmação"], ["manage", "3. Gerenciar"], ["waitlist", "4. Lista de espera"], ["claim", "5. Guardar na conta"], ["account", "6. Minhas reservas"]] as [Screen, string][]).map(([s, label]) => (
            <button key={s} type="button" aria-current={screen === s ? "page" : undefined} className={`${btn} ${screen === s ? "bg-[#17191F] text-white" : "bg-white text-[#17191F] border border-[#E1E5E9]"}`} onClick={() => setScreen(s)}>{label}</button>
          ))}
        </nav>
        {notice && <p role="status" className="mt-4 rounded-2xl bg-[#E6EEF4] p-4 font-semibold leading-6">{notice}</p>}
        <div className="mt-5">{screens[screen]}</div>
      </div>
      <nav aria-label="Variantes do protótipo" className="fixed inset-x-0 bottom-0 z-10 border-t border-[#E1E5E9] bg-white/95 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-2">
          <span className="text-sm font-bold">Variante</span>
          {(["a", "b", "c"] as Variant[]).map((v) => (
            <button key={v} type="button" aria-pressed={variant === v} className={`${btn} ${variant === v ? "bg-[#0B6FC2] text-white" : "bg-[#F2F4F5] text-[#17191F]"}`} onClick={() => setVariant(v)}>
              {v.toUpperCase()}{v === "a" ? ". Etapas" : v === "b" ? ". Página única" : ". Linha do tempo"}
            </button>
          ))}
        </div>
      </nav>
    </main>
  );
}
