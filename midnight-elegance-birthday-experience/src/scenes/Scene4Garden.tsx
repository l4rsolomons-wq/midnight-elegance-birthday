import { memo, useEffect, useRef, useState, type AnimationEvent, type ReactNode } from "react";
import type { SceneProps } from "../lib/storage";
import { config } from "../config";
import { vars } from "../components/Botanicals";
import { usePrefersReducedMotion } from "../lib/hooks";
import { HedgeLeft, HedgeRight } from "../components/Silhouettes";
import clusterBL from "../assets/scene2/garden-bl.webp";
import clusterUR from "../assets/scene2/garden-ur.webp";
import "./Scene4Garden.css";
import sunflowerImg from "../assets/scene4/sunflower.jpg";
import cosmosImg from "../assets/scene4/cosmos.jpg";
import proteaImg from "../assets/scene4/protea.jpg";
import lilyImg from "../assets/scene4/lily.jpg";
import chamomileImg from "../assets/scene4/chamomile.jpg";
import roseImg from "../assets/scene4/rose.jpg";
import bouquetImg from "../assets/scene4/bouquet.jpg";

/** Matching botanical logos for the revealed messages, in the same fine
    champagne-gold line art as Scene 3's placeholder flowers: one consistent
    stroke, no fills. Categories map in order: Appreciation, Laughter,
    Memories, Dreams, Reminders, Surprise. */
type FlowerLogoKind = "sunflower" | "cosmos" | "protea" | "lily" | "chamomile" | "rose";
const FLOWER_LOGO_KINDS: FlowerLogoKind[] = ["sunflower", "cosmos", "protea", "lily", "chamomile", "rose"];
/** Quiet per-placeholder variation for the unopened line-art flowers */
const BUD_ROTS = [-6, 4, -3, 5, -4, 3];
const BUD_SCALES = [1, 0.94, 1.05, 0.97, 1.02, 0.95];

function FlowerLogo({ kind }: { kind: FlowerLogoKind }) {
  const wrap = (children: ReactNode) => (
    <svg
      viewBox="0 0 64 64"
      className="s4-flower-logo"
      data-flower={kind}
      aria-hidden="true"
      fill="none"
      stroke="#d8b978"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
  const ring = (count: number, d: string, offset = 0, keyPrefix = "p", opacity = 1) =>
    Array.from({ length: count }, (_, i) => (
      <path key={`${keyPrefix}${i}`} d={d} transform={`rotate(${offset + (360 / count) * i} 32 30)`} opacity={opacity} />
    ));
  const dots = (n: number, maxR: number, r = 1.1) =>
    Array.from({ length: n }, (_, i) => {
      const a = i * 2.39996;
      const rr = maxR * Math.sqrt((i + 0.5) / n);
      return <circle key={i} cx={32 + Math.cos(a) * rr} cy={30 + Math.sin(a) * rr} r={r} fill="#d8b978" stroke="none" />;
    });

  if (kind === "sunflower")
    return wrap(
      <>
        {ring(12, "M32 30 C29 20 29 12 32 5 C35 12 35 20 32 30Z")}
        <circle cx={32} cy={30} r={10} />
        <circle cx={32} cy={30} r={6.5} strokeWidth={1.3} opacity={0.85} />
        {dots(10, 5)}
      </>,
    );
  if (kind === "cosmos")
    return wrap(
      <>
        {ring(8, "M32 30 C26 23 25 15 28 9 L30 14 L32 7 L34 14 L36 9 C39 15 38 23 32 30Z")}
        <circle cx={32} cy={30} r={4.5} />
        {dots(6, 3, 0.9)}
      </>,
    );
  if (kind === "protea")
    return wrap(
      <>
        {ring(10, "M32 30 C28 19 28 10 32 4 C36 10 36 19 32 30Z", 0, "o")}
        {ring(7, "M32 30 C29.5 21 29.5 14 32 9 C34.5 14 34.5 21 32 30Z", 14, "i", 0.85)}
        <ellipse cx={32} cy={29} rx={6} ry={5} />
        {dots(8, 4, 0.9)}
      </>,
    );
  if (kind === "lily")
    return wrap(
      <>
        <path d="M32 31 C22 23 14 20 7 21 C14 28 23 32 32 33Z" />
        <path d="M32 31 C42 23 50 20 57 21 C50 28 41 32 32 33Z" />
        <path d="M32 30 C28 20 29 11 33 5 C37 12 37 21 34 30Z" />
        <path d="M32 33 C23 33 15 36 10 41 C18 43 27 39 32 35Z" opacity={0.9} />
        <path d="M32 33 C41 33 49 36 54 41 C46 43 37 39 32 35Z" opacity={0.9} />
        <ellipse cx={32} cy={32} rx={3.5} ry={3} strokeWidth={1.4} />
        <g strokeWidth={1.3}>
          <line x1={32} y1={32} x2={26} y2={22} />
          <line x1={32} y1={32} x2={30} y2={19} />
          <line x1={32} y1={32} x2={35} y2={20} />
          <line x1={32} y1={32} x2={38} y2={24} />
        </g>
        {[
          [25, 20],
          [30, 17],
          [35, 18],
          [39, 22],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={1.3} fill="#d8b978" stroke="none" />
        ))}
      </>,
    );
  if (kind === "chamomile")
    return wrap(
      <>
        {Array.from({ length: 12 }, (_, i) => (
          <ellipse key={i} cx={32} cy={16} rx={2} ry={8} transform={`rotate(${(360 / 12) * i} 32 30)`} />
        ))}
        <circle cx={32} cy={30} r={7.5} />
        <circle cx={32} cy={30} r={4.5} strokeWidth={1.3} opacity={0.85} />
        {dots(6, 3.5, 0.9)}
      </>,
    );
  const cup = (count: number, radius: number, r: number, phase: number, keyPrefix: string, opacity = 1) =>
    Array.from({ length: count }, (_, i) => {
      const a = phase + (i / count) * Math.PI * 2;
      return (
        <circle key={`${keyPrefix}${i}`} cx={32 + Math.cos(a) * radius} cy={30 + Math.sin(a) * radius} r={r} opacity={opacity} />
      );
    });
  return wrap(
    <>
      {cup(6, 8.5, 8, 0.3, "o")}
      {cup(5, 5, 5.5, 0.9, "m", 0.9)}
      <path d="M28.8 30 a3.2 3.2 0 1 1 3.2 3.2 a2 2 0 1 1 -2 -2" strokeWidth={1.6} />
    </>,
  );
}


