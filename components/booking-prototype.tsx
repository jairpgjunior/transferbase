"use client";
import { Suspense, useState } from "react";
import { LocaleSwitcher } from "@/components/locale-switcher";

/**
 * Booking prototype, variant A chosen by Jair (1 Jan 2027).
 * Segmented search. From and to are ONLY operator configured points.
 * GTM critical fixes: fitted map with both pins and tile fallback,
 * validation, waitlist with no payment today, shareable URL state,
 * localized formats, pier wait and delay timeline, Galeão flight field,
 * price breakdown, mobile sticky CTA. No dev or coming soon copy.
 */
const COPY = {
  "pt-BR": { title:"Rio de Janeiro → Ilha Grande", sub:"Van e barco em uma reserva. Pontos definidos pelo operador.", from:"De onde", to:"Para onde", date:"Data", time:"Horário", pax:"Passageiros", search:"Buscar", seats:"lugares restantes", waitlist:"Lista de espera", joinWaitlist:"Entrar na lista de espera", joined:"Você entrou na lista de espera. Avisamos se abrir vaga.", checkout:"Reservar agora", reserved:"Pedido recebido. O operador confirma em seguida.", total:"Total", perPerson:"por pessoa", deposit:"Sinal de 50% hoje", rest:"Restante no embarque", nothingToday:"Nada a pagar hoje", estimated:"Total estimado se a vaga abrir", baggage:"Bagagem extra", baggageNote:"1 mala de 23 kg incluída por pessoa. Extra R$ 30 por mala.", cancelTitle:"Cancelamento", cancel:"Grátis até 48h antes do embarque, reembolso total. Entre 48h e 24h, reembolso de 50%. Menos de 24h ou não comparecer, sem reembolso.", copy:"Copiar link", copied:"Link copiado", copyFail:"Não foi possível copiar. Copie da barra de endereço.", route:"Rota e pontos", van:"Van", boat:"Barco incluído", pickupWindow:"Janela de embarque", arrival:"Chegada prevista", pierWait:"Espera no píer", delay:"Trânsito e mar podem atrasar. O operador avisa no WhatsApp e a reserva do barco é mantida.", flight:"Número do voo", flightNote:"Aeroporto do Galeão tem acréscimo de R$ 40 por pessoa. Informe o voo para monitorarmos atraso.", pastDate:"Escolha uma data a partir de hoje.", capacity:"Passageiros acima dos lugares restantes neste horário.", stale:"Seleção alterada. Clique em Buscar para atualizar preço e disponibilidade.", breakdown:"Detalhes do preço", mapFallback:"Mapa indisponível agora. A rota abaixo continua válida.", duration:"Duração total aproximada" },
  en: { title:"Rio de Janeiro → Ilha Grande", sub:"Van and boat in one booking. Points set by the operator.", from:"From", to:"To", date:"Date", time:"Time", pax:"Passengers", search:"Search", seats:"seats left", waitlist:"Waitlist", joinWaitlist:"Join the waitlist", joined:"You joined the waitlist. We will tell you if a seat opens.", checkout:"Book now", reserved:"Request received. The operator confirms next.", total:"Total", perPerson:"per person", deposit:"50% deposit today", rest:"Balance at pickup", nothingToday:"Nothing to pay today", estimated:"Estimated total if a seat opens", baggage:"Extra baggage", baggageNote:"One 23 kg bag included per person. Extra R$ 30 per bag.", cancelTitle:"Cancellation", cancel:"Free up to 48h before pickup, full refund. Between 48h and 24h, 50% refund. Under 24h or no show, no refund.", copy:"Copy link", copied:"Link copied", copyFail:"Copy failed. Copy from the address bar.", route:"Route and points", van:"Van", boat:"Boat included", pickupWindow:"Pickup window", arrival:"Estimated arrival", pierWait:"Wait at the pier", delay:"Traffic and sea conditions can delay the trip. The operator messages you on WhatsApp and your boat seat is kept.", flight:"Flight number", flightNote:"Galeão Airport adds R$ 40 per person. Share your flight so we can watch for delays.", pastDate:"Choose a date from today onwards.", capacity:"Passengers exceed the seats left at this time.", stale:"Selection changed. Click Search to refresh price and availability.", breakdown:"Price breakdown", mapFallback:"Map unavailable right now. The route below still applies.", duration:"Approximate total duration" },
  es: { title:"Río de Janeiro → Ilha Grande", sub:"Van y barco en una reserva. Puntos definidos por el operador.", from:"Desde", to:"Hasta", date:"Fecha", time:"Hora", pax:"Pasajeros", search:"Buscar", seats:"lugares restantes", waitlist:"Lista de espera", joinWaitlist:"Entrar en la lista de espera", joined:"Entraste en la lista de espera. Avisamos si se abre un lugar.", checkout:"Reservar ahora", reserved:"Pedido recibido. El operador confirma enseguida.", total:"Total", perPerson:"por persona", deposit:"Señal del 50% hoy", rest:"Resto al embarcar", nothingToday:"Nada que pagar hoy", estimated:"Total estimado si se abre un lugar", baggage:"Equipaje extra", baggageNote:"1 maleta de 23 kg incluida por persona. Extra 30 R$ por maleta.", cancelTitle:"Cancelación", cancel:"Gratis hasta 48h antes de la recogida, reembolso total. Entre 48h y 24h, reembolso del 50%. Menos de 24h o no presentarse, sin reembolso.", copy:"Copiar enlace", copied:"Enlace copiado", copyFail:"No se pudo copiar. Copia desde la barra de direcciones.", route:"Ruta y puntos", van:"Van", boat:"Barco incluido", pickupWindow:"Ventana de recogida", arrival:"Llegada prevista", pierWait:"Espera en el muelle", delay:"El tráfico y el mar pueden retrasar el viaje. El operador avisa por WhatsApp y tu lugar en el barco se mantiene.", flight:"Número de vuelo", flightNote:"El aeropuerto de Galeão suma 40 R$ por persona. Indica tu vuelo para vigilar retrasos.", pastDate:"Elige una fecha desde hoy.", capacity:"Los pasajeros superan los lugares restantes en este horario.", stale:"Selección cambiada. Pulsa Buscar para actualizar precio y disponibilidad.", breakdown:"Detalle del precio", mapFallback:"Mapa no disponible ahora. La ruta siguiente sigue válida.", duration:"Duración total aproximada" },
} as const;

