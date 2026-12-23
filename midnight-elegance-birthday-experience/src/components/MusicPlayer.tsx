import { useState } from "react";
import type { MusicControls } from "../lib/useMusic";
import { config } from "../config";
import { Rose } from "./Botanicals";

interface Props {
  music: MusicControls;
}

/** Persistent music player — stays mounted across all scenes */
export default function MusicPlayer({ music }: Props) {
  const [expanded, setExpanded] = useState(false);
  const title = config.musicTitle;
  const artist = config.musicArtist;
  const hasArtwork = !!config.musicArtwork;

  return (
    <div className="music">
      <div className="music-pill">
        <div className={`music-art${music.playing ? " spin" : ""}`}>
          {hasArtwork ? (
            <img src={config.musicArtwork} alt="Album artwork" />
          ) : (
            <Rose style={{ width: "120%", height: "120%" }} />
          )}
        </div>

        <div className="music-meta" title={music.hasTrack ? title : "No track supplied"}>
          <span className="t">{music.hasTrack ? title : "Add your song"}</span>
          <span className="a">{music.hasTrack ? artist : "See src/config.ts"}</span>
        </div>

        <div className={`eq${music.playing ? " playing" : ""}`} aria-hidden="true">
          <span />
          <span />
          <span />
        </div>

        <button
          className="play-btn"
          onClick={music.toggle}
          disabled={!music.hasTrack}
          aria-label={music.playing ? "Pause music" : "Play music"}
          title={music.hasTrack ? (music.playing ? "Pause" : "Play") : "No music file supplied yet"}
        >
          {music.playing ? (
            <svg viewBox="0 0 14 14" aria-hidden="true">
              <rect x="2" y="2" width="3.4" height="10" fill="currentColor" />
              <rect x="8.6" y="2" width="3.4" height="10" fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 14 14" aria-hidden="true">
              <path d="M3 1.8 L12 7 L3 12.2Z" fill="currentColor" />
            </svg>
          )}
        </button>

        <button
          className="music-toggle"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          aria-label="Music options"
        >
          {expanded ? "Hide" : "Vol"}
        </button>
      </div>

      {expanded && (
        <div className="music-panel" role="group" aria-label="Music settings">
          {!music.hasTrack && (
            <p>
              No music file has been supplied yet. Place your song in <code>public/music/</code> and set{" "}
              <code>musicSrc</code> in <code>src/config.ts</code>.
            </p>
          )}
          {music.error && <p className="warn">{music.error}</p>}
          <label htmlFor="vol" style={{ display: "flex", justifyContent: "space-between" }}>
            <span>Volume</span>
            <span>{Math.round(music.volume * 100)}%</span>
          </label>
          <input
            id="vol"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={music.volume}
            onChange={(e) => music.setVolume(Number(e.target.value))}
          />
          <p>{artist}</p>
        </div>
      )}
    </div>
  );
}
