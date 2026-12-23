import { useMemo, useState } from "react";
import type { SceneProps } from "../lib/storage";
import { config } from "../config";
import { FourPointStar } from "../components/Botanicals";
import { useTimeouts } from "../lib/hooks";

type Stage = "idle" | "bright" | "shoot" | "done";

const CONSTELLATIONS = [
  {
    points: [
      [14, 22],
      [22, 15],
      [30, 23],
      [26, 34],
      [16, 32],
      [20, 24],
    ],
    links: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 0],
      [1, 5],
    ],
  },
  {
    points: [
      [70, 62],
      [78, 54],
      [87, 60],
      [83, 73],
      [74, 72],
    ],
    links: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  },
  {
    points: [
      [52, 18],
      [56, 24],
      [62, 22],
      [60, 30],
    ],
    links: [
      [0, 1],
      [1, 2],
      [2, 3],
    ],
  },
];

/** Generates a deterministic star field */
function stars(count: number, seed: number, small: boolean) {
  let s = seed;
  const out = [];
  for (let i = 0; i < count; i++) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const x = (s / 4294967296) * 100;
    s = (s * 1664525 + 1013904223) % 4294967296;
    const y = (s / 4294967296) * 100;
    s = (s * 1664525 + 1013904223) % 4294967296;
    const size = small ? 0.6 + (s / 4294967296) * 1.6 : 1.2 + (s / 4294967296) * 2.6;
    s = (s * 1664525 + 1013904223) % 4294967296;
    const dur = 2.5 + (s / 4294967296) * 5;
    s = (s * 1664525 + 1013904223) % 4294967296;
    const delay = -(s / 4294967296) * 8;
    const gold = (s / 4294967296) > 0.88;
    out.push({ key: i, left: x, top: y, size, dur, delay, gold });
  }
  return out;
}

/** Scene 5 — The Wish Under the Stars (enhanced) */
export default function Scene5Wish({ progress, update, go }: SceneProps) {
  const [stage, setStage] = useState<Stage>(progress.starDone ? "done" : "idle");
  const schedule = useTimeouts();

  const farStars = useMemo(() => stars(120, 7, true), []);
  const nearStars = useMemo(() => stars(50, 23, false), []);

  const makeWish = () => {
    if (stage !== "idle") return;
    setStage("bright");
    schedule(() => setStage("shoot"), 1100);
    schedule(() => {
      setStage("done");
      update({ starDone: true });
    }, 3000);
  };

  const finished = stage === "done";

  return (
    <>
      <div className="sky" aria-hidden="true">
        {/* Big soft moon */}
        <div
          style={{
            position: "absolute",
            top: "10%",
            right: "10%",
            width: "clamp(80px, 14vw, 150px)",
            aspectRatio: 1,
            borderRadius: "50%",
            background: "radial-gradient(circle at 35% 35%, #fbf7ef 0%, #e9e2d6 45%, #bfb8c9 100%)",
            boxShadow:
              "0 0 60px 18px rgba(245, 239, 231, 0.14), 0 0 160px 70px rgba(170, 164, 197, 0.1)",
            animation: "moonDrift 22s ease-in-out infinite alternate",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "10%",
            right: "10%",
            width: "clamp(200px, 34vw, 360px)",
            aspectRatio: 1,
            borderRadius: "50%",
            transform: "translate(20%, -20%)",
            background: "radial-gradient(circle, rgba(214, 220, 245, 0.09), transparent 65%)",
          }}
        />

        {/* Far (small) stars */}
        {farStars.map((s) => (
          <span
            key={`f-${s.key}`}
            className={`star far${s.gold ? " gold" : ""}`}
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
        {/* Near (bright) stars */}
        {nearStars.map((s) => (
          <span
            key={`n-${s.key}`}
            className={`star near${s.gold ? " gold" : ""}`}
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: s.size,
              height: s.size,
              ["--dur" as string]: `${s.dur}s`,
              ["--delay" as string]: `${s.delay}s`,
              ["--s" as string]: `${s.size}px`,
            }}
          />
        ))}

        {/* Clouds */}
        <div className="sky-cloud" style={{ left: "-10%", top: "18%", width: "60%", height: "22%", ["--dur" as string]: "70s" }} />
        <div className="sky-cloud" style={{ right: "-12%", top: "48%", width: "70%", height: "26%", ["--dur" as string]: "90s", ["--delay" as string]: "-30s" }} />
        <div className="sky-cloud" style={{ left: "20%", bottom: "-6%", width: "80%", height: "24%", ["--dur" as string]: "80s", ["--delay" as string]: "-12s" }} />

        {/* Constellations */}
        <svg className="constellation sky-constellations" viewBox="0 0 100 100" preserveAspectRatio="none">
          {CONSTELLATIONS.map((c, ci) =>
            c.links.map(([a, b]) => (
              <line
                key={`${ci}-${a}-${b}`}
                x1={c.points[a][0]}
                y1={c.points[a][1]}
                x2={c.points[b][0]}
                y2={c.points[b][1]}
              />
            ))
          )}
          {CONSTELLATIONS.map((c, ci) =>
            c.points.map(([x, y], pi) => <circle key={`${ci}-${pi}`} cx={x} cy={y} r={pi === 1 ? 0.5 : 0.3} />)
          )}
        </svg>

        {/* Shooting stars */}
        <span className="shooting" style={{ top: "14%", left: "58%", ["--dur" as string]: "11s", ["--delay" as string]: "1s", width: 180 }} />
        <span className="shooting" style={{ top: "28%", left: "4%", ["--dur" as string]: "13s", ["--delay" as string]: "6s", ["--angle" as string]: "-22deg", width: 160 }} />
        <span className="shooting" style={{ top: "52%", left: "30%", ["--dur" as string]: "15s", ["--delay" as string]: "3s", ["--angle" as string]: "-35deg", width: 200 }} />
      </div>

      <div className="scene-inner" style={{ position: "relative", zIndex: 1 }}>
        <p className="lead fade-in d1">{config.wishInstruction}</p>
        <p className="body-text fade-in d2">{config.wishPrompt}</p>

        <div className="wish-zone fade-in d3">
          <span className="wish-ring" aria-hidden="true" />
          <span className="wish-ring" style={{ animationDelay: "1.2s" }} aria-hidden="true" />
          <span className="wish-ring" style={{ animationDelay: "2.4s" }} aria-hidden="true" />
          <button
            className={`wish-star${stage !== "idle" ? " is-bright" : ""}${finished ? " is-done" : ""}`}
            onClick={makeWish}
            disabled={stage !== "idle"}
            aria-label="Tap the glowing star to make your wish"
          >
            <FourPointStar />
          </button>
          <span className={`wish-trail${stage === "shoot" ? " go" : ""}`} aria-hidden="true" />
        </div>

        <div className="wish-message" aria-live="polite">
          {stage === "idle" && <p className="muted fade-in d4">Tap the star when you are ready.</p>}
          {stage === "bright" && <p className="muted">Hold on to that wish…</p>}
          {finished && (
            <div className="fade-in d1" style={{ display: "flex", flexDirection: "column", gap: 22, alignItems: "center" }}>
              <p className="lead" style={{ color: "var(--gold)" }}>
                {config.wishMessage}
              </p>
              <button className="btn solid" onClick={() => go(5)}>
                {config.wishButton}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
