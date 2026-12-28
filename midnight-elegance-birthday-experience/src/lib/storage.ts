import type { Dispatch, SetStateAction } from "react";
import type { MusicControls } from "./useMusic";

export interface Progress {
  /** Scene currently being viewed (0–5) */
  scene: number;
  /** Furthest scene unlocked so far (0–5) */
  maxScene: number;
  /** Indexes of flowers that have been opened */
  opened: number[];
  /** Star wish completed */
  starDone: boolean;
  /** Letter fully read */
  letterRead: boolean;
  /** Caption edits made in the app, keyed by photo index */
  captions: Record<number, string>;
}

export const defaultProgress: Progress = {
  scene: 0,
  maxScene: 0,
  opened: [],
  starDone: false,
  letterRead: false,
  captions: {},
};

export const PROGRESS_KEY = "night-written-in-flowers:v1";

export function loadProgress(): Progress {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return defaultProgress;
    const parsed = JSON.parse(raw) as Partial<Progress>;
    const merged = { ...defaultProgress, ...parsed };
    // The letter scene was removed: saved progress from the old letter (5)
    // and keepsake (6) both now land on the keepsake at scene 5.
    merged.scene = Math.max(0, Math.min(5, merged.scene));
    merged.maxScene = Math.max(0, Math.min(5, merged.maxScene));
    return merged;
  } catch {
    return defaultProgress;
  }
}

export function saveProgress(progress: Progress): void {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    /* Storage unavailable (private mode / quota) — progress simply won't persist. */
  }
}

export function clearProgress(): void {
  try {
    window.localStorage.removeItem(PROGRESS_KEY);
  } catch {
    /* ignore */
  }
}

/** Props shared by every scene */
export interface SceneProps {
  progress: Progress;
  update: (patch: Partial<Progress>) => void;
  go: (scene: number) => void;
  music: MusicControls;
  onBurst: () => void;
  onRestart: () => void;
  setProgress: Dispatch<SetStateAction<Progress>>;
  /**
   * True only when Scene 5 is entered forwards from the garden: the waiting
   * star is shown even if a wish was completed in an earlier visit. Direct
   * loads and back-navigation keep the completed state.
   */
  wishFreshEntry?: boolean;
}
