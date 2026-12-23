import { useEffect, useState } from "react";
import type { SceneProps } from "../lib/storage";
import { config } from "../config";
import { Rose, WhiteBloom } from "../components/Botanicals";
import { buildKeepsakePdf } from "../lib/pdf";
import { useTimeouts } from "../lib/hooks";

/** Scene 7 — The Final Surprise */
export default function Scene7Keepsake({ onRestart }: SceneProps) {
  const [phase, setPhase] = useState<"dark" | "light" | "art">("dark");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const schedule = useTimeouts();
  const photo = config.favouritePhoto || config.gallery[0]?.src || "";

  // Begin the cinematic reveal once (after the scene fades in)
  useEffect(() => {
    schedule(() => setPhase("light"), 900);
    schedule(() => setPhase("art"), 2800);
    // schedule() is stable across renders
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const keepMemory = async () => {
    if (busy) return;
    setBusy(true);
    setNotice(null);
    try {
      const blob = await buildKeepsakePdf({
        name: config.name,
        date: config.birthdayDate,
        greeting: `Happy birthday, ${config.name}`,
        message: config.finalPersonalMessage,
        finalLine: config.finalMessage,
        signature: config.yourName,
        photoUrl: photo || undefined,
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
      {/* Darkening layer grows first… */}
      <div
        className="finale-dark"
        style={{
          background: "radial-gradient(ellipse at 50% 50%, #0a0f22 0%, #020307 70%)",
          animationDuration: "1.8s",
        }}
        aria-hidden="true"
      />

      {phase !== "art" && (
        <>
          {phase === "light" && <div className="finale-light" aria-hidden="true" />}
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 2,
              display: "grid",
              placeItems: "center",
              textAlign: "center",
              padding: "0 24px",
            }}
          >
            <p className="hand fade-in d1" style={{ opacity: 0, animationDelay: "1.8s" }}>
              One more thing…
            </p>
          </div>
        </>
      )}

      {phase === "art" && (
        <div className="scene-inner" style={{ position: "relative", zIndex: 2, gap: "clamp(18px, 3vh, 26px)" }}>
          <div className="artwork">
            <div className="artwork-inner">
              <span className="a-eyebrow">A Night Written in Flowers</span>
              <span className="a-heading">{config.heading}</span>
              <span className="a-name">{config.name}</span>
              <span className="a-date">{config.birthdayDate}</span>
              <div className="a-photo">
                {photo ? (
                  <img src={photo} alt={`Favourite photograph of ${config.name}`} />
                ) : (
                  <Rose style={{ width: "62%", height: "62%" }} />
                )}
              </div>
              <p className="a-msg">{config.finalPersonalMessage}</p>
              <span className="a-line">— {config.yourName}</span>
              <div className="a-roses" style={{ display: "flex", justifyContent: "space-around", alignItems: "flex-end" }}>
                <Rose style={{ width: "30%", height: "100%" }} />
                <WhiteBloom style={{ width: "24%", height: "80%" }} />
                <Rose style={{ width: "30%", height: "100%" }} />
              </div>
            </div>
          </div>

          <p className="lead fade-in" style={{ animationDelay: "0.4s" }}>
            {config.finalMessage}
          </p>

          <div className="btn-row fade-in" style={{ animationDelay: "0.9s" }}>
            <button className="btn solid" onClick={keepMemory} disabled={busy}>
              {busy ? "Preparing…" : config.keepButton}
            </button>
            <button className="btn" onClick={onRestart}>
              {config.restartButton}
            </button>
          </div>

          {notice && (
            <p className="muted" role="status" style={{ fontSize: "0.85rem" }}>
              {notice}
            </p>
          )}
        </div>
      )}
    </>
  );
}
