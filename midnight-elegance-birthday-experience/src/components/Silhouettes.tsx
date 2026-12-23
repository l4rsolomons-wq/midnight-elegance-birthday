/** Distant botanical silhouettes that sit at the bottom edge of the scene. */
export function HedgeLeft() {
  return (
    <svg viewBox="0 0 260 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g fill="#05070d">
        <path d="M-4 200 C 0 160 10 150 20 140 C 24 116 40 100 62 96 C 68 76 90 60 112 64 C 122 52 146 48 164 60 C 178 52 204 64 210 82 C 228 90 240 110 236 132 C 250 142 260 160 258 200 Z" />
      </g>
      <g fill="#681d38" opacity="0.45">
        <circle cx="110" cy="70" r="14" />
        <circle cx="150" cy="58" r="11" />
        <circle cx="190" cy="76" r="13" />
        <circle cx="70" cy="96" r="10" />
        <circle cx="224" cy="100" r="9" />
      </g>
      <g stroke="#1e3b37" strokeWidth="1.2" fill="none" opacity="0.8">
        <path d="M60 120 C 50 90 74 66 112 64" />
        <path d="M150 60 C 158 32 180 20 200 24" />
        <path d="M90 140 C 80 120 96 100 120 100" />
      </g>
    </svg>
  );
}

export function HedgeRight() {
  return (
    <svg viewBox="0 0 260 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g fill="#05070d">
        <path d="M264 200 C 256 160 244 144 230 138 C 226 116 210 96 190 98 C 180 80 158 66 138 72 C 126 56 100 52 80 62 C 66 52 44 60 34 78 C 18 88 6 110 14 136 C 4 146 -6 164 -4 200 Z" />
      </g>
      <g fill="#681d38" opacity="0.4">
        <circle cx="70" cy="76" r="13" />
        <circle cx="112" cy="62" r="12" />
        <circle cx="160" cy="72" r="14" />
        <circle cx="206" cy="98" r="11" />
      </g>
      <g stroke="#1e3b37" strokeWidth="1.2" fill="none" opacity="0.8">
        <path d="M210 124 C 220 92 198 70 160 72" />
        <path d="M120 116 C 124 90 102 72 78 76" />
      </g>
    </svg>
  );
}
