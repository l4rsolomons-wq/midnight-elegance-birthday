/**
 * Background preloading for the Scene 3 gallery photographs.
 *
 * The gallery's optimized WebPs start downloading shortly after the app
 * loads — while the visitor is still enjoying the opening scenes — so
 * entering Scene 3 feels instant. Preloading is deliberately gentle:
 *
 * - it waits for browser idle time (`requestIdleCallback`, with a timeout
 *   fallback) so the Scene 1 envelope animation and first paint are never
 *   delayed;
 * - it keeps at most a few images in flight at once, in chronological
 *   order (the first photographs — the ones seen first — go first);
 * - every request is low priority and decodes asynchronously;
 * - it pauses while the tab is hidden and stays off entirely when the
 *   visitor's browser reports Data Saver mode.
 *
 * Images are fetched through plain `Image` loads of the exact URLs the
 * gallery and lightbox use, so everything lands in the HTTP cache and is
 * reused with no duplicate downloads when Scene 3 opens.
 */

const started = new Set<string>();
let scheduled = false;

/** Small enough to stay invisible beside the opening animation. */
const CONCURRENCY = 3;
/** Start no later than this even if the browser never reports idle. */
const IDLE_TIMEOUT_MS = 5000;

type IdleWindow = Window & {
  requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
};

function loadImage(url: string, done: () => void): void {
  const img = new Image() as HTMLImageElement & { fetchPriority?: "low" | "high" | "auto" };
  img.decoding = "async";
  try {
    img.fetchPriority = "low";
  } catch {
    /* Older browsers without fetchPriority: a plain low-key load is fine. */
  }
  img.onload = done;
  img.onerror = done;
  img.src = url;
}

/** Queue the given image URLs for background loading, in order. Safe to call repeatedly. */
export function preloadGalleryImages(srcs: string[]): void {
  if (scheduled) return;
  const queue = srcs.filter((s) => typeof s === "string" && s.length > 0 && !started.has(s));
  if (queue.length === 0) return;
  scheduled = true;

  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return;

  let index = 0;
  let inFlight = 0;

  const pump = () => {
    if (document.hidden) {
      window.setTimeout(pump, 2000);
      return;
    }
    while (inFlight < CONCURRENCY && index < queue.length) {
      const url = queue[index++];
      if (started.has(url)) continue;
      started.add(url);
      inFlight++;
      loadImage(url, () => {
        inFlight--;
        pump();
      });
    }
  };

  const kickOff = () => pump();
  const idle = (window as IdleWindow).requestIdleCallback;
  if (typeof idle === "function") {
    idle(kickOff, { timeout: IDLE_TIMEOUT_MS });
  } else {
    window.setTimeout(kickOff, 1500);
  }
}
