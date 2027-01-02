export type LogoVariant = "a" | "b" | "c";

const PATHS: Record<LogoVariant, { upper: string; lower: string; label: string; note: string }> = {
  a: {
    label: "A. Fiel à referência",
    note: "Faróis grandes e inclinados, pontas perto do centro. Tile azul Transferbase.",
    upper:
      "M14 27 Q14 23 18 24 L35 32 Q43 36 45 48 Q45 51 42 50 L21 46 Q14 44 14 36 Z",
    lower:
      "M14 56 H82 L79 68 Q77 74 69 74 H27 Q19 74 17 68 Z",
  },
  b: {
    label: "B. Suave",
    note: "Mesma geometria, curvas mais redondas e leitura mais amigável. Tile preto.",
    upper:
      "M15 29 Q15 23 21 25 L34 31 Q44 35 45 47 Q45 51 40 50 L23 47 Q15 45 15 37 Z",
    lower:
      "M14 56 H82 L80 66 Q78 74 68 74 H28 Q18 74 16 66 Z",
  },
  c: {
    label: "C. Geométrica",
    note: "Arestas mais retas, símbolo compacto e forte em tamanho pequeno. Tile branco.",
    upper: "M14 25 L34 32 L45 50 L14 44 Z",
    lower: "M14 56 H82 L78 74 H18 Z",
  },
};

export const LOGO_VARIANTS = PATHS;

export function LogoPrototypeMark({
  variant,
  tile = "#0B6FC2",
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
      {/* Geometria comum. Largura total 14 a 82 nos elementos de cima e no de baixo.
          Respiro central entre pontas: 6. Respiro vertical até ao elemento baixo: 6. */}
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
  const tile = variant === "a" ? "#0B6FC2" : variant === "b" ? "#111111" : "#FFFFFF";
  const ink = variant === "c" ? "#0B6FC2" : "#FFFFFF";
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
