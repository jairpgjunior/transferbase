/**
 * Steering-wheel logo variations v2 (Jair: previous mark "ficou feio",
 * 1 Jan 2027). Refined proportions: ring slightly heavier than spokes,
 * smaller solid hub, generous openings, rounded joins everywhere,
 * single colour blue (white/ink tones), NO centre circle/hole.
 * viewBox 48; minimum stroke 4.5 ≈ 1.5px at 16px, hub r≥6.
 */
export type WheelTone = "color" | "white" | "ink";

const TONES: Record<WheelTone, string> = {
  color: "#0B6FC2",
  white: "#FFFFFF",
  ink: "#17191F",
};

type MarkProps = { size?: number; tone?: WheelTone };

function Svg({
  size = 48,
  children,
}: {
  size?: number;
  children: React.ReactNode;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      role="img"
      aria-hidden="true"
      className="shrink-0"
    >
      {children}
    </svg>
  );
}

/** 1 — Classic: balanced ring, 3 spokes, solid round hub. */
function Classic({ size, tone = "color" }: MarkProps) {
  const c = TONES[tone];
  return (
    <Svg size={size}>
      <g fill="none" stroke={c} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="24" cy="24" r="19.5" strokeWidth="6" />
        <path d="M24 24 H5" strokeWidth="5.5" />
        <path d="M24 24 H43" strokeWidth="5.5" />
        <path d="M24 24 V43" strokeWidth="5.5" />
      </g>
      <circle cx="24" cy="24" r="6" fill={c} />
    </Svg>
  );
}

/** 2 — Slim ring, tapered spokes widening toward the rim. */
function Slim({ size, tone = "color" }: MarkProps) {
  const c = TONES[tone];
  return (
    <Svg size={size}>
      <circle cx="24" cy="24" r="20" fill="none" stroke={c} strokeWidth="4.5" />
      <g fill={c} stroke={c} strokeWidth="2" strokeLinejoin="round">
        <path d="M24 21.5 L5.5 19.5 L5.5 28.5 L24 26.5 Z" />
        <path d="M24 21.5 L42.5 19.5 L42.5 28.5 L24 26.5 Z" />
        <path d="M21.5 24 L19.5 42.5 L28.5 42.5 L26.5 24 Z" />
      </g>
      <circle cx="24" cy="24" r="6" fill={c} />
    </Svg>
  );
}

/** 3 — Open arc: ring opens at the bottom, like a route starting. */
function OpenArc({ size, tone = "color" }: MarkProps) {
  const c = TONES[tone];
  // Arc from 130° to 50° going the long way over the top (gap at bottom).
  const r = 19.5;
  const x1 = 24 + r * Math.cos((130 * Math.PI) / 180);
  const y1 = 24 + r * Math.sin((130 * Math.PI) / 180);
  const x2 = 24 + r * Math.cos((50 * Math.PI) / 180);
  const y2 = 24 + r * Math.sin((50 * Math.PI) / 180);
  return (
    <Svg size={size}>
      <g fill="none" stroke={c} strokeLinecap="round" strokeLinejoin="round">
        <path
          d={`M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 1 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`}
          strokeWidth="6"
        />
        <path d="M24 24 H5" strokeWidth="5.5" />
        <path d="M24 24 H43" strokeWidth="5.5" />
        <path d="M24 24 V36" strokeWidth="5.5" />
      </g>
      <circle cx="24" cy="24" r="6" fill={c} />
    </Svg>
  );
}

/** 4 — Sport: spokes at 10-and-2 plus bottom spoke. */
function Sport({ size, tone = "color" }: MarkProps) {
  const c = TONES[tone];
  // 10 o'clock ≈ 210° in screen coords from centre: (-0.87,-0.5); 2 ≈ (0.87,-0.5)
  return (
    <Svg size={size}>
      <g fill="none" stroke={c} strokeLinecap="round" strokeLinejoin="round">
        <circle cx="24" cy="24" r="19.5" strokeWidth="6" />
        <path d="M24 24 L7.5 14.5" strokeWidth="5.5" />
        <path d="M24 24 L40.5 14.5" strokeWidth="5.5" />
        <path d="M24 24 V43" strokeWidth="5.5" />
      </g>
      <circle cx="24" cy="24" r="6" fill={c} />
    </Svg>
  );
}