const PICKUPS = [
  { id:"copacabana", label:"Copacabana. Av. Atlântica, Posto 5", lat:-22.9868, lng:-43.1897, surcharge:0 },
  { id:"ipanema", label:"Ipanema. Praça General Osório", lat:-22.9846, lng:-43.1988, surcharge:0 },
  { id:"leblon", label:"Leblon. Av. Ataulfo de Paiva", lat:-22.9840, lng:-43.2249, surcharge:0 },
  { id:"galeao", label:"Aeroporto do Galeão. Terminal 2", lat:-22.8099, lng:-43.2505, surcharge:40 },
];
const DROPOFFS = [
  { id:"abraao", label:"Vila do Abraão. Píer principal", lat:-23.1463, lng:-44.1720 },
  { id:"araca", label:"Praia do Araçá. Píer", lat:-23.1550, lng:-44.1850 },
];
const PIER = { label:"Conceição de Jacareí. Píer", lat:-22.9264, lng:-44.1028 };
const TIMES = [
  { time:"07:00", seats:8, window:"06:30 a 08:00", pierArrival:"11:00", wait:"30 min", boat:"11:30", arrival:"12:20", duration:"4h20 a 5h50" },
  { time:"10:30", seats:3, window:"09:30 a 11:00", pierArrival:"14:30", wait:"30 min", boat:"15:00", arrival:"15:50", duration:"4h50 a 6h20" },
  { time:"14:00", seats:0, window:"13:00 a 14:30", pierArrival:"18:00", wait:"30 min", boat:"18:30", arrival:"19:20", duration:"4h50 a 6h20" },
];
const PRICE = 240;
const BAG_PRICE = 30;

type Sel = { from:string; to:string; date:string; time:string; pax:number; bags:number; flight:string };
const DEFAULTS: Sel = { from:"copacabana", to:"abraao", date:"2027-06-12", time:"07:00", pax:2, bags:0, flight:"" };

