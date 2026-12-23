import type { CSSProperties } from "react";

interface Props {
  className?: string;
  style?: CSSProperties;
}

/** 1. Appreciation — full burgundy garden rose with layered petals */
export function RoseBurgundy({ className, style }: Props) {
  return (
    <svg viewBox="-60 -60 120 120" className={className} style={style} aria-hidden="true">
      <defs>
        <radialGradient id="rg1" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#b9456a" />
          <stop offset="55%" stopColor="#7d2440" />
          <stop offset="100%" stopColor="#3b0c1d" />
        </radialGradient>
      </defs>
      <ellipse cx="0" cy="6" rx="44" ry="38" fill="#2c4a40" opacity="0.5" />
      <path d="M-48,14 C-42,-32 -12,-48 0,-38 C12,-48 42,-32 48,14 C46,40 18,48 0,44 C-18,48 -46,40 -48,14Z" fill="#5f1a33" />
      <path d="M-36,-4 C-36,-24 -14,-32 0,-22 C14,-32 36,-24 36,-4 C36,20 14,28 0,24 C-14,28 -36,20 -36,-4Z" fill="url(#rg1)" />
      <path d="M-22,-4 C-22,-16 -6,-20 0,-12 C6,-20 22,-16 22,-4 C22,8 6,14 0,12 C-6,14 -22,8 -22,-4Z" fill="#9f3559" />
      <path d="M-11,-2 C-11,-10 -2,-12 2,-6 C6,-1 3,6 -2,6 C-6,5 -11,2 -11,-2Z" fill="#d6b77a" opacity="0.85" />
      <path d="M-40,-30 C-36,-38 -24,-42 -14,-40" stroke="#1e3b37" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M-42,-30 C-30,-28 -22,-24 -14,-24" stroke="#1e3b37" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M0,-52 C0,-60 -4,-62 -10,-62" stroke="#1e3b37" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** 2. Laughter — playful white daisy / cosmos with tiny gold centre */
export function CosmosWhite({ className, style }: Props) {
  const petals = [0, 45, 90, 135, 180, 225, 270, 315];
  return (
    <svg viewBox="-60 -60 120 120" className={className} style={style} aria-hidden="true">
      <ellipse cx="0" cy="6" rx="38" ry="28" fill="#2c4a40" opacity="0.4" />
      {petals.map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path
            d="M0,-6 C-14,-14 -18,-36 -6,-46 C6,-52 14,-32 8,-14 C4,-8 2,-6 0,-6Z"
            fill="#fbf6eb"
            stroke="#d8cfbf"
            strokeWidth="0.7"
          />
          <path d="M-2,-10 C-2,-28 0,-40 4,-44" stroke="#b8b0a0" strokeWidth="0.5" fill="none" />
        </g>
      ))}
      <circle r="11" fill="#e9c97a" />
      <circle r="6" fill="#c99b45" />
      {Array.from({ length: 10 }).map((_, i) => (
        <circle key={i} r="1" fill="#f8e8b8" transform={`rotate(${i * 36}) translate(0,-8)`} />
      ))}
      <path d="M-34,-40 C-28,-48 -20,-50 -14,-48" stroke="#1e3b37" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** 3. Memories — classic cream tea rose */
export function RoseCream({ className, style }: Props) {
  return (
    <svg viewBox="-60 -60 120 120" className={className} style={style} aria-hidden="true">
      <ellipse cx="0" cy="6" rx="42" ry="34" fill="#2c4a40" opacity="0.4" />
      <path d="M-44,10 C-40,-28 -12,-44 0,-34 C12,-44 40,-28 44,10 C42,34 14,44 0,40 C-14,44 -42,34 -44,10Z" fill="#c9b08a" />
      <path d="M-30,-2 C-30,-22 -10,-30 0,-20 C10,-30 30,-22 30,-2 C30,18 10,26 0,22 C-10,26 -30,18 -30,-2Z" fill="#eadfc7" />
      <path d="M-18,-2 C-18,-12 -4,-16 0,-8 C4,-16 18,-12 18,-2 C18,8 4,12 0,10 C-4,12 -18,8 -18,-2Z" fill="#d6b77a" />
      <path d="M-10,-2 C-10,-8 -2,-10 0,-6 C2,-10 10,-8 10,-2 C10,4 2,6 0,5 C-2,6 -10,4 -10,-2Z" fill="#8f2c4d" opacity="0.7" />
      <path d="M-30,-36 C-22,-46 -10,-50 0,-46" stroke="#1e3b37" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M10,-46 C22,-48 34,-40 40,-30" stroke="#1e3b37" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** 4. Dreams — delicate lavender sprig / lily of the valley style bloom */
export function LavenderSpray({ className, style }: Props) {
  return (
    <svg viewBox="-60 -60 120 120" className={className} style={style} aria-hidden="true">
      <path d="M0,46 C-6,20 2,-20 0,-50" stroke="#1e3b37" strokeWidth="2" fill="none" strokeLinecap="round" />
      {Array.from({ length: 9 }).map((_, i) => {
        const y = 30 - i * 10;
        const s = 9 - Math.abs(i - 4) * 0.6;
        return (
          <g key={i}>
            <ellipse cx="-6" cy={y} rx={s} ry={s * 0.8} fill="#a99bc8" transform={`rotate(-24 -6 ${y})`} />
            <ellipse cx="6" cy={y + 2} rx={s} ry={s * 0.8} fill="#c7bde0" transform={`rotate(24 6 ${y + 2})`} />
            <ellipse cx="0" cy={y - 3} rx={s * 0.8} ry={s * 0.7} fill="#8d7eb0" />
          </g>
        );
      })}
      <circle cx="-16" cy="-26" r="3" fill="#d6b77a" />
      <circle cx="18" cy="-10" r="2.4" fill="#d6b77a" />
      <ellipse cx="-16" cy="-30" rx="8" ry="4" fill="#1e3b37" transform="rotate(-28 -16 -30)" />
      <ellipse cx="16" cy="26" rx="10" ry="4" fill="#1e3b37" transform="rotate(30 16 26)" />
    </svg>
  );
}

/** 5. Reminders — ranunculus / peony, densely packed burgundy petals */
export function PeonyBurgundy({ className, style }: Props) {
  return (
    <svg viewBox="-60 -60 120 120" className={className} style={style} aria-hidden="true">
      <ellipse cx="0" cy="6" rx="46" ry="34" fill="#2c4a40" opacity="0.4" />
      {Array.from({ length: 14 }).map((_, i) => {
        const a = (i / 14) * 360;
        return (
          <ellipse
            key={i}
            cx="0"
            cy="-22"
            rx="11"
            ry="22"
            fill={i % 2 === 0 ? "#6d1f3b" : "#8a2a4d"}
            transform={`rotate(${a})`}
            opacity="0.92"
          />
        );
      })}
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * 360 + 22;
        return (
          <ellipse
            key={`in-${i}`}
            cx="0"
            cy="-12"
            rx="6"
            ry="14"
            fill="#b84d74"
            transform={`rotate(${a})`}
          />
        );
      })}
      <circle r="6" fill="#f5efe7" />
      <circle r="3" fill="#d6b77a" />
      <path d="M-40,-28 C-32,-44 -18,-50 -6,-46" stroke="#1e3b37" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M42,-20 C34,-38 22,-46 10,-44" stroke="#1e3b37" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** 6. Surprise — night-blooming jasmine / starry white 4-petal flower */
export function JasmineStar({ className, style }: Props) {
  return (
    <svg viewBox="-60 -60 120 120" className={className} style={style} aria-hidden="true">
      <defs>
        <radialGradient id="jglow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff9e6" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#fff9e6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="0" cy="8" rx="38" ry="26" fill="#2c4a40" opacity="0.45" />
      <circle r="52" fill="url(#jglow)" opacity="0.6" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path
            d="M0,-2 C-8,-6 -10,-28 -2,-44 C6,-46 14,-22 8,-8 C4,-4 2,-2 0,-2Z"
            fill="#fbf6eb"
            stroke="#d8cfbf"
            strokeWidth="0.6"
          />
        </g>
      ))}
      <circle r="8" fill="#f4e7b8" />
      <circle r="4" fill="#d6b77a" />
      <path d="M-36,-30 C-26,-44 -14,-48 -4,-48" stroke="#1e3b37" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <ellipse cx="-36" cy="-32" rx="8" ry="3" fill="#1e3b37" transform="rotate(-24 -36 -32)" />
    </svg>
  );
}

export const FLOWERS = [
  { Comp: RoseBurgundy, color: "glow-rose", label: "Appreciation rose" },
  { Comp: CosmosWhite, color: "glow-gold", label: "Cosmos daisy" },
  { Comp: RoseCream, color: "glow-gold", label: "Cream rose" },
  { Comp: LavenderSpray, color: "glow-gold", label: "Lavender" },
  { Comp: PeonyBurgundy, color: "glow-rose", label: "Burgundy peony" },
  { Comp: JasmineStar, color: "glow-gold", label: "Night jasmine" },
] as const;
