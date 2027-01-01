"use client";
import { useMemo, useState } from "react";

/**
 * Booking prototype, variant A chosen by Jair (1 Jan 2027).
 * Segmented search. From and to are ONLY operator configured points.
 * Map prototype uses OpenStreetMap embed, no token. Production proposal
 * in docs/proposals/booking-variant-a.md: MapLibre + OpenFreeMap default,
 * Mapbox only if Jair provides token through secure env, never chat.
 */
const COPY = {
  "pt-BR": { title:"Rio de Janeiro → Ilha Grande", sub:"Van e barco em uma reserva. Pontos definidos pelo operador.", from:"De onde", to:"Para onde", date:"Data", time:"Horário", pax:"Passageiros", search:"Buscar", seats:"lugares restantes", waitlist:"Lista de espera", joinWaitlist:"Entrar na lista de espera. Em breve", checkout:"Reservar. Checkout em breve", total:"Total", perPerson:"por pessoa", deposit:"Sinal de 50% hoje", baggage:"Bagagem extra", baggageNote:"1 mala de 23 kg incluída por pessoa. Extra R$ 30.", cancel:"Cancelamento grátis até 48h antes. 50% até 24h.", copy:"Copiar link", copied:"Link copiado", route:"Rota e pontos", van:"Van", boat:"Barco", pickupWindow:"Janela de embarque", arrival:"Chegada prevista", configured:"Pontos pré-configurados pelo operador. Sem endereço livre.", mapNote:"Mapa protótipo OpenStreetMap. Produção proposta MapLibre sem token." },
  en: { title:"Rio de Janeiro → Ilha Grande", sub:"Van and boat in one booking. Points set by the operator.", from:"From", to:"To", date:"Date", time:"Time", pax:"Passengers", search:"Search", seats:"seats left", waitlist:"Waitlist", joinWaitlist:"Join waitlist. Coming soon", checkout:"Book. Checkout coming soon", total:"Total", perPerson:"per person", deposit:"50% deposit today", baggage:"Extra baggage", baggageNote:"One 23 kg bag included per person. Extra R$ 30.", cancel:"Free cancellation up to 48h before. 50% up to 24h.", copy:"Copy link", copied:"Link copied", route:"Route and points", van:"Van", boat:"Boat", pickupWindow:"Pickup window", arrival:"Estimated arrival", configured:"Operator configured points only. No free address.", mapNote:"Prototype map OpenStreetMap. Production proposal MapLibre, no token." },
  es: { title:"Río de Janeiro → Ilha Grande", sub:"Van y barco en una reserva. Puntos definidos por el operador.", from:"Desde", to:"Hasta", date:"Fecha", time:"Hora", pax:"Pasajeros", search:"Buscar", seats:"lugares restantes", waitlist:"Lista de espera", joinWaitlist:"Entrar en lista de espera. Muy pronto", checkout:"Reservar. Checkout muy pronto", total:"Total", perPerson:"por persona", deposit:"Señal del 50% hoy", baggage:"Equipaje extra", baggageNote:"1 maleta de 23 kg incluida por persona. Extra 30 R$.", cancel:"Cancelación gratis hasta 48h antes. 50% hasta 24h.", copy:"Copiar enlace", copied:"Enlace copiado", route:"Ruta y puntos", van:"Van", boat:"Barco", pickupWindow:"Ventana de recogida", arrival:"Llegada prevista", configured:"Puntos preconfigurados por el operador. Sin dirección libre.", mapNote:"Mapa prototipo OpenStreetMap. Producción propuesta MapLibre sin token." },
} as const;

const PICKUPS = [
  { id:"copacabana", label:"Copacabana. Av. Atlântica, Posto 5", lat:-22.9868, lng:-43.1897 },
  { id:"ipanema", label:"Ipanema. Praça General Osório", lat:-22.9846, lng:-43.1988 },
  { id:"leblon", label:"Leblon. Av. Ataulfo de Paiva", lat:-22.9840, lng:-43.2249 },
  { id:"galeao", label:"Aeroporto do Galeão. Terminal 2", lat:-22.8099, lng:-43.2505 },
];
const DROPOFFS = [
  { id:"abraao", label:"Vila do Abraão. Píer principal", lat:-23.1463, lng:-44.1720 },
  { id:"araca", label:"Praia do Araçá. Píer", lat:-23.1550, lng:-44.1850 },
];
const PIER = { label:"Conceição de Jacareí. Píer", lat:-22.9264, lng:-44.1028 };
const TIMES = [
  { time:"07:00", seats:8, window:"06:30 a 08:00", boat:"11:30", arrival:"12:20" },
  { time:"10:30", seats:3, window:"09:30 a 11:00", boat:"15:00", arrival:"15:50" },
  { time:"14:00", seats:0, window:"13:00 a 14:30", boat:"18:30", arrival:"19:20" },
];
const PRICE = 240;