/* ---------- Photorealistic botanical specimens (Scene 4 only) ----------
   Full botanical arrangements — bloom, stem and leaves — photographed
   on a seamless midnight-navy ground, lit consistently for this garden.
   The sunflower arrangement carries two heads on a shared branching
   stem; every other species carries exactly one bloom. During a bloom
   the same photograph is revealed in staged layers (stem, leaves,
   head, and the sunflower's second head) so the plant appears to grow
   and open rather than swap in. */
const REAL_FLOWERS: Record<FlowerLogoKind, string> = {
  sunflower: sunflowerImg,
  cosmos: cosmosImg,
  protea: proteaImg,
  lily: lilyImg,
  chamomile: chamomileImg,
  rose: roseImg,
};


/** Personal messages for the six flowers, with their titles and Scripture
    references. These texts are original messages inspired by biblical
    themes, not direct Scripture quotations. Kept local to Scene 4. */
const SECTION_COPY: Record<FlowerLogoKind, { label: string; title: string; scripture: string; message: string }> = {
  sunflower: {
    label: "Sunflowers",
    title: "Her Strength",
    scripture: "Isaiah 40:31",
    message:
      "You have walked through seasons that could have made you give up, yet here you are, still standing, still becoming. Your strength is not measured by how little you struggle, but by the courage with which you keep going. I hope you never forget how far God has carried you, and how much strength He has placed within you.",
  },
  cosmos: {
    label: "Cosmos",
    title: "Her Growth",
    scripture: "Philippians 1:6",
    message:
      "Look at the person you are becoming. Every lesson, every difficult season, every small step has been part of your growth. You do not need to have everything figured out to be blooming beautifully. God is still working in you, and your story is far from finished.",
  },
  protea: {
    label: "King Protea",
    title: "Her Inspiration",
    scripture: "Matthew 5:16",
    message:
      "You may not always see it, but the way you live, the way you persevere, and the way you remain yourself inspires more people than you know. You remind others that strength and kindness can exist together. Never underestimate the light God has placed in you.",
  },
  lily: {
    label: "Lily",
    title: "Her Faith & Future",
    scripture: "Jeremiah 29:11",
    message:
      "May you never feel that you have to rush into the life God is preparing for you. Even the lilies grow quietly where they are planted, trusting the light they are given. Trust His timing and His plans for you — plans filled with hope and a future — and allow yourself to believe that beautiful things are still ahead.",
  },
  chamomile: {
    label: "Chamomile",
    title: "Her Peace",
    scripture: "John 14:27",
    message:
      "When life feels heavy and your thoughts become loud, I pray that you remember you do not have to carry everything alone. May God give your heart rest, quiet your worries, and remind you that you are held even in the moments you cannot see the way forward.",
  },
  rose: {
    label: "Rose",
    title: "Her Worth and Love",
    scripture: "Psalm 139:14",
    message:
      "I hope you always remember that your worth was never dependent on being perfect, having everything together, or pleasing everyone. You are wonderfully made, deeply loved, and deserving of the same grace you so freely give to others. May you see yourself through the loving eyes of the One who created you.",
  },
};

