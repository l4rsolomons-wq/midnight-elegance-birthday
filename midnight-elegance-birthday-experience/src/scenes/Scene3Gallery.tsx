import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import type { SceneProps } from "../lib/storage";
import { config } from "../config";
import RoseBackdrop from "../components/RoseBackdrop";
import clusterBL from "../assets/scene2/garden-bl.webp";
import clusterUR from "../assets/scene2/garden-ur.webp";
import "./Scene3Gallery.css";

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
const CloseIcon = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d="M3 3 L13 13 M13 3 L3 13" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
  </svg>
);

/** Botanical placeholder artwork: six flower species as delicate
    champagne-gold line art — sunflower, cosmos, king protea, lily,
    chamomile and rose. The deal is computed once, at module load, from a
    seeded shuffle of an evenly divided bag: every species appears exactly
    as often as the others, no two neighbours match, and the assignment
    (with its rotation and size variation) never changes between renders. */
type FlowerKind = "sunflower" | "cosmos" | "protea" | "lily" | "chamomile" | "rose";

const FLOWER_KINDS: FlowerKind[] = ["sunflower", "cosmos", "protea", "lily", "chamomile", "rose"];

interface FlowerDeal {
  kind: FlowerKind;
  rot: number;
  scale: number;
}

function makeFlowerDeals(count: number): FlowerDeal[] {
  let s = 20261229;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const bag: FlowerKind[] = [];
  while (bag.length < count) {
    for (const k of FLOWER_KINDS) {
      if (bag.length < count) bag.push(k);
    }
  }
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  /* Break any equal neighbours left by the shuffle */
  for (let i = 1; i < bag.length; i++) {
    if (bag[i] !== bag[i - 1]) continue;
    for (let j = i + 1; j < bag.length; j++) {
      if (bag[j] === bag[i]) continue;
      if (j + 1 < bag.length && bag[j + 1] === bag[i - 1]) continue;
      if (bag[j - 1] === bag[i - 1]) continue;
      [bag[i], bag[j]] = [bag[j], bag[i]];
      break;
    }
  }
  return bag.map((kind) => ({
    kind,
    rot: Math.round((rnd() * 24 - 12) * 10) / 10,
    scale: Math.round((0.9 + rnd() * 0.22) * 100) / 100,
  }));
}

const FLOWER_DEALS: FlowerDeal[] = makeFlowerDeals(config.gallery.length);

