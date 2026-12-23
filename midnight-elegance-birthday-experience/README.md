# A Night Written in Flowers

A personalised, midnight-themed birthday experience with seven scenes, an interactive flower garden,
a Polaroid memory gallery, a star wish, a letter and a downloadable A4 PDF keepsake.

## Personalising the experience

Everything personal lives in **`src/config.ts`**. Anything in `[square brackets]` is a placeholder.

| What | Where |
| --- | --- |
| Her name, birthday date, your name | `name`, `birthdayDate`, `yourName` |
| Introduction, birthday message, greeting | `invitationLine1/2`, `birthdayMessage`, `heading` |
| Gallery photos and captions | `gallery` (`src`, `caption`, `date`) |
| Six hidden flower messages | `flowers` (`category`, `prompt`, `message`) |
| Star wish message | `wishMessage` |
| Birthday letter | `letterSalutation`, `letterLines`, `letterSignature` |
| Final message and favourite photo | `finalMessage`, `finalPersonalMessage`, `favouritePhoto` |
| Music | `musicSrc`, `musicTitle`, `musicArtist`, `musicArtwork` |

## Adding photographs

1. Copy your images into `public/photos/` (JPG or PNG; around 1200px on the long side keeps it fast).
2. Set the `src` in `config.ts`, e.g. `src: "/photos/01.jpg"`.
3. Photos can also be replaced directly in the app with the **Replace photo** button.

## Adding the music

1. Copy your song into `public/music/`, e.g. `public/music/favourite-song.mp3`.
2. Set `musicSrc: "/music/favourite-song.mp3"` and fill in `musicTitle` and `musicArtist`.
3. Music only starts after she taps a play button (browsers require a user gesture).

## Development and deployment

```bash
npm install
npm run dev      # local preview
npm run build    # produces dist/index.html (single file)
```

Deploy the `dist/` folder to any static host (Netlify, Vercel, GitHub Pages) to get a shareable URL.

## Notes

- Progress (scene, opened flowers, star wish, letter, caption edits) is saved in the browser.
  "Experience it again" clears it.
- The keepsake PDF is generated entirely in the browser, with no external services.
- Reduced-motion preferences are respected.
