export type LogoVariant = "a" | "b" | "c";

/**
 * Direção aprovada pelo Jair em 2 Jan 2027, corrigida no mesmo dia.
 * Dois elementos largos e baixos, espelhados, fiéis à imagem aprovada.
 * Base maior inferior perfeitamente horizontal e reta, ponta interna
 * embaixo, canto inferior externo arredondado, diagonal externa e curva
 * superior. Padding generoso no tile e gap central largo nas 3 variantes,
 * todas próximas do respiro da antiga variante C.
 *
 * Elemento esquerdo em caixa local 100 x 56. O direito é espelho exato.
 */
const LEFT_ELEMENT =
  "M10 5 Q3 5 4 12 L24 42 Q30 55 44 55 L100 55 C88 32 70 16 44 12 L10 5 Z";

const PATHS: Record<
  LogoVariant,
  {
    padding: number;
    gap: number;
    height: number;
    label: string;
    note: string;
    proportions: string;
  }
> = {
  a: {
    label: "A. Respiro equilibrado",
    note: "Shape fiel à aprovada, largo e baixo. Padding generoso e gap central largo, perto da antiga C.",
    proportions: "Padding 11. Gap central 8. Altura do elemento 20,5.",
    padding: 11,
    gap: 8,
    height: 20.5,
  },
  b: {
    label: "B. Respiro forte",
    note: "Mesmo shape, um pouco maior, ainda com padding e gap central largos. Leitura mais forte em favicon.",
    proportions: "Padding 10. Gap central 7. Altura do elemento 21,5.",
    padding: 10,
    gap: 7,
    height: 21.5,
  },
  c: {
    label: "C. Mais respiro",
    note: "Mesmo shape, menor, com o maior padding e o maior gap central. Direção pedida pelo Jair.",
    proportions: "Padding 12,5. Gap central 9,5. Altura do elemento 19,5.",
    padding: 12.5,
    gap: 9.5,
    height: 19.5,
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
  const width = (96 - p.padding * 2 - p.gap) / 2;
  const x = p.padding;
  const y = (96 - p.height) / 2;
  const scaleX = width / 100;
  const scaleY = p.height / 56;
  return (
    <svg
      viewBox="0 0 96 96"
      width={size}
      height={size}
      role="img"
      aria-label={title ?? `Logo protótipo variante ${variant.toUpperCase()}`}
      data-testid={`logo-mark-${variant}`}
      data-padding={p.padding}
      data-gap={p.gap}
      className="shrink-0"
    >
      <rect x="2" y="2" width="92" height="92" rx="22" fill={tile} />
      <path
        d={LEFT_ELEMENT}
        fill={ink}
        data-element="left"
        transform={`translate(${x} ${y}) scale(${scaleX} ${scaleY})`}
      />
      <path
        d={LEFT_ELEMENT}
        fill={ink}
        data-element="right"
        transform={`translate(${96 - x} ${y}) scale(${-scaleX} ${scaleY})`}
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
