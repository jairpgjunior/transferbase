"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { createClient } from "@/lib/supabase/client";
import { sanitizeSlug } from "@/lib/site";
type Site = { id: string; slug: string; status: string; headline: string | null; description: string | null; draft_token: string };
type Route = { id: string; slug: string; origin: string; destination: string; price_cents: number; currency: string; status: string };
export function RoutesManager() {
  const t = useTranslations("studio");
  const [site, setSite] = useState<Site | null>(null);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [origin, setOrigin] = useState("Rio de Janeiro");
  const [destination, setDestination] = useState("Ilha Grande");
  const [price, setPrice] = useState("240");
  const [copied, setCopied] = useState(false);
  const [capacity, setCapacity] = useState("14");
  const [departure, setDeparture] = useState("");
  const [headline, setHeadline] = useState("");
  const [description, setDescription] = useState("");
  const [msg, setMsg] = useState("");
  async function load() {
    const sb = createClient(); if (!sb) return;
    const { data: auth } = await sb.auth.getUser(); if (!auth.user) return;
    const { data } = await sb.from("sites").select("id,slug,status,headline,description,draft_token").eq("operator_id", auth.user.id).maybeSingle();
    if (!data) return;
    setSite(data); setHeadline(data.headline ?? ""); setDescription(data.description ?? "");
    const { data: rs } = await sb.from("routes").select("id,slug,origin,destination,price_cents,currency,status").eq("site_id", data.id).order("created_at");
    setRoutes(rs ?? []);
  }
  useEffect(() => { const id = setTimeout(() => void load(), 0); return () => clearTimeout(id); }, []);
  async function addRoute() {
    const sb = createClient(); if (!sb || !site) return;
    const { error } = await sb.from("routes").insert({
      site_id: site.id, slug: sanitizeSlug(`${origin}-${destination}`), origin, destination,
      price_cents: Math.round(Number(price) * 100), currency: "BRL",
      duration_minutes: null, pickup_window_minutes: 20, status: "published",
      legs: [{ mode: "Van", from: origin, to: destination, included: true }],
      pickup_points: [],
    });
    setMsg(error ? t("routeError") : t("savedRoute")); if (!error) load();
  }
  async function togglePublish() {
    const sb = createClient(); if (!sb || !site) return;
    await sb.from("sites").update({ status: site.status === "published" ? "draft" : "published" }).eq("id", site.id); load();
  }
  async function saveTexts() {
    const sb = createClient(); if (!sb || !site) return;
    const { error } = await sb.from("sites").update({ headline, description }).eq("id", site.id);
    setMsg(error ? t("routeError") : t("savedRoute")); load();
  }
  async function addDeparture(routeId: string) {
    const sb = createClient(); if (!sb || !departure) return;
    const { error } = await sb.from("departures").insert({ route_id: routeId, starts_at: new Date(departure).toISOString(), capacity: Number(capacity), waitlist_enabled: true });
    setMsg(error ? t("routeError") : t("savedRoute"));
  }
  if (!site) return null;
  const draftUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/s/${site.slug}?draft=${site.draft_token}`;
  const input = "w-full rounded-2xl border border-input px-4 py-3";
  const btn = "rounded-full bg-accent px-5 py-3 font-semibold text-white";
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-5 px-5 pb-16">
      <div className="rounded-[28px] bg-white p-6">
        <h2 className="text-2xl font-semibold">{t("routesTitle")}</h2>
        <p className="mt-1 text-muted-foreground">{t("routesCopy")}</p>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <label>{t("headline")}<input className={input} value={headline} onChange={e => setHeadline(e.target.value)} /></label>
          <label>{t("description")}<input className={input} value={description} onChange={e => setDescription(e.target.value)} /></label>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <button className={btn} onClick={saveTexts}>{t("saveTexts")}</button>
          <button className={btn} onClick={togglePublish}>{site.status === "published" ? t("unpublish") : t("publish")}</button>
          <button className={btn} onClick={async () => { await navigator.clipboard?.writeText(draftUrl); setCopied(true); setTimeout(() => setCopied(false), 2500); }}>{copied ? t("copiedDraft") : t("copyDraft")}</button>{copied && <span role="status" className="self-center font-semibold text-green-700">{t("copiedDraft")}</span>}
        </div>
        <p className="mt-3 break-all text-sm text-muted-foreground">{t("draftLink")}. {draftUrl}</p>
      </div>
      <div className="rounded-[28px] bg-white p-6">
        <div className="grid gap-3 md:grid-cols-3">
          <label>{t("origin")}<input className={input} value={origin} onChange={e => setOrigin(e.target.value)} /></label>
          <label>{t("destination")}<input className={input} value={destination} onChange={e => setDestination(e.target.value)} /></label>
          <label>{t("price")}<input className={input} inputMode="decimal" value={price} onChange={e => setPrice(e.target.value)} /></label>
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <button className={btn} onClick={addRoute}>{t("addRoute")}</button>
        </div>
        {msg && <p className="mt-3 font-medium">{msg}</p>}
        <ul className="mt-5 space-y-3">
          {routes.map(r => (
            <li key={r.id} className="rounded-2xl bg-hairline p-4">
              <strong>{r.origin} → {r.destination}</strong> · {(r.price_cents / 100).toFixed(2)} {r.currency}
              <div className="mt-3 flex flex-wrap items-end gap-3">
                <label>{t("departure")}<input type="datetime-local" className={input} value={departure} onChange={e => setDeparture(e.target.value)} /></label>
                <label>{t("capacity")}<input className={input} inputMode="numeric" value={capacity} onChange={e => setCapacity(e.target.value)} /></label>
                <button className={btn} onClick={() => addDeparture(r.id)}>{t("addDeparture")}</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
