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
  const [playing, setPlaying] = useState(false);
  const [volume, setVolumeState] = useState(0.6);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!src) return;
    const audio = new Audio();
    audio.src = src;
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0.6;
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
      audio.pause();
      audio.removeEventListener("error", onError);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("play", onPlay);
      audioRef.current = null;
    };
  }, [src]);

  const start = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio
      .play()
      .then(() => setError(null))
      .catch(() => setError("Playback was blocked by the browser. Tap play again."));
  }, []);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) start();
    else audio.pause();
  }, [start]);

  const setVolume = useCallback((v: number) => {
    setVolumeState(v);
    if (audioRef.current) audioRef.current.volume = v;
  }, []);

  return { src, hasTrack: !!src, playing, volume, error, setVolume, toggle, start };
}
