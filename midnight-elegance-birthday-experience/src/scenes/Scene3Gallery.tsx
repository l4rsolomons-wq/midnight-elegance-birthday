import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import type { SceneProps } from "../lib/storage";
import { config } from "../config";
import { Rose } from "../components/Botanicals";
import { HedgeLeft, HedgeRight } from "../components/Silhouettes";

const ChevronLeft = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <path d="M12.5 3.5 L6 10 L12.5 16.5" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" />
  </svg>
);
const ChevronRight = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true">
    <path d="M7.5 3.5 L14 10 L7.5 16.5" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" />
  </svg>
);

const ROTATIONS = [-2.5, 2, -1.2, 3, -3, 1.6];
/** Three different card layouts cycled through */
type Layout = "polaroid" | "film" | "portrait";
const LAYOUTS: Layout[] = ["polaroid", "film", "portrait", "polaroid", "film", "portrait"];

/** Scene 3 — Premium Memory Gallery */
export default function Scene3Gallery({ progress, update, go }: SceneProps) {
  const photos = config.gallery;
  const count = photos.length;
  const [index, setIndex] = useState(0);
  const [uploads, setUploads] = useState<Record<number, string>>({});
  const [lightbox, setLightbox] = useState(false);
  const swipe = useRef<{ x: number; active: boolean } | null>(null);
  const suppressClick = useRef(false);

  const step = (d: number) => {
    if (count === 0) return;
    setIndex((i) => (i + d + count) % count);
  };

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightbox, count]);

  if (count === 0) {
    return (
      <div className="scene-inner">
        <p className="lead">No photographs have been added yet.</p>
        <button className="btn solid" onClick={() => go(3)}>
          {config.galleryButton}
        </button>
      </div>
    );
  }

  const photo = photos[index];
  const src = uploads[index] || photo.src;
  const caption = progress.captions[index] ?? photo.caption;
  const layout = LAYOUTS[index % LAYOUTS.length];
  const rot = ROTATIONS[index % ROTATIONS.length];

  const onUpload = (file: File | undefined) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setUploads((u) => ({ ...u, [index]: url }));
  };

  const onPointerDown = (e: RPointerEvent<HTMLDivElement>) => {
    swipe.current = { x: e.clientX, active: true };
  };
  const onPointerUp = (e: RPointerEvent<HTMLDivElement>) => {
    if (!swipe.current) return;
    const dx = e.clientX - swipe.current.x;
    if (Math.abs(dx) > 45) {
      suppressClick.current = true;
      step(dx < 0 ? 1 : -1);
    }
    swipe.current = null;
  };

  const placeholder = (
    <div className="placeholder-art">
      <Rose className="art" />
      <span>Add a photograph</span>
      <span style={{ fontSize: "0.62rem", opacity: 0.7 }}>Use “Replace photo” or set src in config.ts</span>
    </div>
  );

  const card = (
    <button
      key={index}
      className={`mem-card ${layout}`}
      style={{ ["--r" as string]: `${rot}deg` } as React.CSSProperties}
      onClick={() => {
        if (suppressClick.current) {
          suppressClick.current = false;
          return;
        }
        setLightbox(true);
      }}
      aria-label={`View photograph ${index + 1} full screen`}
    >
      <div className="frame">{src ? <img src={src} alt={photo.alt || caption} draggable={false} /> : placeholder}</div>
      <div className="cap">{caption}</div>
      {photo.date && <span className="date">{photo.date}</span>}
    </button>
  );

  return (
    <>
      <div className="silhouette left" aria-hidden="true"><HedgeLeft /></div>
      <div className="silhouette right" aria-hidden="true"><HedgeRight /></div>

      <div className="scene-inner" style={{ position: "relative", zIndex: 2 }}>
        <p className="eyebrow fade-in d1">{config.galleryIntro}</p>

        <div
          className="gallery-variants fade-in d2"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (swipe.current = null)}
        >
          {/* Soft offset "other photos" behind to suggest a stack */}
          <div
            className="mem-card-film-ghost"
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: "min(68vw, 260px)",
              height: "min(44vw, 180px)",
              transform: "translate(-46%, -52%) rotate(-6deg)",
              background: "rgba(245, 239, 231, 0.03)",
              border: "1px solid rgba(214, 183, 122, 0.08)",
              pointerEvents: "none",
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: "min(68vw, 260px)",
              height: "min(44vw, 180px)",
              transform: "translate(-54%, -48%) rotate(5deg)",
              background: "rgba(245, 239, 231, 0.03)",
              border: "1px solid rgba(214, 183, 122, 0.08)",
              pointerEvents: "none",
            }}
          />
          {card}
        </div>

        <div className="counter" aria-live="polite">
          {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </div>

        <div className="gallery-controls">
          <button className="icon-btn" onClick={() => step(-1)} aria-label="Previous photograph">
            <ChevronLeft />
          </button>
          <label className="btn small file-btn" style={{ cursor: "pointer" }}>
            Replace photo
            <input
              type="file"
              accept="image/*"
              onChange={(e) => onUpload(e.target.files?.[0])}
              aria-label="Replace this photograph"
            />
          </label>
          <button className="icon-btn" onClick={() => step(1)} aria-label="Next photograph">
            <ChevronRight />
          </button>
        </div>

        <div className="caption-editor fade-in d3">
          <label className="eyebrow" htmlFor="caption-input" style={{ fontSize: "0.6rem" }}>
            Caption for this photograph
          </label>
          <textarea
            id="caption-input"
            className="field"
            rows={2}
            value={caption}
            onChange={(e) => update({ captions: { ...progress.captions, [index]: e.target.value } })}
            placeholder="Write a caption…"
          />
        </div>

        <div className="hairline" />
        <p className="lead">{config.galleryAfter}</p>
        <button className="btn solid" onClick={() => go(3)}>
          {config.galleryButton}
        </button>
      </div>

      {lightbox && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photograph viewer">
          <button className="btn small lb-close" onClick={() => setLightbox(false)} aria-label="Close viewer">
            Close
          </button>
          {src ? (
            <img key={index} src={src} alt={photo.alt || caption} />
          ) : (
            <div
              style={{
                width: "min(80vw, 420px)",
                aspectRatio: "4 / 5",
                position: "relative",
                border: "8px solid var(--ivory)",
                background: "#0b1020",
              }}
            >
              <div className="placeholder-art">
                <Rose className="art" />
                <span>Add a photograph to see it here</span>
              </div>
            </div>
          )}
          <p className="lb-cap">{caption}</p>
          <div className="gallery-controls">
            <button className="icon-btn" onClick={() => step(-1)} aria-label="Previous photograph">
              <ChevronLeft />
            </button>
            <span className="counter">
              {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
            <button className="icon-btn" onClick={() => step(1)} aria-label="Next photograph">
              <ChevronRight />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