export function BookingPrototype({locale}:{locale:string}) {
  const t = COPY[locale as keyof typeof COPY] ?? COPY["pt-BR"];
  const [from,setFrom]=useState(PICKUPS[0].id);
  const [to,setTo]=useState(DROPOFFS[0].id);
  const [date,setDate]=useState("2027-06-12");
  const [time,setTime]=useState("07:00");
  const [pax,setPax]=useState(2);
  const [extraBags,setExtraBags]=useState(0);
  const [searched,setSearched]=useState(true);
  const [copied,setCopied]=useState(false);
  const selected=TIMES.find(x=>x.time===time)!;
  const fromPoint=PICKUPS.find(x=>x.id===from)!;
  const toPoint=DROPOFFS.find(x=>x.id===to)!;
  const total=PRICE*pax+30*extraBags;
  const money=(v:number)=> locale==="es" ? `${v} R$` : `R$ ${v}`;
  const mapSrc=useMemo(()=>{
    const bbox="-44.35,-23.25,-42.95,-22.65";
    return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${fromPoint.lat}%2C${fromPoint.lng}`;
  },[fromPoint]);
  async function copyLink(){
    const url=`${window.location.origin}${window.location.pathname}?from=${from}&to=${to}&date=${date}&time=${time}&pax=${pax}`;
    try{ await navigator.clipboard.writeText(url); }catch{ /* feedback still shown in prototype */ }
    setCopied(true); setTimeout(()=>setCopied(false),2500);
  }
  const field="min-w-0 flex-1 px-4 py-3";
  const label="block text-xs font-semibold uppercase tracking-wide text-muted-foreground";
  const control="w-full bg-transparent text-base font-semibold outline-none";
  return <main className="mx-auto w-full max-w-6xl px-5 py-10">
    <p className="text-sm font-bold text-accent">Ilha Grande Transfers. transferbase.app</p>
    <h1 className="mt-2 text-4xl font-bold">{t.title}</h1>
    <p className="mt-2 text-muted-foreground">{t.sub} {t.configured}</p>

    <section aria-label={t.search} className="mt-6 flex flex-col gap-2 rounded-[28px] bg-white p-3 shadow-sm md:flex-row md:items-center md:rounded-full">
      <div className={field}><label className={label} htmlFor="from">{t.from}</label>
        <select id="from" className={control} value={from} onChange={e=>setFrom(e.target.value)}>{PICKUPS.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></div>
      <div className={field}><label className={label} htmlFor="to">{t.to}</label>
        <select id="to" className={control} value={to} onChange={e=>setTo(e.target.value)}>{DROPOFFS.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></div>
      <div className={field}><label className={label} htmlFor="date">{t.date}</label>
        <input id="date" type="date" className={control} value={date} onChange={e=>setDate(e.target.value)}/></div>
      <div className={field}><label className={label} htmlFor="time">{t.time}</label>
        <select id="time" className={control} value={time} onChange={e=>setTime(e.target.value)}>{TIMES.map(x=><option key={x.time} value={x.time}>{x.time}{x.seats===0?` · ${t.waitlist}`:""}</option>)}</select></div>
      <div className={field}><label className={label} htmlFor="pax">{t.pax}</label>
        <input id="pax" type="number" min={1} max={14} className={control} value={pax} onChange={e=>setPax(Math.max(1,Math.min(14,Number(e.target.value)||1)))}/></div>
      <button onClick={()=>setSearched(true)} className="rounded-full bg-accent px-7 py-4 font-semibold text-white">{t.search}</button>
    </section>

    <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <section className="overflow-hidden rounded-[28px] bg-white shadow-sm">
        <iframe title={t.route} src={mapSrc} className="h-[380px] w-full border-0" loading="lazy"/>
        <div className="p-5">
          <h2 className="text-xl font-bold">{t.route}</h2>
          <ol className="mt-4 space-y-4">
            <li><strong>1. {fromPoint.label}</strong><br/><span className="text-muted-foreground">{t.van}. {t.pickupWindow} {selected.window}</span></li>
            <li><strong>2. {PIER.label}</strong><br/><span className="text-muted-foreground">{t.boat} {selected.boat}. {locale==="en"?"Boat included.":locale==="es"?"Barco incluido.":"Barco incluído."}</span></li>
            <li><strong>3. {toPoint.label}</strong><br/><span className="text-muted-foreground">{t.arrival} {selected.arrival}</span></li>
          </ol>
          <p className="mt-4 text-xs text-muted-foreground">{t.mapNote} © OpenStreetMap contributors.</p>
        </div>
      </section>

      {searched && <aside className="h-fit rounded-[28px] bg-white p-6 shadow-sm" role="status">
        <p className="text-2xl font-bold">{money(PRICE)} <span className="text-sm font-medium text-muted-foreground">{t.perPerson}</span></p>
        <p className="mt-2">{date} · {time} · {selected.seats>0?`${selected.seats} ${t.seats}`:t.waitlist}</p>
        <label className="mt-5 block">{t.baggage}
          <input type="number" min={0} max={10} value={extraBags} onChange={e=>setExtraBags(Math.max(0,Number(e.target.value)||0))} className="mt-1 w-full rounded-2xl border border-input px-4 py-3"/>
        </label>
        <p className="mt-2 text-sm text-muted-foreground">{t.baggageNote}</p>
        <p className="mt-3 text-sm">{t.cancel}</p>
        <div className="mt-5 border-t pt-4">
          <p className="flex justify-between font-bold"><span>{t.total}</span><span>{money(total)}</span></p>
          <p className="mt-1 flex justify-between text-sm text-muted-foreground"><span>{t.deposit}</span><span>{money(total/2)}</span></p>
        </div>
        <button disabled className="mt-5 w-full cursor-not-allowed rounded-full bg-accent px-5 py-4 font-semibold text-white opacity-60">{selected.seats>0?t.checkout:t.joinWaitlist}</button>
        <button onClick={copyLink} aria-live="polite" className="mt-3 w-full rounded-full border border-input px-5 py-3 font-semibold">{copied?`✓ ${t.copied}`:t.copy}</button>
      </aside>}
    </div>
  </main>;
}
