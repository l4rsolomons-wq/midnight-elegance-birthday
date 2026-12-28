import type { CSSProperties } from "react";

interface SvgProps {
  className?: string;
  style?: CSSProperties;
}

/** Builds a style object containing CSS custom properties (e.g. --delay) */
export const vars = (v: Record<string, string | number>) => v as unknown as CSSProperties;

/** Rose artwork centred on 0,0, for use inside any SVG with a -50..50 viewBox */
function RosePaths() {
  return (
    <>
      <path
        d="M-40,2 C-40,-28 -14,-42 0,-32 C14,-42 40,-28 40,2 C40,26 18,38 0,32 C-18,38 -40,26 -40,2Z"
        fill="#4a1227"
      />
      <path
        d="M-30,0 C-30,-20 -10,-28 0,-20 C10,-28 30,-20 30,0 C30,18 12,26 0,22 C-12,26 -30,18 -30,0Z"
        fill="#5f1a33"
      />
      <path
        d="M-22,0 C-22,-14 -8,-19 0,-13 C8,-19 22,-14 22,0 C22,12 9,18 0,15 C-9,18 -22,12 -22,0Z"
        fill="#7d2440"
      />
      <path
        d="M-13,-1 C-13,-10 -4,-13 0,-8 C4,-13 13,-10 13,-1 C13,7 4,10 0,8 C-4,10 -13,7 -13,-1Z"
        fill="#8f2c4d"
      />
      <path
        d="M-6,0 C-6,-6 0,-7 2,-3 C4,1 0,4 -3,2 M-3,-4 C-1,-5 2,-4 2,-1"
        stroke="#3b0c1d"
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />
      <path d="M-40,2 C-30,30 30,30 40,2" stroke="#D6B77A" strokeOpacity="0.35" strokeWidth="0.6" fill="none" />
    </>
  );
}

/** Deep burgundy rose drawn with layered petals */
export function Rose({ className, style }: SvgProps) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} style={style} aria-hidden="true">
      <RosePaths />
    </svg>
  );
}

/** Delicate white five-petal bloom with a golden centre */
export function WhiteBloom({ className, style }: SvgProps) {
  const petals = [0, 72, 144, 216, 288];
  return (
    <svg viewBox="-50 -50 100 100" className={className} style={style} aria-hidden="true">
      {petals.map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path
            d="M0,0 C-22,-12 -24,-38 0,-44 C24,-38 22,-12 0,0Z"
            fill="#F5EFE7"
            stroke="#cfc7da"
            strokeWidth="0.6"
            opacity="0.96"
          />
          <path d="M0,-4 C-6,-14 -6,-30 0,-38" stroke="#AAA4C5" strokeOpacity="0.5" strokeWidth="0.5" fill="none" />
        </g>
      ))}
      <circle r="8" fill="#e9d6a6" />
      <circle r="3.2" fill="#D6B77A" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <circle key={a} cx="0" cy="-12" r="1" fill="#D6B77A" transform={`rotate(${a})`} />
      ))}
    </svg>
  );
}

/** Closed burgundy bud — shown before a flower is discovered */
export function Bud({ className, style }: SvgProps) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} style={style} aria-hidden="true">
      <path d="M0,40 C-2,20 -2,0 0,-6" stroke="#2c4a40" strokeWidth="2" fill="none" />
      <path d="M-2,22 C-16,16 -22,4 -18,-2 C-8,2 -2,10 -2,22Z" fill="#1e3b37" />
      <path d="M-22,-8 C-22,-30 -6,-40 0,-40 C6,-40 22,-30 22,-8 C22,12 10,22 0,22 C-10,22 -22,12 -22,-8Z" fill="#4a1227" />
      <path d="M-12,-10 C-12,-26 -2,-32 0,-32 C2,-32 12,-26 12,-10 C12,6 4,12 0,12 C-4,12 -12,6 -12,-10Z" fill="#7d2440" />
      <path d="M-4,-8 C-4,-14 0,-16 2,-12" stroke="#3b0c1d" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** Soft stem with leaves for decorative use */
export function Sprig({ className, style }: SvgProps) {
  return (
    <svg viewBox="0 0 60 200" className={className} style={style} aria-hidden="true">
      <path d="M30,200 C28,150 34,100 30,40" stroke="#2c4a40" strokeWidth="1.6" fill="none" />
      <path d="M30,140 C10,130 6,110 14,100 C24,110 30,122 30,140Z" fill="#1e3b37" />
      <path d="M30,110 C48,100 54,80 46,70 C36,80 30,92 30,110Z" fill="#1e3b37" />
      <path d="M30,70 C14,62 12,46 20,38 C28,46 30,58 30,70Z" fill="#1e3b37" />
    </svg>
  );
}

/** Golden four-point star used as the glowing wish star */
export function FourPointStar({ className }: { className?: string }) {
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="starCore" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff8e6" />
          <stop offset="45%" stopColor="#f0d9a4" />
          <stop offset="100%" stopColor="#D6B77A" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle r="46" fill="url(#starCore)" opacity="0.5" />
      <path d="M0,-44 C4,-10 10,-4 44,0 C10,4 4,10 0,44 C-4,10 -10,4 -44,0 C-10,-4 -4,-10 0,-44Z" fill="#fff3d2" />
      <circle r="6" fill="#ffffff" />
    </svg>
  );
}

/** Small seal emblem: a rose in a ring, used on wax seals */
export function SealRose() {
  return (
    <svg viewBox="-50 -50 100 100" aria-hidden="true">
      <circle r="44" fill="none" stroke="#5c4120" strokeWidth="2" strokeDasharray="3 3" />
      {/* Drawn directly: a nested <svg> would be offset from the seal's centre */}
      <g transform="scale(0.85)">
        <RosePaths />
      </g>
    </svg>
  );
}
