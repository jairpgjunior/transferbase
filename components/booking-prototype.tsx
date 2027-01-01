"use client";
import { useState } from "react";
const COPY = {
  "pt-BR": { title:"Protótipo booking. Rio para Ilha Grande", from:"De onde", to:"Para onde", date:"Data", time:"Horário", pax:"Passageiros", search:"Buscar", seats:"lugares", waitlist:"Lista de espera", checkout:"Checkout. Em breve", total:"Total", pickup:"Embarque 06:30 a 08:00. Van mais barco incluído.", variant:"Variante" },
  en: { title:"Booking prototype. Rio to Ilha Grande", from:"From", to:"To", date:"Date", time:"Time", pax:"Passengers", search:"Search", seats:"seats left", waitlist:"Waitlist", checkout:"Checkout. Coming soon", total:"Total", pickup:"Pickup 06:30 to 08:00. Van plus boat included.", variant:"Variant" },
  es: { title:"Prototipo reserva. Río a Ilha Grande", from:"Desde", to:"Hasta", date:"Fecha", time:"Hora", pax:"Pasajeros", search:"Buscar", seats:"lugares", waitlist:"Lista de espera", checkout:"Checkout. Muy pronto", total:"Total", pickup:"Recogida 06:30 a 08:00. Van más barco incluido.", variant:"Variante" },
} as const;
const TIMES = [{time:"07:00",seats:8},{time:"10:30",seats:3},{time:"14:00",seats:0}];
export function BookingPrototype({locale}:{locale:string}) {
  const t = COPY[locale as keyof typeof COPY] ?? COPY["pt-BR"];
  const [variant,setVariant]=useState<"A"|"B"|"C">("A");
  const [from,setFrom]=useState("Rio de Janeiro"); const [to,setTo]=useState("Ilha Grande");
  const [date,setDate]=useState("2027-06-12"); const [time,setTime]=useState("07:00"); const [pax,setPax]=useState(2);
  const [searched,setSearched]=useState(false);
  const selected=TIMES.find(x=>x.time===time)!;
  const input="w-full rounded-2xl border border-input px-4 py-3 bg-white";
  const searchForm=(<div className="grid gap-3 md:grid-cols-5">
    <label>{t.from}<input className={input} value={from} onChange={e=>setFrom(e.target.value)}/></label>
    <label>{t.to}<input className={input} value={to} onChange={e=>setTo(e.target.value)}/></label>
    <label>{t.date}<input type="date" className={input} value={date} onChange={e=>setDate(e.target.value)}/></label>
    <label>{t.time}<select className={input} value={time} onChange={e=>setTime(e.target.value)}>{TIMES.map(x=><option key={x.time}>{x.time}</option>)}</select></label>
    <label>{t.pax}<input type="number" min={1} max={14} className={input} value={pax} onChange={e=>setPax(Number(e.target.value))}/></label>
  </div>);
  const result=searched && (<div className="mt-5 rounded-[24px] bg-hairline p-5" role="status">
    <strong>{from} → {to}. {date} {time}</strong>
    <p className="mt-2">{t.pickup}</p>
    <p className="mt-2">{selected.seats>0?`${selected.seats} ${t.seats}`:t.waitlist}. {t.total} R$ {(240*pax).toFixed(2)}</p>
    <button disabled className="mt-4 cursor-not-allowed rounded-full bg-accent px-5 py-3 font-semibold text-white opacity-60">{selected.seats>0?t.checkout:t.waitlist}</button>
  </div>);
  return <main className="mx-auto w-full max-w-6xl px-5 py-10">
    <h1 className="text-4xl font-bold">{t.title}</h1>
    <div className="mt-6 flex gap-2">{(["A","B","C"] as const).map(v=><button key={v} onClick={()=>setVariant(v)} className={`rounded-full px-5 py-3 font-semibold ${variant===v?"bg-accent text-white":"bg-white"}`}>{t.variant} {v}</button>)}</div>
    <section className="mt-6 rounded-[28px] bg-white p-6 shadow-sm">
      {variant==="B" && <div className="mb-5 grid gap-3 md:grid-cols-3">{TIMES.map(x=><button key={x.time} onClick={()=>{setTime(x.time);setSearched(true);}} className="rounded-[20px] bg-hairline p-4 text-left"><strong>{x.time}</strong><br/>R$ 240. {x.seats>0?`${x.seats} ${t.seats}`:t.waitlist}</button>)}</div>}
      {variant==="C" && <ol className="mb-5 flex gap-4 font-semibold"><li>1. {t.from}</li><li>2. {t.date}</li><li>3. {t.time}</li></ol>}
      {searchForm}
      <button onClick={()=>setSearched(true)} className="mt-5 rounded-full bg-accent px-6 py-3 font-semibold text-white">{t.search}</button>
      {result}
    </section>
  </main>;
}