function FlowerArt({ kind }: { kind: FlowerKind }) {
  /* Delicate champagne-gold line art: one consistent stroke, no fills,
     no gradients — a small celestial logo per flower. */
  const wrap = (children: ReactNode) => (
    <svg
      className="mem3-flower"
      viewBox="0 0 120 124"
      data-flower={kind}
      aria-hidden="true"
      fill="none"
      stroke="#d8b978"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
  const ring = (count: number, d: string, offset = 0, keyPrefix = "p", opacity = 1) =>
    Array.from({ length: count }, (_, i) => (
      <path key={`${keyPrefix}${i}`} d={d} transform={`rotate(${offset + (360 / count) * i} 60 52)`} opacity={opacity} />
    ));
  const dots = (cx: number, cy: number, maxR: number, n: number, r: number, seedA = 0) =>
    Array.from({ length: n }, (_, i) => {
      const a = seedA + i * 2.39996;
      const rr = maxR * Math.sqrt((i + 0.5) / n);
      return <circle key={i} cx={cx + Math.cos(a) * rr} cy={cy + Math.sin(a) * rr} r={r} fill="#d8b978" stroke="none" />;
    });
  const stem = (feathery = false) => (
    <g key="stem">
      <path d="M60 62 C58 78 61 96 58 118" />
      <path d="M59 94 C47 91 39 83 36 71 C48 73 56 81 59 91Z" />
      <path d="M58 92 C47 85 41 78 38 73" strokeWidth={1.2} opacity={0.85} />
      <path d="M60 108 C71 104 78 97 81 86 C70 88 63 95 60 104Z" />
      <path d="M61 105 C70 99 76 93 79 88" strokeWidth={1.2} opacity={0.85} />
      {feathery && (
        <g strokeWidth={1.1} opacity={0.85}>
          <path d="M59 84 C51 81 45 76 42 69" />
          <path d="M51 79 L47 72 M55 82 L52 74" />
          <path d="M60 100 C68 96 74 90 77 83" />
          <path d="M68 94 L72 87 M64 97 L66 89" />
        </g>
      )}
    </g>
  );

  if (kind === "sunflower")
    return wrap(
      <>
        {stem()}
        {ring(16, "M60 52 C55 38 55 24 60 11 C65 24 65 38 60 52Z")}
        {ring(8, "M60 52 C56.5 42 57 33 60 24 C63 33 63.5 42 60 52Z", 11.25, "q")}
        <circle cx={60} cy={52} r={15.5} />
        <circle cx={60} cy={52} r={11} strokeWidth={1.2} opacity={0.85} />
        {dots(60, 52, 9.5, 22, 1.15)}
      </>,
    );

  if (kind === "cosmos")
    return wrap(
      <>
        {stem(true)}
        {ring(8, "M60 52 C51 42 49 30 53 19 L57 27 L60 15 L63 27 L67 19 C71 30 69 42 60 52Z")}
        {ring(8, "M60 52 C55 44 54 36 57 28 C59 37 61 44 60 52Z", 22.5, "i", 0.7)}
        <circle cx={60} cy={52} r={6} />
        {dots(60, 52, 4, 7, 0.9)}
      </>,
    );

  if (kind === "protea")
    return wrap(
      <>
        {stem()}
        {ring(12, "M60 52 C54 36 54 20 60 9 C66 20 66 36 60 52Z", 0, "o")}
        {ring(9, "M60 52 C55 40 55 28 60 18 C65 28 65 40 60 52Z", 20, "m", 0.85)}
        {ring(6, "M60 52 C56 43 57 34 60 27 C63 34 64 43 60 52Z", 10, "n", 0.85)}
        <ellipse cx={60} cy={50} rx={10} ry={8.5} />
        {dots(60, 50, 6.5, 12, 0.95)}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return (
            <line
              key={i}
              x1={60 + Math.cos(a) * 9}
              y1={50 + Math.sin(a) * 7.5}
              x2={60 + Math.cos(a) * 12.5}
              y2={50 + Math.sin(a) * 10.5}
              strokeWidth={1.2}
            />
          );
        })}
      </>,
    );

  if (kind === "lily")
    return wrap(
      <>
        {stem()}
        <path d="M60 56 C44 42 30 34 15 35 C27 48 44 57 60 60Z" />
        <path d="M60 56 C76 42 90 34 105 35 C93 48 76 57 60 60Z" />
        <path d="M60 54 C52 36 53 19 61 7 C69 20 69 38 63 54Z" />
        <path d="M60 60 C43 59 27 65 17 77 C31 81 49 73 60 65Z" opacity={0.9} />
        <path d="M60 60 C77 59 93 65 103 77 C89 81 71 73 60 65Z" opacity={0.9} />
        <ellipse cx={60} cy={58} rx={6} ry={5} strokeWidth={1.3} />
        {[
          [38, 47],
          [47, 44],
          [80, 46],
          [88, 60],
          [33, 68],
          [86, 69],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={1.1} fill="#d8b978" stroke="none" />
        ))}
        <g strokeWidth={1.2}>
          <line x1={60} y1={58} x2={48} y2={40} />
          <line x1={60} y1={58} x2={54} y2={34} />
          <line x1={60} y1={58} x2={62} y2={32} />
          <line x1={60} y1={58} x2={70} y2={36} />
          <line x1={60} y1={58} x2={74} y2={44} />
        </g>
        {[
          [47, 38, -40],
          [53, 32, -70],
          [62, 30, 5],
          [71, 34, 45],
          [75, 42, 65],
        ].map(([x, y, a], i) => (
          <ellipse key={i} cx={x} cy={y} rx={3} ry={1.5} transform={`rotate(${a} ${x} ${y})`} strokeWidth={1.2} />
        ))}
        <line x1={60} y1={58} x2={60} y2={31} strokeWidth={1.3} />
        <circle cx={60} cy={29} r={1.9} strokeWidth={1.2} />
      </>,
    );

  if (kind === "chamomile")
    return wrap(
      <>
        {stem(true)}
        {Array.from({ length: 15 }, (_, i) => (
          <ellipse key={i} cx={60} cy={31} rx={3.2} ry={16} transform={`rotate(${(360 / 15) * i} 60 52)`} />
        ))}
        <circle cx={60} cy={52} r={11.5} />
        <circle cx={60} cy={52} r={7} strokeWidth={1.2} opacity={0.85} />
        {dots(60, 52, 5, 9, 1)}
      </>,
    );

  /* Rose: scalloped petal outlines closing around a drawn spiral heart */
  const cup = (count: number, radius: number, r: number, phase: number, keyPrefix: string, opacity = 1) =>
    Array.from({ length: count }, (_, i) => {
      const a = phase + (i / count) * Math.PI * 2;
      return (
        <circle key={`${keyPrefix}${i}`} cx={60 + Math.cos(a) * radius} cy={52 + Math.sin(a) * radius} r={r} opacity={opacity} />
      );
    });
  return wrap(
    <>
      {stem()}
      <g>
        <path d="M60 62 C50 64 42 60 37 51 C46 48 55 53 60 58Z" />
        <path d="M60 62 C70 64 78 60 83 51 C74 48 65 53 60 58Z" />
        <path d="M60 64 C56 72 56 79 60 85 C64 79 64 72 60 64Z" />
      </g>
      {cup(6, 15, 12.5, 0.3, "o")}
      {cup(5, 9.5, 9, 0.9, "m", 0.9)}
      {cup(4, 5, 6, 0.2, "i", 0.9)}
      <path
        d="M54.5 52 a5.5 5.5 0 1 1 5.5 5.5 a3.6 3.6 0 1 1 -3.6 -3.6 a1.8 1.8 0 1 1 1.8 1.8"
      />
    </>,
  );
}

