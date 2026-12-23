import { useCallback, useEffect, useRef, useState } from "react";
import { config, SCENE_TITLES } from "./config";
import { defaultProgress, loadProgress, saveProgress } from "./lib/storage";
import type { Progress, SceneProps } from "./lib/storage";
import { useMusic } from "./lib/useMusic";
import Ambient from "./components/Ambient";
import MusicPlayer from "./components/MusicPlayer";
import Navigation from "./components/Navigation";
import Scene1Invitation from "./scenes/Scene1Invitation";
import Scene2Reveal from "./scenes/Scene2Reveal";
import Scene3Gallery from "./scenes/Scene3Gallery";
import Scene4Garden from "./scenes/Scene4Garden";
import Scene5Wish from "./scenes/Scene5Wish";
import Scene6Letter from "./scenes/Scene6Letter";
import Scene7Keepsake from "./scenes/Scene7Keepsake";

const TRANSITION_MS = 750;
const LAST_SCENE = SCENE_TITLES.length - 1;

export default function App() {
  const [progress, setProgress] = useState<Progress>(() => loadProgress());
  const [view, setView] = useState<number>(() => loadProgress().scene);
  const [leaving, setLeaving] = useState(false);
  const [burst, setBurst] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  const music = useMusic(config.musicSrc);

  // Persist progress whenever it changes
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Keep the document title in sync
  useEffect(() => {
    document.title = "A Night Written in Flowers";
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const update = useCallback((patch: Partial<Progress>) => {
    setProgress((p) => ({ ...p, ...patch }));
  }, []);

  /** Cinematic scene change: fade the current chapter out, then bring the next in */
  const go = useCallback(
    (target: number) => {
      const next = Math.max(0, Math.min(LAST_SCENE, target));
      if (next === view) return;
      window.clearTimeout(timer.current);
      setLeaving(true);
      timer.current = window.setTimeout(() => {
        setView(next);
        setLeaving(false);
        setProgress((p) => ({ ...p, scene: next, maxScene: Math.max(p.maxScene, next) }));
      }, TRANSITION_MS);
    },
    [view]
  );

  const restart = useCallback(() => {
    window.clearTimeout(timer.current);
    setLeaving(true);
    timer.current = window.setTimeout(() => {
      setProgress(defaultProgress);
      setView(0);
      setLeaving(false);
    }, TRANSITION_MS);
  }, []);

  const onBurst = useCallback(() => setBurst((b) => b + 1), []);

  // Whether the "Next" control may move forward from each scene
  const flowersDone = config.flowers.length > 0 && config.flowers.every((_, i) => progress.opened.includes(i));
  const canNext: Record<number, boolean> = {
    0: true,
    1: true,
    2: true,
    3: flowersDone,
    4: progress.starDone,
    5: progress.letterRead,
    6: false,
  };
  const lockedHints: Record<number, string> = {
    3: "Open all six flowers to continue",
    4: "Make a wish on the star to continue",
    5: "Finish reading the letter to continue",
  };

  const sceneProps: SceneProps = {
    progress,
    update,
    go,
    music,
    onBurst,
    onRestart: restart,
    setProgress,
  };

  const renderScene = () => {
    switch (view) {
      case 0:
        return <Scene1Invitation {...sceneProps} />;
      case 1:
        return <Scene2Reveal {...sceneProps} />;
      case 2:
        return <Scene3Gallery {...sceneProps} />;
      case 3:
        return <Scene4Garden {...sceneProps} />;
      case 4:
        return <Scene5Wish {...sceneProps} />;
      case 5:
        return <Scene6Letter {...sceneProps} />;
      default:
        return <Scene7Keepsake {...sceneProps} />;
    }
  };

  return (
    <div className="app">
      <Ambient burst={burst} intense={view === 3 || view === 4 || view === 6} />
      <div className="progress-bar" style={{ width: `${(view / LAST_SCENE) * 100}%` }} aria-hidden="true" />

      <main key={view} className={`scene${leaving ? " is-leaving" : ""}`} aria-live="polite">
        {renderScene()}
      </main>

      <MusicPlayer music={music} />

      {view >= 1 && (
        <Navigation
          scene={view}
          maxScene={progress.maxScene}
          onGo={go}
          canNext={canNext[view] ?? false}
          lockedHint={lockedHints[view]}
          showNext={view < LAST_SCENE}
        />
      )}
    </div>
  );
}