/** The final secret message, kept local to Scene 4. */
const SECRET_PARAGRAPHS = [
  "It could never fit all the flowers, because some of the most beautiful things about you are still growing.",
  "Every little seed carries the promise of something wonderful, and I see so much potential in you. I believe in the woman you are becoming, in the dreams God has placed in your heart, and in the beautiful things still waiting to unfold in your life.",
  "Never doubt how far you can go. I hope you always remember that I believe in you — more than you know. May God continue to guide your steps, strengthen your heart, and let your life bloom in ways you have not even imagined yet.",
];

/** Celestial seed — a delicate champagne-gold emblem of potential and
    growth: a softly glowing seed core, two young leaves, and uneven
    organic rays ending in tiny points of light. */
function CelestialSeed() {
  const rays = [
    "M36 20 C37 24 37 27 36 30",
    "M45 23 C42 27 40 30 38 32",
    "M53 31 C49 33 45 34 41 35",
    "M51 45 C47 43 43 41 40 40",
    "M43 55 C41 51 39 48 38 45",
    "M29 56 C31 51 33 48 35 45",
    "M20 46 C25 43 29 41 32 39",
    "M19 33 C24 34 28 35 32 36",
    "M24 22 C27 26 30 29 32 32",
  ];
  const tips: [number, number][] = [
    [36, 16],
    [55, 29],
    [53, 48],
    [25, 53],
    [16, 31],
  ];
  return (
    <svg
      viewBox="0 0 72 72"
      className="s4-seed-svg"
      aria-hidden="true"
      fill="none"
      stroke="#e8c97a"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="36" cy="36" r="31" strokeWidth="1" strokeDasharray="0.5 5" opacity="0.45" />
      {rays.map((d, i) => (
        <path key={i} d={d} opacity="0.9" />
      ))}
      <path d="M31 28 C26 25 23.5 20 24.5 15 C29.5 17.5 33 22 31 28Z" fill="rgba(232,201,122,0.12)" />
      <path d="M41 29 C46 27 48.5 22 47.5 17.5 C43 19.5 40 24 41 29Z" fill="rgba(232,201,122,0.1)" opacity="0.9" />
      <path d="M36 31 C40.5 35.5 41.5 41.5 36 47 C30.5 41.5 31.5 35.5 36 31Z" fill="rgba(243,226,179,0.18)" />
      <ellipse cx="36" cy="39.5" rx="3" ry="4.4" fill="#f3e2b3" stroke="none" opacity="0.95" />
      {tips.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.35" fill="#e8c97a" stroke="none" />
      ))}
      <circle cx="27" cy="48" r="1" fill="#e8c97a" stroke="none" opacity="0.7" />
      <circle cx="47" cy="52" r="1" fill="#e8c97a" stroke="none" opacity="0.7" />
    </svg>
  );
}

/** Memoized: garden re-renders (card open/close, spark bursts) must not
    re-diff the stacked photographs of every flower. Props are plain
    strings, so the shallow comparison is cheap and correct. */
