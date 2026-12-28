import { useEffect, useRef, useState } from "react";
import type { SceneProps } from "../lib/storage";
import { usePrefersReducedMotion, useTimeouts } from "../lib/hooks";
import { config } from "../config";
import { vars } from "../components/Botanicals";
import WaxSeal from "../components/WaxSeal";
import RoseBackdrop from "../components/RoseBackdrop";
import "./Scene1Invitation.css";

type Phase = "closed" | "opening" | "open";

/** Milestone after the seal is pressed. Keep in step with the delays in Scene1Invitation.css. */
const SETTLED_MS = 3400;

/** Short names are set larger; long ones step down so they always fit the card and envelope */
const nameScale = Math.max(0.5, Math.min(1.25, 13 / Math.max(1, config.name.length)));

function StarRule({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 120 12" aria-hidden="true">
      <path d="M0 6 H50 M70 6 H120" stroke="currentColor" strokeWidth="0.6" />
      <path d="M60 0 Q60.7 5.3 66 6 Q60.7 6.7 60 12 Q59.3 6.7 54 6 Q59.3 5.3 60 0Z" fill="currentColor" />
    </svg>
  );
}

/** Scene 1 — The Midnight Invitation */
export default function Scene1Invitation({ music, go, onBurst }: SceneProps) {
  // Every entry starts closed: saved progress, revisits and remounts never
  // auto-open the envelope. It opens only when the visitor activates it.
  const [phase, setPhase] = useState<Phase>("closed");
  const [departing, setDeparting] = useState(false);
  const reduced = usePrefersReducedMotion();
  const schedule = useTimeouts();
  const rootRef = useRef<HTMLElement>(null);
  const continueRef = useRef<HTMLButtonElement>(null);
  const openedHere = useRef(false);

  const isOpen = phase !== "closed";
  const settled = phase === "open";

  const openInvitation = () => {
    if (isOpen || openedHere.current) return;
    openedHere.current = true;
    // The soundtrack begins with this very click — inside the user gesture
    // (so browsers permit playback) and together with, not after, the
    // envelope animation. The single useMusic instance in App keeps it
    // playing uninterrupted across every scene.
    if (music.hasTrack) music.start();
    // The pressed control is about to disappear, so hold focus in the scene meanwhile
    rootRef.current?.focus({ preventScroll: true });
    if (reduced) {
      setPhase("open");
      return;
    }
    setPhase("opening");
    schedule(() => setPhase("open"), SETTLED_MS);
    // The petal gust is released as the letter settles, not mid-rise: mounting
    // it during the card's travel cost frames, and the Ambient layer is
    // paused while the envelope opens, so it could only ever play afterwards.
    schedule(() => onBurst(), SETTLED_MS);
  };

  // Hand focus to "Continue" once revealed, unless she has already moved elsewhere
  useEffect(() => {
    if (!settled || !openedHere.current) return;
    const active = document.activeElement;
    if (active === rootRef.current || active === document.body) continueRef.current?.focus();
  }, [settled]);

  const continueOn = () => {
    if (departing) return;
    setDeparting(true);
    go(1);
  };

  // Freeze the shared Ambient loops while the envelope opens, so decorative
  // motion never competes with the envelope animation for frame time.
  useEffect(() => {
    if (phase !== "opening") return;
    const el = document.documentElement;
    el.classList.add("inv-opening");
    return () => el.classList.remove("inv-opening");
  }, [phase]);

  const stateClass = [
    "inv",
    isOpen && "is-open",
    phase === "opening" && "is-opening",
    settled && "is-settled",
    departing && "is-departing",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section ref={rootRef} className={stateClass} tabIndex={-1} aria-labelledby="inv-heading">
      <h1 id="inv-heading" className="inv-sr">
        An invitation for {config.name}
      </h1>

      {/* Midnight rose garden backdrop (shared with Scene 3; no moon) */}
      <RoseBackdrop />

      <div className="inv-layout" style={vars({ "--name-scale": nameScale })}>
        <div className="inv-intro">
          <p className="lead">{config.invitationLine1}</p>
          <StarRule className="inv-intro-rule" />
          <p className="lead">{config.invitationLine2}</p>
        </div>

        <div className="inv-stage">
          <div className="inv-halo" aria-hidden="true" />

          <div className="inv-enter" onClick={isOpen ? undefined : openInvitation}>
            <div className="inv-shadow" aria-hidden="true" />
            <div className="inv-back" aria-hidden="true" />

            <div className="inv-card" aria-hidden={!isOpen}>
              <span className="inv-card-name">{config.name}</span>
              <StarRule className="inv-card-rule" />
              <span className="inv-card-line">{config.invitationCardLine}</span>
            </div>

            <div className="inv-front" aria-hidden="true" />

            <div className="inv-flap" aria-hidden="true">
              <div className="inv-flap-face inv-flap-lining" />
              <div className="inv-flap-face inv-flap-outer" />
            </div>

            {!settled && (
              <button
                className="inv-seal"
                onClick={openInvitation}
                disabled={isOpen}
                aria-label="Break the wax seal to open your invitation"
              >
                <WaxSeal breaking={isOpen} />
              </button>
            )}
          </div>
        </div>

        {/* Supporting message and actions, revealed once the letter has settled */}
        <div className="inv-panel">
          <div className="inv-after">
            <p className="inv-message">{config.invitationAfter}</p>
            <div className="inv-actions">
              <div className="btn-row">
                {music.hasTrack && (
                  <button
                    className="btn inv-music"
                    onClick={music.toggle}
                    aria-pressed={music.playing}
                    aria-label={music.playing ? "Pause music" : "Play music"}
                  >
                    <span className="inv-music-note" aria-hidden="true">♪</span>
                    {music.playing ? "Music playing" : "Play music"}
                  </button>
                )}
                <button ref={continueRef} className="btn inv-continue" onClick={continueOn}>
                  Continue
                </button>
              </div>
              {music.hasTrack && (
                <p className="inv-note" role="status">
                  {music.error && "Music couldn’t start. Try again or continue."}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
