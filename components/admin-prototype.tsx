"use client";
import { useEffect, useMemo, useState } from "react";
import { Logo } from "@/components/logo";

/**
 * Protótipo F. Admin operação e capacidade (#36) + payment links (#30).
 * Pedido explícito do Jair na fila de 2 Jan 2027. Protótipo apenas.
 * Dados fixture rotulados na tela. Sem seed, sem Supabase, sem pagamento real.
 * Variantes: A cartões de painel, B tabela operacional, C linha do tempo do dia.
 * Navegação A B C fixa no fundo (?variant=a|b|c).
 */

type Day = "hoje" | "amanha";
type SalesState = "aberta" | "fechada" | "waitlist";
type PayStatus = "pago" | "pendente" | "expirado";

type Passenger = { name: string; seats: number; paid: boolean };
type PickupGroup = { point: string; window: string; passengers: Passenger[] };
type Departure = {
  id: string;
  day: Day;
  time: string;
  route: string;
  vehicle: string;
  driver: string;
  capacity: number;
  sold: number;
  waitlist: number;
  price: number;
  sales: SalesState;
  pickups: PickupGroup[];
};
type PayLink = {
  id: string;
  amount: number;
  description: string;
  expires: string;
  status: PayStatus;
  url: string;
};

const FIXTURES: Departure[] = [
  {
    id: "hoje-0700", day: "hoje", time: "07:00",
    route: "Rio de Janeiro para Ilha Grande", vehicle: "Van Sprinter. 14 lugares",
    driver: "Motorista: Carlos M.", capacity: 14, sold: 12, waitlist: 0, price: 240, sales: "aberta",
    pickups: [
      { point: "Copacabana. Av. Atlântica, 1702", window: "06:30 a 06:50", passengers: [
        { name: "Ana Beatriz", seats: 2, paid: true }, { name: "Família Rocha", seats: 4, paid: true } ] },
      { point: "Ipanema. Praça General Osório", window: "06:55 a 07:10", passengers: [
        { name: "João Pedro", seats: 2, paid: true }, { name: "Marina L.", seats: 1, paid: false } ] },
      { point: "Aeroporto do Galeão. Terminal 2", window: "07:30 a 07:45", passengers: [
        { name: "Grupo Silva", seats: 3, paid: true } ] },
    ],
  },
  {
    id: "hoje-1030", day: "hoje", time: "10:30",
    route: "Rio de Janeiro para Ilha Grande", vehicle: "Van Master. 16 lugares",
    driver: "Motorista: Paula R.", capacity: 16, sold: 16, waitlist: 5, price: 240, sales: "waitlist",
    pickups: [
      { point: "Copacabana. Av. Atlântica, 1702", window: "10:00 a 10:20", passengers: [
        { name: "Família Costa", seats: 5, paid: true }, { name: "Rafael T.", seats: 2, paid: true } ] },
      { point: "Leblon. Av. Ataulfo de Paiva, 1079", window: "10:25 a 10:40", passengers: [
        { name: "Grupo Almeida", seats: 6, paid: true }, { name: "Beatriz N.", seats: 3, paid: true } ] },
    ],
  },
  {
    id: "hoje-1400", day: "hoje", time: "14:00",
    route: "Ilha Grande para Rio de Janeiro", vehicle: "Van Sprinter. 14 lugares",
    driver: "Motorista: Carlos M.", capacity: 14, sold: 6, waitlist: 0, price: 240, sales: "aberta",
    pickups: [
      { point: "Vila do Abraão. Píer principal", window: "13:40 a 14:00", passengers: [
        { name: "Lucas F.", seats: 2, paid: true }, { name: "Família Dias", seats: 4, paid: false } ] },
    ],
  },
  {
    id: "amanha-0700", day: "amanha", time: "07:00",
    route: "Rio de Janeiro para Ilha Grande", vehicle: "Van Sprinter. 14 lugares",
    driver: "Motorista: Paula R.", capacity: 14, sold: 9, waitlist: 0, price: 240, sales: "aberta",
    pickups: [
      { point: "Copacabana. Av. Atlântica, 1702", window: "06:30 a 06:50", passengers: [
        { name: "Família Prado", seats: 4, paid: true }, { name: "Thiago M.", seats: 2, paid: true } ] },
      { point: "Ipanema. Praça General Osório", window: "06:55 a 07:10", passengers: [
        { name: "Camila S.", seats: 3, paid: false } ] },
    ],
  },
  {
    id: "amanha-1030", day: "amanha", time: "10:30",
    route: "Rio de Janeiro para Ilha Grande", vehicle: "Van Master. 16 lugares",
    driver: "Motorista: a definir", capacity: 16, sold: 15, waitlist: 2, price: 240, sales: "aberta",
    pickups: [
      { point: "Copacabana. Av. Atlântica, 1702", window: "10:00 a 10:20", passengers: [
        { name: "Grupo Vieira", seats: 8, paid: true } ] },
      { point: "Aeroporto do Galeão. Terminal 2", window: "10:50 a 11:05", passengers: [
        { name: "Família Moura", seats: 4, paid: true }, { name: "Pedro H.", seats: 3, paid: true } ] },
    ],
  },
  {
    id: "amanha-1600", day: "amanha", time: "16:00",
    route: "Ilha Grande para Rio de Janeiro", vehicle: "Van Sprinter. 14 lugares",
    driver: "Motorista: Carlos M.", capacity: 14, sold: 3, waitlist: 0, price: 240, sales: "aberta",
    pickups: [
      { point: "Vila do Abraão. Píer principal", window: "15:40 a 16:00", passengers: [
        { name: "Julia R.", seats: 3, paid: true } ] },
    ],
  },
];

