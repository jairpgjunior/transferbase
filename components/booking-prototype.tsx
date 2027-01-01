"use client";
import { useEffect, useRef, useState } from "react";
import { LocaleSwitcher } from "@/components/locale-switcher";

/**
 * Booking prototype A B C, bottom variant navigation (Jair, 1 Jan 2027).
 * A segmented search (chosen direction), B time cards, C functional steps.
 * From and to are ONLY operator configured points with complete addresses.
 * Summary is live. No stale Buscar state. Selection persists in the URL,
 * including extra bags, and survives language switching.
 */
const COPY = {
  "pt-BR": { title:"Rio de Janeiro → Ilha Grande", sub:"Van e barco em uma reserva. Pontos definidos pelo operador.", from:"De onde", to:"Para onde", date:"Data", time:"Horário", pax:"Passageiros", search:"Buscar", seats:"lugares restantes", waitlist:"Lista de espera", joinWaitlist:"Entrar na lista de espera", joined:"Você entrou na lista de espera. Avisamos se abrir vaga.", checkout:"Reservar agora", reserved:"Pedido recebido. O operador confirma em seguida.", total:"Total", perPerson:"por pessoa", deposit:"Sinal de 50% hoje", rest:"Restante no embarque", nothingToday:"Nada a pagar hoje", estimated:"Total estimado se a vaga abrir", baggage:"Bagagem extra", baggageNote:"1 mala de 23 kg incluída por pessoa. Extra R$ 30 por mala.", cancelTitle:"Cancelamento", cancel:"Grátis até 48h antes do embarque, reembolso total. Entre 48h e 24h, reembolso de 50%. Menos de 24h ou não comparecer, sem reembolso.", copy:"Copiar link", copied:"Link copiado", copyFail:"Não foi possível copiar. Copie da barra de endereço.", route:"Rota e pontos", van:"Van", boat:"Barco incluído", pickupWindow:"Janela de embarque", windowExplain:"A van passa por vários pontos, por isso o embarque é numa janela de horário. Fique pronto no início da janela. O operador confirma o horário exato no WhatsApp na véspera.", arrival:"Chegada prevista", pierWait:"Espera no píer", delay:"Trânsito e mar podem atrasar. O operador avisa no WhatsApp e a reserva do barco é mantida.", flight:"Número do voo", flightNote:"Aeroporto do Galeão tem acréscimo de R$ 40 por pessoa. Informe o voo para monitorarmos atraso.", pastDate:"Escolha uma data a partir de hoje.", capacity:"Passageiros acima dos lugares restantes neste horário.", minPax:"Informe pelo menos 1 passageiro.", breakdown:"Detalhes do preço", mapFallback:"Mapa indisponível agora. A rota abaixo continua válida.", duration:"Duração total aproximada", zoomIn:"Aproximar mapa", zoomOut:"Afastar mapa", fitRoute:"Ver rota inteira", close:"Fechar", next:"Continuar", back:"Voltar", steps:["Pontos","Data e horário","Revisar e reservar"], windowSep:"às", invalidTotal:"Corrija a seleção para ver o total." },
  en: { title:"Rio de Janeiro → Ilha Grande", sub:"Van and boat in one booking. Points set by the operator.", from:"From", to:"To", date:"Date", time:"Time", pax:"Passengers", search:"Search", seats:"seats left", waitlist:"Waitlist", joinWaitlist:"Join the waitlist", joined:"You joined the waitlist. We will tell you if a seat opens.", checkout:"Book now", reserved:"Request received. The operator confirms next.", total:"Total", perPerson:"per person", deposit:"50% deposit today", rest:"Balance at pickup", nothingToday:"Nothing to pay today", estimated:"Estimated total if a seat opens", baggage:"Extra baggage", baggageNote:"One 23 kg bag included per person. Extra R$ 30 per bag.", cancelTitle:"Cancellation", cancel:"Free up to 48h before pickup, full refund. Between 48h and 24h, 50% refund. Under 24h or no show, no refund.", copy:"Copy link", copied:"Link copied", copyFail:"Copy failed. Copy from the address bar.", route:"Route and points", van:"Van", boat:"Boat included", pickupWindow:"Pickup window", windowExplain:"The van stops at several points, so pickup happens inside a time window. Be ready at the start of the window. The operator confirms your exact time on WhatsApp the day before.", arrival:"Estimated arrival", pierWait:"Wait at the pier", delay:"Traffic and sea conditions can delay the trip. The operator messages you on WhatsApp and your boat seat is kept.", flight:"Flight number", flightNote:"Galeão Airport adds R$ 40 per person. Share your flight so we can watch for delays.", pastDate:"Choose a date from today onwards.", capacity:"Passengers exceed the seats left at this time.", minPax:"Enter at least 1 passenger.", breakdown:"Price breakdown", mapFallback:"Map unavailable right now. The route below still applies.", duration:"Approximate total duration", zoomIn:"Zoom map in", zoomOut:"Zoom map out", fitRoute:"Fit whole route", close:"Close", next:"Continue", back:"Back", steps:["Points","Date and time","Review and book"], windowSep:"to", invalidTotal:"Fix the selection to see the total." },
  es: { title:"Río de Janeiro → Ilha Grande", sub:"Van y barco en una reserva. Puntos definidos por el operador.", from:"Desde", to:"Hasta", date:"Fecha", time:"Hora", pax:"Pasajeros", search:"Buscar", seats:"lugares restantes", waitlist:"Lista de espera", joinWaitlist:"Entrar en la lista de espera", joined:"Entraste en la lista de espera. Avisamos si se abre un lugar.", checkout:"Reservar ahora", reserved:"Pedido recibido. El operador confirma enseguida.", total:"Total", perPerson:"por persona", deposit:"Señal del 50% hoy", rest:"Resto al embarcar", nothingToday:"Nada que pagar hoy", estimated:"Total estimado si se abre un lugar", baggage:"Equipaje extra", baggageNote:"1 maleta de 23 kg incluida por persona. Extra 30 R$ por maleta.", cancelTitle:"Cancelación", cancel:"Gratis hasta 48h antes de la recogida, reembolso total. Entre 48h y 24h, reembolso del 50%. Menos de 24h o no presentarse, sin reembolso.", copy:"Copiar enlace", copied:"Enlace copiado", copyFail:"No se pudo copiar. Copia desde la barra de direcciones.", route:"Ruta y puntos", van:"Van", boat:"Barco incluido", pickupWindow:"Ventana de recogida", windowExplain:"La van pasa por varios puntos, por eso la recogida es dentro de una ventana de horario. Estate listo al inicio de la ventana. El operador confirma la hora exacta por WhatsApp la víspera.", arrival:"Llegada prevista", pierWait:"Espera en el muelle", delay:"El tráfico y el mar pueden retrasar el viaje. El operador avisa por WhatsApp y tu lugar en el barco se mantiene.", flight:"Número de vuelo", flightNote:"El aeropuerto de Galeão suma 40 R$ por persona. Indica tu vuelo para vigilar retrasos.", pastDate:"Elige una fecha desde hoy.", capacity:"Los pasajeros superan los lugares restantes en este horario.", minPax:"Indica al menos 1 pasajero.", breakdown:"Detalle del precio", mapFallback:"Mapa no disponible ahora. La ruta siguiente sigue válida.", duration:"Duración total aproximada", zoomIn:"Acercar mapa", zoomOut:"Alejar mapa", fitRoute:"Ver ruta completa", close:"Cerrar", next:"Continuar", back:"Volver", steps:["Puntos","Fecha y hora","Revisar y reservar"], windowSep:"a", invalidTotal:"Corrige la selección para ver el total." },
} as const;

