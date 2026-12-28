import { useState } from "react";
import type { SceneProps } from "../lib/storage";
import { config } from "../config";
import { useTimeouts } from "../lib/hooks";
import clusterBL from "../assets/scene2/garden-bl.webp";
import clusterUR from "../assets/scene2/garden-ur.webp";
import petalA from "../assets/scene2/petal-a.webp";
import petalB from "../assets/scene2/petal-b.webp";
import { vars } from "../components/Botanicals";
import "./Scene5Wish.css";

type Stage = "idle" | "bright" | "shoot" | "done";

/** The wish itself, kept local to Scene 5. */
const WISH_MESSAGE = "May the things your heart hopes for find their way to you.";

/** Deterministic drifting rose petals for the midnight garden air */
const PETALS = Array.from({ length: 10 }, (_, i) => ({
  left: `${(i * 37 + 6) % 94}%`,
  size: 16 + ((i * 13) % 14),
  dur: 17 + ((i * 29) % 11),
  delay: -((i * 7) % 16),
  dx: `${((i * 41) % 90) - 45}px`,
  flip: i % 2 === 1,
}));

/** Fine luminous particles that drift gently inward toward the star */
const INFLOW = Array.from({ length: 10 }, (_, i) => {
  const a = i * 2.39996 + 0.7;
  const r = 58 + ((i * 31) % 46);
  return {
    ox: `${(Math.cos(a) * r).toFixed(1)}px`,
    oy: `${(Math.sin(a) * r * 0.82).toFixed(1)}px`,
    delay: (i % 5) * 0.65,
  };
});

/** Fine luminous particles that bloom outward when the wish is made */
const BURST = Array.from({ length: 18 }, (_, i) => {
  const a = i * 2.39996 + 0.4;
  const r = 46 + ((i * 37) % 74);
  return {
    bx: `${(Math.cos(a) * r).toFixed(1)}px`,
    by: `${(Math.sin(a) * r * 0.78).toFixed(1)}px`,
    size: 2 + (i % 3),
    delay: (i % 6) * 0.07,
  };
});

/** Fine sparks left along the shooting star's path: each one kindles as the
    star passes and fades away behind it. (--p = fraction of the journey) */
const PATH_SPARKS = Array.from({ length: 9 }, (_, i) => {
  const p = (i + 1) / 10;
  return {
    p: p.toFixed(2),
    perp: `${((i * 37) % 25) - 12}px`,
    delay: `${(p * 2.45).toFixed(2)}s`,
    size: 2 + (i % 3),
  };
});

/** The wish star — an intricate eight-pointed champagne-gold ornament
    with engraved inner detailing and small botanical flourishes. */
function WishStar() {
  const longPoints = [0, 90, 180, 270].map((rot) => (
    <path
      key={rot}
      d="M60 10 C64 28 66 44 65 58 C64.4 50 62.5 44 60 40 C57.5 44 55.6 50 55 58 C54 44 56 28 60 10Z"
      transform={`rotate(${rot} 60 60)`}
      fill="rgba(232,201,122,0.16)"
    />
  ));
  const shortPoints = [45, 135, 225, 315].map((rot) => (
    <path
      key={rot}
      d="M60 28 C62.5 40 63.5 50 63 58 C62.4 52 61.5 47 60 44 C58.5 47 57.6 52 57 58 C56.5 50 57.5 40 60 28Z"
      transform={`rotate(${rot} 60 60)`}
      fill="rgba(232,201,122,0.1)"
    />
  ));
  return (
    <svg
      viewBox="0 0 120 120"
      className="s5-star-svg"
      aria-hidden="true"
      fill="none"
      stroke="#e8c97a"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="60" cy="60" r="52" strokeWidth="0.9" strokeDasharray="0.5 5" opacity="0.4" />
      {shortPoints}
      {longPoints}
      <path d="M60 34 L68 52 L86 60 L68 68 L60 86 L52 68 L34 60 L52 52 Z" opacity="0.85" />
      <circle cx="60" cy="60" r="17" opacity="0.55" strokeWidth="1" />
      <circle cx="60" cy="60" r="11.5" opacity="0.35" strokeWidth="0.9" strokeDasharray="2 3" />
      {/* small botanical sprigs at the lower points */}
      <path d="M44 78 C40 82 38 87 39 92 C44 90 47 85 46 80Z" fill="rgba(232,201,122,0.12)" />
      <path d="M76 78 C80 82 82 87 81 92 C76 90 73 85 74 80Z" fill="rgba(232,201,122,0.12)" />
      <path d="M60 44 C63 49 63.5 55 60 60 C56.5 55 57 49 60 44Z" fill="rgba(243,226,179,0.22)" />
      <circle cx="60" cy="55" r="3.4" fill="#f3e2b3" stroke="none" />
      <circle cx="60" cy="60" r="1.6" fill="#fff6da" stroke="none" />
      {[
        [60, 8],
        [60, 112],
        [8, 60],
        [112, 60],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.6" fill="#e8c97a" stroke="none" />
      ))}
    </svg>
  );
}

