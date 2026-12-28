import { useCallback, useEffect, useRef, useState } from "react";

export interface MusicControls {
  src: string;
  hasTrack: boolean;
  playing: boolean;
  volume: number;
  error: string | null;
  setVolume: (v: number) => void;
  toggle: () => void;
  /** Starts playback (only ever called from a user gesture) */
  start: () => void;
}

/**
 * Single audio element that lives for the whole experience,
 * so the song keeps playing across scene transitions.
 * Playback only starts after a user interaction.
 */
export function useMusic(src: string): MusicControls {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  /* True once play has been requested, until the visitor pauses: lets a
     blocked first attempt retry on the next genuine gesture. */
  const wantPlayingRef = useRef(false);
  const retryRef = useRef<(() => void) | null>(null);

  const clearGestureRetry = useCallback(() => {
    if (retryRef.current) {
      window.removeEventListener("pointerdown", retryRef.current);
      retryRef.current = null;
    }
  }, []);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0.6);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!src) return;
    const audio = new Audio();
    /* Preload BEFORE assigning src, then load() explicitly: setting
       preload="auto" after src (without load()) lets some browsers fetch
       only metadata, so the first audible bytes would wait until play().
       With this order the single instance starts buffering at app mount —
       long before the seal tap — and playback is audible immediately. */
    audio.preload = "auto";
    audio.src = src;
    audio.loop = true;
    audio.volume = 0.6;
    audio.load();
    const onError = () => {
      setPlaying(false);
      setError("The music file could not be found. Check musicSrc in src/config.ts.");
    };
    const onPause = () => setPlaying(false);
    const onPlay = () => setPlaying(true);
    audio.addEventListener("error", onError);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("play", onPlay);
    audioRef.current = audio;
    return () => {
      clearGestureRetry();
      audio.pause();
      audio.removeEventListener("error", onError);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("play", onPlay);
      audioRef.current = null;
    };
  }, [src]);

  /** Initiates playback synchronously — callers invoke this directly inside
      a user-gesture handler (the wax-seal tap), never after a timer, a state
      update or an await, so the browser permits it and it starts at once. */
  const start = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    wantPlayingRef.current = true;
    audio
      .play()
      .then(() => setError(null))
      .catch(() => {
        setError("Playback was blocked by the browser. Tap play again.");
        /* Autoplay-policy edge: retry on the next genuine gesture (the
           Continue tap, any tap) if playback is still wanted. */
        if (!retryRef.current) {
          const retry = () => {
            retryRef.current = null;
            if (wantPlayingRef.current && audioRef.current && audioRef.current.paused) {
              audioRef.current.play().then(() => setError(null)).catch(() => {});
            }
          };
          retryRef.current = retry;
          window.addEventListener("pointerdown", retry, { once: true });
        }
      });
  }, []);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      start();
    } else {
      wantPlayingRef.current = false;
      clearGestureRetry();
      audio.pause();
    }
  }, [start, clearGestureRetry]);

  const setVolume = useCallback((v: number) => {
    setVolumeState(v);
    if (audioRef.current) audioRef.current.volume = v;
  }, []);

  return { src, hasTrack: !!src, playing, volume, error, setVolume, toggle, start };
}
