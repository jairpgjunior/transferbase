import { setRequestLocale } from "next-intl/server";
import { WHEEL_OPTIONS, type WheelTone } from "@/components/wheel-options";
import { LogoMark } from "@/components/logo";
import { Link } from "@/i18n/navigation";

/**
 * Logo/icon prototype (Matt Pocock prototype skill).
 * Question: which bold mark stays readable at 16px (favicon/thumbnail)?
 * Jair rejected the small route-dots mark. Current logo stays in the app
 * until he chooses; the winner then also becomes app/icon.svg (favicon)
 * for consistency — see components/logo-options.tsx.
 */
const COPY = {
  "pt-BR": {
    title: "Protótipo — logo / ícone",
    intro:
      "6 variações de volante refinadas: single color azul, cantos arredondados, sem círculo central. Cada opção a 96/48/32/16px, fundo claro/escuro/accent, aba do browser e thumbnail. Escolhe uma — aplico no login, landing e favicon.",
    current: "Atual na app — opção 6 Tile, escolhida e aplicada (1 jan 2027)",
    chosen: "✓ Escolhida (1 jan 2027)",
    sizes: "Tamanhos",
    backgrounds: "Fundos",
    tab: "Aba do browser (16px)",
    thumbnail: "Thumbnail",
    lockup: "Com wordmark",
    back: "← Voltar ao login (variantes A/B/C)",
    tabTitle: "transferbase — Entrar",
    thumbTitle: "Porto → Douro",
    thumbSub: "Transfer partilhado · €76",
  },
  en: {
    title: "Prototype — logo / icon",
    intro:
      "6 refined steering-wheel variations: single-colour blue, rounded corners, no centre circle. Each at 96/48/32/16px, light/dark/accent backgrounds, browser tab and thumbnail. Pick one — it goes into login, landing and favicon.",
    current: "Currently in app — option 6 Tile, chosen and applied (1 Jan 2027)",
    chosen: "✓ Chosen (1 Jan 2027)",
    sizes: "Sizes",
    backgrounds: "Backgrounds",
    tab: "Browser tab (16px)",
    thumbnail: "Thumbnail",
    lockup: "With wordmark",
    back: "← Back to login (variants A/B/C)",
    tabTitle: "transferbase — Sign in",
    thumbTitle: "Porto → Douro",
    thumbSub: "Shared transfer · €76",
  },
} as const;

const SIZES = [96, 48, 32, 16] as const;
const BACKGROUNDS: { label: string; bg: string; tone: WheelTone }[] = [
  { label: "claro", bg: "#FFFFFF", tone: "color" },
  { label: "escuro", bg: "#17191F", tone: "white" },
  { label: "accent", bg: "#0B6FC2", tone: "white" },
];

