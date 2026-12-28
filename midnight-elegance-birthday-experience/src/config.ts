/*
 * ============================================================
 *  PERSONAL CONTENT CONFIGURATION
 *  Edit everything in this file to personalise the experience.
 *  Anything wrapped in [square brackets] is a placeholder that
 *  should be replaced with real content.
 * ============================================================
 */

import mem01 from "./assets/memories-webp/IMG_20211118_105558.webp";
import mem02 from "./assets/memories-webp/IMG_20211209_135108.webp";
import mem03 from "./assets/memories-webp/IMG_20220126_095759.webp";
import mem04 from "./assets/memories-webp/IMG_20220221_151032.webp";
import mem05 from "./assets/memories-webp/IMG_20220311_134002.webp";
import mem06 from "./assets/memories-webp/IMG_20220328_152643.webp";
import mem07 from "./assets/memories-webp/IMG_20220404_080801.webp";
import mem08 from "./assets/memories-webp/2022-04-20-15-50-51-936.webp";
import mem09 from "./assets/memories-webp/2022-04-22-14-01-56-042.webp";
import mem10 from "./assets/memories-webp/2022-05-27-08-38-38-609.webp";
import mem11 from "./assets/memories-webp/2022-05-31-12-47-39-908.webp";
import mem12 from "./assets/memories-webp/IMG_20220906_142313.webp";
import mem13 from "./assets/memories-webp/IMG_20220908_154830.webp";
import mem14 from "./assets/memories-webp/2022-12-01-10-36-05-723.webp";
import mem15 from "./assets/memories-webp/2022-12-01-10-40-20-404.webp";
import mem16 from "./assets/memories-webp/2022-12-01-10-42-02-600.webp";
import mem17 from "./assets/memories-webp/IMG_20230113_090036.webp";
import mem18 from "./assets/memories-webp/IMG_20230113_090047.webp";
import mem19 from "./assets/memories-webp/IMG_20230315_093649.webp";
import mem20 from "./assets/memories-webp/2023-05-04-16-02-46-005.webp";
import mem21 from "./assets/memories-webp/2023-05-12-15-36-25-453.webp";
import mem22 from "./assets/memories-webp/IMG_20240526_200728.webp";
import mem23 from "./assets/memories-webp/IMG-20241201-WA0008.webp";
import mem24 from "./assets/memories-webp/IMG_20241213_165505.webp";
import mem25 from "./assets/memories-webp/IMG-20250227-WA0015.webp";
import mem26 from "./assets/memories-webp/IMG-20250503-WA0009.webp";
import mem27 from "./assets/memories-webp/IMG_20250712_110922.webp";
import mem28 from "./assets/memories-webp/IMG-20250726-WA0003.webp";
import mem29 from "./assets/memories-webp/IMG_20250803_153307.webp";
import mem30 from "./assets/memories-webp/IMG_20251102_152647.webp";
import mem31 from "./assets/memories-webp/IMG-20251228-WA0011.webp";
import mem32 from "./assets/memories-webp/IMG-20261115-WA0000.webp";
import mem33 from "./assets/memories-webp/IMG-20261115-WA0001.webp";
import mem34 from "./assets/memories-webp/IMG-20261115-WA0002.webp";
import mem35 from "./assets/memories-webp/IMG-20261115-WA0004.webp";
import mem36 from "./assets/memories-webp/IMG-20261225-WA0013.webp";

/** The 36 uploaded memory photographs, in chronological order by filename date.
    The order is part of the experience and must not change. Each photograph
    is paired with its original uploaded filename so its caption is resolved
    by filename (CAPTION_BY_FILENAME below), never by array position. */