/** 5 — Geometric: full horizontal bar, bottom spoke, rounded-square hub. */
function Geometric({ size, tone = "color" }: MarkProps) {
  const c = TONES[tone];
  return (
    <Svg size={size}>
      <circle cx="24" cy="24" r="19.75" fill="none" stroke={c} strokeWidth="5.5" />
      <g fill={c}>
        <rect x="4.5" y="20.75" width="39" height="6.5" rx="3.25" />
        <rect x="20.75" y="24" width="6.5" height="19.5" rx="3.25" />
        <rect x="17.5" y="17.5" width="13" height="13" rx="4.5" />
      </g>
    </Svg>
  );
}

/** 6 — App-icon tile: white wheel on accent rounded square. */
function Tile({ size }: MarkProps) {
  return (
    <Svg size={size}>
      <rect x="2" y="2" width="44" height="44" rx="13" fill="#0B6FC2" />
      <g
        fill="none"
        stroke="#FFFFFF"
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(24 24) scale(0.64) translate(-24 -24)"
      >
        <circle cx="24" cy="24" r="19.5" strokeWidth="6.5" />
        <path d="M24 24 H5" strokeWidth="6" />
        <path d="M24 24 H43" strokeWidth="6" />
        <path d="M24 24 V43" strokeWidth="6" />
      </g>
      <circle cx="24" cy="24" r="3.9" fill="#FFFFFF" />
    </Svg>
  );
}

export const WHEEL_OPTIONS = [
  {
    id: "wheel-1-classic",
    namePt: "1 · Volante clássico",
    nameEn: "1 · Classic wheel",
    rationalePt: "Aro equilibrado, 3 raios, cubo sólido — a referência, bem proporcionada.",
    rationaleEn: "Balanced ring, 3 spokes, solid hub — the reference, well proportioned.",
    Mark: Classic,
  },
  {
    id: "wheel-2-slim",
    namePt: "2 · Volante slim",
    nameEn: "2 · Slim wheel",
    rationalePt: "Aro fino e raios trapezoidais — mais leve e premium.",
    rationaleEn: "Slim ring, tapered spokes — lighter, more premium.",
    Mark: Slim,
  },
  {
    id: "wheel-3-open",
    namePt: "3 · Volante aberto",
    nameEn: "3 · Open wheel",
    rationalePt: "Aro aberto em baixo, como uma rota a começar — o mais distinto.",
    rationaleEn: "Ring open at the bottom, like a route starting — the most distinctive.",
    Mark: OpenArc,
  },
  {
    id: "wheel-4-sport",
    namePt: "4 · Volante sport",
    nameEn: "4 · Sport wheel",
    rationalePt: "Raios às 10 e às 2 — energia de condução, aberturas grandes.",
    rationaleEn: "Spokes at 10-and-2 — driving energy, large openings.",
    Mark: Sport,
  },
  {
    id: "wheel-5-geometric",
    namePt: "5 · Volante geométrico",
    nameEn: "5 · Geometric wheel",
    rationalePt: "Barra horizontal e cubo quadrado arredondado — mínimo e icónico.",
    rationaleEn: "Horizontal bar, rounded-square hub — minimal and iconic.",
    Mark: Geometric,
  },
  {
    id: "wheel-6-tile",
    namePt: "6 · Volante tile",
    nameEn: "6 · Tile wheel",
    rationalePt: "Volante branco em tile azul — nasce pronto para app icon e favicon.",
    rationaleEn: "White wheel on blue tile — born ready for app icon and favicon.",
    Mark: Tile,
  },
] as const;