/** The blossom ring revealed briefly around the star as the wish is made:
    eight small petals opening like a celestial flower. */
function StarBlossom() {
  const petals = Array.from({ length: 8 }, (_, i) => (
    <path
      key={i}
      d="M60 18 C66 28 66 38 60 46 C54 38 54 28 60 18Z"
      transform={`rotate(${i * 45} 60 60)`}
      fill="rgba(232,201,122,0.14)"
    />
  ));
  return (
    <svg
      viewBox="0 0 120 120"
      className="s5-blossom-svg"
      aria-hidden="true"
      fill="none"
      stroke="#ecd9ae"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {petals}
      <circle cx="60" cy="12" r="1.3" fill="#ecd9ae" stroke="none" opacity="0.8" />
      <circle cx="60" cy="108" r="1.3" fill="#ecd9ae" stroke="none" opacity="0.8" />
      <circle cx="12" cy="60" r="1.3" fill="#ecd9ae" stroke="none" opacity="0.8" />
      <circle cx="108" cy="60" r="1.3" fill="#ecd9ae" stroke="none" opacity="0.8" />
    </svg>
  );
}

/** Scene 5 — Make a Wish: a midnight rose garden */
export default function Scene5Wish({ progress, update, go, wishFreshEntry }: SceneProps) {
  // Fresh entry from the garden always waits with the star visible; only a
  // direct load onto, or back-navigation to, a completed wish shows "done".
  const [stage, setStage] = useState<Stage>(progress.starDone && !wishFreshEntry ? "done" : "idle");
  const schedule = useTimeouts();


  /**
   * The star is the only way forward in this scene: first click sends the
   * wish skyward (glow, then a shooting star); once it has landed, its
   * destination glow takes the visitor to the keepsake.
   */
  const handleStar = () => {
    if (stage === "idle") {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setStage("done");
        update({ starDone: true });
        return;
      }
      setStage("bright");
      schedule(() => setStage("shoot"), 1700);
      schedule(() => {
        setStage("done");
        update({ starDone: true });
      }, 5000);
      return;
    }
    if (stage === "done") go(5);
  };

  const finished = stage === "done";
  const blossoming = stage === "bright";

  return (
    <>
      {/* Midnight rose garden framing the scene */}
      <div className="s5-garden-bg" aria-hidden="true">
        <img className="s5-roses s5-roses-tl" src={clusterUR} alt="" />
        <img className="s5-roses s5-roses-tr" src={clusterUR} alt="" />
        <img className="s5-roses s5-roses-bl" src={clusterBL} alt="" />
        <img className="s5-roses s5-roses-br" src={clusterBL} alt="" />
        <div className="s5-mist" />
        {PETALS.map((p, i) => (
          <img
            key={i}
            className="s5-drift-petal"
            src={p.flip ? petalB : petalA}
            alt=""
            style={{
              left: p.left,
              width: p.size,
              ...vars({
                "--s5dur": `${p.dur}s`,
                "--s5delay": `${p.delay}s`,
                "--s5dx": p.dx,
              }),
            }}
          />
        ))}
      </div>

      <div className={`scene-inner s5-inner${finished ? " is-finished" : ""}`} style={{ position: "relative", zIndex: 2 }}>
        <p className="lead fade-in d1">{config.wishInstruction}</p>
        <p className="body-text s5-prompt fade-in d2">{config.wishPrompt}</p>

        <div className={`s5-wish-zone${stage !== "idle" ? " is-lit" : ""}${stage === "shoot" ? " is-shooting" : ""}${finished ? " is-done" : ""}`}>
          <span className="s5-star-halo" aria-hidden="true" />
          {INFLOW.map((p, i) => (
            <span
              key={i}
              className="s5-inflow"
              aria-hidden="true"
              style={vars({
                "--ox": p.ox,
                "--oy": p.oy,
                "--id": `${p.delay}s`,
              })}
            />
          ))}
          <span className={`s5-path-sparks${stage === "shoot" ? " go" : ""}`} aria-hidden="true">
            {PATH_SPARKS.map((s, i) => (
              <span
                key={i}
                className="s5-path-spark"
                style={{
                  width: s.size,
                  height: s.size,
                  ...vars({ "--p": s.p, "--perp": s.perp, "--pd": s.delay }),
                }}
              />
            ))}
          </span>
          {!finished && (
          <button
            className={`s5-wish-star${stage !== "idle" ? " is-bright" : ""}${blossoming ? " is-blossom" : ""}${stage === "shoot" ? " is-shooting" : ""}${finished ? " is-done" : ""}`}
            onClick={handleStar}
            aria-disabled={stage === "bright" || stage === "shoot"}
            aria-label={
              finished
                ? "Follow the star glow to your final surprise"
                : stage === "idle"
                  ? "Tap the celestial star to make your wish"
                  : "Your wish is travelling through the sky"
            }
          >
            <span className="s5-star-breathe">
              <WishStar />
              <StarBlossom />
            </span>
          </button>
          )}
          <span className={`s5-burst${stage !== "idle" ? " go" : ""}`} aria-hidden="true">
            {BURST.map((p, i) => (
              <span
                key={i}
                className="s5-burst-dot"
                style={{
                  width: p.size,
                  height: p.size,
                  ...vars({
                    "--bx": p.bx,
                    "--by": p.by,
                    "--bd": `${p.delay}s`,
                  }),
                }}
              />
            ))}
          </span>
          <span className={`s5-shooter${stage === "shoot" ? " go" : ""}`} aria-hidden="true">
            <span className="s5-shooter-trail s5-shooter-trail-halo" />
            <span className="s5-shooter-trail s5-shooter-trail-taper" />
            <span className="s5-shooter-trail s5-shooter-trail-core" />
            {Array.from({ length: 9 }).map((_, i) => (
              <span
                key={i}
                className="s5-shooter-spark"
                style={vars({
                  "--sx": `${-28 - i * 24}px`,
                  "--sy": `${((i * 37) % 17) - 8}px`,
                  "--sd": `${(i % 4) * 0.18}s`,
                  "--ss": `${2 + (i % 3)}px`,
                })}
              />
            ))}
            <span className="s5-shooter-head" aria-hidden="true">
              <span className="s5-head-halo" />
              <span className="s5-head-flare" />
              <span className="s5-head-core" />
            </span>
          </span>
          {finished && (
            <span className="s5-destination-wrap">
              <button
                className="s5-destination-glow"
                onClick={() => go(5)}
                aria-label="Follow the star glow to your final surprise"
              >
                <span className="s5-destination-core" aria-hidden="true" />
              </button>
            </span>
          )}
        </div>

        <div className={`s5-wish-message${finished ? " is-centered" : ""}`} aria-live="polite">
          {stage === "idle" && (
            <>
              <p className="muted">Tap the star when you are ready.</p>
              <p className="s5-follow-line">Follow the star.</p>
            </>
          )}
          {(stage === "bright" || stage === "shoot") && <p className="s5-hold">Hold on to that wish…</p>}
          {finished && (
            <div className="s5-done">
              <p className="s5-wish-text">{WISH_MESSAGE}</p>
              <p className="s5-follow-hint">
                <span className="s5-hint-spark" aria-hidden="true" />
                Follow the star to your final surprise.
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
