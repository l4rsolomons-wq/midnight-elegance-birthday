import type { Dispatch, SetStateAction } from "react";
import type { MusicControls } from "./useMusic";

export interface Progress {
  /** Scene currently being viewed (0–6) */
  scene: number;
  /** Furthest scene unlocked so far (0–6) */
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

const KEY = "night-written-in-flowers:v1";

export function loadProgress(): Progress {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return defaultProgress;
    const parsed = JSON.parse(raw) as Partial<Progress>;
    return { ...defaultProgress, ...parsed };
  } catch {
    return defaultProgress;
  }
}

export function saveProgress(progress: Progress): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    /* Storage unavailable (private mode / quota) — progress simply won't persist. */
  }
}

export function clearProgress(): void {
  try {
    window.localStorage.removeItem(KEY);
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
}