const MEMORY_PHOTOS = [
  { file: "IMG_20211118_105558.jpg", src: mem01 },
  { file: "IMG_20211209_135108.jpg", src: mem02 },
  { file: "IMG_20220126_095759.jpg", src: mem03 },
  { file: "IMG_20220221_151032.jpg", src: mem04 },
  { file: "IMG_20220311_134002.jpg", src: mem05 },
  { file: "IMG_20220328_152643.jpg", src: mem06 },
  { file: "IMG_20220404_080801.jpg", src: mem07 },
  { file: "2022-04-20-15-50-51-936.jpg", src: mem08 },
  { file: "2022-04-22-14-01-56-042.jpg", src: mem09 },
  { file: "2022-05-27-08-38-38-609.jpg", src: mem10 },
  { file: "2022-05-31-12-47-39-908.jpg", src: mem11 },
  { file: "IMG_20220906_142313.jpg", src: mem12 },
  { file: "IMG_20220908_154830.jpg", src: mem13 },
  { file: "2022-12-01-10-36-05-723.jpg", src: mem14 },
  { file: "2022-12-01-10-40-20-404.jpg", src: mem15 },
  { file: "2022-12-01-10-42-02-600.jpg", src: mem16 },
  { file: "IMG_20230113_090036.jpg", src: mem17 },
  { file: "IMG_20230113_090047.jpg", src: mem18 },
  { file: "IMG_20230315_093649.jpg", src: mem19 },
  { file: "2023-05-04-16-02-46-005.jpg", src: mem20 },
  { file: "2023-05-12-15-36-25-453.jpg", src: mem21 },
  { file: "IMG_20240526_200728.jpg", src: mem22 },
  { file: "IMG-20241201-WA0008.jpg", src: mem23 },
  { file: "IMG_20241213_165505.jpg", src: mem24 },
  { file: "IMG-20250227-WA0015.jpg", src: mem25 },
  { file: "IMG-20250503-WA0009.jpg", src: mem26 },
  { file: "IMG_20250712_110922.jpg", src: mem27 },
  { file: "IMG-20250726-WA0003.jpg", src: mem28 },
  { file: "IMG_20250803_153307.jpg", src: mem29 },
  { file: "IMG_20251102_152647.jpg", src: mem30 },
  { file: "IMG-20251228-WA0011.jpg", src: mem31 },
  { file: "IMG-20261115-WA0000.jpg", src: mem32 },
  { file: "IMG-20261115-WA0001.jpg", src: mem33 },
  { file: "IMG-20261115-WA0002.jpg", src: mem34 },
  { file: "IMG-20261115-WA0004.jpg", src: mem35 },
  { file: "IMG-20261225-WA0013.jpg", src: mem36 },
];

/**
 * Image-specific captions, keyed by the exact original filename.
 * Each caption belongs to its photograph wherever it sits in the
 * chronological gallery order above.
 */
