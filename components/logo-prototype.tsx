export type LogoVariant = "a" | "b" | "c";

/**
 * Referência escolhida pelo Jair: ícone teste 2, só os dois elementos
 * superiores. Elemento inferior excluído a pedido dele em 2 Jan 2027.
 * Os dois elementos são espichados verticalmente para o conjunto ocupar
 * o tile quadrado. As variantes mudam só a altura e a espessura.
 */
const PATHS: Record<
  LogoVariant,
  { upper: string; stretch: number; label: string; note: string; proportions: string }
> = {
  a: {
    label: "A. Quadrada equilibrada",
    note: "Só os dois elementos superiores, espichados na vertical. Altura e respiro equilibrados no tile quadrado.",
    proportions: "Dois elementos. Altura vertical 190%. Sem elemento inferior.",
    stretch: 1.9,
    upper:
      "M13 25 Q13 21 17 22.5 L34 30 Q43 35 45.5 44.5 Q46 47 43 46.5 L22 42.5 Q13 41 13 33 Z",
  },
  b: {
    label: "B. Alta e forte",
    note: "Elementos mais altos e espessos, ocupando mais o quadrado. Leitura mais forte em favicon.",
    proportions: "Dois elementos. Altura vertical 225%. Sem elemento inferior.",
    stretch: 2.25,
    upper:
      "M12 24 Q12 20 16.5 21.5 L33 29 Q42 34 44.5 45 Q45 47.5 42 47 L21 43 Q12 41.5 12 32 Z",
  },
  c: {
    label: "C. Suave com respiro",
    note: "Elementos um pouco mais baixos e estreitos, com mais respiro em volta. Aspecto quadrado mais leve.",
    proportions: "Dois elementos. Altura vertical 160%. Sem elemento inferior.",
    stretch: 1.6,
    upper:
      "M15 26 Q15 22 19 23.5 L34 30 Q42.5 34.5 45 42.5 Q45.5 45 42.5 44.8 L23 41.5 Q15 40 15 33 Z",
  },
};

export const LOGO_VARIANTS = PATHS;

export function LogoPrototypeMark({
  variant,
  tile = "#111111",
  ink = "#FFFFFF",
  size = 192,
  title,
}: {
  variant: LogoVariant;
  tile?: string;
  ink?: string;
  size?: number;
  title?: string;
}) {
  const p = PATHS[variant];
  return (
    <svg
      viewBox="0 0 96 96"
      width={size}
      height={size}
      role="img"
      aria-label={title ?? `Logo protótipo variante ${variant.toUpperCase()}`}
      data-testid={`logo-mark-${variant}`}
      className="shrink-0"
    >
      <rect x="2" y="2" width="92" height="92" rx="22" fill={tile} />
      <path
        d={p.upper}
        fill={ink}
        data-element="upper-left"
        transform={`translate(0 48) scale(1 ${p.stretch}) translate(0 -34)`}
      />
      <path
        d={p.upper}
        fill={ink}
        data-element="upper-right"
        transform={`translate(96 48) scale(-1 ${p.stretch}) translate(0 -34)`}
      />
    </svg>
  );
}

export function LogoPrototypeWordmark({
  variant,
  dark = false,
}: {
  variant: LogoVariant;
  dark?: boolean;
}) {
  const tile = variant === "a" ? "#111111" : variant === "b" ? "#0B6FC2" : "#FFFFFF";
  const ink = variant === "c" ? "#111111" : "#FFFFFF";
  return (
    <span className="inline-flex items-center gap-3" aria-label="transferbase">
      <LogoPrototypeMark variant={variant} tile={tile} ink={ink} size={44} />
      <span
        className={`text-[28px] leading-none font-bold tracking-[-0.02em] ${dark ? "text-white" : "text-[#17191F]"}`}
      >
        transfer<span className={dark ? "text-[#7FC1EE]" : "text-[#0B6FC2]"}>base</span>
      </span>
    </span>
  );
}