const RealFlower = memo(function RealFlower({ kind, className = "" }: { kind: FlowerLogoKind; className?: string }) {
  const src = REAL_FLOWERS[kind];
  return (
    <span className={`s4-photo-wrap s4-photo-${kind} ${className}`} data-flower={kind}>
      <img className="s4-photo-flower s4-lay-stem" src={src} alt="" draggable={false} />
      <img className="s4-photo-flower s4-lay-leaf" src={src} alt="" draggable={false} />
      <img className="s4-photo-flower s4-lay-head" src={src} alt="" draggable={false} />
      {kind === "sunflower" && <img className="s4-photo-flower s4-lay-head2" src={src} alt="" draggable={false} />}
    </span>
  );
});

/** Scene 4 — The Interactive Flower Garden (premium) */
export default function Scene4Garden({ progress, update, go }: SceneProps) {
  const flowers = config.flowers;
  const [selected, setSelected] = useState<number | null>(null);
  /* Per-flower lifecycle: idle (bud) → blooming → available (bloomed, card
     closed, tappable) → card open → close returns to available. The card
     NEVER opens by itself: a finished bloom only makes the flower
     available; she opens the message with a deliberate tap. */
  const [blooming, setBlooming] = useState<Set<number>>(new Set());
  const [read, setRead] = useState<Set<number>>(new Set());
  const [spark, setSpark] = useState<{ i: number; n: number } | null>(null);
  const [secretOpen, setSecretOpen] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const [closing, setClosing] = useState(false);
  const closeRef = useRef<number | undefined>(undefined);
  const [bouquetOpen, setBouquetOpen] = useState(false);
  const [bouquetClosing, setBouquetClosing] = useState(false);
  const bouquetCloseRef = useRef<number | undefined>(undefined);
  /* Safety-net timers ONLY: a bloom normally completes via the s4Settle
     animationend, a card close via s4CardOut. These fire just past the CSS
     durations in case an event is ever missed (hidden tab, interrupted
     animation), so a flower can never get stuck mid-bloom. */
  const bloomTimers = useRef<Map<number, number>>(new Map());

  /* Moonless in this scene, as in Scene 2: the shared sky's moon and halo
     fade away while the garden is open and return untouched elsewhere.
     The night keeps its stars and gold motes — no replacement disc. */
  useEffect(() => {
    const page = document.documentElement;
    page.dataset.moon = "off";
    return () => {
      delete page.dataset.moon;
    };
  }, []);

  /* While a message card (or the bouquet) is open, the persistent music
     pill and scene navigation step aside: on narrow phones they would
     otherwise cover the card's close button and lower text. The song
     keeps playing; both return the moment the card closes. */
  useEffect(() => {
    const open = selected !== null || bouquetOpen;
    document.documentElement.classList.toggle("s4-card-open", open);
    return () => {
      document.documentElement.classList.remove("s4-card-open");
    };
  }, [selected, bouquetOpen]);

  useEffect(
    () => () => {
      bloomTimers.current.forEach((t) => window.clearTimeout(t));
      bloomTimers.current.clear();
      if (closeRef.current) window.clearTimeout(closeRef.current);
      if (bouquetCloseRef.current) window.clearTimeout(bouquetCloseRef.current);
    },
    [],
  );

  const opened = new Set(progress.opened);
  const allOpen = flowers.length > 0 && flowers.every((_, i) => opened.has(i));
  const openedCount = flowers.filter((_, i) => opened.has(i)).length;

  useEffect(() => {
    if (selected === null && !bouquetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (bouquetOpen) closeBouquet();
      else closeCard();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, bouquetOpen]);

  /** Idempotent close finalizer — reached by the s4CardOut animationend
      normally, or by the safety timer if that event is ever missed. */
  const finalizeClose = () => {
    if (closeRef.current) {
      window.clearTimeout(closeRef.current);
      closeRef.current = undefined;
    }
    setSelected(null);
    setClosing(false);
  };

  const closeCard = () => {
    if (selected === null || closing) return;
    if (reducedMotion) {
      setSelected(null);
      return;
    }
    setClosing(true);
    closeRef.current = window.setTimeout(finalizeClose, 450);
  };

  const onCardAnimEnd = (e: AnimationEvent) => {
    if (e.animationName === "s4CardOut") finalizeClose();
  };

  const openBouquet = () => {
    if (bouquetCloseRef.current) window.clearTimeout(bouquetCloseRef.current);
    setBouquetClosing(false);
    setBouquetOpen(true);
  };

  const finalizeBouquetClose = () => {
    if (bouquetCloseRef.current) {
      window.clearTimeout(bouquetCloseRef.current);
      bouquetCloseRef.current = undefined;
    }
    setBouquetOpen(false);
    setBouquetClosing(false);
  };

  const closeBouquet = () => {
    if (!bouquetOpen || bouquetClosing) return;
    if (reducedMotion) {
      setBouquetOpen(false);
      return;
    }
    setBouquetClosing(true);
    bouquetCloseRef.current = window.setTimeout(finalizeBouquetClose, 450);
  };

  const onBouquetAnimEnd = (e: AnimationEvent) => {
    if (e.animationName === "s4CardOut") finalizeBouquetClose();
  };

  /** Records that a flower's message has been read at least once, so its
      label can say "again" and its invitation cue can calm down. */
  const markRead = (i: number) => {
    setRead((r) => (r.has(i) ? r : new Set(r).add(i)));
  };

  /** From the bouquet's flower list back into that flower's message card. */
  const openFromBouquet = (i: number) => {
    if (bouquetCloseRef.current) window.clearTimeout(bouquetCloseRef.current);
    setBouquetClosing(false);
    setBouquetOpen(false);
    markRead(i);
    setSelected(i);
  };

  /** Bloom finished (s4Settle animationend, or the safety timer): the
      flower becomes AVAILABLE — bloomed and tappable, card still closed.
      Idempotent, so the event and the timer can race harmlessly. */
  const completeBloom = (i: number) => {
    const t = bloomTimers.current.get(i);
    if (t) {
      window.clearTimeout(t);
      bloomTimers.current.delete(i);
    }
    setBlooming((b) => {
      if (!b.has(i)) return b;
      const n = new Set(b);
      n.delete(i);
      return n;
    });
  };

  const onFlowerAnimEnd = (i: number) => (e: AnimationEvent) => {
    /* s4Settle (2.8s) is the longest bloom layer; its end means the bloom
       has genuinely finished. The other layers' ends bubble up ignored. */
    if (e.animationName === "s4Settle") completeBloom(i);
  };

  /**
   * One deliberate tap per step:
   *  - idle flower      → bloom begins (the card does NOT follow automatically)
   *  - blooming flower  → tap ignored; no accidental opens mid-bloom
   *  - available flower → her tap opens the message card
   * With reduced motion there is no bloom animation to wait for: the flower
   * becomes available at once — and still waits for her tap to open.
   */
  const openFlower = (i: number) => {
    if (selected !== null || bouquetOpen) return;
    if (blooming.has(i)) return;
    setSpark({ i, n: (spark?.n ?? 0) + 1 });
    if (opened.has(i)) {
      markRead(i);
      setSelected(i);
      return;
    }
    update({ opened: [...progress.opened, i] });
    if (reducedMotion) return;
    setBlooming((b) => new Set(b).add(i));
    /* Safety net only — the s4Settle animationend normally completes the
       bloom at 2.8s. If it is ever missed (hidden tab, interrupted
       animation, the all-lit garden retiming the last bloom), this fires
       just past it so the flower is never stuck. */
    bloomTimers.current.set(i, window.setTimeout(() => completeBloom(i), 3100));
  };

  const current = selected !== null ? flowers[selected] : null;
  const selectedKind = selected !== null ? FLOWER_LOGO_KINDS[selected % FLOWER_LOGO_KINDS.length] : null;

  return (
    <>
      <div className="silhouette left" aria-hidden="true"><HedgeLeft /></div>
      <div className="silhouette right" aria-hidden="true"><HedgeRight /></div>

      {/* Scene 2's rose garden, resting at the outer edges of this one */}
      <div className="s4-garden-bg" aria-hidden="true">
        <img className="s4-roses s4-roses-tl" src={clusterUR} alt="" />
        <img className="s4-roses s4-roses-tr" src={clusterUR} alt="" />
        <img className="s4-roses s4-roses-bl" src={clusterBL} alt="" />
        <img className="s4-roses s4-roses-br" src={clusterBL} alt="" />
        <div className="s4-mist" />
      </div>

      <div className={`scene-inner s4 s4-inner${allOpen ? " s4-done" : ""}`} style={{ position: "relative", zIndex: 2 }}>
        <p className="lead fade-in d1">{config.gardenIntro}</p>
        <p className="eyebrow fade-in d2">
          {openedCount} of {flowers.length} opened
        </p>

        <div className={`garden s4-garden fade-in d2${allOpen ? " is-lit is-complete" : ""}`} style={{ paddingBottom: allOpen ? 30 : 84 }}>
          <div className="flower-grid">
            {flowers.map((f, i) => {
              const isOpen = opened.has(i);
              const isBlooming = blooming.has(i);
              const isAvailable = isOpen && !isBlooming;
              const hasRead = read.has(i);
              return (
                <button
                  key={f.category}
                  className={`flower-card${isOpen ? " discovered" : ""}${isBlooming ? " is-blooming" : ""}${isAvailable ? " is-available" : ""}${hasRead ? " is-read" : ""}`}
                  onClick={() => openFlower(i)}
                  onAnimationEnd={onFlowerAnimEnd(i)}
                  aria-label={`${f.category} flower${
                    isBlooming
                      ? ", blooming"
                      : isAvailable
                        ? hasRead
                          ? ", tap to read again"
                          : ", bloomed — tap to read your message"
                        : ", tap to bloom"
                  }`}
                >
                  {!isOpen && <span className="flower-hint" aria-hidden="true" />}
                  <span className="flower-glow-ring" />
                  <span className="flower-stage flower-variant">
                    {isBlooming && <span className="s4-bud-panel s4-bud-panel-fading" aria-hidden="true" />}
                    {isOpen ? (
                      <RealFlower
                        kind={FLOWER_LOGO_KINDS[i % FLOWER_LOGO_KINDS.length]}
                        className={`sway${isBlooming ? " s4-bloom-flower" : ""}`}
                      />
                    ) : (
                      <span className="s4-bud-panel">
                        <span
                          className="s4-bud-logo"
                          style={{ transform: `rotate(${BUD_ROTS[i % 6]}deg) scale(${BUD_SCALES[i % 6]})` }}
                          aria-hidden="true"
                        >
                          <FlowerLogo kind={FLOWER_LOGO_KINDS[i % FLOWER_LOGO_KINDS.length]} />
                        </span>
                        <span className="s4-bud-cap">Tap to open</span>
                      </span>
                    )}
                    {isBlooming && (
                      <span className="s4-bloom-logo" aria-hidden="true">
                        <FlowerLogo kind={FLOWER_LOGO_KINDS[i % FLOWER_LOGO_KINDS.length]} />
                      </span>
                    )}
                    {isBlooming && (
                      <span className="s4-burst" aria-hidden="true">
                        {Array.from({ length: 26 }).map((_, k) => {
                          const a = k * 2.39996;
                          const r = 18 + ((k * 37) % 46);
                          return (
                            <span
                              key={k}
                              className="s4-burst-dot"
                              style={vars({
                                "--bx": `${(Math.cos(a) * r).toFixed(1)}px`,
                                "--by": `${(Math.sin(a) * r * 0.72 - 12).toFixed(1)}px`,
                                "--bs": `${2 + ((k * 13) % 3)}px`,
                                "--bd": `${(k % 7) * 35}ms`,
                              })}
                            />
                          );
                        })}
                      </span>
                    )}
                    {isBlooming && (
                      <span className={`s4-drift s4-drift-${FLOWER_LOGO_KINDS[i % FLOWER_LOGO_KINDS.length]}`} aria-hidden="true">
                        {Array.from({ length: 5 }).map((_, k) => {
                          const a = k * 1.7 + i * 0.8;
                          const r = 34 + ((k * 29) % 30);
                          return (
                            <span
                              key={k}
                              className="s4-drift-petal"
                              style={vars({
                                "--px": `${(Math.cos(a) * r).toFixed(1)}px`,
                                "--py": `${(Math.sin(a) * r * 0.6 - 26).toFixed(1)}px`,
                                "--pr": `${((k * 37) % 70) - 20}deg`,
                                "--pd": `${300 + k * 260}ms`,
                                "--ps": `${9 + ((k * 7) % 6)}px`,
                              })}
                            />
                          );
                        })}
                      </span>
                    )}
                    {spark &&
                      spark.i === i &&
                      Array.from({ length: 10 }).map((_, k) => {
                        const ang = (k / 10) * Math.PI * 2;
                        return (
                          <span
                            key={`${spark.n}-${k}`}
                            className="sparkle"
                            style={vars({
                              "--sx": `${Math.cos(ang) * 70}px`,
                              "--sy": `${Math.sin(ang) * 70}px`,
                            })}
                          />
                        );
                      })}
                  </span>
                  <span className="cat">{f.category}</span>
                  {isOpen && (
                    <span className="state">{isBlooming ? "" : hasRead ? "Tap to read again" : "✦ Tap to read"}</span>
                  )}
                </button>
              );
            })}
          </div>

          {allOpen && !secretOpen && (
            <div className="garden-secret" aria-hidden="false">
              <span className="ring" />
              <span className="ring" style={{ animationDelay: "1.2s" }} />
              <button
                className="btn-secret"
                onClick={() => setSecretOpen(true)}
                aria-label="A glowing celestial seed — tap to discover the last secret"
              >
                <span className="s4-seed-wrap" aria-hidden="true">
                  <CelestialSeed />
                  {Array.from({ length: 8 }).map((_, k) => {
                    const a = k * 2.4 + 0.6;
                    const r = 20 + (k % 3) * 8;
                    return (
                      <span
                        key={k}
                        className="s4-seed-dust"
                        style={vars({
                          "--dx": `${(Math.cos(a) * r).toFixed(1)}px`,
                          "--dy": `${(Math.sin(a) * r * 0.8).toFixed(1)}px`,
                          "--dd": `${(k % 4) * 0.9}s`,
                        })}
                      />
                    );
                  })}
                </span>
              </button>
              <p
                className="muted"
                style={{ marginTop: 10, fontSize: "0.8rem", letterSpacing: "0.2em", textTransform: "uppercase" }}
              >
                {config.gardenSecretPrompt}
              </p>
            </div>
          )}
        </div>

        {allOpen && (
          <div className="s4-complete fade-in d1">
            <p className="s4-complete-msg">{config.gardenComplete}</p>
            {secretOpen && (
              <div className="glass s4-secret-panel">
                <span className="s4-secret-star" aria-hidden="true">
                  <CelestialSeed />
                  {Array.from({ length: 6 }).map((_, k) => {
                    const a = k * 2.7 + 1.1;
                    const r = 24 + (k % 3) * 7;
                    return (
                      <span
                        key={k}
                        className="s4-seed-dust s4-seed-dust-once"
                        style={vars({
                          "--dx": `${(Math.cos(a) * r).toFixed(1)}px`,
                          "--dy": `${(Math.sin(a) * r * 0.8).toFixed(1)}px`,
                          "--dd": `${0.2 + (k % 3) * 0.3}s`,
                        })}
                      />
                    );
                  })}
                </span>
                <p className="eyebrow s4-secret-eyebrow">One last secret</p>
                <div className="s4-secret-text">
                  {SECRET_PARAGRAPHS.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>
              </div>
            )}
            <div className="btn-row fade-in d3 s4-complete-row">
              <button className="btn solid s4-gather-btn" onClick={openBouquet}>
                Gather your bouquet
              </button>
              <button className="btn s4-sky-btn" onClick={() => go(4)}>
                {config.gardenButton}
              </button>
            </div>
            {!secretOpen && (
              <p className="muted s4-complete-hint">
                (The glowing seed holds one last secret — tap it before you go.)
              </p>
            )}
          </div>
        )}
      </div>

      {current && selected !== null && selectedKind && (
        <div className={`overlay s4-overlay${closing ? " is-closing" : ""}`} role="presentation" onClick={closeCard}>
          <div
            className={`message-card${closing ? " is-closing" : ""}`}
            onAnimationEnd={onCardAnimEnd}
            role="dialog"
            aria-modal="true"
            aria-labelledby="flower-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="s4-card-x" onClick={closeCard} aria-label="Close message">
              <span aria-hidden="true">×</span>
            </button>
            <div className="s4-card-scroll">
            <div className="s4-modal-flower" style={{ width: "min(54%, 250px)", aspectRatio: 1, margin: "2px auto 2px" }}>
              <RealFlower kind={selectedKind} className="s4-real-modal" />
            </div>
            <span className="eyebrow">{SECTION_COPY[selectedKind].label}</span>
            <span className="s4-card-title" id="flower-title">
              {SECTION_COPY[selectedKind].title}
            </span>
            <p className="s4-card-scripture">{SECTION_COPY[selectedKind].scripture}</p>
            <div className="hairline" />
            <div className="s4-msg-row">
              <span className="s4-msg-logo" aria-hidden="true">
                <FlowerLogo kind={selectedKind} />
              </span>
              <p className="msg s4-msg-text">{SECTION_COPY[selectedKind].message}</p>
            </div>
            <span className="muted s4-card-footer" style={{ fontSize: "0.62rem", letterSpacing: "0.22em" }}>
              FLOWER {selected + 1} OF {flowers.length}
            </span>
            </div>
          </div>
        </div>
      )}

      {bouquetOpen && (
        <div
          className={`overlay s4-bouquet-overlay${bouquetClosing ? " is-closing" : ""}`}
          role="presentation"
          onClick={closeBouquet}
        >
          <div
            className={`s4-bouquet-card${bouquetClosing ? " is-closing" : ""}`}
            onAnimationEnd={onBouquetAnimEnd}
            role="dialog"
            aria-modal="true"
            aria-labelledby="bouquet-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="s4-card-x" onClick={closeBouquet} aria-label="Close bouquet">
              <span aria-hidden="true">×</span>
            </button>
            <div className="s4-card-scroll s4-bouquet-scroll">
            <div className="s4-bouquet-stage">
              <span className="s4-bouquet-halo" aria-hidden="true" />
              {Array.from({ length: 18 }).map((_, k) => (
                <span
                  key={k}
                  className="s4-bouquet-dust"
                  aria-hidden="true"
                  style={{
                    left: `${(k * 53) % 92 + 4}%`,
                    top: `${(k * 31) % 68 + 10}%`,
                    ...vars({
                      "--s16s": `${2 + (k % 3)}px`,
                      "--s16d": `${(k % 6) * 0.7}s`,
                      "--s16x": `${((k * 37) % 40) - 20}px`,
                    }),
                  }}
                />
              ))}
              <span className="s4-bouquet-final" aria-hidden="true">
                <img src={bouquetImg} alt="" draggable={false} />
              </span>
              {FLOWER_LOGO_KINDS.map((kind) => (
                <span key={kind} className={`s4-bouquet-flower s4-bouquet-${kind}`} data-flower={kind} aria-hidden="true">
                  <img className="s4-bouquet-img" src={REAL_FLOWERS[kind]} alt="" draggable={false} />
                </span>
              ))}
              
            </div>
            <p className="s4-bouquet-eyebrow">Every flower, gathered into one</p>
            <h2 className="s4-bouquet-title" id="bouquet-title">Your Bouquet</h2>
            <div className="hairline s4-bouquet-hairline" />
            <p className="s4-bouquet-message">
              Six flowers, gathered into one — each one carrying something true about you. Your strength has carried you,
              your growth is still unfolding, your faith is quietly holding tomorrow, and your light continues to
              inspire everyone around you. May you keep blooming in every season, rooted in grace and hope, and never
              forgetting how deeply loved you are.
            </p>
            <p className="s4-bouquet-refs">
              Isaiah 40:31 · Philippians 1:6 · Matthew 5:16 · Jeremiah 29:11 · John 14:27 · Psalm 139:14
            </p>
            <div className="s4-bouquet-chips" aria-label="Read each flower again">
              {FLOWER_LOGO_KINDS.map((kind, i) => (
                <button
                  key={kind}
                  className="s4-bouquet-chip"
                  onClick={() => openFromBouquet(i)}
                  aria-label={`Read the ${SECTION_COPY[kind].label} message again`}
                >
                  {SECTION_COPY[kind].label}
                </button>
              ))}
            </div>
            <button className="btn s4-bouquet-return" onClick={closeBouquet}>
              Return to the garden
            </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