/** Polaroid window rhythm: gentle variety, square-leaning like instant prints */
const ASPECTS = [0.94, 1.08, 0.88, 1.16, 1, 0.9, 1.12, 0.84, 1.02];
/** Deterministic collage deals: tilt, size, lift, shift and layering per print */
const TILTS = [-4.2, -1.6, 2.4, -3, 1.2, 4, -2.2, 3.2, -3.8, 1.8];
const SCALES = [1, 0.95, 1.06, 0.98, 1.03, 0.94, 1.05, 0.97, 1.02, 0.99];
const LIFTS = [7, -3, 10, -7, 2, 9, -5, 4, -8, 5];
const SHIFTS = [-3, 2, -5, 4, 0, -2, 5, -4, 3, -1];
const ZPATTERN = [4, 2, 5, 1, 3, 5, 2, 4, 1, 3];

/** Last-viewed photograph position survives leaving and returning */
const INDEX_KEY = "night-written-in-flowers:gallery-index:v1";

/** Scene 3 — Photo Memories: thirty-six keepsakes in an overlapping Polaroid collage */
export default function Scene3Gallery({ progress, go }: SceneProps) {
  const photos = config.gallery;
  const count = photos.length;

  const [selected, setSelected] = useState<number>(() => {
    try {
      const v = Number(window.localStorage.getItem(INDEX_KEY));
      return Number.isFinite(v) && v >= 0 && v < count ? Math.floor(v) : 0;
    } catch {
      return 0;
    }
  });
  const [ratios, setRatios] = useState<Record<number, number>>({});
  const [lightbox, setLightbox] = useState(false);
  const [lbReady, setLbReady] = useState(false);

  const swipe = useRef<{ x: number } | null>(null);
  const suppressClick = useRef(false);
  const scrollerRef = useRef<HTMLElement | null>(null);
  const galleryScrollRef = useRef<number | null>(null);
  const openedIndexRef = useRef(0);
  const tileRefs = useRef(new Map<number, HTMLButtonElement>());
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const lightboxRef = useRef<HTMLDivElement | null>(null);

  /* Each photograph starts unrevealed in the lightbox and fades in as soon
     as its image is ready (usually instant once preloaded). */
  useEffect(() => {
    setLbReady(false);
  }, [selected]);

  useEffect(() => {
    try {
      window.localStorage.setItem(INDEX_KEY, String(selected));
    } catch {
      /* storage unavailable — position simply won't persist */
    }
  }, [selected]);

  const step = (d: number) => {
    if (count === 0) return;
    setSelected((sel) => (sel + d + count) % count);
  };

  const openAt = (i: number) => {
    // Remember exactly where the gallery was scrolled to, so closing the
    // viewer returns the visitor to the same spot.
    const scroller = tileRefs.current.get(i)?.closest(".scene") as HTMLElement | null;
    if (scroller) {
      scrollerRef.current = scroller;
      galleryScrollRef.current = scroller.scrollTop;
    }
    openedIndexRef.current = i;
    setSelected(i);
    setLightbox(true);
  };

  const closeLightbox = () => {
    setLightbox(false);
    requestAnimationFrame(() => {
      const scroller = scrollerRef.current;
      if (scroller && galleryScrollRef.current !== null) {
        scroller.scrollTop = galleryScrollRef.current;
      }
      tileRefs.current.get(openedIndexRef.current)?.focus({ preventScroll: true });
    });
  };

  /* While the lightbox is open: lock background scrolling, move focus in,
     and keep Tab inside the viewer. Focus returns to the tile on close. */
  useEffect(() => {
    if (!lightbox) return;
    const sc = document.querySelector(".scene") as HTMLElement | null;
    const prevOverflow = sc?.style.overflow ?? "";
    if (sc) sc.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    /* Hide the shared scene navigation while the viewer is open, so its
       Back/Next and dots never compete with the photograph controls. */
    document.documentElement.classList.add("is-hidden-nav");
    closeBtnRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeLightbox();
      } else if (e.key === "ArrowRight") {
        step(1);
      } else if (e.key === "ArrowLeft") {
        step(-1);
      } else if (e.key === "Tab") {
        const root = lightboxRef.current;
        if (!root) return;
        const focusables = Array.from(root.querySelectorAll<HTMLElement>("button:not([disabled])"));
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (sc) sc.style.overflow = prevOverflow;
      document.documentElement.style.overflow = "";
      document.documentElement.classList.remove("is-hidden-nav");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightbox]);

  if (count === 0) {
    return (
      <div className="scene-inner mem3">
        <p className="lead">No photographs have been added yet.</p>
        <button className="btn solid mem3-continue" onClick={() => go(3)}>
          {config.galleryButton}
        </button>
      </div>
    );
  }

  const srcFor = (i: number) => photos[i].src;
  const captionFor = (i: number) => progress.captions[i] ?? photos[i].caption;
  const dateFor = (i: number) => {
    const d = photos[i].date;
    return d && d !== "[Date]" ? d : null;
  };
  const arFor = (i: number) => ratios[i] ?? ASPECTS[i % ASPECTS.length];

  const measure = (i: number) => (e: React.SyntheticEvent<HTMLImageElement>) => {
    const t = e.currentTarget;
    if (t.naturalWidth > 0 && t.naturalHeight > 0) {
      setRatios((r) => ({ ...r, [i]: t.naturalWidth / t.naturalHeight }));
    }
  };

  const onPointerDown = (e: RPointerEvent<HTMLElement>) => {
    swipe.current = { x: e.clientX };
  };
  const onPointerUp = (e: RPointerEvent<HTMLElement>) => {
    if (!swipe.current) return;
    const dx = e.clientX - swipe.current.x;
    if (Math.abs(dx) > 45) {
      suppressClick.current = true;
      step(dx < 0 ? 1 : -1);
    }
    swipe.current = null;
  };

  const placeholderFor = (i: number) => (
    <div className="mem3-placeholder">
      <FlowerArt kind={FLOWER_DEALS[i].kind} />
      <span className="mem3-placeholder-title">Add a photograph</span>
      <span className="mem3-placeholder-sub">A space kept for your memory</span>
    </div>
  );

  const tile = (i: number) => {
    const src = srcFor(i);
    const date = dateFor(i);
    const k = i % 10;
    const tilt = TILTS[k];
    const scale = SCALES[k];
    return (
      <button
        key={i}
        ref={(el) => {
          if (el) tileRefs.current.set(i, el);
          else tileRefs.current.delete(i);
        }}
        className={`mem3-tile${i === selected ? " is-selected" : ""}${i % 3 === 0 ? " is-taped" : ""}`}
        style={
          {
            "--ar": arFor(i),
            "--tilt": `${tilt}deg`,
            "--tilt-h": `${tilt * 0.3}deg`,
            "--lift": `${LIFTS[k]}px`,
            "--shift": `${SHIFTS[k]}px`,
            "--scale": scale,
            "--scale-h": scale * 1.05,
            "--z": ZPATTERN[k],
            "--delay": `${Math.min(i * 45, 1200)}ms`,
            "--tape": `${((i * 37) % 9) - 4}deg`,
            "--frot": `${FLOWER_DEALS[i].rot}deg`,
            "--fscale": FLOWER_DEALS[i].scale,
          } as CSSProperties
        }
        onClick={() => {
          if (suppressClick.current) {
            suppressClick.current = false;
            return;
          }
          openAt(i);
        }}
        aria-label={`View photograph ${i + 1} full screen`}
      >
        <span className="mem3-polaroid">
          <span className="mem3-window">
            {src ? (
              <img
              src={src}
              alt={photos[i].alt || captionFor(i)}
              draggable={false}
              loading={i < 6 ? "eager" : "lazy"}
              fetchPriority={i < 6 ? "high" : "low"}
              decoding="async"
              onLoad={measure(i)}
            />
            ) : (
              placeholderFor(i)
            )}
          </span>
          <span className="mem3-capwrap">
            <span className="mem3-cap">{captionFor(i)}</span>
            {date && <span className="mem3-date">{date}</span>}
          </span>
        </span>
      </button>
    );
  };

  const photo = photos[selected];
  const src = srcFor(selected);
  const caption = captionFor(selected);

  return (
    <>
      {/* Shared Scene 1 rose backdrop (no moon, no silhouettes); floating petals are the persistent Ambient layer */}
      <RoseBackdrop />

      <div className="scene-inner mem3 mem3-wide" style={{ position: "relative", zIndex: 2 }}>
        <p className="eyebrow fade-in d1">{config.galleryIntro}</p>

        <div
          className="mem3-collage fade-in d2"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (swipe.current = null)}
        >
          {photos.map((_, i) => tile(i))}
        </div>

        <div className="hairline" />
        <p className="lead">{config.galleryAfter}</p>
        <button className="btn solid mem3-continue" onClick={() => go(3)}>
          {config.galleryButton}
        </button>

      </div>

      {lightbox && (
        <div
          ref={lightboxRef}
          className="mem3 mem3-lightbox"
          style={
            {
              "--ar": arFor(selected),
              "--frot": `${FLOWER_DEALS[selected].rot}deg`,
              "--fscale": FLOWER_DEALS[selected].scale,
            } as CSSProperties
          }
          role="dialog"
          aria-modal="true"
          aria-label="Photograph viewer"
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => (swipe.current = null)}
          onClick={(e) => {
            if (suppressClick.current) {
              suppressClick.current = false;
              return;
            }
            if (e.target === e.currentTarget) closeLightbox();
          }}
        >
          <button
            ref={closeBtnRef}
            className="mem3-lb-close"
            onClick={closeLightbox}
            aria-label="Close viewer"
          >
            <CloseIcon />
          </button>

          {src && (
            <div
              key={`bg-${selected}`}
              className="mem3-lb-bg"
              aria-hidden="true"
              style={{ backgroundImage: `url(${src})` }}
            />
          )}
          <img className="mem3-lb-rose mem3-lb-rose-tr" src={clusterUR} alt="" aria-hidden="true" />
          <img className="mem3-lb-rose mem3-lb-rose-bl" src={clusterBL} alt="" aria-hidden="true" />
          <div className="mem3-lb-sparkles" aria-hidden="true" />

          <figure className="mem3-lb-figure" key={selected}>
            <span className={src ? "mem3-lb-window" : "mem3-lb-window mem3-lb-placeholder"}>
              {src ? (
                <img
                  src={src}
                  alt={photo.alt || caption}
                  draggable={false}
                  decoding="async"
                  fetchPriority="high"
                  className={lbReady ? "is-ready" : undefined}
                  onLoad={(e) => {
                    measure(selected)(e);
                    setLbReady(true);
                  }}
                />
              ) : (
                placeholderFor(selected)
              )}
            </span>
            <span className="mem3-lb-capstrip">
              {caption.trim() && <span className="mem3-lb-cap">{caption}</span>}
            </span>
          </figure>

          <div className="mem3-lb-controls">
            <button className="mem3-iconbtn" onClick={() => step(-1)} aria-label="Previous photograph">
              <ChevronLeft />
            </button>
            <span className="mem3-counter" aria-live="polite">
              {String(selected + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
            <button className="mem3-iconbtn" onClick={() => step(1)} aria-label="Next photograph">
              <ChevronRight />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
