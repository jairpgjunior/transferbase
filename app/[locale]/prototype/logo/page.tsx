import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import {
  LOGO_VARIANTS,
  LogoPrototypeMark,
  LogoPrototypeWordmark,
  type LogoVariant,
} from "@/components/logo-prototype";

export const instant = false;

const SIZES = [16, 24, 32, 48, 96, 192];

export default async function LogoPrototypePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ variant?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const raw = (await searchParams).variant;
  const variant: LogoVariant = raw === "b" || raw === "c" ? raw : "a";
  const meta = LOGO_VARIANTS[variant];
  const primaryTile = variant === "a" ? "#111111" : variant === "b" ? "#0B6FC2" : "#FFFFFF";
  const primaryInk = variant === "c" ? "#111111" : "#FFFFFF";
  const prefix = locale === "pt-BR" ? "" : `/${locale}`;

  return (
    <main className="min-h-screen bg-[#F2F4F5] px-4 pt-8 pb-32 text-[#17191F] sm:px-8">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-semibold tracking-wide text-[#0B6FC2] uppercase">
          Protótipo de logo
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight">{meta.label}</h1>
        <p className="mt-3 max-w-2xl text-lg text-[#555C69]">{meta.note}</p>
        <p className="mt-2 max-w-2xl text-[#555C69]">
          Direção aprovada pelo Jair. Dois elementos espelhados, base maior inferior
          perfeitamente horizontal e reta, ponta interna embaixo, canto inferior externo
          arredondado, diagonal externa e curva superior. As variantes mudam só escala
          e espaçamento.
        </p>
        <p className="mt-2 font-medium text-[#17191F]">{meta.proportions}</p>

        <section aria-label="Logo principal" className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="flex min-h-80 items-center justify-center rounded-[28px] bg-white p-8 shadow-sm">
            <LogoPrototypeMark variant={variant} tile={primaryTile} ink={primaryInk} size={240} />
          </div>
          <div className="flex min-h-80 flex-col items-center justify-center gap-8 rounded-[28px] bg-[#111111] p-8">
            <LogoPrototypeWordmark variant={variant} dark />
            <div className="flex items-center gap-3 rounded-t-xl bg-white px-4 py-2 text-sm text-[#17191F]">
              <LogoPrototypeMark variant={variant} tile={primaryTile} ink={primaryInk} size={16} />
              <span>transferbase.app</span>
              <span aria-hidden="true">×</span>
            </div>
            <p className="text-sm text-white/70">Header, fundo escuro e favicon na aba</p>
          </div>
        </section>

        <section aria-label="Fundos" className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { name: "Azul Transferbase", tile: "#0B6FC2", ink: "#FFFFFF", bg: "bg-white" },
            { name: "Preto e branco", tile: "#111111", ink: "#FFFFFF", bg: "bg-white" },
            { name: "Branco e azul", tile: "#FFFFFF", ink: "#0B6FC2", bg: "bg-[#E6EEF4]" },
            { name: "Branco e preto", tile: "#FFFFFF", ink: "#111111", bg: "bg-[#111111]" },
          ].map((item) => (
            <figure key={item.name} className={`rounded-[24px] p-6 text-center ${item.bg}`}>
              <div className="flex justify-center">
                <LogoPrototypeMark variant={variant} tile={item.tile} ink={item.ink} size={128} />
              </div>
              <figcaption className={`mt-4 font-medium ${item.bg === "bg-[#111111]" ? "text-white" : ""}`}>
                {item.name}
              </figcaption>
            </figure>
          ))}
        </section>

        <section aria-label="Tamanhos" className="mt-4 rounded-[28px] bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-bold">Tamanhos reais</h2>
          <p className="mt-1 text-[#555C69]">Favicon, header e app icon em SVG vetorial.</p>
          <div className="mt-6 flex flex-wrap items-end gap-6">
            {SIZES.map((size) => (
              <figure key={size} className="text-center">
                <LogoPrototypeMark
                  variant={variant}
                  tile={primaryTile}
                  ink={primaryInk}
                  size={size}
                  title={`Logo ${size} por ${size}`}
                />
                <figcaption className="mt-2 text-sm text-[#555C69]">{size}px</figcaption>
              </figure>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-8 border-t border-[#E1E5E9] pt-6">
            <LogoPrototypeWordmark variant={variant} />
            <span className="text-[#555C69]">Wordmark no header, fundo claro</span>
          </div>
        </section>

        <section aria-label="Comparar variantes" className="mt-4 grid gap-4 md:grid-cols-3">
          {(["a", "b", "c"] as LogoVariant[]).map((item) => (
            <Link
              key={item}
              href={`${prefix}/prototype/logo?variant=${item}`}
              aria-current={item === variant ? "page" : undefined}
              className={`rounded-[24px] bg-white p-6 text-center shadow-sm transition hover:-translate-y-0.5 ${
                item === variant ? "outline-3 outline-[#0B6FC2]" : ""
              }`}
            >
              <span className="flex justify-center">
                <LogoPrototypeMark variant={item} tile="#111111" ink="#FFFFFF" size={144} />
              </span>
              <span className="mt-4 block font-bold">{LOGO_VARIANTS[item].label}</span>
              <span className="mt-1 block text-sm text-[#555C69]">{LOGO_VARIANTS[item].note}</span>
              <span className="mt-2 block text-sm font-medium">{LOGO_VARIANTS[item].proportions}</span>
            </Link>
          ))}
        </section>
      </div>

      <nav
        aria-label="Variants"
        className="fixed right-1/2 bottom-5 z-50 flex translate-x-1/2 items-center gap-1 rounded-full bg-[#17191F] p-1.5 shadow-xl"
      >
        {(["a", "b", "c"] as LogoVariant[]).map((item) => (
          <Link
            key={item}
            href={`${prefix}/prototype/logo?variant=${item}`}
            aria-current={item === variant ? "page" : undefined}
            className={`flex min-h-11 min-w-14 items-center justify-center rounded-full px-5 font-bold ${
              item === variant ? "bg-white text-[#17191F]" : "text-white"
            }`}
          >
            {item.toUpperCase()}
          </Link>
        ))}
      </nav>
    </main>
  );
}