const PICKUPS = [
  { id:"copacabana", label:"Copacabana", address:"Av. Atlântica, 1702, Posto 5, Copacabana, Rio de Janeiro", lat:-22.9868, lng:-43.1897, surcharge:0 },
  { id:"ipanema", label:"Ipanema", address:"Praça General Osório, s/n, Rua Jangadeiros, Ipanema, Rio de Janeiro", lat:-22.9846, lng:-43.1988, surcharge:0 },
  { id:"leblon", label:"Leblon", address:"Av. Ataulfo de Paiva, 1079, Leblon, Rio de Janeiro", lat:-22.9840, lng:-43.2249, surcharge:0 },
  { id:"galeao", label:"Aeroporto do Galeão", address:"Av. Vinte de Janeiro, s/n, Terminal 2, Ilha do Governador, Rio de Janeiro", lat:-22.8099, lng:-43.2505, surcharge:40 },
];
const DROPOFFS = [
  { id:"abraao", label:"Vila do Abraão", address:"Rua da Praia, s/n, píer principal, Vila do Abraão, Ilha Grande, Angra dos Reis", lat:-23.1463, lng:-44.1720 },
  { id:"araca", label:"Praia do Araçá", address:"Estrada do Araçá, s/n, píer da Praia do Araçá, Ilha Grande, Angra dos Reis", lat:-23.1550, lng:-44.1850 },
];
const PIER = { id:"pier", label:"Conceição de Jacareí", address:"Av. Getúlio Vargas, s/n, píer de Conceição de Jacareí, Mangaratiba", lat:-22.9264, lng:-44.1028 };
const TIMES = [
  { time:"07:00", seats:8, windowStart:"06:30", windowEnd:"08:00", pierArrival:"11:00", wait:"30 min", boat:"11:30", arrival:"12:20", durationStart:"4h20", durationEnd:"5h50" },
  { time:"10:30", seats:3, windowStart:"09:30", windowEnd:"11:00", pierArrival:"14:30", wait:"30 min", boat:"15:00", arrival:"15:50", durationStart:"4h50", durationEnd:"6h20" },
  { time:"14:00", seats:0, windowStart:"13:00", windowEnd:"14:30", pierArrival:"18:00", wait:"30 min", boat:"18:30", arrival:"19:20", durationStart:"4h50", durationEnd:"6h20" },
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
    pax: Math.max(0, Math.min(14, Number(raw.pax) || DEFAULTS.pax)),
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

type Point = { id:string; label:string; address:string; lat:number; lng:number };
/** Fitted OSM map. Route, markers, popup, zoom controls, address click.
 * Coordinates are projected once at zoom 11. The fit span is derived from the
 * actual route bounding box (not fixed constants), marker size is a fraction
 * of the visible span, so markers stay separated and clickable at every zoom.
 * Highlighting a point zooms to 40% of the fit span centred on that point.
 * Zoom buttons scale the span; tile zoom follows so tiles stay sharp. */
function RouteMap({from,to,labels,highlight,onSelect}:{from:Point;to:Point;labels:{route:string;fallback:string;zoomIn:string;zoomOut:string;fitRoute:string;close:string};highlight:string;onSelect:(id:string)=>void}){
  const [tileError,setTileError]=useState(false);
  const [zoomOffset,setZoomOffset]=useState(0);
  const boxRef=useRef<HTMLDivElement>(null);
  const [aspect,setAspect]=useState(1.9);
  useEffect(()=>{
    const el=boxRef.current; if(!el) return;
    const update=()=>{ const r=el.getBoundingClientRect(); if(r.width>0&&r.height>0) setAspect(r.width/r.height); };
    update();
    const ro=new ResizeObserver(update); ro.observe(el);
    return ()=>ro.disconnect();
  },[]);
  const BASE_ZOOM=11, size=256*Math.pow(2,BASE_ZOOM);
  const proj=(lat:number,lng:number)=>{ const x=(lng+180)/360*size; const sn=Math.sin(lat*Math.PI/180); const y=(0.5-Math.log((1+sn)/(1-sn))/(4*Math.PI))*size; return {x,y}; };
  const points=[from,PIER,to];
  const pts=points.map(p=>proj(p.lat,p.lng));
  const ids=points.map(p=>p.id);
  const minPx=Math.min(...pts.map(p=>p.x)), maxPx=Math.max(...pts.map(p=>p.x));
  const minPy=Math.min(...pts.map(p=>p.y)), maxPy=Math.max(...pts.map(p=>p.y));
  const ASPECT=aspect; // measured box aspect, so slice never crops markers
  const fitSpanX=Math.max((maxPx-minPx)*1.3,(maxPy-minPy)*ASPECT*1.3,600);
  const focusIdx=ids.indexOf(highlight);
  const centre=focusIdx>=0?pts[focusIdx]:{x:(minPx+maxPx)/2,y:(minPy+maxPy)/2};
  const baseSpan=focusIdx>=0?fitSpanX*0.4:fitSpanX;
  const spanX=baseSpan/Math.pow(2,zoomOffset);
  const spanY=spanX/ASPECT;
  const minX=centre.x-spanX/2, minY=centre.y-spanY/2;
  const tileZoom=Math.max(8,Math.min(15,BASE_ZOOM+zoomOffset+(focusIdx>=0?1:0)));
  const tileUnit=256*Math.pow(2,BASE_ZOOM-tileZoom); // tile size in projected units
  const tiles:{x:number;y:number}[]=[];
  for(let tx=Math.floor(minX/tileUnit);tx<=Math.floor((minX+spanX)/tileUnit);tx++)
    for(let ty=Math.floor(minY/tileUnit);ty<=Math.floor((minY+spanY)/tileUnit);ty++) tiles.push({x:tx,y:ty});
  const pin=(pt:{x:number;y:number},color:string,point:Point)=>{
    const active=highlight===point.id;
    const r=spanX*(active?0.02:0.014);
    return <g key={point.id} role="button" aria-label={`${point.label}. ${point.address}`} tabIndex={0} onClick={()=>onSelect(point.id)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onSelect(point.id);}}} className="cursor-pointer"><circle cx={pt.x} cy={pt.y} r={r} fill={color} stroke={active?"#17191F":"#fff"} strokeWidth={r*0.35}/><title>{`${point.label}. ${point.address}`}</title></g>;
  };
  const popup=focusIdx>=0?points[focusIdx]:undefined;
  const controlBtn="flex h-10 w-10 items-center justify-center rounded-full bg-white text-lg font-bold shadow-md transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40";
  return <div className="relative" ref={boxRef}>
    <svg role="img" aria-label={labels.route} viewBox={`${minX} ${minY} ${spanX} ${spanY}`} className="h-[320px] w-full bg-[#E4ECEA] md:h-[380px]" preserveAspectRatio="xMidYMid slice">
      {!tileError && tiles.map(tl=><image key={`${tileZoom}-${tl.x}-${tl.y}`} href={`https://tile.openstreetmap.org/${tileZoom}/${tl.x}/${tl.y}.png`} x={tl.x*tileUnit} y={tl.y*tileUnit} width={tileUnit} height={tileUnit} onError={()=>setTileError(true)}/>)}
      <polyline points={pts.map(p=>`${p.x},${p.y}`).join(" ")} fill="none" stroke="#0B6FC2" strokeWidth={spanX*0.006} strokeLinejoin="round" strokeDasharray={`${spanX*0.02} ${spanX*0.012}`}/>
      {pin(pts[0],"#0B6FC2",from)}{pin(pts[1],"#B4460F",PIER)}{pin(pts[2],"#0F766E",to)}
    </svg>
    <div className="absolute right-3 top-3 flex flex-col gap-2">
      <button type="button" aria-label={labels.zoomIn} disabled={zoomOffset>=3} onClick={()=>setZoomOffset(z=>Math.min(3,z+1))} className={controlBtn}>+</button>
      <button type="button" aria-label={labels.zoomOut} disabled={zoomOffset<=-1} onClick={()=>setZoomOffset(z=>Math.max(-1,z-1))} className={controlBtn}>−</button>
      <button type="button" aria-label={labels.fitRoute} title={labels.fitRoute} onClick={()=>{onSelect("route");setZoomOffset(0);}} className={`${controlBtn} text-sm`}>⤢</button>
    </div>
    {popup && <div role="status" className="absolute left-3 top-3 max-w-[calc(100%-5.5rem)] rounded-2xl bg-white/95 px-4 py-3 pr-10 shadow-md sm:max-w-sm">
      <p className="font-bold">{popup.label}</p>
      <p className="mt-0.5 text-sm text-muted-foreground">{popup.address}</p>
      <button type="button" aria-label={labels.close} onClick={()=>onSelect("route")} className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full font-bold hover:bg-muted">×</button>
    </div>}
    {tileError && <p className="absolute inset-x-3 bottom-8 rounded-2xl bg-white/95 px-4 py-3 text-sm font-medium shadow-sm">{labels.fallback}</p>}
    <p className="absolute bottom-2 right-3 rounded bg-white/85 px-1.5 text-[11px] text-muted-foreground">© OpenStreetMap contributors</p>
  </div>;
}

