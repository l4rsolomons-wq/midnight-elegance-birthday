import { useEffect, useState } from "react";
import type { SceneProps } from "../lib/storage";
import { config } from "../config";
import { Bud } from "../components/Botanicals";
import { FLOWERS } from "../components/Flowers";
import { Rose, vars, WhiteBloom, FourPointStar } from "../components/Botanicals";
import { HedgeLeft, HedgeRight } from "../components/Silhouettes";

const EXTRAS = [
  { left: "-2%", width: "20%", Comp: Rose, delay: "0.4s" },
  { left: "24%", width: "15%", Comp: WhiteBloom, delay: "1.1s" },
  { left: "50%", width: "17%", Comp: Rose, delay: "0.8s" },
  { left: "78%", width: "21%", Comp: WhiteBloom, delay: "1.5s" },
];

/** Scene 4 — The Interactive Flower Garden (premium) */
export default function Scene4Garden({ progress, update, go }: SceneProps) {
  const flowers = config.flowers;
  const [selected, setSelected] = useState<number | null>(null);
  const [blooming, setBlooming] = useState<Set<number>>(new Set());
  const [spark, setSpark] = useState<{ i: number; n: number } | null>(null);
  const [secretOpen, setSecretOpen] = useState(false);

  const opened = new Set(progress.opened);
  const allOpen = flowers.length > 0 && flowers.every((_, i) => opened.has(i));
  const openedCount = flowers.filter((_, i) => opened.has(i)).length;

  useEffect(() => {
    if (selected === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelected(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const openFlower = (i: number) => {
    const isNew = !opened.has(i);
    if (isNew) {
      update({ opened: [...progress.opened, i] });
      setBlooming((b) => new Set(b).add(i));
      window.setTimeout(() => {
        setBlooming((b) => {
          const n = new Set(b);
          n.delete(i);
          return n;
        });
      }, 2400);
    }
    setSpark({ i, n: (spark?.n ?? 0) + 1 });
    setSelected(i);
  };

  const current = selected !== null ? flowers[selected] : null;
  const VisualSel = selected !== null ? FLOWERS[selected].Comp : null;

  return (
    <>
      <div className="silhouette left" aria-hidden="true"><HedgeLeft /></div>
      <div className="silhouette right" aria-hidden="true"><HedgeRight /></div>

      <div className="scene-inner" style={{ position: "relative", zIndex: 2 }}>
        <p className="lead fade-in d1">{config.gardenIntro}</p>
        <p className="eyebrow fade-in d2">
          {openedCount} of {flowers.length} opened
        </p>

        <div className={`garden fade-in d2${allOpen ? " is-lit" : ""}`} style={{ paddingBottom: 84 }}>
          <div className="flower-grid">
            {flowers.map((f, i) => {
              const isOpen = opened.has(i);
              const isBlooming = blooming.has(i);
              const { Comp } = FLOWERS[i % FLOWERS.length];
              return (
                <button
                  key={f.category}
                  className={`flower-card${isOpen ? " discovered" : ""}${isBlooming ? " is-blooming" : ""}`}
                  onClick={() => openFlower(i)}
                  aria-label={`${f.category} flower${isOpen ? ", opened" : ", not yet opened"}`}
                >
                  {!isOpen && <span className="flower-hint" aria-hidden="true" />}
                  <span className="flower-glow-ring" />
                  <span className="flower-stage flower-variant">
                    {isOpen ? (
                      <Comp className={`bloom ${i % 2 === 0 ? "glow-rose" : "glow-gold"} sway`} />
                    ) : (
                      <Bud className="bud-svg" />
                    )}
                    {spark &&
                      spark.i === i &&
                      Array.from({ length: 10 }).map((_, k) => {
                        const ang = (k / 10) * Math.PI * 2;
                        return (
                          <span
                            key={`${spark.n}-${k}`}
                            className="sparkle"
                            style={vars({
                              "--sx": `${Math.cos(ang) * 70}px`,
                              "--sy": `${Math.sin(ang) * 70}px`,
                            })}
                          />
                        );
                      })}
                  </span>
                  <span className="cat">{f.category}</span>
                  <span className="state">{isOpen ? "Tap to read again" : "Tap to open"}</span>
                </button>
              );
            })}
          </div>

          {EXTRAS.map((e, idx) => (
            <e.Comp
              key={idx}
              className="garden-extra"
              style={vars({ left: e.left, width: e.width, "--delay": e.delay, aspectRatio: "1" })}
            />
          ))}

          {allOpen && !secretOpen && (
            <div className="garden-secret" aria-hidden="false">
              <span className="ring" />
              <span className="ring" style={{ animationDelay: "1.2s" }} />
              <button
                className="btn-secret"
                onClick={() => setSecretOpen(true)}
                aria-label="A glowing secret star — tap to discover"
              >
                <FourPointStar />
              </button>
              <p
                className="muted"
                style={{ marginTop: 10, fontSize: "0.8rem", letterSpacing: "0.2em", textTransform: "uppercase" }}
              >
                {config.gardenSecretPrompt}
              </p>
            </div>
          )}
        </div>

        {allOpen && (
          <>
            <p className="hand fade-in d1">{config.gardenComplete}</p>
            {secretOpen && (
              <div className="glass fade-in d2" style={{ padding: "clamp(20px,4vw,30px)", maxWidth: 540 }}>
                <p className="eyebrow" style={{ marginBottom: 10 }}>One last secret</p>
                <p className="body-text" style={{ fontFamily: "var(--hand)", fontSize: "1.25rem", color: "var(--ivory)", lineHeight: 1.6 }}>
                  {config.gardenSecret}
                </p>
              </div>
            )}
            <div className="btn-row fade-in d3">
              <button className="btn solid" onClick={() => go(4)}>
                {config.gardenButton}
              </button>
              {!secretOpen && (
                <span className="muted" style={{ fontSize: "0.8rem", alignSelf: "center" }}>
                  (The glowing star holds one last secret — tap it before you go.)
                </span>
              )}
            </div>
          </>
        )}
      </div>

      {current && selected !== null && VisualSel && (
        <div className="overlay" role="presentation" onClick={() => setSelected(null)}>
          <div
            className="message-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="flower-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="btn small x" onClick={() => setSelected(null)}>
              Close
            </button>
            <div style={{ width: "46%", aspectRatio: 1, marginBottom: 2 }}>
              <VisualSel className="bloom glow-rose" />
            </div>
            <span className="eyebrow" id="flower-title">
              {current.category}
            </span>
            <p className="lead" style={{ fontSize: "1rem", color: "var(--lavender)" }}>
              {current.prompt}
            </p>
            <div className="hairline" />
            <p className="msg">{current.message}</p>
            <span className="muted" style={{ fontSize: "0.7rem", letterSpacing: "0.2em" }}>
              FLOWER {selected + 1} OF {flowers.length}
            </span>
          </div>
        </div>
      )}
    </>
  );
}
