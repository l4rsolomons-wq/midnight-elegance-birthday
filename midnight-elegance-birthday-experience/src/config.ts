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

/** The 36 uploaded memory photographs, in chronological order by filename date. */
const MEMORY_PHOTOS = [
  mem01,
  mem02,
  mem03,
  mem04,
  mem05,
  mem06,
  mem07,
  mem08,
  mem09,
  mem10,
  mem11,
  mem12,
  mem13,
  mem14,
  mem15,
  mem16,
  mem17,
  mem18,
  mem19,
  mem20,
  mem21,
  mem22,
  mem23,
  mem24,
  mem25,
  mem26,
  mem27,
  mem28,
  mem29,
  mem30,
  mem31,
  mem32,
  mem33,
  mem34,
  mem35,
  mem36,
];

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
   * Leave `src` empty to show a placeholder card (you can also upload in the app).
   */
  gallery: [
    {
      src: MEMORY_PHOTOS[0],
      caption: "A moment worth remembering.",
    },
    {
      src: MEMORY_PHOTOS[1],
      caption: "One of those days I'll never forget.",
    },
    {
      src: MEMORY_PHOTOS[2],
      caption: "A little reminder of the memories we've made.",
    },
    {
      src: MEMORY_PHOTOS[3],
      caption: "Kept safe, like a pressed flower.",
    },
    {
      src: MEMORY_PHOTOS[4],
      caption: "A day that still makes me smile.",
    },
    {
      src: MEMORY_PHOTOS[5],
      caption: "Laughter, light, and you.",
    },
    {
      src: MEMORY_PHOTOS[6],
      caption: "One for the heart to keep.",
    },
    {
      src: MEMORY_PHOTOS[7],
      caption: "A golden hour, held a little longer.",
    },
    {
      src: MEMORY_PHOTOS[8],
      caption: "Here — and worth remembering.",
    },
    {
      src: MEMORY_PHOTOS[9],
      caption: "A moment worth remembering.",
    },
    {
      src: MEMORY_PHOTOS[10],
      caption: "One of those days I'll never forget.",
    },
    {
      src: MEMORY_PHOTOS[11],
      caption: "A little reminder of the memories we've made.",
    },
    {
      src: MEMORY_PHOTOS[12],
      caption: "Kept safe, like a pressed flower.",
    },
    {
      src: MEMORY_PHOTOS[13],
      caption: "A day that still makes me smile.",
    },
    {
      src: MEMORY_PHOTOS[14],
      caption: "Laughter, light, and you.",
    },
    {
      src: MEMORY_PHOTOS[15],
      caption: "One for the heart to keep.",
    },
    {
      src: MEMORY_PHOTOS[16],
      caption: "A golden hour, held a little longer.",
    },
    {
      src: MEMORY_PHOTOS[17],
      caption: "Here — and worth remembering.",
    },
    {
      src: MEMORY_PHOTOS[18],
      caption: "A moment worth remembering.",
    },
    {
      src: MEMORY_PHOTOS[19],
      caption: "One of those days I'll never forget.",
    },
    {
      src: MEMORY_PHOTOS[20],
      caption: "A little reminder of the memories we've made.",
    },
    {
      src: MEMORY_PHOTOS[21],
      caption: "Kept safe, like a pressed flower.",
    },
    {
      src: MEMORY_PHOTOS[22],
      caption: "A day that still makes me smile.",
    },
    {
      src: MEMORY_PHOTOS[23],
      caption: "Laughter, light, and you.",
    },
    {
      src: MEMORY_PHOTOS[24],
      caption: "One for the heart to keep.",
    },
    {
      src: MEMORY_PHOTOS[25],
      caption: "A golden hour, held a little longer.",
    },
    {
      src: MEMORY_PHOTOS[26],
      caption: "Here — and worth remembering.",
    },
    {
      src: MEMORY_PHOTOS[27],
      caption: "A moment worth remembering.",
    },
    {
      src: MEMORY_PHOTOS[28],
      caption: "One of those days I'll never forget.",
    },
    {
      src: MEMORY_PHOTOS[29],
      caption: "A little reminder of the memories we've made.",
    },
    {
      src: MEMORY_PHOTOS[30],
      caption: "Kept safe, like a pressed flower.",
    },
    {
      src: MEMORY_PHOTOS[31],
      caption: "A day that still makes me smile.",
    },
    {
      src: MEMORY_PHOTOS[32],
      caption: "Laughter, light, and you.",
    },
    {
      src: MEMORY_PHOTOS[33],
      caption: "One for the heart to keep.",
    },
    {
      src: MEMORY_PHOTOS[34],
      caption: "A golden hour, held a little longer.",
    },
    {
      src: MEMORY_PHOTOS[35],
      caption: "Here — and worth remembering.",
    },
  ] as GalleryPhoto[],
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