/**
 * Deterministic money/date formatting. Intl output differs between the
 * Node ICU on the server and Chromium ICU on the client (e.g. the space
 * after R$ in pt-BR), which caused React hydration error #418 in CI.
 */
const WEEKDAYS = {
  "pt-BR": ["dom.","seg.","ter.","qua.","qui.","sex.","sáb."],
  en: ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],
  es: ["dom","lun","mar","mié","jue","vie","sáb"],
} as const;
const MONTHS = {
  "pt-BR": ["jan.","fev.","mar.","abr.","mai.","jun.","jul.","ago.","set.","out.","nov.","dez."],
  en: ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],
  es: ["ene","feb","mar","abr","may","jun","jul","ago","sept","oct","nov","dic"],
} as const;
function formatMoney(locale:string,v:number){
  const sep=locale==="en" ? "," : ".";
  const grouped=String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g,sep);
  return locale==="en" ? `R$${grouped}` : locale==="es" ? `${grouped} R$` : `R$ ${grouped}`;
}
function formatDate(locale:string,iso:string){
  const [y,m,d]=iso.split("-").map(Number);
  const weekday=new Date(Date.UTC(y,m-1,d)).getUTCDay();
  const loc=(locale==="en"||locale==="es" ? locale : "pt-BR") as keyof typeof WEEKDAYS;
  if(loc==="en") return `${WEEKDAYS.en[weekday]}, ${MONTHS.en[m-1]} ${d}, ${y}`;
  if(loc==="es") return `${WEEKDAYS.es[weekday]}, ${d} ${MONTHS.es[m-1]} ${y}`;
  return `${WEEKDAYS["pt-BR"][weekday]}, ${d} de ${MONTHS["pt-BR"][m-1]} de ${y}`;
}

