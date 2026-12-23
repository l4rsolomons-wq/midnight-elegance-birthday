import { useEffect, useState } from "react";
import type { SceneProps } from "../lib/storage";
import { config } from "../config";
import { SealRose } from "../components/Botanicals";
import { HedgeLeft, HedgeRight } from "../components/Silhouettes";

const LINE_DELAY_MS = 1400;

/** Scene 6 — The Personal Birthday Letter (burgundy envelope) */
export default function Scene6Letter({ progress, update, go }: SceneProps) {
  const total = config.letterLines.length;
  const [phase, setPhase] = useState<"closed" | "opening" | "open">(progress.letterRead ? "open" : "closed");
  const [shown, setShown] = useState(progress.letterRead ? total : 0);

  useEffect(() => {
    if (phase !== "opening") return;
    const t = window.setTimeout(() => setPhase("open"), 1700);
    return () => window.clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    if (phase !== "open" || shown >= total) return;
    const t = window.setTimeout(() => setShown((s) => s + 1), shown === 0 ? 1000 : LINE_DELAY_MS);
    return () => window.clearTimeout(t);
  }, [phase, shown, total]);

  useEffect(() => {
    if (phase === "open" && shown >= total && !progress.letterRead) {
      update({ letterRead: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, shown, total]);

  const open = () => {
    if (phase !== "closed") return;
    setPhase("opening");
  };

  const finished = shown >= total;

  return (
    <>
      <div className="silhouette left" aria-hidden="true"><HedgeLeft /></div>
      <div className="silhouette right" aria-hidden="true"><HedgeRight /></div>

      <div className="scene-inner" style={{ position: "relative", zIndex: 2 }}>
        {phase !== "open" ? (
          <>
            <p className="lead fade-in d1">{config.letterTeaser}</p>
            <div className="envelope-wrap fade-in d2">
              <div className={`envelope burgundy${phase === "opening" ? " is-open" : ""}`}>
                <div className="env-back" />
                <div className="env-emboss" />
                <div className="env-sides">
                  <div className="env-side-left" />
                  <div className="env-side-right" />
                </div>

                <div className="env-letter" style={{ background: "linear-gradient(180deg, #fbf6eb 0%, #f1e7d3 100%)" }}>
                  <small>Private letter</small>
                  <span style={{ marginTop: 10, fontFamily: "var(--serif)", fontStyle: "italic", color: "#3a1a2a" }}>
                    for you to read alone
                  </span>
                </div>

                <div className="env-front" />
                <div className="env-front-fold-line left" />
                <div className="env-front-fold-line" />
                <div className="env-flap" />
                <div className="env-flap-score" />

                <div
                  className="env-addressee"
                  style={{ top: "58%", opacity: phase === "opening" ? 0 : 1, transition: "opacity 0.6s ease" }}
                >
                  {config.name}
                </div>

                <button
                  className="env-seal"
                  onClick={open}
                  disabled={phase !== "closed"}
                  aria-label="Open your letter"
                >
                  <SealRose />
                </button>
              </div>
            </div>
            {phase === "closed" && (
              <button className="btn fade-in d3" onClick={open}>
                {config.letterButton}
              </button>
            )}
          </>
        ) : (
          <>
            <article
              className="letter-paper"
              onClick={() => shown < total && setShown((s) => s + 1)}
              aria-label="Letter. Tap to reveal the next line."
            >
              <p className="salutation">{config.letterSalutation}</p>
              <div className="paper-body">
                {config.letterLines.map((line, i) => (
                  <p key={i} className={`letter-line${i < shown ? " shown" : ""}`}>
                    {line}
                  </p>
                ))}
                {finished && <p className="sig fade-in d1">{config.letterSignature}</p>}
              </div>
            </article>

            {!finished && <p className="muted" style={{ fontSize: "0.8rem" }}>Tap the letter to read on.</p>}

            {finished && (
              <button className="btn solid fade-in d2" onClick={() => go(6)}>
                {config.letterContinue}
              </button>
            )}
          </>
        )}
      </div>
    </>
  );
}