function validSel(raw: Partial<Record<keyof Sel,string>>): Sel {
  return {
    from: PICKUPS.some(p=>p.id===raw.from) ? raw.from! : DEFAULTS.from,
    to: DROPOFFS.some(p=>p.id===raw.to) ? raw.to! : DEFAULTS.to,
    date: /^\d{4}-\d{2}-\d{2}$/.test(raw.date ?? "") ? raw.date! : DEFAULTS.date,
    time: TIMES.some(x=>x.time===raw.time) ? raw.time! : DEFAULTS.time,
    pax: Math.max(1, Math.min(14, Number(raw.pax) || DEFAULTS.pax)),
    bags: Math.max(0, Math.min(10, Number(raw.bags) || 0)),
    flight: (raw.flight ?? "").slice(0,12),
  };
}
function toQuery(s:Sel){
  const q=new URLSearchParams({from:s.from,to:s.to,date:s.date,time:s.time,pax:String(s.pax)});
  if(s.bags) q.set("bags",String(s.bags));
  if(s.flight) q.set("flight",s.flight);
  return q.toString();
}

/** Fitted OSM tile map: both pins plus pier, route line, tile fallback. */
function RouteMap({from,to,label,fallback,highlight,onSelect}:{from:typeof PICKUPS[0];to:typeof DROPOFFS[0];label:string;fallback:string;highlight:string;onSelect:(id:string)=>void}){
  const [tileError,setTileError]=useState(false);
  const zoom=9, size=256*Math.pow(2,zoom);
  const proj=(lat:number,lng:number)=>{ const x=(lng+180)/360*size; const s=Math.sin(lat*Math.PI/180); const y=(0.5-Math.log((1+s)/(1-s))/(4*Math.PI))*size; return {x,y}; };
  const pts=[proj(from.lat,from.lng),proj(PIER.lat,PIER.lng),proj(to.lat,to.lng)];
  const focusId=highlight; const pad=focusId==='route'?9000:4200;
  const ids=[from.id,'pier',to.id];
  const focus=pts[ids.indexOf(focusId)] ?? pts[0];
  const spanX=focusId==='route'?Math.max(...pts.map(p=>p.x))-Math.min(...pts.map(p=>p.x))+pad*2:pad*2.6;
  const spanY=spanX*0.55;
  const minX=focusId==='route'?Math.min(...pts.map(p=>p.x))-pad:focus.x-spanX/2;
  const maxX=minX+spanX;
  const minY=focusId==='route'?Math.min(...pts.map(p=>p.y))-pad:focus.y-spanY/2;
  const maxY=minY+spanY;
  const tiles:{x:number;y:number}[]=[];
  for(let tx=Math.floor(minX/256);tx<=Math.floor(maxX/256);tx++) for(let ty=Math.floor(minY/256);ty<=Math.floor(maxY/256);ty++) tiles.push({x:tx,y:ty});
  const pin=(p:{x:number;y:number},color:string,name:string,id:string)=>(<g key={id} role="button" aria-label={name} tabIndex={0} onClick={()=>onSelect(id)} onKeyDown={e=>{if(e.key==='Enter')onSelect(id);}} className="cursor-pointer"><circle cx={p.x} cy={p.y} r={highlight===id?1900:1100} fill={color} stroke={highlight===id?"#17191F":"#fff"} strokeWidth={highlight===id?650:350}/><title>{name}</title></g>);
  return <div className="relative">
    <svg role="img" aria-label={label} viewBox={`${minX} ${minY} ${maxX-minX} ${maxY-minY}`} className="h-[320px] w-full bg-[#E4ECEA] transition-all duration-500 md:h-[380px]" preserveAspectRatio="xMidYMid slice">
      {!tileError && tiles.map(tl=><image key={`${tl.x}-${tl.y}`} href={`https://tile.openstreetmap.org/${zoom}/${tl.x}/${tl.y}.png`} x={tl.x*256} y={tl.y*256} width={256} height={256} onError={()=>setTileError(true)}/>)}
      <polyline points={pts.map(p=>`${p.x},${p.y}`).join(" ")} fill="none" stroke="#0B6FC2" strokeWidth={700} strokeLinejoin="round" strokeDasharray="1800 900"/>
      {pin(pts[0],"#0B6FC2",from.label,from.id)}{pin(pts[1],"#B4460F",PIER.label,'pier')}{pin(pts[2],"#0F766E",to.label,to.id)}
    </svg>
    {highlight!=='route' && <p role="status" className="absolute left-4 top-4 max-w-[85%] truncate rounded-2xl bg-white/95 px-4 py-3 text-sm font-bold shadow-sm" title={[from.label,PIER.label,to.label][ids.indexOf(highlight)]}>{[from.label,PIER.label,to.label][ids.indexOf(highlight)]}</p>}
    {tileError && <p className="absolute inset-x-4 top-4 rounded-2xl bg-white/95 px-4 py-3 text-sm font-medium shadow-sm">{fallback}</p>}
    <p className="absolute bottom-2 right-3 rounded bg-white/85 px-1.5 text-[11px] text-muted-foreground">© OpenStreetMap contributors</p>
  </div>;
}

