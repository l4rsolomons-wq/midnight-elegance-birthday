import { vars } from "./Botanicals";
import "./WaxSeal.css";

type Point = [number, number];

/* ------------------------------------------------------------------
 * The fracture. No crack may run to the top centre (270°): one piece must
 * always span it, or the two upper lobes would briefly suggest a heart.
 * Seven jagged cracks run outward from an off-centre
 * strike point, and some of the wedges between them split again across
 * the middle. Neighbouring pieces share the same crack points, so the
 * pieces fit together exactly until they part.
 * Coordinates are percentages of the seal.
 * ------------------------------------------------------------------ */

const STRIKE: Point = [45, 56];
const CRACK_ANGLES = [18, 70, 121, 168, 226, 303, 338];
const CRACK_RADII = [6, 13, 20, 28, 36, 45, 90];
/** Wedge → crack point at which it splits into an inner and an outer piece */
const SPLIT_AT: Record<number, number> = { 0: 3, 1: 2, 3: 3, 4: 3 };

const wobble = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
};
const polar = (deg: number, r: number): Point => {
  const a = (deg * Math.PI) / 180;
  return [STRIKE[0] + Math.cos(a) * r, STRIKE[1] + Math.sin(a) * r];
};

const cracks: Point[][] = CRACK_ANGLES.map((angle, i) =>
  CRACK_RADII.map((r, j) => polar(angle + wobble(i * 11 + j) * (j === 6 ? 0 : 12 - j * 1.3), r))
);

interface Shard {
  shape: Point[];
  centre: Point;
}

const shards: Shard[] = [];
const crossCracks: Point[][] = [];

cracks.forEach((a, i) => {
  const next = (i + 1) % cracks.length;
  const b = cracks[next];
  const from = CRACK_ANGLES[i];
  const span = (CRACK_ANGLES[next] - from + 360) % 360;
  const rim = polar(from + span / 2, 110);
  const split = SPLIT_AT[i];
  const centreAt = (r: number) => polar(from + span / 2, r);

  if (split === undefined) {
    shards.push({ shape: [STRIKE, ...a, rim, ...[...b].reverse()], centre: centreAt(27) });
    return;
  }
  const cross: Point[] = [
    a[split],
    polar(from + span * 0.36, CRACK_RADII[split] + 4),
    polar(from + span * 0.66, CRACK_RADII[split] - 3),
    b[split],
  ];
  crossCracks.push(cross);
  const back = [...cross].reverse();
  shards.push({ shape: [STRIKE, ...a.slice(0, split), ...cross, ...b.slice(0, split).reverse()], centre: centreAt(13) });
  shards.push({ shape: [...a.slice(split), rim, ...b.slice(split).reverse(), ...back.slice(1, -1)], centre: centreAt(36) });
});

const pieces = shards.map(({ shape, centre }, i) => {
  const [dx, dy] = [centre[0] - 50, centre[1] - 50];
  return {
    "--shape": `polygon(${shape.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(",")})`,
    "--origin": `${centre[0].toFixed(1)}% ${centre[1].toFixed(1)}%`,
    // Pushed away from the strike, then left to gravity
    "--dx": `${(dx * 1.05 + wobble(i + 40) * 7).toFixed(1)}%`,
    "--lift": `${(Math.min(0, dy) * 0.14 - 1.5).toFixed(1)}%`,
    "--dy": `${(82 + dy * 0.65 + wobble(i + 60) * 16).toFixed(1)}%`,
    "--turn": `${(dx * 0.85 + wobble(i + 80) * 20).toFixed(1)}deg`,
    "--tilt": `${(wobble(i + 100) * 0.7).toFixed(2)}`,
    "--delay": `${(0.45 + Math.abs(wobble(i + 120)) * 0.12 + (dy < 0 ? 0.05 : 0)).toFixed(2)}s`,
    "--dur": `${(0.95 + Math.abs(wobble(i + 140)) * 0.25).toFixed(2)}s`,
  };
});

const line = (points: Point[]) => points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join("");
const crackPath = cracks.map((c) => line([STRIKE, ...c.slice(0, 5)])).concat(crossCracks.map(line));

/**
 * Burgundy sealing wax embossed with a rose. While `breaking`, fine cracks run
 * through it, then it parts into irregular pieces that fall away and fade.
 */
export default function WaxSeal({ breaking }: { breaking: boolean }) {
  return (
    <span className={`wax${breaking ? " is-breaking" : ""}`} aria-hidden="true">
      <span className="wax-art wax-whole" />
      {/* Pieces and cracks are pre-mounted (invisible until `breaking`) so
          the press frame never pays their mount/raster cost mid-animation. */}
      {pieces.map((p, i) => (
        <span key={i} className="wax-drift" style={vars(p)}>
          <span className="wax-fall">
            <span className="wax-art wax-shard" />
          </span>
        </span>
      ))}
      <svg className="wax-cracks" viewBox="0 0 100 100">
        {crackPath.map((d, i) => (
          <g key={i}>
            <path d={d} pathLength={1} className="wax-crack-lit" />
            <path d={d} pathLength={1} />
          </g>
        ))}
      </svg>
    </span>
  );
}
