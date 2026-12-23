import { SCENE_TITLES } from "../config";

interface Props {
  scene: number;
  maxScene: number;
  onGo: (scene: number) => void;
  /** Whether the Next button can currently be used */
  canNext: boolean;
  /** Message explaining what unlocks the next scene */
  lockedHint?: string;
  showNext?: boolean;
}

/** Bottom navigation: previous / progress dots / next (locked until completed) */
export default function Navigation({ scene, maxScene, onGo, canNext, lockedHint, showNext = true }: Props) {
  const total = SCENE_TITLES.length;
  const prevDisabled = scene <= 0;
  const nextIsReachable = scene + 1 <= maxScene;
  const nextEnabled = canNext || nextIsReachable;

  return (
    <>
      {!canNext && lockedHint && (
        <div className="nav-hint" role="status">
          {lockedHint}
        </div>
      )}
      <nav className="nav" aria-label="Scene navigation">
        <button className="btn" onClick={() => onGo(scene - 1)} disabled={prevDisabled} aria-label="Previous scene">
          ← Back
        </button>

        <div className="nav-dots" role="group" aria-label="Scenes">
          {SCENE_TITLES.map((title, i) => {
            const reachable = i <= maxScene;
            const cls = i === scene ? "nav-dot active" : i < maxScene ? "nav-dot done" : "nav-dot";
            return (
              <button
                key={title}
                className={cls}
                onClick={() => onGo(i)}
                disabled={!reachable || i === scene}
                aria-label={`Scene ${i + 1}: ${title}${reachable ? "" : " (locked)"}`}
                title={reachable ? title : "Locked"}
              />
            );
          })}
        </div>

        {showNext ? (
          <button
            className="btn solid"
            onClick={() => onGo(scene + 1)}
            disabled={!nextEnabled || scene >= total - 1}
            aria-label="Next scene"
          >
            Next →
          </button>
        ) : (
          <span style={{ minWidth: 0 }} />
        )}
      </nav>
    </>
  );
}
