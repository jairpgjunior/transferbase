export type LogoVariant = "a" | "b" | "c";

/**
 * Referência exata escolhida pelo Jair: ícone teste 2.
 * Elementos superiores grandes, um à esquerda e outro à direita, pontas
 * perto do eixo central. Elemento inferior mais estreito que a largura
 * total dos superiores. As variantes mudam só o tamanho relativo dos
 * elementos, para comparar proporções harmônicas sem trocar o desenho.
 */
const PATHS: Record<
  LogoVariant,
  { upper: string; lower: string; label: string; note: string; proportions: string }
> = {
  a: {
    label: "A. Referência teste 2",
    note: "Proporção fiel à imagem escolhida. Superiores grandes, inferior mais estreito e respiro generoso.",
    proportions: "Superiores 100%. Inferior 71% da largura total. Respiro central 6.",
    upper:
      "M13 25 Q13 21 17 22.5 L34 30 Q43 35 45.5 44.5 Q46 47 43 46.5 L22 42.5 Q13 41 13 33 Z",
    lower:
      "M23 55 H73 L71 64 Q69.5 70 62 70 H34 Q26.5 70 25 64 Z",
  },
  b: {
    label: "B. Equilibrada",
    note: "Superiores um pouco menores e inferior um pouco maior. Peso visual mais repartido entre cima e baixo.",
    proportions: "Superiores 94%. Inferior 79% da largura total. Respiro central 6.",
    upper:
      "M15 26 Q15 22 19 23.5 L34 30 Q42.5 34.5 45 42.5 Q45.5 45 42.5 44.8 L23 41.5 Q15 40 15 33 Z",
    lower:
      "M22 54 H74 L72 64 Q70.5 70.5 63 70.5 H33 Q25.5 70.5 24 64 Z",
  },
  c: {
    label: "C. Superiores fortes",
    note: "Superiores maiores e mais espessos, inferior menor. Leitura mais forte em favicon e tamanhos pequenos.",
    proportions: "Superiores 103%. Inferior 64% da largura total. Respiro central 7.",
    upper:
      "M12 24 Q12 20 16.5 21.5 L33 29 Q42 34 44.5 45 Q45 47.5 42 47 L21 43 Q12 41.5 12 32 Z",
    lower:
      "M25 56 H71 L69.5 63.5 Q68 69 61 69 H35 Q28 69 26.5 63.5 Z",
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
      <path d={p.upper} fill={ink} />
      <path d={p.upper} fill={ink} transform="translate(96 0) scale(-1 1)" />
      <path d={p.lower} fill={ink} />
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
