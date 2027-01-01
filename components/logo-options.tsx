/**
 * Logo/icon exploration prototype (Jair, Vercel comment on login variant B):
 * the previous route-dots mark was rejected — dots too small for thumbnails
 * and the browser-tab favicon. These 6 options use BOLD simple geometry only:
 * viewBox 48, min stroke 6 (= 2px at 16px), min dot radius 5, no dashed
 * micro-detail. Every option must stay readable at 16px.
 *
 * Favicon plan (apply ONLY after Jair chooses): export the winning mark as
 * `app/icon.svg` (Next.js file convention — auto-served as favicon, replaces
 * app/favicon.ico) plus `app/apple-icon.png` 180×180 from the same SVG, and
 * swap `LogoMark` in components/logo.tsx to the same paths so login, landing,
 * thumbnails and browser tab stay consistent.
 */

export type LogoTone = "color" | "white" | "ink";

const ACCENT = "#0B6FC2";
const INK = "#17191F";
const WHITE = "#FFFFFF";
const LIGHT_BLUE = "#7FC1EE";

function palette(tone: LogoTone) {
  if (tone === "white") return { primary: WHITE, secondary: LIGHT_BLUE, cut: ACCENT };
  if (tone === "ink") return { primary: INK, secondary: ACCENT, cut: WHITE };
  return { primary: ACCENT, secondary: INK, cut: WHITE };
}

type MarkProps = { size?: number; tone?: LogoTone; className?: string };

function Mark({
  size = 48,
  className,
  label,
  children,
}: MarkProps & { label: string; children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      role="img"
      aria-label={label}
      className={className}
      style={{ flexShrink: 0 }}
    >
      {children}
    </svg>
  );
}

/** 1 — T-rota: bold T, the stem ends in one big destination dot. */
export function LogoOption1({ size, tone = "color", className }: MarkProps) {
  const c = palette(tone);
  return (
    <Mark size={size} className={className} label="Opção 1 — T-rota">
      <rect x="5" y="8" width="38" height="11" rx="5.5" fill={c.primary} />
      <rect x="19" y="8" width="10" height="24" rx="5" fill={c.secondary} />
      <circle cx="24" cy="37" r="6.5" fill={c.primary} />
    </Mark>
  );
}

/** 2 — tb monograma: chunky lowercase t + b, one shared baseline. */
export function LogoOption2({ size, tone = "color", className }: MarkProps) {
  const c = palette(tone);
  return (
    <Mark size={size} className={className} label="Opção 2 — monograma tb">
      <path
        d="M13 6 V34 a6 6 0 0 0 6 6"
        fill="none"
        stroke={c.primary}
        strokeWidth="7.5"
        strokeLinecap="round"
      />
      <path
        d="M5 17 H21"
        fill="none"
        stroke={c.primary}
        strokeWidth="7.5"
        strokeLinecap="round"
      />
      <path
        d="M29 6 V40"
        fill="none"
        stroke={c.secondary}
        strokeWidth="7.5"
        strokeLinecap="round"
      />
      <circle cx="35" cy="31" r="8.5" fill="none" stroke={c.secondary} strokeWidth="7.5" />
    </Mark>
  );
}

/** 3 — Pin + arco: one big destination pin over a bold route arc. */
export function LogoOption3({ size, tone = "color", className }: MarkProps) {
  const c = palette(tone);
  return (
    <Mark size={size} className={className} label="Opção 3 — pin e arco">
      <path
        d="M24 4 a13 13 0 0 1 13 13 c0 9.5-13 21-13 21 S11 26.5 11 17 A13 13 0 0 1 24 4 Z"
        fill={c.primary}
      />
      <circle cx="24" cy="17" r="6" fill={c.cut} />
      <path
        d="M7 42 a19 19 0 0 1 34 0"
        fill="none"
        stroke={c.secondary}
        strokeWidth="6.5"
        strokeLinecap="round"
      />
    </Mark>
  );
}

/** 4 — Troca: two bold opposing arrows (transfer / ida e volta). */
export function LogoOption4({ size, tone = "color", className }: MarkProps) {
  const c = palette(tone);
  return (
    <Mark size={size} className={className} label="Opção 4 — setas de troca">
      <path
        d="M7 15 H33 M26 6 L36 15 L26 24"
        fill="none"
        stroke={c.primary}
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M41 35 H15 M22 26 L12 35 L22 44"
        fill="none"
        stroke={c.secondary}
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Mark>
  );
}

/** 5 — Estrada: perspective road, two fat centre dashes, big sun/dot. */
export function LogoOption5({ size, tone = "color", className }: MarkProps) {
  const c = palette(tone);
  return (
    <Mark size={size} className={className} label="Opção 5 — estrada">
      <circle cx="37" cy="10" r="6" fill={c.primary} />
      <path d="M19 14 L29 14 L42 44 L6 44 Z" fill={c.secondary} />
      <rect x="22.2" y="19" width="3.6" height="6" rx="1.8" fill={c.cut} />
      <rect x="21.4" y="30" width="5.2" height="9" rx="2.6" fill={c.cut} />
    </Mark>
  );
}

/** 6 — Base: thick platform bar, big route dot resting on an arc. */
export function LogoOption6({ size, tone = "color", className }: MarkProps) {
  const c = palette(tone);
  return (
    <Mark size={size} className={className} label="Opção 6 — base">
      <circle cx="24" cy="13" r="7" fill={c.primary} />
      <path
        d="M8 32 a17 17 0 0 1 32 0"
        fill="none"
        stroke={c.secondary}
        strokeWidth="7"
        strokeLinecap="round"
      />
      <rect x="4" y="37" width="40" height="8" rx="4" fill={c.primary} />
    </Mark>
  );
}

export const LOGO_OPTIONS = [
  {
    id: 1,
    Mark: LogoOption1,
    namePt: "1 · T-rota",
    nameEn: "1 · T-route",
    rationalePt: "O T de transfer com um ponto de destino grande — lê-se a 16px.",
    rationaleEn: "The T of transfer ending in one big destination dot — reads at 16px.",
  },
  {
    id: 2,
    Mark: LogoOption2,
    namePt: "2 · Monograma tb",
    nameEn: "2 · tb monogram",
    rationalePt: "Iniciais tb em traço grosso, marca própria e compacta.",
    rationaleEn: "Chunky tb initials — ownable and compact.",
  },
  {
    id: 3,
    Mark: LogoOption3,
    namePt: "3 · Pin + arco",
    nameEn: "3 · Pin + arc",
    rationalePt: "Destino óbvio: pin grande sobre o arco da rota.",
    rationaleEn: "Obvious destination: big pin over the route arc.",
  },
  {
    id: 4,
    Mark: LogoOption4,
    namePt: "4 · Troca",
    nameEn: "4 · Swap",
    rationalePt: "Duas setas opostas = transfer, ida e volta, sem texto.",
    rationaleEn: "Two opposing arrows = transfer, there and back, no text needed.",
  },
  {
    id: 5,
    Mark: LogoOption5,
    namePt: "5 · Estrada",
    nameEn: "5 · Road",
    rationalePt: "Estrada em perspetiva para o horizonte — viagem pura.",
    rationaleEn: "Perspective road to the horizon — pure journey.",
  },
  {
    id: 6,
    Mark: LogoOption6,
    namePt: "6 · Base",
    nameEn: "6 · Base",
    rationalePt: "Ponto de rota sobre a plataforma — a “base” da operação.",
    rationaleEn: "Route dot on a platform — the operation's base.",
  },
] as const;
