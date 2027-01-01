import { Link } from "@/i18n/navigation";
import { formatPrice, seatsLeft, type PublicSite } from "@/lib/public-site";
export function PublicSiteView({ site, locale, t }: { site: PublicSite; locale: string; t: Record<string,string> }) {
  const faq = [[t.faqPriceQ,t.faqPriceA],[t.faqPickupQ,t.faqPickupA],[t.faqLegsQ,t.faqLegsA]];
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-10">
      <header className="rounded-[36px] p-8 text-white" style={{ background: site.brand_color }}>
        <p className="text-sm font-semibold uppercase tracking-wide">{site.company_name}</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-bold leading-tight">{site.headline ?? site.company_name}</h1>
        <p className="mt-3 max-w-2xl text-lg opacity-90">{site.description}</p>
        {site.status === "draft" && <p className="mt-4 inline-block rounded-full bg-white px-3 py-1 text-sm font-semibold text-ink">{t.draftPreview}</p>}
      </header>
      <section className="grid gap-5 md:grid-cols-2">
        {site.routes.map((r) => (
          <article key={r.slug} className="rounded-[28px] bg-white p-6 shadow-sm">
            <h2 className="text-2xl font-semibold">{r.origin} → {r.destination}</h2>
            <p className="mt-2 text-3xl font-bold" style={{ color: site.brand_color }}>{formatPrice(r.price_cents, r.currency, locale)}</p>
            <p className="mt-1 text-muted-foreground">{t.fixedPrice}. {t.pickupWindow} {r.pickup_window_minutes} min.</p>
            <ul className="mt-4 space-y-2">
              {r.legs.map((leg, i) => <li key={i}>✓ {leg.mode}. {leg.from} → {leg.to}. {leg.included ? t.included : t.notIncluded}</li>)}
            </ul>
            <ul className="mt-4 space-y-1 text-sm text-muted-foreground">
              {r.pickup_points.map((p, i) => <li key={i}>{p.name}. {p.window}</li>)}
            </ul>
            {r.departures?.map((d) => (
              <p key={d.id} className="mt-3 text-sm">{new Date(d.starts_at).toLocaleString(locale)}. {seatsLeft(d) > 0 ? `${seatsLeft(d)} ${t.seatsLeft}` : t.waitlist}</p>
            ))}
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/s/${site.slug}/routes/${r.slug}`} className="inline-flex min-h-11 items-center rounded-full border border-input px-5 py-3 font-semibold">{t.seeRoute}</Link>
              <Link href={`/prototype/booking?variant=a&from=copacabana&to=abraao&date=2027-06-12&time=07%3A00&pax=2&operator=${encodeURIComponent(site.company_name)}&price=${r.price_cents/100}${r.pickup_points[0]?.window ? `&window=${encodeURIComponent(r.pickup_points[0].window)}` : ""}`} className="inline-flex min-h-11 items-center rounded-full px-5 py-3 font-semibold text-white" style={{ background: site.brand_color }}>{t.book}</Link>
            </div>
          </article>
        ))}
      </section>
      <section className="rounded-[28px] bg-white p-6 shadow-sm">
        <h2 className="text-2xl font-semibold">{t.faqTitle}</h2>
        <div className="mt-4 space-y-4">
          {faq.map(([q,a]) => <div key={q}><h3 className="font-semibold">{q}</h3><p className="text-muted-foreground">{a}</p></div>)}
        </div>
      </section>
      <footer className="text-center text-sm text-muted-foreground">powered by transferbase</footer>
    </main>
  );
}