export function BookingPrototype({locale,initial}:{locale:string;initial?:Record<string,string|undefined>}) {
  const t = COPY[locale as keyof typeof COPY] ?? COPY["pt-BR"];
  const [sel,setSel]=useState<Sel>(()=>validSel(initial??{}));
  const [copied,setCopied]=useState<"idle"|"ok"|"fail">("idle");
  const [done,setDone]=useState(false);
  const [variant,setVariant]=useState<"a"|"b"|"c">(initial?.variant==="b"||initial?.variant==="c"?initial.variant:"a");
  const [highlight,setHighlight]=useState("route");
  const [step,setStep]=useState(1);

  useEffect(()=>{
    window.history.replaceState(null,"",`${window.location.pathname}?variant=${variant}&${toQuery(sel)}`);
  },[sel,variant]);

  const selected=TIMES.find(x=>x.time===sel.time)!;
  const fromPoint=PICKUPS.find(x=>x.id===sel.from)!;
  const toPoint=DROPOFFS.find(x=>x.id===sel.to)!;
  const unit=PRICE+fromPoint.surcharge;
  const total=unit*sel.pax+BAG_PRICE*sel.bags;
  const waitlist=selected.seats===0;
  const todayStr=new Date().toISOString().slice(0,10);
  const pastDate=!sel.date || Number.isNaN(Date.parse(`${sel.date}T00:00:00Z`)) || sel.date<todayStr;
  const overCapacity=selected.seats>0 && sel.pax>selected.seats;
  const minPax=sel.pax<1;
  const invalid=pastDate||overCapacity||minPax;
  const money=(v:number)=>formatMoney(locale,v);
  const dateLabel=!sel.date || Number.isNaN(Date.parse(`${sel.date}T00:00:00Z`)) ? "" : formatDate(locale,sel.date);
  const windowLabel=`${selected.windowStart} ${t.windowSep} ${selected.windowEnd}`;
  const durationLabel=`${selected.durationStart} ${t.windowSep} ${selected.durationEnd}`;

  function update(patch:Partial<Sel>){ setSel(s=>({...s,...patch})); setDone(false); }
  async function copyLink(){
    const url=`${window.location.origin}${window.location.pathname}?variant=${variant}&${toQuery(sel)}`;
    try{ await navigator.clipboard.writeText(url); setCopied("ok"); }
    catch{ setCopied("fail"); }
    setTimeout(()=>setCopied("idle"),3000);
  }
  function selectPoint(id:string){
    setHighlight(id);
    if(PICKUPS.some(p=>p.id===id)) update({from:id});
    if(DROPOFFS.some(p=>p.id===id)) update({to:id});
  }
  const field="min-w-0 flex-1 px-4 py-3";
  const label="block text-xs font-semibold uppercase tracking-wide text-muted-foreground";
  const control="w-full min-w-0 bg-transparent text-base font-semibold outline-none";
  const cta = waitlist ? t.joinWaitlist : t.checkout;
  const showPoints=variant!=="c"||step===1;
  const showWhen=variant!=="c"||step===2;
  const showReview=variant==="c"&&step===3;

  return <main className="mx-auto w-full max-w-6xl px-5 pb-48 pt-10 lg:pb-28">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="order-2 w-full min-w-0 sm:order-1 sm:w-auto sm:flex-1">
        <p className="text-sm font-bold text-accent">Ilha Grande Transfers. transferbase.app</p>
        <h1 className="mt-2 text-4xl font-bold">{t.title}</h1>
        <p className="mt-2 text-muted-foreground">{t.sub}</p>
      </div>
      <div className="order-1 ml-auto shrink-0 sm:order-2 sm:ml-0"><LocaleSwitcher/></div>
    </div>

    {variant==="c" && <ol className="mt-6 flex flex-wrap gap-2" aria-label="Steps">
      {t.steps.map((name,i)=><li key={name}><button onClick={()=>setStep(i+1)} aria-current={step===i+1?"step":undefined} className={`rounded-full px-4 py-2 font-semibold ${step===i+1?"bg-accent text-white":"bg-white"}`}>{i+1}. {name}</button></li>)}
    </ol>}

    <section aria-label={t.search} className="mt-6 flex flex-col gap-2 rounded-[28px] bg-white p-3 shadow-sm md:flex-row md:items-center md:rounded-full">
      {showPoints && <>
        <div className={field}><label className={label} htmlFor="from">{t.from}</label>
          <select id="from" title={`${fromPoint.label}. ${fromPoint.address}`} className={control} value={sel.from} onChange={e=>{update({from:e.target.value});setHighlight(e.target.value);}}>{PICKUPS.map(p=><option key={p.id} value={p.id}>{p.label}. {p.address}</option>)}</select></div>
        <div className={field}><label className={label} htmlFor="to">{t.to}</label>
          <select id="to" title={`${toPoint.label}. ${toPoint.address}`} className={control} value={sel.to} onChange={e=>{update({to:e.target.value});setHighlight(e.target.value);}}>{DROPOFFS.map(p=><option key={p.id} value={p.id}>{p.label}. {p.address}</option>)}</select></div>
      </>}
      {showWhen && <>
        <div className={field}><label className={label} htmlFor="date">{t.date}</label>
          <input id="date" type="date" min={todayStr} aria-invalid={pastDate} className={control} value={sel.date} onChange={e=>update({date:e.target.value})}/></div>
        {variant!=="b" && <div className={field}><label className={label} htmlFor="time">{t.time}</label>
          <select id="time" className={control} value={sel.time} onChange={e=>update({time:e.target.value})}>{TIMES.map(x=><option key={x.time} value={x.time}>{x.time}{x.seats===0?` · ${t.waitlist}`:` · ${x.seats} ${t.seats}`}</option>)}</select></div>}
        <div className={field}><label className={label} htmlFor="pax">{t.pax}</label>
          <input id="pax" type="number" min={1} max={14} aria-invalid={overCapacity||minPax} className={control} value={sel.pax || ""} onChange={e=>update({pax:Math.max(0,Math.min(14,Number(e.target.value)||0))})}/></div>
      </>}
      {showReview && <p className="min-w-0 flex-1 px-4 py-3 font-semibold">{fromPoint.label} → {toPoint.label}. {dateLabel} · {sel.time} · {sel.pax} {t.pax.toLowerCase()}.</p>}
      {variant==="c"
        ? <div className="flex shrink-0 gap-2 px-2">
            {step>1 && <button onClick={()=>setStep(step-1)} className="rounded-full border border-input px-6 py-4 font-semibold">{t.back}</button>}
            {step<3 && <button onClick={()=>setStep(step+1)} disabled={step===2&&invalid} className="rounded-full bg-accent px-7 py-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">{t.next}</button>}
          </div>
        : <button onClick={()=>document.getElementById("booking-summary")?.scrollIntoView({behavior:"smooth",block:"center"})} disabled={invalid} className="shrink-0 rounded-full bg-accent px-7 py-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">{t.search}</button>}
    </section>

    {variant==="b" && <div className="mt-4 grid gap-3 sm:grid-cols-3" role="group" aria-label={t.time}>
      {TIMES.map(x=><button key={x.time} onClick={()=>update({time:x.time})} aria-pressed={sel.time===x.time} className={`rounded-[20px] bg-white p-4 text-left shadow-sm ring-2 ${sel.time===x.time?"ring-accent":"ring-transparent"}`}>
        <span className="block text-xl font-bold">{x.time}</span>
        <span className="text-sm text-muted-foreground">{t.pickupWindow} {x.windowStart} {t.windowSep} {x.windowEnd}</span>
        <span className="mt-1 block font-semibold">{x.seats>0?`${x.seats} ${t.seats}`:t.waitlist}</span>
      </button>)}
    </div>}
    {pastDate && <p role="alert" className="mt-3 font-medium text-red-700">{t.pastDate}</p>}
    {overCapacity && <p role="alert" className="mt-3 font-medium text-red-700">{t.capacity} {selected.seats} {t.seats}.</p>}
    {minPax && <p role="alert" className="mt-3 font-medium text-red-700">{t.minPax}</p>}
    {sel.from==="galeao" && showPoints && <div className="mt-4 max-w-md rounded-[20px] bg-white p-4 shadow-sm">
      <label className={label} htmlFor="flight">{t.flight}</label>
      <input id="flight" value={sel.flight} onChange={e=>update({flight:e.target.value.toUpperCase()})} placeholder="LA1234" className="mt-1 w-full rounded-2xl border border-input px-4 py-3 font-semibold"/>
      <p className="mt-2 text-sm text-muted-foreground">{t.flightNote}</p>
    </div>}

    <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <section className="overflow-hidden rounded-[28px] bg-white shadow-sm">
        <RouteMap from={fromPoint} to={toPoint} labels={{route:t.route,fallback:t.mapFallback,zoomIn:t.zoomIn,zoomOut:t.zoomOut,fitRoute:t.fitRoute,close:t.close}} highlight={highlight} onSelect={selectPoint}/>
        <div className="p-5">
          <h2 className="text-xl font-bold">{t.route}</h2>
          <ol className="mt-4 space-y-4">
            <li><button onClick={()=>selectPoint(fromPoint.id)} aria-pressed={highlight===fromPoint.id} className="block w-full text-left font-bold">{`1. ${fromPoint.label}. ${fromPoint.address}`}</button><span className="text-muted-foreground">{t.van}. {t.pickupWindow} {windowLabel}.</span></li>
            <li><button onClick={()=>selectPoint("pier")} aria-pressed={highlight==="pier"} className="block w-full text-left font-bold">{`2. ${PIER.label}. ${PIER.address}`}</button><span className="text-muted-foreground">{selected.pierArrival}. {t.pierWait} {selected.wait}. {t.boat} {selected.boat}.</span></li>
            <li><button onClick={()=>selectPoint(toPoint.id)} aria-pressed={highlight===toPoint.id} className="block w-full text-left font-bold">{`3. ${toPoint.label}. ${toPoint.address}`}</button><span className="text-muted-foreground">{t.arrival} {selected.arrival}. {t.duration} {durationLabel}.</span></li>
          </ol>
          <p className="mt-4 rounded-2xl bg-[#E6EEF4] px-4 py-3 text-sm"><strong>{t.pickupWindow} {windowLabel}.</strong> {t.windowExplain}</p>
          <p className="mt-3 text-sm text-muted-foreground">{t.delay}</p>
        </div>
      </section>

      <aside id="booking-summary" className="h-fit scroll-mt-24 rounded-[28px] bg-white p-6 shadow-sm" role="status">
        <p className="text-2xl font-bold">{money(unit)} <span className="text-sm font-medium text-muted-foreground">{t.perPerson}</span></p>
        {fromPoint.surcharge>0 && <p className="mt-1 text-sm text-muted-foreground">{t.flightNote}</p>}
        <p className="mt-2">{dateLabel} · {sel.time} · {waitlist?t.waitlist:`${selected.seats} ${t.seats}`}</p>
        <p className="mt-1 text-sm text-muted-foreground">{t.pickupWindow} {windowLabel}. {t.windowExplain}</p>
        <label className="mt-5 block">{t.baggage}
          <input aria-label={t.baggage} type="number" min={0} max={10} value={sel.bags} onChange={e=>update({bags:Math.max(0,Math.min(10,Number(e.target.value)||0))})} className="mt-1 w-full rounded-2xl border border-input px-4 py-3"/>
        </label>
        <p className="mt-2 text-sm text-muted-foreground">{t.baggageNote}</p>
        <h3 className="mt-4 font-bold">{t.cancelTitle}</h3>
        <p className="mt-1 text-sm">{t.cancel}</p>
        <div className={`mt-5 border-t pt-4 ${invalid?"opacity-50":""}`} aria-label={t.breakdown} aria-disabled={invalid}>
          <p className="flex justify-between text-sm"><span>{money(unit)} × {sel.pax}</span><span>{invalid?"—":money(unit*sel.pax)}</span></p>
          {sel.bags>0 && <p className="mt-1 flex justify-between text-sm"><span>{t.baggage} × {sel.bags}</span><span>{invalid?"—":money(BAG_PRICE*sel.bags)}</span></p>}
          <p className="mt-2 flex justify-between font-bold"><span>{waitlist?t.estimated:t.total}</span><span data-testid="booking-total">{invalid?"—":money(total)}</span></p>
          {invalid
            ? <p className="mt-1 text-sm font-medium text-red-700">{t.invalidTotal}</p>
            : waitlist
              ? <p className="mt-1 flex justify-between text-sm font-semibold text-emerald-800"><span>{t.nothingToday}</span><span>{money(0)}</span></p>
              : <><p className="mt-1 flex justify-between text-sm text-muted-foreground"><span>{t.deposit}</span><span>{money(total/2)}</span></p>
                <p className="mt-1 flex justify-between text-sm text-muted-foreground"><span>{t.rest}</span><span>{money(total/2)}</span></p></>}
        </div>
        {done && !invalid
          ? <p role="status" className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 font-semibold text-emerald-900">{waitlist?t.joined:t.reserved}</p>
          : <button onClick={()=>setDone(true)} disabled={invalid} className="mt-5 w-full rounded-full bg-accent px-5 py-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">{cta}</button>}
        <button onClick={copyLink} aria-live="polite" className="mt-3 w-full rounded-full border border-input px-5 py-3 font-semibold">{copied==="ok"?`✓ ${t.copied}`:copied==="fail"?t.copyFail:t.copy}</button>
      </aside>
    </div>

    <nav aria-label="Variants" className="fixed bottom-24 left-1/2 z-20 flex -translate-x-1/2 gap-1 rounded-full bg-[#17191F] p-1.5 shadow-xl lg:bottom-5">
      {([["a","A"],["b","B"],["c","C"]] as const).map(([v,name])=><button key={v} onClick={()=>setVariant(v)} aria-pressed={variant===v} className={`rounded-full px-5 py-2.5 font-bold ${variant===v?"bg-white text-[#17191F]":"text-white"}`}>{name}</button>)}
    </nav>
    <div className="fixed inset-x-0 bottom-0 z-10 flex items-center justify-between gap-4 border-t bg-white/95 px-5 py-3 shadow-lg backdrop-blur lg:hidden">
      <div className="min-w-0"><p className="truncate font-bold">{invalid?"—":money(total)}</p><p className="truncate text-xs text-muted-foreground">{dateLabel} · {sel.time}</p></div>
      <button onClick={()=>setDone(true)} disabled={invalid} className="shrink-0 rounded-full bg-accent px-6 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">{cta}</button>
    </div>
  </main>;
}