const INITIAL_LINKS: PayLink[] = [
  { id: "lnk-1", amount: 480, description: "Reserva por WhatsApp. 2 pessoas, saída 07:00", expires: "expira em 24 horas", status: "pago", url: "https://transferbase.app/p/prototipo-pago" },
  { id: "lnk-2", amount: 240, description: "Sinal de reserva. Saída 10:30", expires: "expira em 24 horas", status: "pendente", url: "https://transferbase.app/p/prototipo-pendente" },
  { id: "lnk-3", amount: 720, description: "Grupo de 3 pessoas. Saída 14:00", expires: "expirou ontem", status: "expirado", url: "https://transferbase.app/p/prototipo-expirado" },
];

function money(v: number) {
  return `R$ ${String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}
function alertOf(d: Departure): string | null {
  const left = d.capacity - d.sold;
  if (left <= 0) return "Lotado. Lista de espera aberta para quem chegar agora.";
  if (left <= 2) return `Quase lotado. Restam ${left} ${left === 1 ? "lugar" : "lugares"}.`;
  return null;
}
function salesLabel(s: SalesState) {
  return s === "aberta" ? "Vendas abertas" : s === "fechada" ? "Vendas fechadas" : "Só lista de espera";
}

const btn = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-4 py-2 text-sm font-bold transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-50";
const btnPrimary = `${btn} bg-accent text-white hover:bg-accent/90`;
const btnGhost = `${btn} border border-input bg-white text-[#17191F] hover:bg-muted`;
const inputCls = "min-h-11 w-full min-w-0 rounded-2xl border border-input bg-white px-4 py-2 text-base font-semibold outline-none focus:border-accent";

export function AdminPrototype({ initialVariant }: { initialVariant?: string }) {
  const [variant, setVariant] = useState<"a" | "b" | "c">(
    initialVariant === "b" || initialVariant === "c" ? initialVariant : "a",
  );
  const [day, setDay] = useState<Day>("hoje");
  const [deps, setDeps] = useState<Departure[]>(FIXTURES);
  const [selectedId, setSelectedId] = useState<string>("hoje-0700");
  const [feedback, setFeedback] = useState<string>("");
  const [links, setLinks] = useState<PayLink[]>(INITIAL_LINKS);
  const [amount, setAmount] = useState<string>("480");
  const [description, setDescription] = useState<string>("Reserva por WhatsApp. 2 pessoas");
  const [expires, setExpires] = useState<string>("24 horas");
  const [linkError, setLinkError] = useState<string>("");
  const [copiedId, setCopiedId] = useState<string>("");

  useEffect(() => {
    window.history.replaceState(null, "", `${window.location.pathname}?variant=${variant}`);
  }, [variant]);

  const dayDeps = deps.filter((d) => d.day === day);
  const selected = deps.find((d) => d.id === selectedId) ?? dayDeps[0];

  const metrics = useMemo(() => {
    const today = deps.filter((d) => d.day === "hoje");
    const revenue = today.reduce((s, d) => s + d.sold * d.price, 0);
    const bookings = today.reduce(
      (s, d) => s + d.pickups.reduce((a, p) => a + p.passengers.length, 0), 0);
    const cap = today.reduce((s, d) => s + d.capacity, 0);
    const sold = today.reduce((s, d) => s + d.sold, 0);
    const wait = today.reduce((s, d) => s + d.waitlist, 0);
    return { revenue, bookings, occupancy: cap ? Math.round((sold / cap) * 100) : 0, sold, cap, wait };
  }, [deps]);

  function setSales(d: Departure, sales: SalesState) {
    setDeps((all) => all.map((x) => (x.id === d.id ? { ...x, sales } : x)));
    setFeedback(
      sales === "fechada"
        ? `Vendas fechadas na saída das ${d.time}. Ninguém reserva novos lugares nesta saída.`
        : sales === "waitlist"
          ? `Lista de espera aberta na saída das ${d.time}. Novos pedidos entram na espera.`
          : `Vendas reabertas na saída das ${d.time}.`,
    );
  }

  function createLink() {
    const value = Number(amount.replace(",", "."));
    if (!Number.isFinite(value) || value <= 0) {
      setLinkError("Informe um valor maior que zero para gerar o link.");
      return;
    }
    if (!description.trim()) {
      setLinkError("Escreva uma descrição curta. O viajante vê essa descrição ao pagar.");
      return;
    }
    setLinkError("");
    const id = `lnk-${links.length + 1}`;
    const link: PayLink = {
      id, amount: value, description: description.trim(),
      expires: `expira em ${expires}`, status: "pendente",
      url: `https://transferbase.app/p/prototipo-${links.length + 1}`,
    };
    setLinks((all) => [link, ...all]);
    setFeedback(`Link de pagamento criado. ${money(value)}. ${link.expires}. Copie e envie ao viajante.`);
  }

  async function copyLink(link: PayLink) {
    try {
      await navigator.clipboard.writeText(link.url);
      setCopiedId(link.id);
      setFeedback("Link copiado. Cole no WhatsApp ou no e-mail do viajante.");
    } catch {
      setFeedback(`Não foi possível copiar automaticamente. Copie este endereço. ${link.url}`);
    }
    setTimeout(() => setCopiedId(""), 3000);
  }

  function simulatePaid(link: PayLink) {
    setLinks((all) => all.map((x) => (x.id === link.id ? { ...x, status: "pago" as PayStatus } : x)));
    setFeedback(`Pagamento confirmado no protótipo. ${money(link.amount)} marcados como pagos. Nenhum dinheiro real se moveu.`);
  }

  const capacityBar = (d: Departure) => {
    const pct = Math.min(100, Math.round((d.sold / d.capacity) * 100));
    const left = d.capacity - d.sold;
    return (
      <div>
        <div className="flex flex-wrap justify-between gap-2 text-sm font-semibold">
          <span>{d.sold} de {d.capacity} lugares vendidos</span>
          <span>{left > 0 ? `${left} restantes` : "sem lugares"}</span>
        </div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-muted" role="img"
          aria-label={`Ocupação ${pct} por cento. ${d.sold} de ${d.capacity} lugares vendidos.`}>
          <div className={`h-full rounded-full ${left <= 0 ? "bg-red-600" : left <= 2 ? "bg-amber-500" : "bg-accent"}`}
            style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {d.vehicle}. {d.driver}. Lista de espera: {d.waitlist} {d.waitlist === 1 ? "pessoa" : "pessoas"}.
        </p>
      </div>
    );
  };

  const salesActions = (d: Departure) => (
    <div className="flex flex-wrap gap-2">
      <button type="button" className={btnGhost} onClick={() => { setSelectedId(d.id); }}>
        Ver passageiros
      </button>
      {d.sales !== "fechada" && (
        <button type="button" className={btnGhost} onClick={() => setSales(d, "fechada")}>
          Fechar vendas
        </button>
      )}
      {d.sales !== "waitlist" && (
        <button type="button" className={btnGhost} onClick={() => setSales(d, "waitlist")}>
          Abrir lista de espera
        </button>
      )}
      {d.sales !== "aberta" && (
        <button type="button" className={btnPrimary} onClick={() => setSales(d, "aberta")}>
          Reabrir vendas
        </button>
      )}
    </div>
  );

  const alertBadge = (d: Departure) => {
    const a = alertOf(d);
    return (
      <div className="flex flex-wrap gap-2">
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${d.sales === "aberta" ? "bg-emerald-100 text-emerald-900" : d.sales === "fechada" ? "bg-red-100 text-red-900" : "bg-amber-100 text-amber-900"}`}>
          {salesLabel(d.sales)}
        </span>
        {a && (
          <span role="status" className={`rounded-full px-3 py-1 text-xs font-bold ${d.capacity - d.sold <= 0 ? "bg-red-600 text-white" : "bg-amber-500 text-white"}`}>
            {d.capacity - d.sold <= 0 ? "Lotado" : "Quase lotado"}
          </span>
        )}
      </div>
    );
  };

  const metricsBlock = (
    <section aria-label="Métricas de hoje" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {[
        ["Receita de hoje", money(metrics.revenue), "Soma dos lugares vendidos de hoje. Valor do protótipo."],
        ["Reservas de hoje", String(metrics.bookings), "Pedidos com passageiros nas saídas de hoje."],
        ["Ocupação de hoje", `${metrics.occupancy}%`, `${metrics.sold} de ${metrics.cap} lugares nas saídas de hoje.`],
        ["Lista de espera", String(metrics.wait), "Pessoas aguardando vaga nas saídas de hoje."],
      ].map(([label, value, note]) => (
        <div key={label} className="rounded-3xl bg-white p-4 shadow-sm sm:p-5">
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-bold sm:text-3xl">{value}</p>
          <p className="mt-1 text-sm text-muted-foreground">{note}</p>
        </div>
      ))}
    </section>
  );

  const dayTabs = (
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Dia das saídas">
      {([["hoje", "Hoje"], ["amanha", "Amanhã"]] as const).map(([value, label]) => (
        <button key={value} type="button" role="tab" aria-selected={day === value}
          className={day === value ? btnPrimary : btnGhost}
          onClick={() => {
            setDay(value);
            const first = deps.find((d) => d.day === value);
            if (first) setSelectedId(first.id);
          }}>
          {label}
        </button>
      ))}
    </div>
  );

  const detail = selected && (
    <section aria-label="Detalhe da saída" className="rounded-3xl bg-white p-5 shadow-sm sm:p-6">
      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Detalhe da saída</p>
      <h2 className="mt-1 text-xl font-bold sm:text-2xl">
        {selected.time}. {selected.route}
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {selected.day === "hoje" ? "Hoje" : "Amanhã"}. {money(selected.price)} por pessoa. Van e barco na mesma reserva.
      </p>
      <div className="mt-4">{alertBadge(selected)}</div>
      {alertOf(selected) && (
        <p role="alert" className="mt-3 rounded-2xl bg-amber-50 px-4 py-3 font-semibold text-amber-950">
          {alertOf(selected)}
        </p>
      )}
      <div className="mt-4">{capacityBar(selected)}</div>
      <h3 className="mt-6 text-base font-bold">Passageiros por ponto de embarque</h3>
      <div className="mt-3 space-y-4">
        {selected.pickups.map((group) => (
          <div key={group.point} className="rounded-2xl bg-[#F2F4F5] p-4">
            <p className="font-bold">{group.point}</p>
            <p className="text-sm text-muted-foreground">Janela de embarque: {group.window}</p>
            <ul className="mt-3 space-y-2">
              {group.passengers.map((p) => (
                <li key={p.name} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3 py-2">
                  <span className="font-semibold">{p.name}. {p.seats} {p.seats === 1 ? "lugar" : "lugares"}</span>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${p.paid ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"}`}>
                    {p.paid ? "Pago" : "Pagamento pendente"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-5">{salesActions(selected)}</div>
    </section>
  );

  const paymentPanel = (
    <section aria-label="Link de pagamento rápido" className="rounded-3xl bg-white p-5 shadow-sm sm:p-6">
      <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Pagamento rápido</p>
      <h2 className="mt-1 text-xl font-bold sm:text-2xl">Gerar link de pagamento</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Para reserva por telefone ou WhatsApp. No protótipo o link não cobra ninguém.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1 block text-sm font-bold">Valor em reais</span>
          <input aria-label="Valor em reais" inputMode="decimal" className={inputCls}
            value={amount} onChange={(e) => setAmount(e.target.value)} />
        </label>
        <label className="block sm:col-span-1">
          <span className="mb-1 block text-sm font-bold">Expiração</span>
          <select aria-label="Expiração do link" className={inputCls}
            value={expires} onChange={(e) => setExpires(e.target.value)}>
            <option value="1 hora">1 hora</option>
            <option value="24 horas">24 horas</option>
            <option value="72 horas">72 horas</option>
          </select>
        </label>
        <label className="block sm:col-span-1">
          <span className="mb-1 block text-sm font-bold">Descrição</span>
          <input aria-label="Descrição do link" className={inputCls}
            value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
      </div>
      {linkError && <p role="alert" className="mt-3 rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-900">{linkError}</p>}
      <button type="button" className={`${btnPrimary} mt-4 w-full sm:w-auto`} onClick={createLink}>
        Gerar link de pagamento
      </button>

      <h3 className="mt-6 text-base font-bold">Links recentes</h3>
      <ul className="mt-3 space-y-3">
        {links.map((link) => (
          <li key={link.id} className="rounded-2xl border border-border p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold">{money(link.amount)}. {link.description}</p>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${link.status === "pago" ? "bg-emerald-100 text-emerald-900" : link.status === "pendente" ? "bg-amber-100 text-amber-900" : "bg-muted text-muted-foreground"}`}>
                {link.status === "pago" ? "Pago" : link.status === "pendente" ? "Pendente" : "Expirado"}
              </span>
            </div>
            <p className="mt-1 break-all text-sm text-muted-foreground">{link.url}. {link.expires}.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className={btnGhost} disabled={link.status === "expirado"}
                onClick={() => copyLink(link)} aria-live="polite">
                {copiedId === link.id ? "Link copiado" : "Copiar link"}
              </button>
              {link.status === "pendente" && (
                <button type="button" className={btnGhost} onClick={() => simulatePaid(link)}>
                  Simular pagamento recebido
                </button>
              )}
            </div>
            {link.status === "expirado" && (
              <p className="mt-2 text-sm text-muted-foreground">Link expirado não cobra. Gere um novo link para o viajante.</p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );

  const variantA = (
    <div className="space-y-5">
      {metricsBlock}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Saídas. Rio e Ilha Grande</h2>
        {dayTabs}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {dayDeps.map((d) => (
          <article key={d.id} className={`rounded-3xl bg-white p-5 shadow-sm ${selected?.id === d.id ? "ring-2 ring-accent" : ""}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-2xl font-bold">{d.time}</p>
                <p className="font-semibold">{d.route}</p>
              </div>
              {alertBadge(d)}
            </div>
            {alertOf(d) && <p role="alert" className="mt-3 rounded-2xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-950">{alertOf(d)}</p>}
            <div className="mt-4">{capacityBar(d)}</div>
            <div className="mt-4">{salesActions(d)}</div>
          </article>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">{detail}{paymentPanel}</div>
    </div>
  );

  const variantB = (
    <div className="space-y-5">
      <div className="rounded-3xl bg-[#17191F] p-5 text-white sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Operação do dia em tabela</h2>
            <p className="text-sm text-white/80">
              Receita de hoje {money(metrics.revenue)}. {metrics.bookings} reservas. Ocupação {metrics.occupancy}%.
            </p>
          </div>
          {dayTabs}
        </div>
      </div>
      <section aria-label="Tabela operacional de saídas" className="overflow-hidden rounded-3xl bg-white shadow-sm">
        <div className="hidden grid-cols-[90px_1.4fr_1fr_1fr_auto] gap-3 border-b bg-[#E6EEF4] px-5 py-3 text-xs font-bold uppercase tracking-wide text-muted-foreground md:grid">
          <span>Hora</span><span>Rota e veículo</span><span>Capacidade</span><span>Estado</span><span>Ações</span>
        </div>
        {dayDeps.map((d) => (
          <article key={d.id} className={`grid gap-3 border-b px-5 py-4 last:border-b-0 md:grid-cols-[90px_1.4fr_1fr_1fr_auto] md:items-center ${selected?.id === d.id ? "bg-[#E6EEF4]/60" : ""}`}>
            <p className="text-xl font-bold">{d.time}</p>
            <div>
              <p className="font-bold">{d.route}</p>
              <p className="text-sm text-muted-foreground">{d.vehicle}. {d.driver}.</p>
              {alertOf(d) && <p role="alert" className="mt-1 text-sm font-bold text-amber-800">{alertOf(d)}</p>}
            </div>
            <div>{capacityBar(d)}</div>
            <div>{alertBadge(d)}</div>
            <div>{salesActions(d)}</div>
          </article>
        ))}
      </section>
      <div className="grid gap-5 lg:grid-cols-2">{paymentPanel}{detail}</div>
    </div>
  );

  const variantC = (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Linha do tempo do dia</h2>
          <p className="text-sm text-muted-foreground">
            Receita de hoje {money(metrics.revenue)}. {metrics.bookings} reservas. Ocupação {metrics.occupancy}%.
          </p>
        </div>
        {dayTabs}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <section aria-label="Saídas em linha do tempo" className="rounded-3xl bg-white p-5 shadow-sm sm:p-6">
          <ol className="relative space-y-6 border-l-2 border-border pl-6">
            {dayDeps.map((d) => (
              <li key={d.id} className="relative">
                <span aria-hidden="true" className={`absolute -left-[33px] top-1 h-4 w-4 rounded-full border-2 border-white ${d.capacity - d.sold <= 0 ? "bg-red-600" : d.capacity - d.sold <= 2 ? "bg-amber-500" : "bg-accent"}`} />
                <div className="flex flex-wrap items-center gap-3">
                  <p className="text-xl font-bold">{d.time}</p>
                  {alertBadge(d)}
                </div>
                <p className="mt-1 font-bold">{d.route}</p>
                {alertOf(d) && <p role="alert" className="mt-2 rounded-2xl bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-950">{alertOf(d)}</p>}
                <div className="mt-3">{capacityBar(d)}</div>
                <p className="mt-3 text-sm font-semibold">Embarques: {d.pickups.map((p) => `${p.point.split(".")[0]} ${p.window}`).join(". ")}</p>
                <div className="mt-3">{salesActions(d)}</div>
              </li>
            ))}
          </ol>
        </section>
        <div className="space-y-5">{detail}{paymentPanel}</div>
      </div>
    </div>
  );

  return (
    <main className="mx-auto w-full max-w-7xl px-4 pb-36 pt-6 sm:px-6 lg:pt-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <Logo />
        <span className="rounded-full bg-amber-100 px-4 py-2 text-sm font-bold text-amber-950">
          Protótipo. Dados de exemplo. Nada é cobrado.
        </span>
      </header>
      <div className="mt-6 max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-wide text-accent">Admin do operador</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Operação e capacidade</h1>
        <p className="mt-2 text-base text-muted-foreground">
          Saídas de hoje e amanhã entre Rio de Janeiro e Ilha Grande. Veja lugares por veículo,
          passageiros por ponto de embarque e gere link de pagamento sem sair da tela.
          Variante {variant.toUpperCase()} de 3. Escolha no fundo da página.
        </p>
      </div>

      {feedback && (
        <p role="status" aria-live="polite" className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 font-semibold text-emerald-950">
          {feedback}
        </p>
      )}

      <div className="mt-6">
        {variant === "a" ? variantA : variant === "b" ? variantB : variantC}
      </div>

      <p className="mt-8 text-sm text-muted-foreground">
        Números calculados só dos dados de exemplo desta tela. Sem promessa de receita.
        Na versão real, os números vêm das reservas e dos pagamentos do operador.
      </p>

      <nav aria-label="Variants" data-testid="variant-switcher"
        className="fixed inset-x-0 bottom-0 z-30 flex justify-center gap-1 bg-[#17191F] px-4 py-2 shadow-xl">
        {([["a", "A"], ["b", "B"], ["c", "C"]] as const).map(([v, name]) => (
          <button key={v} type="button" onClick={() => setVariant(v)} aria-pressed={variant === v}
            className={`flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full px-4 py-2 font-bold ${variant === v ? "bg-white text-[#17191F]" : "text-white"}`}>
            {name}
          </button>
        ))}
      </nav>
    </main>
  );
}
