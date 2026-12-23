import type { CSSProperties } from "react";
import type { SceneProps } from "../lib/storage";
import { config } from "../config";
import { Bud, Rose, Sprig, WhiteBloom, vars } from "../components/Botanicals";
import { HedgeLeft, HedgeRight } from "../components/Silhouettes";

function generateCelebrate(count: number): CSSProperties[] {
  const out: CSSProperties[] = [];
  let s = 7;
  for (let i = 0; i < count; i++) {
    s = (s * 9301 + 49297) % 233280;
    const rnd = s / 233280;
    const angle = rnd * Math.PI * 2;
    const dist = 80 + rnd * 200;
    out.push({
      position: "absolute",
      left: 0,
      top: 0,
      width: `${2 + rnd * 3}px`,
      height: `${2 + rnd * 3}px`,
      borderRadius: "50%",
      background: rnd > 0.7 ? "#f5efe7" : "#D6B77A",
      boxShadow: "0 0 10px 2px rgba(214, 183, 122, 0.6)",
      opacity: 0,
      animation: `celebrate 2.4s var(--ease) ${2.8 + rnd * 1.8}s forwards`,
      ...vars({
        "--cx": `${Math.cos(angle) * dist}px`,
        "--cy": `${Math.sin(angle) * dist * 0.6}px`,
      }),
    } as CSSProperties);
  }
  return out;
}

/** Scene 2 — Cinematic Birthday Reveal */
export default function Scene2Reveal({ go }: SceneProps) {
  const particles = generateCelebrate(40);
  return (
    <>
      <div className="reveal-dusk" aria-hidden="true" />
      <div className="spotlight" aria-hidden="true" />

      <div className="silhouette left" aria-hidden="true">
        <HedgeLeft />
      </div>
      <div className="silhouette right" aria-hidden="true">
        <HedgeRight />
      </div>

      {/* Cinematic sequence: name first, then HAPPY BIRTHDAY */}
      <div className="scene-inner" style={{ position: "relative", zIndex: 2 }}>
        <p className="eyebrow fade-in d1" style={{ opacity: 0, animationDelay: "0.3s", animationFillMode: "forwards" }}>
          {config.birthdayDate}
        </p>

        <h2
          className="title cinema-name"
          style={{
            fontSize: "clamp(3rem, 12vw, 6.4rem)",
            letterSpacing: "0.05em",
            color: "var(--ivory)",
            fontFamily: "var(--serif)",
            margin: "0.2em 0 0",
          }}
        >
          {config.name}
        </h2>

        <h1 className="display gold cinema-heading" style={{ fontSize: "clamp(1.8rem, 7vw, 3.4rem)", letterSpacing: "0.22em", marginTop: "0.2em" }}>
          {config.heading}
        </h1>

        <div className="hairline cinema-heading" style={{ opacity: 0, animationDelay: "3.1s" }} />

        <p className="lead cinema-heading" style={{ fontSize: "clamp(1.2rem, 3.4vw, 1.7rem)", opacity: 0, animationDelay: "3.4s" }}>
          {config.subheading}
        </p>

        <div
          className="glass cinema-heading"
          style={{ padding: "clamp(22px, 4vw, 32px)", maxWidth: 560, opacity: 0, animationDelay: "3.8s" }}
        >
          <p className="body-text">{config.birthdayMessage}</p>
        </div>

        <div className="celebrate-burst" aria-hidden="true">
          {particles.map((p, i) => (
            <span key={i} style={p} />
          ))}
        </div>

        {/* Decorative flowers */}
        <div
          className="bloom-wrap sway"
          aria-hidden="true"
          style={{ left: "-6%", top: "4%", width: "min(34vw, 170px)", opacity: 0.72, zIndex: 1 }}
        >
          <Rose className="bloom glow-rose" style={vars({ "--delay": "3.2s" })} />
        </div>
        <div
          className="bloom-wrap sway"
          aria-hidden="true"
          style={{ right: "-4%", bottom: "6%", width: "min(32vw, 160px)", opacity: 0.7, zIndex: 1 }}
        >
          <WhiteBloom className="bloom glow-gold" style={vars({ "--delay": "4.1s", animationDirection: "reverse" })} />
        </div>
        <div
          className="bloom-wrap"
          aria-hidden="true"
          style={{ right: "10%", top: "6%", width: "min(13vw, 60px)", opacity: 0.65, zIndex: 1 }}
        >
          <Bud className="bloom" style={vars({ "--delay": "4.6s" })} />
        </div>
        <div
          className="bloom-wrap sway"
          aria-hidden="true"
          style={{ left: "6%", bottom: "14%", width: "min(14vw, 60px)", height: "min(38vw, 170px)", opacity: 0.5, zIndex: 1 }}
        >
          <Sprig style={{ width: "100%", height: "100%" }} />
        </div>

        <button
          className="btn solid cinema-heading"
          style={{ opacity: 0, animationDelay: "4.4s", marginTop: 8 }}
          onClick={() => go(2)}
        >
          {config.revealButton}
        </button>
      </div>
    </>
  );
}
