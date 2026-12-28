import { useEffect, useState } from "react";
import type { SceneProps } from "../lib/storage";
import { config } from "../config";
import { buildKeepsakePdf } from "../lib/pdf";
import { usePrefersReducedMotion, useTimeouts } from "../lib/hooks";
import { vars } from "../components/Botanicals";
import clusterBL from "../assets/scene2/garden-bl.webp";
import clusterUR from "../assets/scene2/garden-ur.webp";
import petalA from "../assets/scene2/petal-a.webp";
import petalB from "../assets/scene2/petal-b.webp";
import keepsakeCard from "../assets/scene6/keepsake-card.jpg";
import "./Scene6Keepsake.css";

/** Rose petals drifting through the keepsake garden air */
const PETALS = Array.from({ length: 9 }, (_, i) => ({
  left: `${(i * 41 + 8) % 94}%`,
  size: 15 + ((i * 17) % 13),
  dur: 20 + ((i * 23) % 10),
  delay: -((i * 11) % 18),
  dx: `${((i * 37) % 80) - 40}px`,
  flip: i % 2 === 1,
}));

/** Tiny celestial motes hanging in the golden air */
const MOTES = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 53 + 9) % 96}%`,
  top: `${(i * 37 + 13) % 88}%`,
  size: 1.6 + ((i * 11) % 20) / 10,
  dur: 5 + ((i * 7) % 6),
  delay: -((i * 13) % 9),
}));

/**
 * Scene 6 — The Final Birthday Keepsake.
 * A luxury floral birthday print in the midnight garden: the visitor rests
 * on "One last thing…", then the keepsake emerges from a golden glow.
 */
export default function Scene6Keepsake({ onRestart }: SceneProps) {
  const reduced = usePrefersReducedMotion();
  const [phase, setPhase] = useState<"veil" | "reveal" | "done">(() => (reduced ? "done" : "veil"));
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const schedule = useTimeouts();

  // The veiled message rests long enough to be read, then dissolves into the reveal
  useEffect(() => {
    if (reduced) return;
    schedule(() => setPhase("reveal"), 4000);
    schedule(() => setPhase("done"), 5000);
    // schedule() is stable across renders
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  const keepMemory = async () => {
    if (busy) return;
    setBusy(true);
    setNotice(null);
    try {
      const blob = await buildKeepsakePdf({
        name: config.name,
        date: config.birthdayDate,
        greeting: `Happy birthday, ${config.name}`,
        message:
          "Today, we celebrate you — your kind heart, your strength, your warmth and the incredible person you are. I'm so grateful for you, and I love you, always.",
        finalLine: "I love you.",
        signature: "",
        cardImageUrl: keepsakeCard,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "a-night-written-in-flowers-keepsake.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
      setNotice("Your keepsake has been downloaded.");
    } catch {
      setNotice("Sorry, the keepsake could not be created. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {/* Midnight rose garden framing the keepsake */}
      <div className="s6-bg" aria-hidden="true">
        <img className="s6-roses s6-roses-tl" src={clusterUR} alt="" />
        <img className="s6-roses s6-roses-tr" src={clusterUR} alt="" />
        <img className="s6-roses s6-roses-bl" src={clusterBL} alt="" />
        <img className="s6-roses s6-roses-br" src={clusterBL} alt="" />
        <div className="s6-glow" />
        <div className="s6-mist" />
        {PETALS.map((p, i) => (
          <img
            key={`p-${i}`}
            className="s6-drift-petal"
            src={p.flip ? petalB : petalA}
            alt=""
            style={{
              left: p.left,
              width: p.size,
              ...vars({
                "--s6dur": `${p.dur}s`,
                "--s6delay": `${p.delay}s`,
                "--s6dx": p.dx,
              }),
            }}
          />
        ))}
        {MOTES.map((m, i) => (
          <span
            key={`m-${i}`}
            className="s6-mote"
            style={{
              left: m.left,
              top: m.top,
              width: m.size,
              height: m.size,
              ...vars({
                "--s6dur": `${m.dur}s`,
                "--s6delay": `${m.delay}s`,
              }),
            }}
          />
        ))}
      </div>

      {/* The veiled moment before the reveal */}
      {phase !== "done" && (
        <div className={`s6-intro${phase === "reveal" ? " is-out" : ""}`} aria-hidden={phase === "reveal"}>
          <span className="s6-intro-glow" aria-hidden="true" />
          <p className="s6-intro-text">One last thing…</p>
        </div>
      )}

      {phase !== "veil" && (
        <div className="scene-inner s6-inner">
          <section className="s6-print" aria-label={`Birthday keepsake for ${config.name}`}>
            <figure className="s6-card-frame s6-rise" style={{ animationDelay: "0.35s" }}>
              <img
                className="s6-card-image"
                src={keepsakeCard}
                alt={`Birthday keepsake card for ${config.name}: deep burgundy roses and gold foliage framing her portrait, closing with the words \u201cI love you.\u201d`}
              />
            </figure>
          </section>

          <div className="btn-row s6-actions s6-rise" style={{ animationDelay: "1.3s" }}>
            <button className="btn solid s6-keep" onClick={keepMemory} disabled={busy}>
              {busy ? "Preparing…" : config.keepButton}
            </button>
            <button className="btn s6-again" onClick={onRestart}>
              {config.restartButton}
            </button>
          </div>

          {notice && (
            <p className="muted s6-notice" role="status">
              {notice}
            </p>
          )}
        </div>
      )}
    </>
  );
}