const CAPTION_BY_FILENAME: Record<string, string> = {
  "2022-04-20-15-50-51-936.jpg": "A beautiful soul, captured in her own light.",
  "2022-04-22-14-01-56-042.jpg": "A little laughter, a little closeness, and a lovely memory.",
  "2022-05-27-08-38-38-609.jpg": "Her smile has a way of brightening everything.",
  "2022-05-31-12-47-39-908.jpg": "Grace, confidence, and a beauty all her own.",
  "2022-12-01-10-36-05-723.jpg": "Standing tall, shining beautifully.",
  "2022-12-01-10-40-20-404.jpg": "A moment of beauty, just as she is.",
  "2022-12-01-10-42-02-600.jpg": "That effortless smile I could never forget.",
  "2023-05-04-16-02-46-005.jpg": "A little journey made sweeter by good company.",
  "2023-05-12-15-36-25-453.jpg": "Her own kind of beautiful, in every season.",
  "IMG_20211118_105558.jpg": "A face full of personality and a heart worth celebrating.",
  "IMG_20211209_135108.jpg": "Two smiles, one lovely memory.",
  "IMG_20220126_095759.jpg": "A quiet moment, wrapped in elegance.",
  "IMG_20220221_151032.jpg": "A little colour, a little charm, and all her own magic.",
  "IMG_20220311_134002.jpg": "Some memories are even sweeter when shared.",
  "IMG_20220328_152643.jpg": "Strength and grace, beautifully intertwined.",
  "IMG_20220404_080801.jpg": "Finding beauty in the little moments along the way.",
  "IMG_20220906_142313.jpg": "An ordinary moment that deserves to be remembered.",
  "IMG_20220908_154830.jpg": "Standing strong, carrying her own light.",
  "IMG_20230113_090036.jpg": "Sunshine, a smile, and a moment to treasure.",
  "IMG_20230113_090047.jpg": "A beautiful day made memorable by her presence.",
  "IMG_20230315_093649.jpg": "The little details that make her uniquely her.",
  "IMG_20240526_200728.jpg": "A playful moment that became a memory.",
  "IMG_20241213_165505.jpg": "A celebration filled with colour and joy.",
  "IMG_20250712_110922.jpg": "A smile that feels like a warm embrace.",
  "IMG_20250803_153307.jpg": "A peaceful little moment with a feathered friend.",
  "IMG_20251102_152647.jpg": "Even the quiet moments have their own sweetness.",
  "IMG-20241201-WA0008.jpg": "A lovely moment outdoors, surrounded by nature.",
  "IMG-20250227-WA0015.jpg": "Radiant, confident, and wonderfully herself.",
  "IMG-20250503-WA0009.jpg": "A portrait of beauty, strength, and grace.",
  "IMG-20250726-WA0003.jpg": "A memory made sweeter by being together.",
  "IMG-20251228-WA0011.jpg": "A little sunshine, a little elegance, a lot of beauty.",
  "IMG-20261115-WA0000.jpg": "A gentle smile that speaks volumes.",
  "IMG-20261115-WA0001.jpg": "Beautiful in her own way, every single day.",
  "IMG-20261115-WA0002.jpg": "A soft smile and a moment worth keeping.",
  "IMG-20261115-WA0004.jpg": "Quiet elegance, captured in a single frame.",
  "IMG-20261225-WA0013.jpg": "A beautiful soul, with so many more memories ahead.",
};

export type FlowerCategory =
  | "APPRECIATION"
  | "LAUGHTER"
  | "MEMORIES"
  | "DREAMS"
  | "REMINDERS"
  | "SURPRISE";

export interface GalleryPhoto {
  /** Imported image URL (from src/assets/memories). Empty shows a placeholder card. */
  src: string;
  /** Original uploaded filename — the key its caption is looked up by */
  file?: string;
  caption: string;
  date?: string;
  /** Optional alt text for accessibility */
  alt?: string;
}

export interface FlowerMessage {
  category: FlowerCategory;
  /** Short prompt shown on the card before opening */
  prompt: string;
  /** The hidden message revealed when the flower is opened */
  message: string;
}