export default async function LogoPrototypePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = locale === "en" ? COPY.en : COPY["pt-BR"];

  return (
    <main className="min-h-screen bg-[#F2F4F5] px-5 py-10 text-[#17191F] sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="tb-rise max-w-3xl">
          <p className="text-sm font-semibold tracking-wide text-[#0B6FC2] uppercase">
            Protótipo — escolhe o ícone
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-[-0.02em]">{t.title}</h1>
          <p className="mt-3 text-[17px] leading-relaxed text-[#555C69]">{t.intro}</p>
          <div className="mt-5 flex flex-wrap items-center gap-4 rounded-3xl bg-white p-4">
            <span className="text-sm font-medium text-[#555C69]">{t.current}:</span>
            {[48, 32, 16].map((s) => (
              <span
                key={s}
                className="inline-flex [&>svg]:size-full"
                style={{ width: s, height: s }}
                title={`${s}px`}
              >
                <LogoMark />
              </span>
            ))}
            <span className="text-sm text-[#555C69]">48 · 32 · 16px</span>
          </div>
        </header>

        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {WHEEL_OPTIONS.map((option, i) => {
            const { Mark } = option;
            return (
              <section
                key={option.id}
                className="tb-rise tb-card-hover rounded-[28px] bg-white p-6"
                style={{ animationDelay: `${i * 90}ms` }}
                aria-label={locale === "en" ? option.nameEn : option.namePt}
              >
                <h2 className="flex flex-wrap items-center gap-2 text-xl font-bold tracking-[-0.01em]">
                  {locale === "en" ? option.nameEn : option.namePt}
                  {option.id === "wheel-6-tile" ? (
                    <span className="rounded-full bg-[#E3F4EA] px-2.5 py-1 text-xs font-semibold text-[#1B6B3A]">
                      {t.chosen}
                    </span>
                  ) : null}
                </h2>
                <p className="mt-1 min-h-10 text-sm leading-snug text-[#555C69]">
                  {locale === "en" ? option.rationaleEn : option.rationalePt}
                </p>

                <p className="mt-5 text-xs font-semibold tracking-wide text-[#555C69] uppercase">
                  {t.sizes}
                </p>
                <div className="mt-2 flex items-end gap-5">
                  {SIZES.map((s) => (
                    <span key={s} className="flex flex-col items-center gap-1.5">
                      <Mark size={s} />
                      <span className="text-xs text-[#555C69]">{s}px</span>
                    </span>
                  ))}
                </div>

                <p className="mt-5 text-xs font-semibold tracking-wide text-[#555C69] uppercase">
                  {t.backgrounds}
                </p>
                <div className="mt-2 flex gap-3">
                  {BACKGROUNDS.map((b) => (
                    <span
                      key={b.label}
                      className="flex size-16 items-center justify-center rounded-2xl border border-[#E1E5E9]"
                      style={{ backgroundColor: b.bg }}
                      title={b.label}
                    >
                      <Mark size={40} tone={b.tone} />
                    </span>
                  ))}
                </div>

                <p className="mt-5 text-xs font-semibold tracking-wide text-[#555C69] uppercase">
                  {t.tab}
                </p>
                <div className="mt-2 flex items-center gap-2 rounded-t-2xl bg-[#E1E5E9] px-3 py-2">
                  <span className="flex min-w-0 flex-1 items-center gap-2 rounded-t-xl bg-white px-3 py-1.5">
                    <Mark size={16} />
                    <span className="truncate text-[13px]">{t.tabTitle}</span>
                    <span aria-hidden="true" className="ml-auto text-[#555C69]">
                      ×
                    </span>
                  </span>
                  <span aria-hidden="true" className="px-1 text-[#555C69]">
                    +
                  </span>
                </div>

                <p className="mt-5 text-xs font-semibold tracking-wide text-[#555C69] uppercase">
                  {t.thumbnail}
                </p>
                <div className="mt-2 flex aspect-video flex-col justify-between rounded-2xl bg-gradient-to-br from-[#0B6FC2] to-[#084E8A] p-4 text-white">
                  <Mark size={36} tone="white" />
                  <span>
                    <span className="block text-lg leading-tight font-bold">
                      {t.thumbTitle}
                    </span>
                    <span className="text-sm text-white/85">{t.thumbSub}</span>
                  </span>
                </div>

                <p className="mt-5 text-xs font-semibold tracking-wide text-[#555C69] uppercase">
                  {t.lockup}
                </p>
                <div className="mt-2 flex items-center gap-2.5">
                  <Mark size={40} />
                  <span className="text-[26px] leading-none font-bold tracking-[-0.02em]">
                    transfer<span className="text-[#0B6FC2]">base</span>
                  </span>
                </div>
              </section>
            );
          })}
        </div>

        <footer className="tb-rise mt-10 flex flex-wrap gap-3">
          {(["a", "b", "c"] as const).map((v) => (
            <Link
              key={v}
              href={`/login?variant=${v}`}
              className="tb-press rounded-full bg-[#17191F] px-5 py-3 text-sm font-semibold text-white"
            >
              {t.back} · {v.toUpperCase()}
            </Link>
          ))}
        </footer>
      </div>
    </main>
  );
}
