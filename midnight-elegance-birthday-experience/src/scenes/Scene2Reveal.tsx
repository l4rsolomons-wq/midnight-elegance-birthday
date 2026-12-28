import { useEffect, useMemo } from "react";
import type { CSSProperties } from "react";
import type { SceneProps } from "../lib/storage";
import { config } from "../config";
import clusterBL from "../assets/scene2/garden-bl.webp";
import clusterUR from "../assets/scene2/garden-ur.webp";
import petalA from "../assets/scene2/petal-a.webp";
import petalB from "../assets/scene2/petal-b.webp";
import "./Scene2Reveal.css";

/**
 * Scene 2 — Midnight Rose Garden reveal.
 * The shared Ambient sky (App.tsx) carries the stars and motes — its moon is
 * hidden on this route only (see "Moonless in this scene" in the CSS); this scene
 * adds its own garden layer: photographic rose clusters in the corners, a low mist
 * bank and individually drifting petals. Everything background is aria-hidden and
 * pointer-transparent; the card and CTA behave exactly as before.
 */
interface GardenPetal {
  key: number;
  left: number;
  size: number;
  dur: number;
  delay: number;
  sway: number;
  spin: number;
  peak: number;
  variant: "a" | "b";
  img: "a" | "b";
  far: boolean;
}

/** Seeded per-petal deals, so every petal falls on its own path, speed and turn */
function makePetals(count: number): GardenPetal[] {
  let s = 12;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  return Array.from({ length: count }, (_, i) => ({
    key: i,
    left: rnd() * 100,
    size: 15 + rnd() * 24,
    dur: 17 + rnd() * 16,
    delay: -rnd() * 32,
    sway: (rnd() - 0.5) * 230,
    spin: (150 + rnd() * 320) * (rnd() > 0.5 ? 1 : -1),
    peak: 0.4 + rnd() * 0.42,
    variant: i % 2 ? "b" : "a",
    img: rnd() > 0.42 ? "a" : "b",
    far: rnd() > 0.68,
  }));
}

export default function Scene2Reveal({ go }: SceneProps) {
  const petals = useMemo(() => {
    const w = typeof window !== "undefined" ? window.innerWidth : 1200;
    return makePetals(w < 640 ? 7 : w < 1024 ? 10 : 14);
  }, []);

  // This garden is lit by starlight alone: the shared sky's moon and halo fade
  // out while Scene 2 is mounted and return untouched in every other scene.
  useEffect(() => {
    const page = document.documentElement;
    page.dataset.moon = "off";
    return () => {
      delete page.dataset.moon;
    };
  }, []);

  return (
    <>
      <div className="rg" aria-hidden="true">
        <div className="reveal-dusk" />
        <img className="rg-cluster rg-bl" src={clusterBL} alt="" />
        <img className="rg-cluster rg-ur" src={clusterUR} alt="" />
        <div className="rg-mist" />
        <div className="spotlight" />
        <div className="rg-petals">
          {petals.map((p) => (
            <span
              key={p.key}
              className={`rg-petal pv-${p.variant}${p.far ? " far" : ""}`}
              style={
                {
                  left: `${p.left}%`,
                  width: p.size,
                  height: p.size,
                  ["--dur" as string]: `${p.dur}s`,
                  ["--delay" as string]: `${p.delay}s`,
                  ["--sway" as string]: `${p.sway}px`,
                  ["--spin" as string]: `${p.spin}deg`,
                  ["--po" as string]: p.peak,
                  backgroundImage: `url(${p.img === "a" ? petalA : petalB})`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      </div>

      {/* Cinematic sequence: garden settles, then name, heading, message, CTA */}
      <div className="scene-inner rg-inner">
        <p className="eyebrow rg-eyebrow">{config.birthdayDate}</p>

        <h2 className="title rg-name">{config.name}</h2>

        <h1 className="display gold rg-heading">{config.heading}</h1>

        <div className="hairline rg-rule" aria-hidden="true" />

        <p className="lead rg-sub">{config.subheading}</p>

        <div className="glass rg-card">
          <span className="rg-card-sheen" aria-hidden="true" />
          {config.birthdayMessage.split("\n\n").map((para, i, arr) => (
            <p
              key={i}
              className={`rg-card-p${para === `Happy Birthday, ${config.name}.` ? " rg-card-greet" : ""}${i === arr.length - 1 ? " rg-card-signoff" : ""}`}
            >
              {para}
            </p>
          ))}
        </div>

        <button className="btn solid rg-cta" onClick={() => go(2)}>
          {config.revealButton}
        </button>
      </div>
    </>
  );
}