export const config = {
  /* ---------- Who & when ---------- */
  name: "Vinny",
  birthdayDate: "29 December",
  /** Used in the PDF keepsake and as the website title */
  yourName: "[Your Name]",

  /* ---------- Scene 1 ---------- */
  invitationLine1: "The stars have a little something special in store.",
  invitationLine2: "Today, we celebrate you.",
  /** Printed on the card inside the envelope, above and below her name */
  invitationCardLine: "A little world of love, made just for you.",
  invitationAfter:
    "Take your time. There is something special waiting in every moment.",

  /* ---------- Scene 2 ---------- */
  heading: "Happy Birthday, Vinny",
  subheading: "Today, the spotlight belongs to you.",
  birthdayMessage: "Happy Birthday, Vinny.\n\nToday is a little reminder of how special you are and how grateful I am to have you in my life. Some people make ordinary moments feel memorable, and you are one of those people. I'm grateful for the laughter, the memories we've shared, and all the little moments that have made our relationship more meaningful.\n\nI hope this new chapter of your life brings you the happiness you deserve, beautiful memories you will cherish, dreams that come true, and countless reasons to smile. I hope you never forget how valued you are, how much you have to offer, and how deserving you are of all the good things life has waiting for you.\n\nNo matter where life takes us, I hope there will always be more memories to make, more laughter to share, and more moments worth looking back on.\n\nToday, I hope you feel celebrated, appreciated, and genuinely happy.\n\nYou deserve a beautiful birthday and an even more beautiful year ahead.\n\nHappy Birthday, my Vinny.",
  revealButton: "Let's make some memories",

  /* ---------- Scene 3: Memory gallery ---------- */
  galleryIntro: "A few photographs, kept like pressed flowers.",
  /**
   * Photos of her, and of the two of you together (src/assets/memories/,
   * imported above as MEMORY_PHOTOS in chronological order).
   * Each caption is resolved by the photograph's original filename
   * (CAPTION_BY_FILENAME), so a caption always stays with its image.
   * Leave `src` empty to show a placeholder card (you can also upload in the app).
   */
  gallery: MEMORY_PHOTOS.map((photo) => ({
    src: photo.src,
    file: photo.file,
    caption: CAPTION_BY_FILENAME[photo.file] ?? "",
  })) as GalleryPhoto[],
  galleryAfter: "Photographs capture moments. Memories keep them alive.",
  galleryButton: "Discover what's next",

  /* ---------- Scene 4: Flower garden (six hidden messages) ---------- */
  gardenIntro: "Six flowers. Six little things I wanted you to know.",
  gardenComplete:
    "Every flower has opened. Thank you for finding each one of them — the garden is yours now.",
  /** A final, hidden message revealed in the garden after the last flower opens. */
  gardenSecret:
    "[A short, secret message just for her — something that didn't fit in a single flower.]",
  gardenSecretPrompt: "There is one more thing, glowing in the middle of the garden…",
  gardenButton: "Look up at the sky",
  flowers: [
    {
      category: "APPRECIATION",
      prompt: "Something I genuinely appreciate about you.",
      message: "[Write something you genuinely appreciate about her.]",
    },
    {
      category: "LAUGHTER",
      prompt: "The thing that always makes us laugh.",
      message: "[Write a funny thought, inside joke, or moment that always makes you both laugh.]",
    },
    {
      category: "MEMORIES",
      prompt: "A memory we share.",
      message: "[Write a meaningful memory you shared together.]",
    },
    {
      category: "DREAMS",
      prompt: "A wish for your future.",
      message: "[Write a birthday wish for her future.]",
    },
    {
      category: "REMINDERS",
      prompt: "Something you should always remember.",
      message: "[Write something she should always remember about herself.]",
    },
    {
      category: "SURPRISE",
      prompt: "An unexpected little note.",
      message: "[Write an unexpected personal message.]",
    },
  ] as FlowerMessage[],

  /* ---------- Scene 5: Wish under the stars ---------- */
  wishInstruction: "Before we go any further, there's one thing I want you to do.",
  wishPrompt: "Close your eyes for a moment. Think of something you've always wished for.",
  wishMessage:
    "May this new chapter bring you closer to everything your heart wishes for.",

  /* ---------- Scene 6: Final keepsake ---------- */
  finalMessage: "Some memories deserve to last a little longer. This one is yours to keep.",
  finalPersonalMessage:
    "[A meaningful personal message for the keepsake — one or two lines you want her to keep forever.]",
  /** Favourite photograph used in the artwork and PDF. Path in /public, or "" to use the rose artwork instead. */
  favouritePhoto: "",
  keepButton: "Keep This Memory",
  restartButton: "Experience It Again",

  /* ---------- Music ----------
   * The birthday soundtrack (public/audio/). BASE_URL keeps the path
   * correct under the GitHub Pages project subpath. Playback starts
   * with the wax-seal click in Scene 1 (see useMusic).
   */
  musicSrc: `${import.meta.env.BASE_URL}audio/bruno_mars_risk_it_all_high_quality_instrumental_mp3_10933.mp3`,
  musicTitle: "Risk It All",
  musicArtist: "Bruno Mars (Instrumental)",
  /** Optional album artwork path in /public. Leave "" for the placeholder artwork. */
  musicArtwork: "",
};

export const SCENE_TITLES = [
  "The Invitation",
  "The Reveal",
  "Memories",
  "The Garden",
  "The Wish",
  "The Keepsake",
];
