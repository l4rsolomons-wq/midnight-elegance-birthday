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
  name: "[Her Name]",
  birthdayDate: "[Birthday Date, e.g. 14 March]",
  /** Used in the PDF keepsake and as the website title */
  yourName: "[Your Name]",

  /* ---------- Scene 1 ---------- */
  invitationLine1: "Some nights are ordinary.",
  invitationLine2: "Tonight isn't one of them.",
  invitationButton: "Open your invitation",
  invitationAfter:
    "Before you continue, make yourself comfortable. This little world was made especially for you.",

  /* ---------- Scene 2 ---------- */
  heading: "HAPPY BIRTHDAY",
  subheading: "Today, the spotlight belongs to you.",
  birthdayMessage:
    "[Write a personalised birthday message here — a few warm sentences about what she means to you.]",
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
      date: "[Date]",
      alt: "Photograph of [Her Name]",
    },
    {
      src: "",
      caption: "One of those days I'll never forget.",
      date: "[Date]",
      alt: "Photograph of the two of us",
    },
    {
      src: "",
      caption: "A little reminder of the memories we've made.",
      date: "[Date]",
      alt: "Photograph of the two of us",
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
  wishButton: "Continue to your letter",

  /* ---------- Scene 6: Letter ---------- */
  letterTeaser: "Some things are better said through a few written words.",
  letterButton: "Open your letter",
  letterSalutation: "Dear [Her Name],",
  /** Each entry is revealed one line/paragraph at a time */
  letterLines: [
    "[Opening line — a little humour to start, something only the two of you would understand.]",
    "[Paragraph about why her friendship matters to you, in your own honest words.]",
    "[A memory or moment you're grateful for, told simply and sincerely.]",
    "[A light, funny line that will make her laugh out loud.]",
    "[Birthday wishes for the year ahead — health, adventures, and the things she's been hoping for.]",
    "[Closing sentence — thank her for being exactly who she is.]",
  ],
  letterSignature: "[Your Name]",
  letterContinue: "Continue",

  /* ---------- Scene 7: Final surprise ---------- */
  finalMessage: "Some memories deserve to last a little longer. This one is yours to keep.",
  finalPersonalMessage:
    "[A meaningful personal message for the keepsake — one or two lines you want her to keep forever.]",
  /** Favourite photograph used in the artwork and PDF. Path in /public, or "" for placeholder. */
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
  "The Letter",
  "The Keepsake",
];
