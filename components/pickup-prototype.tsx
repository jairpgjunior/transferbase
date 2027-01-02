"use client";
// Protótipo descartável (issues #14 e #58). Fluxo completo de embarque:
// reserva com janela, hora exata na véspera, dia do embarque com GPS opcional,
// contato, chegada, embarque confirmado e disrupção com remarcação.
// Sem seed, sem Supabase, sem GPS real. Estado só no cliente.
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

type Variant = "a" | "b" | "c";
type Step = "reserva" | "vespera" | "dia" | "embarque" | "disrupcao" | "remarcado";

const ACCENT = "#0B6FC2";
const INK = "#17191F";
const MUTED = "#555C69";
const HAIR = "#E1E5E9";
const PALE = "#E6EEF4";
const MAPBG = "#E4ECEA";
const GREEN = "#178A4C";
const AMBER = "#B45309";

const btn =
  "tb-press inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-full px-6 text-[16px] font-bold transition disabled:cursor-not-allowed disabled:opacity-50";
const primary = `${btn} text-white`;
const ghost = `${btn} border bg-white`;
const chip =
  "inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border px-4 text-[15px] font-semibold";

function fmt(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h}h${String(m).padStart(2, "0")}`;
}

export function PickupPrototype({ locale }: { locale: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const raw = search.get("variant");
  const variant: Variant = raw === "b" || raw === "c" ? raw : "a";

  const [step, setStep] = useState<Step>("reserva");
  const [exact, setExact] = useState(7 * 60 + 40); // 7h40, zona Copacabana
  const [updated, setUpdated] = useState(false);
  const [gps, setGps] = useState(true);
  const [arrived, setArrived] = useState(false);
  const [contact, setContact] = useState<string | null>(null);
  const [newBoat, setNewBoat] = useState<string | null>(null);
  const [progress, setProgress] = useState(18);

  // Van simulada avança no mapa quando o GPS está ligado.
  useEffect(() => {
    if (step !== "dia" || !gps) return;
    const id = setInterval(() => setProgress((p) => Math.min(92, p + 4)), 1400);
    return () => clearInterval(id);
  }, [step, gps]);

  const eta = useMemo(() => Math.max(2, Math.round((100 - progress) / 9)), [progress]);

  function setVariant(v: Variant) {
    router.replace(`${pathname}?variant=${v}`, { scroll: false });
  }
  function operatorAdjust(delta: number) {
    setExact((t) => Math.max(6 * 60, Math.min(10 * 60, t + delta)));
    setUpdated(true);
  }
  function restart() {
    setStep("reserva"); setExact(7 * 60 + 40); setUpdated(false);
    setArrived(false); setContact(null); setNewBoat(null); setProgress(18);
  }

  const shared = {
    step, setStep, exact, updated, gps, setGps, arrived, setArrived,
    contact, setContact, newBoat, setNewBoat, progress, eta, operatorAdjust, restart,
  };

  return (
    <main lang={locale} className="mx-auto w-full max-w-6xl px-4 pb-40 pt-6 sm:px-6" style={{ color: INK }}>
      <header className="mb-5">
        <p className="text-[13px] font-bold uppercase tracking-wide" style={{ color: ACCENT }}>
          Protótipo. Embarque e acompanhamento
        </p>
        <h1 className="mt-1 text-[28px] font-semibold leading-tight sm:text-[36px]">
          Rio de Janeiro para Ilha Grande
        </h1>
        <p className="mt-1 text-[16px]" style={{ color: MUTED }}>
          Van e barco com a Vagalume Transfers. Reserva TB-2481, 2 viajantes, amanhã.
        </p>
      </header>

      {variant === "a" && <VariantA {...shared} />}
      {variant === "b" && <VariantB {...shared} />}
      {variant === "c" && <VariantC {...shared} />}

      <nav
        aria-label="Variantes do protótipo"
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-white/95 px-4 pb-[max(env(safe-area-inset-bottom),12px)] pt-3 backdrop-blur"
        style={{ borderColor: HAIR }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <span className="hidden text-[14px] font-semibold sm:block" style={{ color: MUTED }}>
            Variante
          </span>
          <div className="flex flex-1 gap-2 sm:flex-none" role="group" aria-label="Escolher variante">
            {(
              [
                ["a", "A. Cartão"],
                ["b", "B. Mapa"],
                ["c", "C. Conversa"],
              ] as [Variant, string][]
            ).map(([v, label]) => (
              <button
                key={v}
                type="button"
                aria-pressed={variant === v}
                onClick={() => setVariant(v)}
                className="tb-press min-h-[48px] flex-1 cursor-pointer rounded-full px-4 text-[15px] font-bold sm:flex-none"
                style={
                  variant === v
                    ? { background: INK, color: "#fff" }
                    : { background: PALE, color: INK }
                }
              >
                {label}
              </button>
            ))}
          </div>
          <button type="button" onClick={restart} className={chip} style={{ borderColor: HAIR, color: MUTED }}>
            Recomeçar
          </button>
        </div>
      </nav>
    </main>
  );
}

type S = {
  step: Step; setStep: (s: Step) => void; exact: number; updated: boolean;
  gps: boolean; setGps: (g: boolean) => void; arrived: boolean;
  setArrived: (a: boolean) => void; contact: string | null;
  setContact: (c: string | null) => void; newBoat: string | null;
  setNewBoat: (n: string | null) => void; progress: number; eta: number;
  operatorAdjust: (d: number) => void; restart: () => void;
};

const STEPS: { id: Step; label: string }[] = [
  { id: "reserva", label: "Reserva" },
  { id: "vespera", label: "Véspera" },
  { id: "dia", label: "Dia do embarque" },
  { id: "embarque", label: "Embarque" },
];

function Stepper({ step, horizontal }: { step: Step; horizontal?: boolean }) {
  const idx = step === "disrupcao" || step === "remarcado" ? 2 : STEPS.findIndex((s) => s.id === step);
  return (
    <ol className={horizontal ? "flex flex-wrap gap-2" : "space-y-3"} aria-label="Progresso">
      {STEPS.map((s, i) => (
        <li
          key={s.id}
          aria-current={i === idx ? "step" : undefined}
          className={
            horizontal
              ? "inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-[14px] font-bold"
              : "flex items-center gap-3 text-[16px] font-semibold"
          }
          style={
            horizontal
              ? i <= idx
                ? { background: PALE, color: ACCENT }
                : { background: "#fff", color: MUTED, border: `1px solid ${HAIR}` }
              : { color: i <= idx ? INK : MUTED }
          }
        >
          <span
            aria-hidden
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-white"
            style={{ background: i < idx ? GREEN : i === idx ? ACCENT : "#B9C0C9" }}
          >
            {i < idx ? "✓" : i + 1}
          </span>
          {s.label}
        </li>
      ))}
    </ol>
  );
}

function MapSim({ gps, progress, eta, tall }: { gps: boolean; progress: number; eta: number; tall?: boolean }) {
  const x = 40 + (progress / 100) * 320;
  const y = 150 - (progress / 100) * 80;
  return (
    <section aria-label="Mapa simulado" className="overflow-hidden rounded-[24px] border bg-white" style={{ borderColor: HAIR }}>
      <div className="relative" style={{ background: MAPBG, height: tall ? 320 : 220 }}>
        <svg viewBox="0 0 400 200" className="h-full w-full" role="img" aria-label={gps ? "Van a caminho do ponto de embarque" : "Mapa sem GPS ao vivo"}>
          <path d="M0 170 C120 150 260 120 400 60 L400 200 L0 200 Z" fill="#C9DCD4" />
          <path d="M40 150 C150 130 260 95 360 70" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
          <path d="M40 150 C150 130 260 95 360 70" fill="none" stroke={ACCENT} strokeWidth="3" strokeDasharray="7 6" className="tb-route-dash" />
          <circle cx="344" cy="72" r="13" fill={INK} />
          <text x="344" y="76" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="700">Você</text>
          {gps && (
            <g>
              <circle cx={x} cy={y} r="17" fill={ACCENT} opacity="0.22" />
              <circle cx={x} cy={y} r="12" fill={ACCENT} />
              <text x={x} y={y + 4} textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">Van</text>
            </g>
          )}
        </svg>
        <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-2 text-[13px] font-bold" style={{ color: gps ? GREEN : AMBER }}>
          {gps ? `GPS ligado. Chega em cerca de ${eta} min` : "GPS desligado. Sem posição ao vivo"}
        </span>
      </div>
      <p className="px-4 py-3 text-[15px]" style={{ color: MUTED }}>
        {gps
          ? "Posição simulada da van do motorista Rui, só durante o serviço e com o consentimento dele."
          : "Sem GPS, você acompanha pela hora confirmada e pelos avisos do motorista. Nada muda no seu embarque."}
      </p>
    </section>
  );
}

function GpsToggle({ gps, setGps }: { gps: boolean; setGps: (g: boolean) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="GPS ao vivo">
      <span className="text-[15px] font-bold">GPS ao vivo (opcional)</span>
      <button type="button" aria-pressed={gps} onClick={() => setGps(true)} className={chip}
        style={gps ? { background: ACCENT, color: "#fff", borderColor: ACCENT } : { borderColor: HAIR }}>
        Ligado
      </button>
      <button type="button" aria-pressed={!gps} onClick={() => setGps(false)} className={chip}
        style={!gps ? { background: INK, color: "#fff", borderColor: INK } : { borderColor: HAIR }}>
        Desligado
      </button>
    </div>
  );
}

function OperatorPanel({ s, compact }: { s: S; compact?: boolean }) {
  return (
    <section aria-label="Painel do operador simulado" className="rounded-[24px] border border-dashed bg-white p-4" style={{ borderColor: "#B9C0C9" }}>
      <p className="text-[13px] font-bold uppercase tracking-wide" style={{ color: MUTED }}>
        Simulação do operador
      </p>
      <p className="mt-1 text-[16px] font-semibold">
        {compact ? "Ajustar hora exata" : "Ajustar a hora exata do embarque"}
      </p>
      <p className="text-[15px]" style={{ color: MUTED }}>
        O viajante vê a atualização na hora, com aviso automático.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" className={chip} style={{ borderColor: HAIR }} onClick={() => s.operatorAdjust(-5)} aria-label="Adiantar 5 minutos">
          −5 min
        </button>
        <span className="min-w-[72px] text-center text-[20px] font-bold" aria-live="polite">{fmt(s.exact)}</span>
        <button type="button" className={chip} style={{ borderColor: HAIR }} onClick={() => s.operatorAdjust(5)} aria-label="Atrasar 5 minutos">
          +5 min
        </button>
        <button type="button" className={chip} style={{ borderColor: HAIR }} onClick={() => s.operatorAdjust(15)} aria-label="Atrasar 15 minutos">
          +15 min
        </button>
      </div>
    </section>
  );
}

function UpdatedBanner({ s }: { s: S }) {
  if (!s.updated) return null;
  return (
    <p role="status" className="rounded-[18px] px-4 py-3 text-[15px] font-semibold" style={{ background: "#FFF4E0", color: "#7A4A00" }}>
      Horário atualizado pelo operador. Novo embarque às {fmt(s.exact)}. Avisamos você por WhatsApp e e-mail.
    </p>
  );
}

function ContactRow({ s }: { s: S }) {
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={ghost} style={{ borderColor: HAIR }} onClick={() => s.setContact("Mensagem enviada ao motorista Rui. Ele responde quando parar com segurança.")}>
          Mensagem ao motorista
        </button>
        <button type="button" className={ghost} style={{ borderColor: HAIR }} onClick={() => s.setContact("Ligando para a Vagalume Transfers. Atendimento das 6h às 22h.")}>
          Ligar para o operador
        </button>
      </div>
      {s.contact && (
        <p role="status" className="mt-3 rounded-[18px] px-4 py-3 text-[15px] font-semibold" style={{ background: PALE, color: INK }}>
          {s.contact}
        </p>
      )}
    </div>
  );
}

function Timeline({ s }: { s: S }) {
  const items = [
    { t: fmt(s.exact), label: "Embarque na van", sub: "Hotel Atlântico, Copacabana. Motorista Rui, van branca placa TBX-2481.", done: s.step === "embarque" },
    { t: "9h10", label: "Chegada ao cais de Conceição de Jacareí", sub: "Troca da van para o barco com a equipe da Vagalume.", done: false },
    { t: "9h30", label: "Barco para a Vila do Abraão", sub: "Cerca de 50 min de travessia. Bagagem incluída.", done: false },
    { t: "10h20", label: "Chegada a Ilha Grande", sub: "Fim do transfer. Bom passeio.", done: false },
  ];
  return (
    <ol className="space-y-0" aria-label="Linha do tempo van e barco">
      {items.map((it, i) => (
        <li key={it.label} className="relative flex gap-4 pb-5 last:pb-0">
          {i < items.length - 1 && <span aria-hidden className="absolute left-[11px] top-7 h-[calc(100%-20px)] w-[2px]" style={{ background: HAIR }} />}
          <span aria-hidden className="z-10 mt-1 h-6 w-6 shrink-0 rounded-full border-4 border-white" style={{ background: it.done ? GREEN : i === 0 ? ACCENT : "#B9C0C9", boxShadow: `0 0 0 1px ${HAIR}` }} />
          <div>
            <p className="text-[16px] font-bold">{it.t}. {it.label}</p>
            <p className="text-[15px]" style={{ color: MUTED }}>{it.sub}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function EveMessage({ s }: { s: S }) {
  return (
    <div className="space-y-3">
      <article aria-label="Mensagem simulada de WhatsApp" className="max-w-[520px] rounded-[20px] rounded-tl-md p-4" style={{ background: "#E7F6EC" }}>
        <p className="text-[13px] font-bold" style={{ color: GREEN }}>WhatsApp. Vagalume Transfers, hoje às 18h02</p>
        <p className="mt-2 text-[16px] leading-relaxed">
          Olá, Ana. Seu embarque de amanhã está confirmado para as <strong>{fmt(s.exact)}</strong> no
          Hotel Atlântico, Copacabana. Reserva TB-2481, van e barco para Ilha Grande, 2 viajantes.
          O motorista pode atrasar um pouco, até cerca de 10 minutos. Fique pronta no saguão.
        </p>
      </article>
      <article aria-label="E-mail simulado" className="max-w-[520px] rounded-[20px] border bg-white p-4" style={{ borderColor: HAIR }}>
        <p className="text-[13px] font-bold" style={{ color: MUTED }}>E-mail. Mesmo aviso, com os detalhes</p>
        <p className="mt-2 text-[15px] leading-relaxed" style={{ color: MUTED }}>
          Hora exata definida pela sua zona de embarque. Leve documento com foto. Cancelamento grátis
          até 24h antes. Precisa mudar algo? Responda este e-mail.
        </p>
      </article>
    </div>
  );
}

function Disruption({ s }: { s: S }) {
  if (s.step === "remarcado") {
    return (
      <section className="rounded-[24px] border bg-white p-5" style={{ borderColor: HAIR }} aria-label="Remarcação confirmada">
        <p className="text-[22px] font-semibold" style={{ color: GREEN }}>Remarcação confirmada</p>
        <p className="mt-2 text-[16px]">
          Novo barco às <strong>{s.newBoat}</strong>, sem custo. A van busca você às {fmt(s.exact)} como
          combinado e a equipe ajusta o restante. Enviamos a confirmação por WhatsApp e e-mail.
        </p>
        <button type="button" className={`${primary} mt-4`} style={{ background: ACCENT }} onClick={() => s.setStep("dia")}>
          Voltar ao dia do embarque
        </button>
      </section>
    );
  }
  return (
    <section className="rounded-[24px] border bg-white p-5" style={{ borderColor: HAIR }} aria-label="Disrupção por mar agitado">
      <p className="text-[13px] font-bold uppercase tracking-wide" style={{ color: AMBER }}>Aviso importante</p>
      <h2 className="mt-1 text-[24px] font-semibold">Mar agitado. Barco das 9h30 suspenso</h2>
      <p className="mt-2 text-[16px]" style={{ color: MUTED }}>
        A Capitania suspendeu a travessia das 9h30. Escolha um novo horário de barco, sem custo, ou
        fale com o operador. Sua van continua às {fmt(s.exact)}.
      </p>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Novos horários de barco">
        {["11h00", "13h30", "15h00"].map((t) => (
          <button key={t} type="button" aria-pressed={s.newBoat === t} className={chip}
            style={s.newBoat === t ? { background: ACCENT, color: "#fff", borderColor: ACCENT } : { borderColor: HAIR }}
            onClick={() => s.setNewBoat(t)}>
            Barco das {t}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" disabled={!s.newBoat} className={primary} style={{ background: ACCENT }} onClick={() => s.setStep("remarcado")}>
          Confirmar remarcação
        </button>
        <button type="button" className={ghost} style={{ borderColor: HAIR }} onClick={() => s.setContact("Ligando para a Vagalume Transfers. Atendimento das 6h às 22h.")}>
          Falar com o operador
        </button>
      </div>
      {s.contact && <p role="status" className="mt-3 text-[15px] font-semibold">{s.contact}</p>}
    </section>
  );
}

function DayActions({ s }: { s: S }) {
  return (
    <div className="flex flex-wrap gap-2">
      {!s.arrived ? (
        <button type="button" className={primary} style={{ background: ACCENT }} onClick={() => s.setArrived(true)}>
          Cheguei ao ponto
        </button>
      ) : (
        <button type="button" className={primary} style={{ background: GREEN }} onClick={() => s.setStep("embarque")}>
          Confirmar embarque na van
        </button>
      )}
      <button type="button" className={ghost} style={{ borderColor: HAIR, color: AMBER }} onClick={() => s.setStep("disrupcao")}>
        Simular atraso maior ou mar agitado
      </button>
    </div>
  );
}

function Boarded({ s }: { s: S }) {
  return (
    <section className="rounded-[24px] border bg-white p-5" style={{ borderColor: HAIR }} aria-label="Embarque confirmado">
      <p className="text-[26px] font-semibold" style={{ color: GREEN }}>Embarque confirmado</p>
      <p className="mt-2 text-[16px]">
        Você está na van do Rui. Próxima parada, cais de Conceição de Jacareí às 9h10. Barco das 9h30
        para a Vila do Abraão.
      </p>
      <div className="mt-4"><Timeline s={s} /></div>
      <button type="button" className={`${ghost} mt-4`} style={{ borderColor: HAIR }} onClick={s.restart}>
        Recomeçar o protótipo
      </button>
    </section>
  );
}

/* Variante A. Cartão único com hora gigante e linha do tempo vertical. */
function VariantA(s: S) {
  return (
    <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
      <aside className="space-y-5">
        <section className="rounded-[24px] border bg-white p-5" style={{ borderColor: HAIR }}>
          <Stepper step={s.step} />
        </section>
        <OperatorPanel s={s} />
      </aside>
      <div className="space-y-5">
        <UpdatedBanner s={s} />
        {s.step === "reserva" && (
          <section className="rounded-[28px] border bg-white p-6" style={{ borderColor: HAIR }} aria-label="Reserva confirmada">
            <p className="text-[14px] font-bold" style={{ color: GREEN }}>Reserva confirmada. TB-2481</p>
            <p className="mt-3 text-[16px]" style={{ color: MUTED }}>Janela estimada de embarque</p>
            <p className="text-[52px] font-semibold leading-none">7h30 às 8h00</p>
            <p className="mt-3 max-w-[560px] text-[16px]" style={{ color: MUTED }}>
              A janela depende da ordem das paradas na sua zona. Na véspera, a Vagalume confirma a hora
              exata e a Transferbase envia para você automaticamente por WhatsApp e e-mail. Você não
              precisa perguntar nada.
            </p>
            <button type="button" className={`${primary} mt-5`} style={{ background: ACCENT }} onClick={() => s.setStep("vespera")}>
              Avançar para a véspera
            </button>
          </section>
        )}
        {s.step === "vespera" && (
          <section className="rounded-[28px] border bg-white p-6" style={{ borderColor: HAIR }} aria-label="Véspera do embarque">
            <p className="text-[16px]" style={{ color: MUTED }}>Hora exata de amanhã</p>
            <p className="text-[64px] font-semibold leading-none" aria-live="polite">{fmt(s.exact)}</p>
            <p className="mt-2 text-[16px] font-semibold">Hotel Atlântico, Copacabana. Fique pronta no saguão.</p>
            <p className="mt-1 text-[15px]" style={{ color: AMBER }}>
              O motorista pode atrasar um pouco, até cerca de 10 minutos.
            </p>
            <div className="mt-5"><EveMessage s={s} /></div>
            <button type="button" className={`${primary} mt-5`} style={{ background: ACCENT }} onClick={() => s.setStep("dia")}>
              Avançar para o dia do embarque
            </button>
          </section>
        )}
        {s.step === "dia" && (
          <>
            <section className="rounded-[28px] border bg-white p-6" style={{ borderColor: HAIR }} aria-label="Dia do embarque">
              <p className="text-[16px] font-bold" style={{ color: ACCENT }}>Motorista a caminho</p>
              <p className="mt-1 text-[40px] font-semibold leading-tight">Embarque às {fmt(s.exact)}</p>
              <p className="text-[15px]" style={{ color: AMBER }}>Pode atrasar um pouco, até cerca de 10 minutos.</p>
              {s.arrived && <p role="status" className="mt-2 text-[16px] font-bold" style={{ color: GREEN }}>Você marcou que chegou ao ponto. O Rui já sabe.</p>}
              <div className="mt-5"><Timeline s={s} /></div>
              <div className="mt-5 space-y-4">
                <GpsToggle gps={s.gps} setGps={s.setGps} />
                <ContactRow s={s} />
                <DayActions s={s} />
              </div>
            </section>
            <MapSim gps={s.gps} progress={s.progress} eta={s.eta} />
          </>
        )}
        {s.step === "embarque" && <Boarded s={s} />}
        {(s.step === "disrupcao" || s.step === "remarcado") && <Disruption s={s} />}
      </div>
    </div>
  );
}

/* Variante B. Mapa primeiro, passos horizontais, painel do operador embaixo. */
function VariantB(s: S) {
  return (
    <div className="space-y-5">
      <Stepper step={s.step} horizontal />
      <UpdatedBanner s={s} />
      {s.step === "reserva" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <MapSim gps={false} progress={0} eta={0} tall />
          <section className="rounded-[28px] border bg-white p-6" style={{ borderColor: HAIR }} aria-label="Reserva confirmada">
            <p className="text-[14px] font-bold" style={{ color: GREEN }}>Reserva confirmada. TB-2481</p>
            <h2 className="mt-2 text-[30px] font-semibold leading-tight">Embarque entre 7h30 e 8h00</h2>
            <p className="mt-2 text-[16px]" style={{ color: MUTED }}>
              Sua zona é Copacabana. Na véspera você recebe a hora exata automaticamente, sem precisar
              mandar mensagem para ninguém.
            </p>
            <ul className="mt-4 space-y-2 text-[16px] font-semibold">
              <li>Van das 7h30 às 8h00. Hotel Atlântico</li>
              <li>Barco das 9h30. Conceição de Jacareí</li>
              <li>Chegada a Ilha Grande por volta das 10h20</li>
            </ul>
            <button type="button" className={`${primary} mt-5`} style={{ background: ACCENT }} onClick={() => s.setStep("vespera")}>
              Avançar para a véspera
            </button>
          </section>
        </div>
      )}
      {s.step === "vespera" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="rounded-[28px] p-6 text-white" style={{ background: INK }} aria-label="Hora exata confirmada">
            <p className="text-[15px] font-bold uppercase tracking-wide" style={{ color: "#9CC8EA" }}>Amanhã, hora exata</p>
            <p className="mt-2 text-[72px] font-semibold leading-none" aria-live="polite">{fmt(s.exact)}</p>
            <p className="mt-3 text-[17px]">Hotel Atlântico, Copacabana.</p>
            <p className="mt-1 text-[15px]" style={{ color: "#F5C97B" }}>O motorista pode atrasar um pouco, até cerca de 10 minutos.</p>
            <button type="button" className={`${primary} mt-6`} style={{ background: ACCENT }} onClick={() => s.setStep("dia")}>
              Avançar para o dia do embarque
            </button>
          </section>
          <EveMessage s={s} />
        </div>
      )}
      {s.step === "dia" && (
        <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
          <div className="space-y-4">
            <MapSim gps={s.gps} progress={s.progress} eta={s.eta} tall />
            <GpsToggle gps={s.gps} setGps={s.setGps} />
          </div>
          <section className="rounded-[28px] border bg-white p-6" style={{ borderColor: HAIR }} aria-label="Dia do embarque">
            <p className="text-[16px] font-bold" style={{ color: ACCENT }}>Motorista a caminho</p>
            <p className="mt-1 text-[34px] font-semibold leading-tight">Embarque às {fmt(s.exact)}</p>
            <p className="text-[15px]" style={{ color: AMBER }}>Pode atrasar um pouco, até cerca de 10 minutos.</p>
            {s.arrived && <p role="status" className="mt-2 text-[16px] font-bold" style={{ color: GREEN }}>Você marcou que chegou ao ponto. O Rui já sabe.</p>}
            <div className="mt-5"><Timeline s={s} /></div>
            <div className="mt-5 space-y-4">
              <ContactRow s={s} />
              <DayActions s={s} />
            </div>
          </section>
        </div>
      )}
      {s.step === "embarque" && <Boarded s={s} />}
      {(s.step === "disrupcao" || s.step === "remarcado") && <Disruption s={s} />}
      <OperatorPanel s={s} compact />
    </div>
  );
}

/* Variante C. Conversa guiada, ações como respostas rápidas. */
function Bubble({ children, mine, label }: { children: React.ReactNode; mine?: boolean; label?: string }) {
  return (
    <div className={mine ? "flex justify-end" : "flex justify-start"}>
      <div
        className="max-w-[86%] rounded-[20px] p-4 text-[16px] leading-relaxed sm:max-w-[620px]"
        style={
          mine
            ? { background: ACCENT, color: "#fff", borderBottomRightRadius: 6 }
            : { background: "#fff", border: `1px solid ${HAIR}`, borderBottomLeftRadius: 6 }
        }
      >
        {label && <p className="mb-1 text-[13px] font-bold" style={{ color: mine ? "#CDE6F7" : GREEN }}>{label}</p>}
        {children}
      </div>
    </div>
  );
}

function VariantC(s: S) {
  const quick = (label: string, fn: () => void, solid?: boolean) => (
    <button key={label} type="button" onClick={fn} className={chip}
      style={solid ? { background: ACCENT, color: "#fff", borderColor: ACCENT } : { borderColor: ACCENT, color: ACCENT, background: "#fff" }}>
      {label}
    </button>
  );
  return (
    <div className="mx-auto max-w-[760px] space-y-4">
      <Stepper step={s.step} horizontal />
      <UpdatedBanner s={s} />
      <Bubble label="Vagalume Transfers">
        Reserva TB-2481 confirmada. Amanhã, van e barco do Rio para Ilha Grande, 2 viajantes.
        Seu embarque fica entre <strong>7h30 e 8h00</strong> no Hotel Atlântico, Copacabana.
        Na véspera mandamos a hora exata por aqui e por e-mail.
      </Bubble>
      {s.step === "reserva" && (
        <div className="flex flex-wrap gap-2" aria-label="Respostas rápidas">
          {quick("Entendi, aguardo a hora exata", () => s.setStep("vespera"), true)}
        </div>
      )}
      {s.step !== "reserva" && (
        <>
          <Bubble mine>Entendi, aguardo a hora exata</Bubble>
          <Bubble label="Vagalume Transfers. Hoje às 18h02">
            Hora exata de amanhã: <strong>{fmt(s.exact)}</strong> no Hotel Atlântico.
            O motorista pode atrasar um pouco, até cerca de 10 minutos. Fique pronta no saguão.
            O mesmo aviso foi para o seu e-mail.
          </Bubble>
        </>
      )}
      {s.step === "vespera" && (
        <div className="flex flex-wrap gap-2" aria-label="Respostas rápidas">
          {quick("Perfeito, até amanhã", () => s.setStep("dia"), true)}
        </div>
      )}
      {(s.step === "dia" || s.step === "embarque" || s.step === "disrupcao" || s.step === "remarcado") && (
        <>
          <Bubble label="Motorista Rui. Hoje às 7h12">
            Bom dia, Ana. Estou a caminho. Embarque às {fmt(s.exact)} no Hotel Atlântico.
            Pode atrasar um pouco, até cerca de 10 minutos. Depois seguimos para o cais e o barco das 9h30.
          </Bubble>
          <MapSim gps={s.gps} progress={s.progress} eta={s.eta} />
          <GpsToggle gps={s.gps} setGps={s.setGps} />
        </>
      )}
      {s.step === "dia" && (
        <>
          {s.arrived && <Bubble mine>Cheguei ao ponto</Bubble>}
          {s.arrived && <Bubble label="Motorista Rui">Recebido. Já estou chegando aí.</Bubble>}
          <div className="flex flex-wrap gap-2" aria-label="Respostas rápidas">
            {!s.arrived && quick("Cheguei ao ponto", () => s.setArrived(true), true)}
            {s.arrived && quick("Confirmar embarque na van", () => s.setStep("embarque"), true)}
            {quick("Mensagem ao motorista", () => s.setContact("Mensagem enviada ao motorista Rui. Ele responde quando parar com segurança."))}
            {quick("Ligar para o operador", () => s.setContact("Ligando para a Vagalume Transfers. Atendimento das 6h às 22h."))}
            {quick("Simular mar agitado", () => s.setStep("disrupcao"))}
          </div>
          {s.contact && <p role="status" className="text-[15px] font-semibold">{s.contact}</p>}
          <section className="rounded-[24px] border bg-white p-5" style={{ borderColor: HAIR }} aria-label="Linha do tempo van e barco">
            <Timeline s={s} />
          </section>
        </>
      )}
      {s.step === "embarque" && (
        <>
          <Bubble mine>Confirmar embarque na van</Bubble>
          <Boarded s={s} />
        </>
      )}
      {(s.step === "disrupcao" || s.step === "remarcado") && <Disruption s={s} />}
      <OperatorPanel s={s} compact />
    </div>
  );
}