export function BookingPrototype({locale,initial}:{locale:string;initial?:Record<string,string|undefined>}) {
  const t = COPY[locale as keyof typeof COPY] ?? COPY["pt-BR"];
  const intlLocale = locale==="en" ? "en-US" : locale==="es" ? "es-ES" : "pt-BR";
  const [draft,setDraft]=useState<Sel>(()=>validSel(initial??{}));
  const [applied,setApplied]=useState<Sel>(()=>validSel(initial??{}));
  const [copied,setCopied]=useState<"idle"|"ok"|"fail">("idle");
  const [done,setDone]=useState(false);
  const [variant,setVariant]=useState<"a"|"b"|"c">(initial?.variant==="b"||initial?.variant==="c"?initial.variant:"a");
  const [highlight,setHighlight]=useState("route");
  const [step,setStep]=useState(1);


  const selected=TIMES.find(x=>x.time===applied.time)!;
  const draftTime=TIMES.find(x=>x.time===draft.time)!;
  const fromPoint=PICKUPS.find(x=>x.id===applied.from)!;
  const toPoint=DROPOFFS.find(x=>x.id===applied.to)!;
  const unit=PRICE+fromPoint.surcharge;
  const total=unit*applied.pax+BAG_PRICE*applied.bags;
  const waitlist=selected.seats===0;
  const today=new Date(); today.setHours(0,0,0,0);
  const pastDate=new Date(`${draft.date}T00:00:00`)<today;
  const overCapacity=draftTime.seats>0 && draft.pax>draftTime.seats;
  const invalid=pastDate||overCapacity;
  const stale=JSON.stringify(draft)!==JSON.stringify(applied);
  const money=(v:number)=>new Intl.NumberFormat(intlLocale,{style:"currency",currency:"BRL",maximumFractionDigits:0}).format(v);
  const dateLabel=new Intl.DateTimeFormat(intlLocale,{weekday:"short",day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(new Date(`${applied.date}T12:00:00Z`));

  function search(){
    if(invalid) return;
    setApplied(draft); setDone(false);
    window.history.replaceState(null,"",`${window.location.pathname}?variant=${variant}&${toQuery(draft)}`);
  }
  async function copyLink(){
    const url=`${window.location.origin}${window.location.pathname}?variant=${variant}&${toQuery(applied)}`;
    try{ await navigator.clipboard.writeText(url); setCopied("ok"); }
    catch{ setCopied("fail"); }
    setTimeout(()=>setCopied("idle"),3000);
  }
  function selectPoint(id:string){
    setHighlight(id);
    if(PICKUPS.some(p=>p.id===id)) setDraft(d=>({...d,from:id}));
    if(DROPOFFS.some(p=>p.id===id)) setDraft(d=>({...d,to:id}));
  }
  const field="min-w-0 flex-1 px-4 py-3";
  const label="block text-xs font-semibold uppercase tracking-wide text-muted-foreground";
  const control="w-full min-w-0 truncate bg-transparent text-base font-semibold outline-none";
  const cta = waitlist ? t.joinWaitlist : t.checkout;

  return <main className="mx-auto w-full max-w-6xl px-5 pb-28 pt-10 lg:pb-10">
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-bold text-accent">Ilha Grande Transfers. transferbase.app</p>
        <h1 className="mt-2 text-4xl font-bold">{t.title}</h1>
        <p className="mt-2 text-muted-foreground">{t.sub}</p>
      </div>
      <Suspense><LocaleSwitcher/></Suspense>
    </div>

    <section aria-label={t.search} className="mt-6 flex flex-col gap-2 rounded-[28px] bg-white p-3 shadow-sm md:flex-row md:items-center md:rounded-full">
      <div className={field}><label className={label} htmlFor="from">{t.from}</label>
        <select id="from" title={PICKUPS.find(p=>p.id===draft.from)?.label} className={control} value={draft.from} onChange={e=>setDraft({...draft,from:e.target.value})}>{PICKUPS.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></div>
      <div className={field}><label className={label} htmlFor="to">{t.to}</label>
        <select id="to" title={DROPOFFS.find(p=>p.id===draft.to)?.label} className={control} value={draft.to} onChange={e=>setDraft({...draft,to:e.target.value})}>{DROPOFFS.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select></div>
      <div className={field}><label className={label} htmlFor="date">{t.date}</label>
        <input id="date" type="date" min={today.toISOString().slice(0,10)} aria-invalid={pastDate} className={control} value={draft.date} onChange={e=>setDraft({...draft,date:e.target.value})}/></div>
      <div className={field}><label className={label} htmlFor="time">{t.time}</label>
        <select id="time" className={control} value={draft.time} onChange={e=>setDraft({...draft,time:e.target.value})}>{TIMES.map(x=><option key={x.time} value={x.time}>{x.time}{x.seats===0?` · ${t.waitlist}`:` · ${x.seats} ${t.seats}`}</option>)}</select></div>
      <div className={field}><label className={label} htmlFor="pax">{t.pax}</label>
        <input id="pax" type="number" min={1} max={14} aria-invalid={overCapacity} className={control} value={draft.pax} onChange={e=>setDraft({...draft,pax:Math.max(1,Math.min(14,Number(e.target.value)||1))})}/></div>
      <button onClick={search} disabled={invalid} className="rounded-full bg-accent px-7 py-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">{t.search}</button>
    </section>
    {variant==="b" && <div className="mt-4 grid gap-3 sm:grid-cols-3" role="group" aria-label={t.time}>
      {TIMES.map(x=><button key={x.time} onClick={()=>setDraft({...draft,time:x.time})} aria-pressed={draft.time===x.time} className={`rounded-[20px] bg-white p-4 text-left shadow-sm ring-2 ${draft.time===x.time?"ring-accent":"ring-transparent"}`}>
        <span className="block text-xl font-bold">{x.time}</span>
        <span className="text-sm text-muted-foreground">{t.pickupWindow} {x.window}</span>
        <span className="mt-1 block font-semibold">{x.seats>0?`${x.seats} ${t.seats}`:t.waitlist}</span>
      </button>)}
    </div>}
    {variant==="c" && <ol className="mt-4 flex flex-wrap gap-2" aria-label="Steps">
      {[t.from+" → "+t.to,t.date+" · "+t.time,t.total].map((name,i)=><li key={name}><button onClick={()=>setStep(i+1)} aria-current={step===i+1?"step":undefined} className={`rounded-full px-4 py-2 font-semibold ${step===i+1?"bg-accent text-white":"bg-white"}`}>{i+1}. {name}</button></li>)}
    </ol>}
    {pastDate && <p role="alert" className="mt-3 font-medium text-red-700">{t.pastDate}</p>}
    {overCapacity && <p role="alert" className="mt-3 font-medium text-red-700">{t.capacity} {draftTime.seats} {t.seats}.</p>}
    {stale && !invalid && <p role="status" className="mt-3 font-medium text-amber-800">{t.stale}</p>}
    {draft.from==="galeao" && <div className="mt-4 max-w-md rounded-[20px] bg-white p-4 shadow-sm">
      <label className={label} htmlFor="flight">{t.flight}</label>
      <input id="flight" value={draft.flight} onChange={e=>setDraft({...draft,flight:e.target.value.toUpperCase()})} placeholder="LA1234" className="mt-1 w-full rounded-2xl border border-input px-4 py-3 font-semibold"/>
      <p className="mt-2 text-sm text-muted-foreground">{t.flightNote}</p>
    </div>}

    <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <section className="overflow-hidden rounded-[28px] bg-white shadow-sm">
        <RouteMap from={fromPoint} to={toPoint} label={t.route} fallback={t.mapFallback} highlight={highlight} onSelect={selectPoint}/>
        <div className="p-5">
          <h2 className="text-xl font-bold">{t.route}</h2>
          <ol className="mt-4 space-y-4">
            <li className="min-w-0"><button onClick={()=>selectPoint(fromPoint.id)} aria-pressed={highlight===fromPoint.id} className="block w-full truncate text-left font-bold" title={fromPoint.label}>1. {fromPoint.label}</button><span className="text-muted-foreground">{t.van}. {t.pickupWindow} {selected.window}.</span></li>
            <li className="min-w-0"><button onClick={()=>selectPoint("pier")} aria-pressed={highlight==="pier"} className="block w-full truncate text-left font-bold" title={PIER.label}>2. {PIER.label}</button><span className="text-muted-foreground">{selected.pierArrival}. {t.pierWait} {selected.wait}. {t.boat} {selected.boat}.</span></li>
            <li className="min-w-0"><button onClick={()=>selectPoint(toPoint.id)} aria-pressed={highlight===toPoint.id} className="block w-full truncate text-left font-bold" title={toPoint.label}>3. {toPoint.label}</button><span className="text-muted-foreground">{t.arrival} {selected.arrival}. {t.duration} {selected.duration}.</span></li>
          </ol>
          <p className="mt-4 text-sm text-muted-foreground">{t.delay}</p>
        </div>
      </section>

      <aside className="h-fit rounded-[28px] bg-white p-6 shadow-sm" role="status">
        <p className="text-2xl font-bold">{money(unit)} <span className="text-sm font-medium text-muted-foreground">{t.perPerson}</span></p>
        {fromPoint.surcharge>0 && <p className="mt-1 text-sm text-muted-foreground">{t.flightNote}</p>}
        <p className="mt-2">{dateLabel} · {applied.time} · {waitlist?t.waitlist:`${selected.seats} ${t.seats}`}</p>
        <label className="mt-5 block">{t.baggage}
          <input type="number" min={0} max={10} value={draft.bags} onChange={e=>setDraft({...draft,bags:Math.max(0,Math.min(10,Number(e.target.value)||0))})} className="mt-1 w-full rounded-2xl border border-input px-4 py-3"/>
        </label>
        <p className="mt-2 text-sm text-muted-foreground">{t.baggageNote}</p>
        <h3 className="mt-4 font-bold">{t.cancelTitle}</h3>
        <p className="mt-1 text-sm">{t.cancel}</p>
        <div className="mt-5 border-t pt-4" aria-label={t.breakdown}>
          <p className="flex justify-between text-sm"><span>{money(unit)} × {applied.pax}</span><span>{money(unit*applied.pax)}</span></p>
          {applied.bags>0 && <p className="mt-1 flex justify-between text-sm"><span>{t.baggage} × {applied.bags}</span><span>{money(BAG_PRICE*applied.bags)}</span></p>}
          <p className="mt-2 flex justify-between font-bold"><span>{waitlist?t.estimated:t.total}</span><span>{money(total)}</span></p>
          {waitlist
            ? <p className="mt-1 flex justify-between text-sm font-semibold text-emerald-800"><span>{t.nothingToday}</span><span>{money(0)}</span></p>
            : <><p className="mt-1 flex justify-between text-sm text-muted-foreground"><span>{t.deposit}</span><span>{money(total/2)}</span></p>
              <p className="mt-1 flex justify-between text-sm text-muted-foreground"><span>{t.rest}</span><span>{money(total/2)}</span></p></>}
        </div>
        {done
          ? <p role="status" className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 font-semibold text-emerald-900">{waitlist?t.joined:t.reserved}</p>
          : <button onClick={()=>setDone(true)} className="mt-5 w-full rounded-full bg-accent px-5 py-4 font-semibold text-white">{cta}</button>}
        <button onClick={copyLink} aria-live="polite" className="mt-3 w-full rounded-full border border-input px-5 py-3 font-semibold">{copied==="ok"?`✓ ${t.copied}`:copied==="fail"?t.copyFail:t.copy}</button>
      </aside>
    </div>

    <nav aria-label="Variants" className="fixed bottom-20 left-1/2 z-20 flex -translate-x-1/2 gap-1 rounded-full bg-[#17191F] p-1.5 shadow-xl lg:bottom-5">
      {([["a","A"],["b","B"],["c","C"]] as const).map(([v,name])=><button key={v} onClick={()=>{setVariant(v);window.history.replaceState(null,"",`${window.location.pathname}?variant=${v}&${toQuery(applied)}`);}} aria-pressed={variant===v} className={`rounded-full px-5 py-2.5 font-bold ${variant===v?"bg-white text-[#17191F]":"text-white"}`}>{name}</button>)}
    </nav>
    <div className="fixed inset-x-0 bottom-0 z-10 flex items-center justify-between gap-4 border-t bg-white/95 px-5 py-3 shadow-lg backdrop-blur lg:hidden">
      <div className="min-w-0"><p className="truncate font-bold">{money(total)}</p><p className="truncate text-xs text-muted-foreground">{dateLabel} · {applied.time}</p></div>
      <button onClick={()=>setDone(true)} className="shrink-0 rounded-full bg-accent px-6 py-3 font-semibold text-white">{cta}</button>
    </div>
  </main>;
}
