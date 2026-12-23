import { useState } from "react";
import type { SceneProps } from "../lib/storage";
import { config } from "../config";
import { Rose, SealRose } from "../components/Botanicals";
import { HedgeLeft, HedgeRight } from "../components/Silhouettes";

/** Scene 1 — The Midnight Invitation (3D envelope) */
export default function Scene1Invitation({ progress, music, onBurst, go }: SceneProps) {
  const [opened, setOpened] = useState(progress.maxScene > 0);

  const openInvitation = () => {
    if (opened) return;
    setOpened(true);
    onBurst();
  };

  return (
    <>
      {/* Distant rose silhouette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          display: "grid",
          placeItems: "center",
          pointerEvents: "none",
          zIndex: 1,
        }}
      >
        <div style={{ width: "min(92vw, 560px)", opacity: 0.18 }}>
          <Rose className="bloom glow-rose" />
        </div>
      </div>

      <div className="silhouette left" aria-hidden="true">
        <HedgeLeft />
      </div>
      <div className="silhouette right" aria-hidden="true">
        <HedgeRight />
      </div>

      <div className="scene-inner" style={{ position: "relative", zIndex: 2 }}>
        <p className="lead fade-in d1">
          {config.invitationLine1}
          <br />
          {config.invitationLine2}
        </p>

        <div className="envelope-wrap fade-in d2" style={{ margin: "6px 0" }}>
          <div className={`envelope navy${opened ? " is-open" : ""}`}>
            <div className="env-back" />
            <div className="env-emboss" />
            <div className="env-sides">
              <div className="env-side-left" />
              <div className="env-side-right" />
            </div>

            <div className="env-letter">
              <small>A private invitation</small>
              <span style={{ marginTop: 10, fontFamily: "var(--serif)", fontStyle: "italic", color: "#3a1a2a" }}>
                Tonight belongs to you.
              </span>
            </div>

            <div className="env-front" />
            <div className="env-front-fold-line left" />
            <div className="env-front-fold-line" />
            <div className="env-flap" />
            <div className="env-flap-score" />

            <div className="env-addressee" style={{ top: "58%", opacity: opened ? 0 : 1, transition: "opacity 0.6s ease" }}>
              For {config.name}
            </div>

            <button
              className="env-seal"
              onClick={openInvitation}
              disabled={opened}
              aria-label="Open the wax seal"
            >
              <SealRose />
            </button>
          </div>
        </div>

        {!opened && (
          <button className="btn fade-in d3" onClick={openInvitation}>
            {config.invitationButton}
          </button>
        )}

        {opened && (
          <div className="fade-in d1" style={{ display: "flex", flexDirection: "column", gap: 18, alignItems: "center" }}>
            <div className="hairline" />
            <p className="hand">{config.invitationAfter}</p>

            <div className="btn-row">
              <button
                className="btn"
                onClick={music.start}
                disabled={!music.hasTrack || music.playing}
                aria-label="Start the music"
              >
                {music.playing ? "Music playing" : "Play the music"}
              </button>
              <button className="btn solid" onClick={() => go(1)}>
                Continue
              </button>
            </div>

            {!music.hasTrack && (
              <p className="muted" style={{ fontSize: "0.8rem", maxWidth: "40ch" }}>
                No song has been added yet. Add your favourite track in <code>src/config.ts</code> and it will begin
                here.
              </p>
            )}
            {music.error && <p className="muted" style={{ fontSize: "0.8rem" }}>{music.error}</p>}
          </div>
        )}
      </div>
    </>
  );
}
