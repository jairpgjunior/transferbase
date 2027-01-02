"use client";
import { useEffect, useMemo, useRef, useState } from "react";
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
  { id:"ipanema", label:"Ipanema", address:"Praça General Osório, Rua Jangadeiros, Ipanema, Rio de Janeiro", lat:-22.9846, lng:-43.1988, surcharge:0 },
  { id:"leblon", label:"Leblon", address:"Av. Ataulfo de Paiva, 1079, Leblon, Rio de Janeiro", lat:-22.9840, lng:-43.2249, surcharge:0 },
  { id:"galeao", label:"Aeroporto do Galeão", address:"Av. Vinte de Janeiro, s/n, Terminal 2, Ilha do Governador, Rio de Janeiro", lat:-22.8099, lng:-43.2505, surcharge:40 },
];
const DROPOFFS = [
  { id:"abraao", label:"Vila do Abraão", address:"Rua da Praia, píer principal, Vila do Abraão, Ilha Grande, Angra dos Reis", lat:-23.1463, lng:-44.1720 },
  { id:"araca", label:"Praia do Araçá", address:"Píer da Praia do Araçá, Ilha Grande, Angra dos Reis", lat:-23.1550, lng:-44.1850 },
];
const PIER = { id:"pier", label:"Conceição de Jacareí", address:"Av. Getúlio Vargas, píer de Conceição de Jacareí, Mangaratiba", lat:-22.9264, lng:-44.1028 };
const TIMES = [
  { time:"07:00", seats:8, windowStart:"06:30", windowEnd:"08:00", pierArrival:"11:00", wait:"30 min", boat:"11:30", arrival:"12:20", durationStart:"4h20", durationEnd:"5h50" },
  { time:"10:30", seats:3, windowStart:"09:30", windowEnd:"11:00", pierArrival:"14:30", wait:"30 min", boat:"15:00", arrival:"15:50", durationStart:"4h50", durationEnd:"6h20" },
  { time:"14:00", seats:0, windowStart:"13:00", windowEnd:"14:30", pierArrival:"18:00", wait:"30 min", boat:"18:30", arrival:"19:20", durationStart:"4h50", durationEnd:"6h20" },
];
const PRICE = 240;
const BAG_PRICE = 30;
type OperatorCtx = { name:string; price:number; windowStart:string; windowEnd:string };
function operatorCtx(raw?:Record<string,string|undefined>): OperatorCtx {
  const price=Number(raw?.price);
  const win=/^(\d{2}:\d{2})-(\d{2}:\d{2})$/.exec(raw?.window ?? "");
  return {
    name:(raw?.operator ?? "").replace(/[<>"']/g,"").slice(0,60) || "Ilha Grande Transfers",
    price:Number.isFinite(price)&&price>=1&&price<=10000 ? price : PRICE,
    windowStart:win?.[1] ?? "", windowEnd:win?.[2] ?? "",
  };
}
function shiftTime(hhmm:string,deltaMin:number){
  const [h,m]=hhmm.split(":").map(Number); const t=((h*60+m+deltaMin)%1440+1440)%1440;
  return `${String(Math.floor(t/60)).padStart(2,"0")}:${String(t%60).padStart(2,"0")}`;
}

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
function toQuery(s:Sel,op?:OperatorCtx){
  const q=new URLSearchParams({from:s.from,to:s.to,date:s.date,time:s.time,pax:String(s.pax)});
  if(s.bags) q.set("bags",String(s.bags));
  if(s.flight) q.set("flight",s.flight);
  if(op && op.name!=="Ilha Grande Transfers"){ q.set("operator",op.name); q.set("price",String(op.price)); if(op.windowStart) q.set("window",`${op.windowStart}-${op.windowEnd}`); }
  return q.toString();
}

type Point = { id:string; label:string; address:string; lat:number; lng:number };
/** Fitted OSM map. Route, markers, popup, zoom controls, address click. */
function RouteMap({from,to,labels,highlight,onSelect}:{from:Point;to:Point;labels:{route:string;fallback:string;zoomIn:string;zoomOut:string;fitRoute:string;close:string};highlight:string;onSelect:(id:string)=>void}){
  const [tileError,setTileError]=useState(false);
  const mountedRef=useRef(false);
  useEffect(()=>{ mountedRef.current=true; },[]);
  const [zoomOffset,setZoomOffset]=useState(0);
  const zoom=9+zoomOffset, size=256*Math.pow(2,zoom), scale=Math.pow(2,zoomOffset);
  const proj=(lat:number,lng:number)=>{ const x=(lng+180)/360*size; const s=Math.sin(lat*Math.PI/180); const y=(0.5-Math.log((1+s)/(1-s))/(4*Math.PI))*size; return {x:Math.round(x),y:Math.round(y)}; };
  const points=[from,PIER,to];
  const pts=points.map(p=>proj(p.lat,p.lng));
  const ids=points.map(p=>p.id);
  const focus=pts[ids.indexOf(highlight)] ?? pts[0];
  const routeSpanX=Math.max(...pts.map(p=>p.x))-Math.min(...pts.map(p=>p.x));
  const spanX=Math.round((highlight==="route" ? routeSpanX+300 : 280)/scale);
  const spanY=Math.round(spanX*0.58);
  const minX=Math.round(highlight==="route" ? Math.min(...pts.map(p=>p.x))-70/scale : focus.x-spanX/2);
  const minY=Math.round(highlight==="route" ? (Math.min(...pts.map(p=>p.y))+Math.max(...pts.map(p=>p.y)))/2-spanY/2 : focus.y-spanY/2);
  const tiles:{x:number;y:number}[]=[];
  for(let tx=Math.floor(minX/256);tx<=Math.floor((minX+spanX)/256);tx++)
    for(let ty=Math.floor(minY/256);ty<=Math.floor((minY+spanY)/256);ty++) tiles.push({x:tx,y:ty});
  const pin=(p:{x:number;y:number},color:string,point:Point,index:number)=>(<g key={point.id} role="button" aria-label={`${point.label}. ${point.address}`} tabIndex={0} onClick={()=>onSelect(point.id)} onKeyDown={e=>{if(e.key==="Enter")onSelect(point.id);}} className="cursor-pointer"><circle cx={p.x} cy={p.y} r={30/scale} fill="transparent"/><circle cx={p.x} cy={p.y} r={(highlight===point.id?17:14)/scale} fill={color} stroke={highlight===point.id?"#17191F":"#fff"} strokeWidth={(highlight===point.id?4:3)/scale}/><text x={p.x} y={p.y+5/scale} textAnchor="middle" fontSize={15/scale} fontWeight="700" fill="#fff" pointerEvents="none">{index+1}</text><title>{point.label}. {point.address}</title></g>);
  const popup=points[ids.indexOf(highlight)];
  const controlBtn="flex h-11 w-11 scroll-mb-48 items-center justify-center rounded-full bg-white text-lg font-bold shadow-md transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40";
  return <div className="relative">
    <svg role="img" aria-label={labels.route} viewBox={`${minX} ${minY} ${spanX} ${spanY}`} className="h-auto w-full bg-[#E4ECEA] transition-all duration-500" preserveAspectRatio="xMidYMid meet">
      {!tileError && tiles.map(tl=><image key={`${zoom}-${tl.x}-${tl.y}`} href={`https://tile.openstreetmap.org/${zoom}/${tl.x}/${tl.y}.png`} x={tl.x*256} y={tl.y*256} width={256} height={256} onError={()=>{if(mountedRef.current)setTileError(true);}}/>)}
      {tileError && <><rect x={minX} y={minY} width={spanX} height={spanY} fill="#DCEBE6"/><path d={`M ${minX} ${minY+spanY*0.72} Q ${minX+spanX*0.45} ${minY+spanY*0.45} ${minX+spanX} ${minY+spanY*0.62} L ${minX+spanX} ${minY+spanY} L ${minX} ${minY+spanY} Z`} fill="#B9D9E8"/></>}
      <polyline points={pts.map(p=>`${p.x},${p.y}`).join(" ")} fill="none" stroke="#fff" strokeWidth={10/scale} strokeLinejoin="round" strokeLinecap="round" opacity={0.9}/>
      <polyline data-testid="route-line" points={pts.map(p=>`${p.x},${p.y}`).join(" ")} fill="none" stroke="#0B6FC2" strokeWidth={5/scale} strokeLinejoin="round" strokeLinecap="round"/>
      {pin(pts[0],"#0B6FC2",from,0)}{pin(pts[1],"#B4460F",PIER,1)}{pin(pts[2],"#0F766E",to,2)}
    </svg>
    <div className="absolute right-3 top-3 z-10 flex flex-col gap-2">
      <button type="button" aria-label={labels.zoomIn} disabled={zoomOffset>=3} onClick={()=>setZoomOffset(z=>Math.min(3,z+1))} className={controlBtn}>+</button>
      <button type="button" aria-label={labels.zoomOut} disabled={zoomOffset<=-1} onClick={()=>setZoomOffset(z=>Math.max(-1,z-1))} className={controlBtn}>−</button>
      <button type="button" aria-label={labels.fitRoute} title={labels.fitRoute} onClick={()=>{onSelect("route");setZoomOffset(0);}} className={`${controlBtn} text-sm`}>⤢</button>
    </div>
    {popup && <div role="status" className="absolute left-3 top-3 max-w-[calc(100%-5.5rem)] rounded-2xl bg-white/97 py-3 pl-4 pr-12 shadow-md sm:max-w-sm">
      <p className="font-bold">{popup.label}</p>
      <p className="mt-0.5 text-sm text-muted-foreground">{popup.address}</p>
      <button type="button" aria-label={labels.close} onClick={()=>onSelect("route")} className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-full font-bold hover:bg-muted">×</button>
    </div>}
    {tileError && <p className="mx-3 mb-3 rounded-2xl bg-[#E6EEF4] px-4 py-3 text-sm font-medium">{labels.fallback}</p>}
    <p className="px-3 pt-1 text-right text-[11px] text-muted-foreground">© OpenStreetMap contributors</p>
  </div>;
}

/**
 * Deterministic money/date formatting. Intl output differs between the
 * Node ICU on the server and Chromium ICU on the client (e.g. the space
 * after R$ in pt-BR), which caused React hydration error #418 in CI.
 */
const WEEKDAYS = {
  "pt-BR": ["dom.","seg.","ter.","qua.","qui.","sex.","sáb."],
  en: ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],
  es: ["dom","lun","mar","mié","jue","vie","sáb"],
} as const;
const MONTHS = {
  "pt-BR": ["jan.","fev.","mar.","abr.","mai.","jun.","jul.","ago.","set.","out.","nov.","dez."],
  en: ["January","February","March","April","May","June","July","August","September","October","November","December"],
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
  if(loc==="en") return `${WEEKDAYS.en[weekday]}, ${d} ${MONTHS.en[m-1]} ${y}`;
  if(loc==="es") return `${WEEKDAYS.es[weekday]}, ${d} ${MONTHS.es[m-1]} ${y}`;
  return `${WEEKDAYS["pt-BR"][weekday]}, ${d} de ${MONTHS["pt-BR"][m-1]} de ${y}`;
}

export function BookingPrototype({locale,initial}:{locale:string;initial?:Record<string,string|undefined>}) {
  const t = COPY[locale as keyof typeof COPY] ?? COPY["pt-BR"];
  const op=useMemo(()=>operatorCtx(initial),[initial]);
  const [sel,setSel]=useState<Sel>(()=>validSel(initial??{}));
  const [copied,setCopied]=useState<"idle"|"ok"|"fail">("idle");
  const [done,setDone]=useState(false);
  const [variant,setVariant]=useState<"a"|"b"|"c">(initial?.variant==="b"||initial?.variant==="c"?initial.variant:"a");
  const [highlight,setHighlight]=useState("route");
  const [step,setStep]=useState(1);

  useEffect(()=>{
    window.history.replaceState(null,"",`${window.location.pathname}?variant=${variant}&${toQuery(sel,op)}`);
  },[sel,variant,op]);

  const selected=TIMES.find(x=>x.time===sel.time)!;
  const fromPoint=PICKUPS.find(x=>x.id===sel.from)!;
  const toPoint=DROPOFFS.find(x=>x.id===sel.to)!;
  const unit=op.price+fromPoint.surcharge;
  const total=unit*sel.pax+BAG_PRICE*sel.bags;
  const waitlist=selected.seats===0;
  const todayStr=new Date().toISOString().slice(0,10);
  const pastDate=!sel.date || sel.date<todayStr;
  const overCapacity=selected.seats>0 && sel.pax>selected.seats;
  const minPax=sel.pax<1;
  const invalid=pastDate||overCapacity||minPax;
  const money=(v:number)=>formatMoney(locale,v);
  const dateLabel=pastDate && !sel.date ? "" : formatDate(locale,sel.date || DEFAULTS.date);
  const deltaMin=(Number(selected.time.slice(0,2))*60+Number(selected.time.slice(3)))-420;
  const windowLabel=op.windowStart ? `${shiftTime(op.windowStart,deltaMin)} ${t.windowSep} ${shiftTime(op.windowEnd,deltaMin)}` : `${selected.windowStart} ${t.windowSep} ${selected.windowEnd}`;
  const durationLabel=`${selected.durationStart} ${t.windowSep} ${selected.durationEnd}`;

  function update(patch:Partial<Sel>){ setSel(s=>({...s,...patch})); setDone(false); }
  async function copyLink(){
    const url=`${window.location.origin}${window.location.pathname}?variant=${variant}&${toQuery(sel,op)}`;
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
  const control="min-h-11 w-full min-w-0 bg-transparent text-base font-semibold outline-none";
  const cta = waitlist ? t.joinWaitlist : t.checkout;
  const showPoints=variant!=="c"||step===1;
  const showWhen=variant!=="c"||step===2;
  const showReview=variant==="c"&&step===3;

  return <main className="mx-auto w-full max-w-6xl px-5 pb-72 pt-6 lg:pb-32 lg:pt-10">
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-bold text-accent">{op.name}. transferbase.app</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">{t.title}</h1>
        <p className="mt-2 text-muted-foreground">{t.sub}</p>
      </div>
      <LocaleSwitcher/>
    </div>

    {variant==="c" && <ol className="mt-6 flex flex-wrap gap-2" aria-label="Steps">
      {t.steps.map((name,i)=><li key={name}><button onClick={()=>setStep(i+1)} aria-current={step===i+1?"step":undefined} className={`min-h-11 rounded-full px-4 py-2 font-semibold ${step===i+1?"bg-accent text-white":"bg-white"}`}>{i+1}. {name}</button></li>)}
    </ol>}

    <section aria-label={t.search} className="mt-6 flex flex-col gap-2 rounded-[28px] bg-white p-3 shadow-sm md:flex-row md:items-center md:rounded-full">
      {showPoints && <>
        <div className={field}><label className={label} htmlFor="from">{t.from}</label>
          <select id="from" title={`${fromPoint.label}. ${fromPoint.address}`} className={`${control} min-h-11`} value={sel.from} onChange={e=>{update({from:e.target.value});setHighlight(e.target.value);}}>{PICKUPS.map(p=><option key={p.id} value={p.id}>{p.label} · {p.address}</option>)}</select><p className="mt-1 break-words text-sm font-normal leading-snug text-muted-foreground">{fromPoint.address}</p></div>
        <div className={field}><label className={label} htmlFor="to">{t.to}</label>
          <select id="to" title={`${toPoint.label}. ${toPoint.address}`} className={`${control} min-h-11`} value={sel.to} onChange={e=>{update({to:e.target.value});setHighlight(e.target.value);}}>{DROPOFFS.map(p=><option key={p.id} value={p.id}>{p.label} · {p.address}</option>)}</select><p className="mt-1 break-words text-sm font-normal leading-snug text-muted-foreground">{toPoint.address}</p></div>
      </>}
      {showWhen && <>
        <div className={field}><label className={label} htmlFor="date">{t.date}</label>
          <input id="date" type="date" min={todayStr} aria-invalid={pastDate} aria-label={`${t.date}. ${dateLabel}`} className={control} value={sel.date} onChange={e=>update({date:e.target.value})}/><p data-testid="date-label" className="mt-1 text-sm font-semibold">{dateLabel}</p></div>
        {variant!=="b" && <div className={field}><label className={label} htmlFor="time">{t.time}</label>
          <select id="time" className={control} value={sel.time} onChange={e=>update({time:e.target.value})}>{TIMES.map(x=><option key={x.time} value={x.time}>{x.time}{x.seats===0?` · ${t.waitlist}`:` · ${x.seats} ${t.seats}`}</option>)}</select></div>}
        <div className={field}><label className={label} htmlFor="pax">{t.pax}</label>
          <input id="pax" type="number" min={1} max={14} aria-invalid={overCapacity||minPax} className={control} value={sel.pax || ""} onChange={e=>update({pax:Math.max(0,Math.min(14,Number(e.target.value)||0))})}/></div>
      </>}
      {showReview && <p className="min-w-0 flex-1 px-4 py-3 font-semibold">{fromPoint.label} → {toPoint.label}. {dateLabel} · {sel.time} · {sel.pax} {t.pax.toLowerCase()}.</p>}
      {variant==="c"
        ? <div className="flex shrink-0 gap-2 px-2">
            {step>1 && <button onClick={()=>setStep(step-1)} className="min-h-11 rounded-full border border-input px-6 py-4 font-semibold">{t.back}</button>}
            {step<3 && <button onClick={()=>setStep(step+1)} disabled={step===2&&invalid} className="rounded-full bg-accent px-7 py-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">{t.next}</button>}
          </div>
        : <button onClick={()=>document.getElementById("booking-summary")?.scrollIntoView({behavior:"smooth",block:"center"})} disabled={invalid} className="min-h-11 shrink-0 scroll-mb-64 rounded-full bg-accent px-7 py-4 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">{t.search}</button>}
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
      <input id="flight" value={sel.flight} onChange={e=>update({flight:e.target.value.toUpperCase()})} placeholder="LA1234" className="mt-1 min-h-11 w-full rounded-2xl border border-input px-4 py-3 font-semibold"/>
      <p className="mt-2 text-sm text-muted-foreground">{t.flightNote}</p>
    </div>}

    <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <section className="overflow-hidden rounded-[28px] bg-white shadow-sm">
        <RouteMap key={`${highlight}-${fromPoint.id}-${toPoint.id}`} from={fromPoint} to={toPoint} labels={{route:t.route,fallback:t.mapFallback,zoomIn:t.zoomIn,zoomOut:t.zoomOut,fitRoute:t.fitRoute,close:t.close}} highlight={highlight} onSelect={selectPoint}/>
        <div className="p-5">
          <h2 className="text-xl font-bold">{t.route}</h2>
          <ol className="mt-4 space-y-4">
            <li><button onClick={()=>selectPoint(fromPoint.id)} aria-pressed={highlight===fromPoint.id} className="block min-h-11 w-full break-words text-left font-bold leading-snug">{`1. ${fromPoint.label}. ${fromPoint.address}`}</button><span className="text-muted-foreground">{t.van}. {t.pickupWindow} {windowLabel}.</span></li>
            <li><button onClick={()=>selectPoint("pier")} aria-pressed={highlight==="pier"} className="block min-h-11 w-full break-words text-left font-bold leading-snug">{`2. ${PIER.label}. ${PIER.address}`}</button><span className="text-muted-foreground">{selected.pierArrival}. {t.pierWait} {selected.wait}. {t.boat} {selected.boat}.</span></li>
            <li><button onClick={()=>selectPoint(toPoint.id)} aria-pressed={highlight===toPoint.id} className="block min-h-11 w-full break-words text-left font-bold leading-snug">{`3. ${toPoint.label}. ${toPoint.address}`}</button><span className="text-muted-foreground">{t.arrival} {selected.arrival}. {t.duration} {durationLabel}.</span></li>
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
          <input aria-label={t.baggage} type="number" min={0} max={10} value={sel.bags} onChange={e=>update({bags:Math.max(0,Math.min(10,Number(e.target.value)||0))})} className="mt-1 min-h-11 w-full rounded-2xl border border-input px-4 py-3"/>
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
        <button onClick={copyLink} aria-live="polite" className="mt-3 min-h-11 w-full rounded-full border border-input px-5 py-3 font-semibold">{copied==="ok"?`✓ ${t.copied}`:copied==="fail"?t.copyFail:t.copy}</button>
      </aside>
    </div>

    <nav aria-label="Variants" data-testid="variant-switcher" className="fixed inset-x-0 bottom-0 z-30 flex justify-center gap-1 bg-[#17191F] px-4 py-2 shadow-xl">
      {([["a","A"],["b","B"],["c","C"]] as const).map(([v,name])=><button key={v} onClick={()=>setVariant(v)} aria-pressed={variant===v} className={`flex min-h-11 min-w-11 items-center justify-center rounded-full px-4 py-2 font-bold ${variant===v?"bg-white text-[#17191F]":"text-white"}`}>{name}</button>)}
    </nav>
    {!(variant==="c"&&step<3) && <div className="fixed inset-x-0 bottom-14 z-20 flex items-center justify-between gap-4 border-t bg-white/95 px-5 py-3 shadow-lg backdrop-blur lg:hidden">
      <div className="min-w-0"><p className="truncate font-bold">{invalid?"—":money(total)}</p><p className="truncate text-xs text-muted-foreground">{dateLabel} · {sel.time}</p></div>
      <button onClick={()=>setDone(true)} disabled={invalid} className="shrink-0 rounded-full bg-accent px-6 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">{cta}</button>
    </div>}
  </main>;
}
