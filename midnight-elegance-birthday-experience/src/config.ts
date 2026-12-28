/*
 * ============================================================
 *  PERSONAL CONTENT CONFIGURATION
 *  Edit everything in this file to personalise the experience.
 *  Anything wrapped in [square brackets] is a placeholder that
 *  should be replaced with real content.
 * ============================================================
 */

export type FlowerCategory =
  | "APPRECIATION"
  | "LAUGHTER"
  | "MEMORIES"
  | "DREAMS"
  | "REMINDERS"
  | "SURPRISE";

export interface GalleryPhoto {
  /** Path inside /public, e.g. "/photos/01.jpg". Leave "" to show a placeholder card. */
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
  heading: "HAPPY BIRTHDAY",
  subheading: "Today, the spotlight belongs to you.",
  birthdayMessage: "Happy Birthday, Vinny.\n\nToday is a little reminder of how special you are and how grateful I am to have you in my life. Some people make ordinary moments feel memorable, and you are one of those people. I'm grateful for the laughter, the memories we've shared, and all the little moments that have made our relationship more meaningful.\n\nI hope this new chapter of your life brings you the happiness you deserve, beautiful memories you will cherish, dreams that come true, and countless reasons to smile. I hope you never forget how valued you are, how much you have to offer, and how deserving you are of all the good things life has waiting for you.\n\nNo matter where life takes us, I hope there will always be more memories to make, more laughter to share, and more moments worth looking back on.\n\nToday, I hope you feel celebrated, appreciated, and genuinely happy.\n\nYou deserve a beautiful birthday and an even more beautiful year ahead.\n\nHappy Birthday, my Vinny.",
  revealButton: "Let's make some memories",

  /* ---------- Scene 3: Memory gallery ---------- */
  galleryIntro: "A few photographs, kept like pressed flowers.",
  /**
   * Photos of her, and of the two of you together.
   * Put image files in /public/photos/ and set `src`.
   * Leave `src` empty to show a placeholder card (you can also upload in the app).
   */
  gallery: [
    {
      src: "",
      caption: "A moment worth remembering.",
    },
    {
      src: "",
      caption: "One of those days I'll never forget.",
    },
    {
      src: "",
      caption: "A little reminder of the memories we've made.",
    },
    {
      src: "",
      caption: "Kept safe, like a pressed flower.",
    },
    {
      src: "",
      caption: "A day that still makes me smile.",
    },
    {
      src: "",
      caption: "Laughter, light, and you.",
    },
    {
      src: "",
      caption: "One for the heart to keep.",
    },
    {
      src: "",
      caption: "A golden hour, held a little longer.",
    },
    {
      src: "",
      caption: "Here — and worth remembering.",
    },
    {
      src: "",
      caption: "A moment worth remembering.",
    },
    {
      src: "",
      caption: "One of those days I'll never forget.",
    },
    {
      src: "",
      caption: "A little reminder of the memories we've made.",
    },
    {
      src: "",
      caption: "Kept safe, like a pressed flower.",
    },
    {
      src: "",
      caption: "A day that still makes me smile.",
    },
    {
      src: "",
      caption: "Laughter, light, and you.",
    },
    {
      src: "",
      caption: "One for the heart to keep.",
    },
    {
      src: "",
      caption: "A golden hour, held a little longer.",
    },
    {
      src: "",
      caption: "Here — and worth remembering.",
    },
    {
      src: "",
      caption: "A moment worth remembering.",
    },
    {
      src: "",
      caption: "One of those days I'll never forget.",
    },
    {
      src: "",
      caption: "A little reminder of the memories we've made.",
    },
    {
      src: "",
      caption: "Kept safe, like a pressed flower.",
    },
    {
      src: "",
      caption: "A day that still makes me smile.",
    },
    {
      src: "",
      caption: "Laughter, light, and you.",
    },
    {
      src: "",
      caption: "One for the heart to keep.",
    },
    {
      src: "",
      caption: "A golden hour, held a little longer.",
    },
    {
      src: "",
      caption: "Here — and worth remembering.",
    },
    {
      src: "",
      caption: "A moment worth remembering.",
    },
    {
      src: "",
      caption: "One of those days I'll never forget.",
    },
    {
      src: "",
      caption: "A little reminder of the memories we've made.",
    },
    {
      src: "",
      caption: "Kept safe, like a pressed flower.",
    },
    {
      src: "",
      caption: "A day that still makes me smile.",
    },
    {
      src: "",
      caption: "Laughter, light, and you.",
    },
    {
      src: "",
      caption: "One for the heart to keep.",
    },
    {
      src: "",
      caption: "A golden hour, held a little longer.",
    },
    {
      src: "",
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
  keepButton: "Keep this memory",
  restartButton: "Experience it again",

  /* ---------- Music ----------
   * Place your audio file in /public/music/ and set `musicSrc`,
   * e.g. "/music/favourite-song.mp3". Leave "" and no audio will play.
   */
  musicSrc: "",
  musicTitle: "[Favourite song title]",
  musicArtist: "[Artist name]",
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
