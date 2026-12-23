import { useEffect, useMemo, useState } from "react";
import { usePrefersReducedMotion } from "../lib/hooks";

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

interface Props {
  /** Increment to release a burst of petals and golden motes */
  burst: number;
  /** Extra fireflies/stars in special scenes */
  intense?: boolean;
}

/**
 * Global atmosphere: moon, twinkling stars, drifting petals,
 * golden particles and fireflies. Pure CSS animation for performance.
 */
export default function Ambient({ burst, intense = false }: Props) {
  const reduced = usePrefersReducedMotion();
  const [bursts, setBursts] = useState<number[]>([]);

  const scene = useMemo(() => {
    const r = rng(42);
    const small = typeof window !== "undefined" && window.innerWidth < 640;
    const k = small ? 0.6 : 1;
    const stars = Array.from({ length: Math.round(90 * k) }, (_, i) => ({
      key: i,
      left: r() * 100,
      top: r() * 100,
      size: 1 + r() * 2.2,
      dur: 2.5 + r() * 4,
      delay: r() * 6,
      gold: r() > 0.85,
    }));
    const petals = Array.from({ length: Math.round(14 * k) }, (_, i) => ({
      key: i,
      left: r() * 100,
      size: 9 + r() * 10,
      dur: 14 + r() * 12,
      delay: -r() * 24,
      pale: r() > 0.78,
    }));
    const motes = Array.from({ length: Math.round(22 * k) }, (_, i) => ({
      key: i,
      left: r() * 100,
      size: 1.5 + r() * 2.5,
      dur: 11 + r() * 10,
      delay: -r() * 20,
    }));
    const fireflies = Array.from({ length: Math.round((intense ? 16 : 9) * k) }, (_, i) => ({
      key: i,
      left: 5 + r() * 90,
      top: 30 + r() * 65,
      dur: 6 + r() * 7,
      delay: -r() * 12,
    }));
    const shooting = Array.from({ length: 2 }, (_, i) => ({
      key: i,
      top: 8 + r() * 30,
      left: 10 + r() * 50,
      dur: 9 + r() * 6,
      delay: i * 5 + r() * 3,
    }));
    return { stars, petals, motes, fireflies, shooting };
  }, [intense]);

  // Burst particles (petals falling and golden motes rising)
  useEffect(() => {
    if (!burst || reduced) return;
    setBursts((b) => [...b, burst]);
    const t = window.setTimeout(() => setBursts((b) => b.filter((x) => x !== burst)), 6000);
    return () => window.clearTimeout(t);
  }, [burst, reduced]);

  const burstParticles = useMemo(() => {
    const out: { key: string; left: number; dx: number; dy: number; delay: number; kind: "petal" | "mote"; size: number; pale: boolean }[] = [];
    bursts.forEach((b) => {
      const r = rng(b * 97 + 13);
      for (let i = 0; i < 46; i++) {
        out.push({
          key: `${b}-${i}`,
          left: 30 + r() * 40,
          dx: (r() - 0.5) * 260,
          dy: 60 + r() * 60,
          delay: r() * 0.7,
          kind: i % 3 === 0 ? "mote" : "petal",
          size: 6 + r() * 9,
          pale: r() > 0.7,
        });
      }
    });
    return out;
  }, [bursts]);

  return (
    <div className="ambient" aria-hidden="true">
      <div className="moon-halo" />
      <div className="moon" />

      {scene.stars.map((s) => (
        <span
          key={s.key}
          className={`star${s.gold ? " gold" : ""}`}
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            ["--dur" as string]: `${s.dur}s`,
            ["--delay" as string]: `${s.delay}s`,
          }}
        />
      ))}

      {!reduced &&
        scene.shooting.map((s) => (
          <span
            key={`sh-${s.key}`}
            className="shooting"
            style={{
              top: `${s.top}%`,
              left: `${s.left}%`,
              ["--dur" as string]: `${s.dur}s`,
              ["--delay" as string]: `${s.delay}s`,
            }}
          />
        ))}

      {!reduced &&
        scene.petals.map((p) => (
          <span
            key={`p-${p.key}`}
            className={`petal${p.pale ? " pale" : ""}`}
            style={{
              left: `${p.left}%`,
              ["--s" as string]: `${p.size}px`,
              ["--dur" as string]: `${p.dur}s`,
              ["--delay" as string]: `${p.delay}s`,
            }}
          />
        ))}

      {!reduced &&
        scene.motes.map((m) => (
          <span
            key={`m-${m.key}`}
            className="mote"
            style={{
              left: `${m.left}%`,
              ["--s" as string]: `${m.size}px`,
              ["--dur" as string]: `${m.dur}s`,
              ["--delay" as string]: `${m.delay}s`,
            }}
          />
        ))}

      {!reduced &&
        scene.fireflies.map((f) => (
          <span
            key={`f-${f.key}`}
            className="firefly"
            style={{
              left: `${f.left}%`,
              top: `${f.top}%`,
              ["--dur" as string]: `${f.dur}s`,
              ["--delay" as string]: `${f.delay}s`,
            }}
          />
        ))}

      {burstParticles.map((p) =>
        p.kind === "petal" ? (
          <span
            key={`bp-${p.key}`}
            className={`petal burst-petal${p.pale ? " pale" : ""}`}
            style={{
              left: `${p.left}%`,
              top: "-5%",
              ["--s" as string]: `${p.size}px`,
              ["--dx" as string]: `${p.dx}px`,
              ["--dy" as string]: `${p.dy + 60}vh`,
              animationDelay: `${p.delay}s`,
              animationDuration: "5s",
              opacity: 0,
            }}
          />
        ) : (
          <span
            key={`bm-${p.key}`}
            className="mote burst-mote"
            style={{
              left: `${p.left}%`,
              bottom: "10%",
              ["--s" as string]: "4px",
              ["--dx" as string]: `${p.dx}px`,
              ["--dy" as string]: "-60vh",
              animationDelay: `${p.delay}s`,
              animationDuration: "3.5s",
            }}
          />
        )
      )}
    </div>
  );
}
