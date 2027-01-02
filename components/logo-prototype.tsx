export type LogoVariant = "a" | "b" | "c";

/**
 * Direção aprovada pelo Jair em 2 Jan 2027.
 * Dois elementos espelhados. Em cada elemento, a base maior inferior é
 * uma linha perfeitamente horizontal e reta, a ponta interna fica embaixo,
 * o canto inferior externo é arredondado, a lateral externa é diagonal e
 * o topo é curvo. O elemento direito é o espelho exato do esquerdo.
 * As variantes mudam só escala e espaçamento central.
 */
const LEFT_ELEMENT =
  "M7 36 Q6 31 12 31.5 L23 34 C32 37 40 46 47 64 L22 64 Q15 64 12.5 57 L7.5 41 Q7 38.5 7 36 Z";

const PATHS: Record<
  LogoVariant,
  { scale: number; gap: number; label: string; note: string; proportions: string }
> = {
  a: {
    label: "A. Fiel à aprovada",
    note: "Dois elementos espelhados, base inferior reta e horizontal, ponta interna embaixo. Escala e respiro da imagem aprovada.",
    proportions: "Escala 100%. Espaçamento central harmônico.",
    scale: 1,
    gap: 0,
  },
  b: {
    label: "B. Maior e próxima",
    note: "Mesmo shape aprovado, um pouco maior e com as pontas internas mais próximas do centro. Leitura mais forte em favicon.",
    proportions: "Escala 105%. Pontas internas mais próximas.",
    scale: 1.05,
    gap: -0.8,
  },
  c: {
    label: "C. Com respiro",
    note: "Mesmo shape aprovado, um pouco menor e com mais respiro em volta e entre as pontas internas.",
    proportions: "Escala 93%. Mais respiro lateral e central.",
    scale: 0.93,
    gap: 1.4,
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
      <g transform={`translate(48 48) scale(${p.scale}) translate(-48 -48)`}>
        <path d={LEFT_ELEMENT} fill={ink} data-element="left" transform={`translate(${-p.gap} 0)`} />
        <path
          d={LEFT_ELEMENT}
          fill={ink}
          data-element="right"
          transform={`translate(${96 + p.gap} 0) scale(-1 1)`}
        />
      </g>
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
