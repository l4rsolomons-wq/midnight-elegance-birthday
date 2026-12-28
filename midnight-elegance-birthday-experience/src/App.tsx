import { useCallback, useEffect, useRef, useState } from "react";
import { config, SCENE_TITLES } from "./config";
import { defaultProgress, saveProgress, PROGRESS_KEY } from "./lib/storage";
import type { Progress, SceneProps } from "./lib/storage";
import { useMusic } from "./lib/useMusic";
import { preloadGalleryImages } from "./lib/preloadGallery";
import { usePrefersReducedMotion } from "./lib/hooks";
import Ambient from "./components/Ambient";
import MusicPlayer from "./components/MusicPlayer";
import Navigation from "./components/Navigation";
import Scene1Invitation from "./scenes/Scene1Invitation";
import Scene2Reveal from "./scenes/Scene2Reveal";
import Scene3Gallery from "./scenes/Scene3Gallery";
import Scene4Garden from "./scenes/Scene4Garden";
import Scene5Wish from "./scenes/Scene5Wish";
import Scene6Keepsake from "./scenes/Scene6Keepsake";

const TRANSITION_MS = 1150;
const LAST_SCENE = SCENE_TITLES.length - 1;

export default function App() {
  // Every visit starts from the beginning: state always initializes fresh
  // (Scene 1, closed envelope) and never reads saved progress back.
  const [progress, setProgress] = useState<Progress>(defaultProgress);
  const [view, setView] = useState<number>(0);
  const [transitionTo, setTransitionTo] = useState<number | null>(null);
  const [wishFresh, setWishFresh] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [burst, setBurst] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const reducedMotion = usePrefersReducedMotion();
  const transitionMs = reducedMotion ? 0 : TRANSITION_MS;
  const timer = useRef<number | undefined>(undefined);
  const music = useMusic(config.musicSrc);

  // Fresh start on every visit: wipe any saved progress (ours or a previous
  // version's) so a reload, a new tab or a reopened link can never resume
  // mid-experience. In-session navigation is unaffected.
  useEffect(() => {
    try {
      window.localStorage.removeItem(PROGRESS_KEY);
      window.localStorage.removeItem("night-written-in-flowers:gallery-index:v1");
    } catch {
      /* storage unavailable — there is nothing to clear */
    }
  }, []);

  // Persist progress whenever it changes (in-session record only; it is
  // cleared again on the next visit and never restored on load)
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Keep the document title in sync
  useEffect(() => {
    document.title = "A Night Written in Flowers";
  }, []);

  // Warm the Scene 3 gallery in the background while the opening scenes are
  // enjoyed: idle-scheduled, batched and low priority, so the envelope
  // animation and first paint are never delayed. Entering the gallery then
  // reuses the cached WebPs instead of downloading them on demand.
  useEffect(() => {
    preloadGalleryImages(config.gallery.map((p) => p.src));
  }, []);

  const effectiveView = transitionTo ?? view;
  // The moon is retired in every scene (Scene 3 now shares Scene 1's rose
  // backdrop). The Ambient moon layer stays mounted but permanently faded
  // out, so nothing flashes, pops or restarts during the crossfade.
  const moonVisible = false;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const update = useCallback((patch: Partial<Progress>) => {
    setProgress((p) => ({ ...p, ...patch }));
  }, []);

  /**
   * Cinematic crossfade: the incoming scene mounts immediately underneath the
   * outgoing one, which fades away to reveal it. There is no blank frame and
   * no intermediate scene between chapters.
   */
  const go = useCallback(
    (target: number) => {
      const next = Math.max(0, Math.min(LAST_SCENE, target));
      // Ignore navigation while a crossfade is in flight, so transitions can
      // never be interrupted, extended or restarted mid-flight.
      if (transitionTo !== null) return;
      if (next === view) {
        window.clearTimeout(timer.current);
        setTransitionTo(null);
        setLeaving(false);
        return;
      }
      window.clearTimeout(timer.current);
      setDir(next > view ? 1 : -1);
      // Arriving at the wish forwards from the garden is a fresh visit: the
      // waiting star must show again even if starDone was saved earlier.
      setWishFresh(next === 4 && view < 4);
      setTransitionTo(next);
      setLeaving(true);
      timer.current = window.setTimeout(() => {
        setView(next);
        setTransitionTo(null);
        setLeaving(false);
        setProgress((p) => ({ ...p, scene: next, maxScene: Math.max(p.maxScene, next) }));
      }, transitionMs);
    },
    [view, transitionMs, transitionTo]
  );

  const restart = useCallback(() => {
    window.clearTimeout(timer.current);
    setWishFresh(false);
    setDir(-1);
    setTransitionTo(0);
    setLeaving(true);
    timer.current = window.setTimeout(() => {
      setProgress(defaultProgress);
      setView(0);
      setTransitionTo(null);
      setLeaving(false);
    }, transitionMs);
  }, [transitionMs]);

  const onBurst = useCallback(() => setBurst((b) => b + 1), []);

  // Whether the "Next" control may move forward from each scene
  const flowersDone = config.flowers.length > 0 && config.flowers.every((_, i) => progress.opened.includes(i));
  const canNext: Record<number, boolean> = {
    0: true,
    1: true,
    2: true,
    3: flowersDone,
    4: progress.starDone,
    5: false,
  };
  const lockedHints: Record<number, string> = {
    3: "Open all six flowers to continue",
    4: "Make a wish on the star to continue",
  };

  const sceneProps: SceneProps = {
    progress,
    update,
    go,
    music,
    onBurst,
    onRestart: restart,
    setProgress,
    wishFreshEntry: wishFresh,
  };

  const renderScene = (scene: number) => {
    switch (scene) {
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
        return <Scene6Keepsake {...sceneProps} />;
      default:
        return <Scene1Invitation {...sceneProps} />;
    }
  };

  return (
    <div className="app">
      <Ambient burst={burst} intense={effectiveView === 3 || effectiveView === 4 || effectiveView === 5} depth={effectiveView === 0} moonVisible={moonVisible} />
      <div className="progress-bar" style={{ width: `${(effectiveView / LAST_SCENE) * 100}%` }} aria-hidden="true" />

      <>
        {transitionTo !== null && (
          <main key={view} className={`scene${leaving ? " is-leaving" : ""} ${dir === 1 ? "dir-forward" : "dir-back"}`} aria-live="polite">
            {renderScene(view)}
          </main>
        )}
        <main
          key={transitionTo ?? view}
          className={`scene${transitionTo !== null ? " is-under" : ""} ${dir === 1 ? "dir-forward" : "dir-back"}`}
          aria-live="polite"
          aria-hidden={transitionTo !== null}
        >
          {renderScene(transitionTo ?? view)}
        </main>
      </>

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
