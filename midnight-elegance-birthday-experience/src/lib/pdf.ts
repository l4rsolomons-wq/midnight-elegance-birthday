/*
 * Dependency-free A4 PDF generator for the birthday keepsake.
 * Produces a vector PDF matching the midnight-elegance visual identity:
 * deep navy background, gold double-border, burgundy roses, a framed photo,
 * elegant serifs and a handwritten-style italic personal message.
 */

import roseArtUrl from "../assets/scene4/rose.jpg";

export interface KeepsakeData {
  name: string;
  date: string;
  greeting: string;
  message: string;
  finalLine: string;
  signature: string;
  /** Optional photo URL (same-origin or blob:) */
  photoUrl?: string;
  /** Optional full-card artwork URL; when it loads, the PDF is that card, contain-fitted on midnight navy */
  cardImageUrl?: string;
}

const PAGE_W = 595;
const PAGE_H = 842;

/** Average character-width factor per font (relative to font size) for centred text */
const WIDTH_FACTOR = {
  F1: 0.48, // Times-Roman (headings)
  F2: 0.52, // Helvetica (eyebrows, caps)
  F3: 0.44, // Times-Italic (handwritten)
} as const;

type FontKey = keyof typeof WIDTH_FACTOR;

/** Converts text to safe WinAnsi-compatible ASCII and escapes PDF specials */
function clean(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2014|\u2013/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

/**
 * Greedy word-wrap that breaks text into lines that fit `maxWidth` points.
 * Uses average character widths per font (good enough for centred short prose).
 */
function wrap(text: string, maxWidth: number, size: number, font: FontKey): string[] {
  const factor = WIDTH_FACTOR[font];
  const maxChars = Math.max(10, Math.floor(maxWidth / (size * factor)));
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    // Forced break for very long words
    if (w.length > maxChars) {
      let remaining = w;
      while (remaining.length > maxChars) {
        if (line) {
          lines.push(line);
          line = "";
        }
        lines.push(remaining.slice(0, maxChars - 1) + "-");
        remaining = remaining.slice(maxChars - 1);
      }
      line = remaining;
      continue;
    }
    const candidate = line ? line + " " + w : w;
    if (candidate.length <= maxChars) {
      line = candidate;
    } else {
      if (line) lines.push(line);
      line = w;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function textCentred(content: string, y: number, size: number, font: FontKey, rgb: [number, number, number]): string {
  const cx = PAGE_W / 2;
  const w = content.length * size * WIDTH_FACTOR[font];
  const x = cx - w / 2;
  return `BT /${font} ${size} Tf ${rgb.join(" ")} rg ${x.toFixed(1)} ${y.toFixed(1)} Td (${clean(content)}) Tj ET\n`;
}

function setFont(font: FontKey, size: number, rgb: [number, number, number]): string {
  return `/${font} ${size} Tf ${rgb.join(" ")} rg\n`;
}

/* textLeft kept intentionally minimal; currently unused but retained for future additions */

function circle(cx: number, cy: number, r: number): string {
  return ellipse(cx, cy, r, r);
}

function ellipse(cx: number, cy: number, rx: number, ry: number): string {
  const kx = 0.5523 * rx;
  const ky = 0.5523 * ry;
  return (
    `${(cx + rx).toFixed(2)} ${cy.toFixed(2)} m ` +
    `${(cx + rx).toFixed(2)} ${(cy + ky).toFixed(2)} ${(cx + kx).toFixed(2)} ${(cy + ry).toFixed(2)} ${cx.toFixed(2)} ${(cy + ry).toFixed(2)} c ` +
    `${(cx - kx).toFixed(2)} ${(cy + ry).toFixed(2)} ${(cx - rx).toFixed(2)} ${(cy + ky).toFixed(2)} ${(cx - rx).toFixed(2)} ${cy.toFixed(2)} c ` +
    `${(cx - rx).toFixed(2)} ${(cy - ky).toFixed(2)} ${(cx - kx).toFixed(2)} ${(cy - ry).toFixed(2)} ${cx.toFixed(2)} ${(cy - ry).toFixed(2)} c ` +
    `${(cx + kx).toFixed(2)} ${(cy - ry).toFixed(2)} ${(cx + rx).toFixed(2)} ${(cy - ky).toFixed(2)} ${(cx + rx).toFixed(2)} ${cy.toFixed(2)} c h`
  );
}

/** Rectangle path helper */
function rect(x: number, y: number, w: number, h: number): string {
  return `${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re`;
}

/** Small rotated-square (diamond) ornament path */
function diamond(cx: number, cy: number, r: number): string {
  return `${cx.toFixed(2)} ${(cy + r).toFixed(2)} m ${(cx + r).toFixed(2)} ${cy.toFixed(2)} l ${cx.toFixed(2)} ${(cy - r).toFixed(2)} l ${(cx - r).toFixed(2)} ${cy.toFixed(2)} l h`;
}

/** Seeded RNG for a stable star field */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** Decoded JPEG payload ready to embed as a PDF image XObject */
type LoadedPhoto = { bytes: Uint8Array; w: number; h: number };

/** Load an image and re-encode it as a JPEG (works for any web format) */
async function photoToJpeg(url: string): Promise<LoadedPhoto | null> {
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = "anonymous";
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Photo failed to load"));
      el.src = url;
    });
    const maxSide = 1200;
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#0b1020";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    const base64 = dataUrl.split(",")[1];
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return { bytes, w, h };
  } catch {
    return null;
  }
}

/** Assemble content stream + optional image XObject into a one-page PDF blob */
function assemblePdf(content: string, photo: LoadedPhoto | null): Blob {
  const contentBytes = new TextEncoder().encode(content);

  // ---- Assemble PDF ----
  const enc = new TextEncoder();
  const chunks: Uint8Array[] = [];
  let offset = 0;
  const offsets: number[] = [];
  const push = (part: string | Uint8Array) => {
    const b = typeof part === "string" ? enc.encode(part) : part;
    chunks.push(b);
    offset += b.length;
  };
  const obj = (n: number, body: string | Uint8Array, streamHead?: string) => {
    offsets[n] = offset;
    push(`${n} 0 obj\n`);
    if (streamHead !== undefined) {
      push(`<< ${streamHead} >>\nstream\n`);
      push(body);
      push("\nendstream");
    } else {
      push(body);
    }
    push("\nendobj\n");
  };

  push("%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n");

  const hasPhoto = !!photo;
  const xobj = hasPhoto ? " /XObject << /Im1 8 0 R >>" : "";
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  obj(
    3,
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 5 0 R /F2 6 0 R /F3 7 0 R >>${xobj} >> /Contents 4 0 R >>`
  );
  obj(4, contentBytes, `/Length ${contentBytes.length}`);
  obj(5, "<< /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >>");
  obj(6, "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  obj(7, "<< /Type /Font /Subtype /Type1 /BaseFont /Times-Italic /Encoding /WinAnsiEncoding >>");
  if (photo) {
    obj(
      8,
      photo.bytes,
      `/Type /XObject /Subtype /Image /Width ${photo.w} /Height ${photo.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${photo.bytes.length}`
    );
  }

  const count = hasPhoto ? 8 : 7;
  const xrefOffset = offset;
  let xref = `xref\n0 ${count + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= count; i++) {
    xref += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
  }
  push(xref);
  push(`trailer\n<< /Size ${count + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  return new Blob(chunks as BlobPart[], { type: "application/pdf" });
}

export async function buildKeepsakePdf(data: KeepsakeData): Promise<Blob> {
  const rand = rng(20240314);
  const cardPhoto = data.cardImageUrl ? await photoToJpeg(data.cardImageUrl) : null;
  if (cardPhoto) {
    // Full-card keepsake: contain-fit the artwork on midnight navy (never cropped or stretched)
    let card = "";
    card += "0.031 0.051 0.110 rg " + rect(0, 0, PAGE_W, PAGE_H) + " f\n";
    card += "0.043 0.071 0.161 rg " + rect(0, PAGE_H - 260, PAGE_W, 260) + " f\n";
    card += "0.020 0.027 0.050 rg " + rect(0, 0, PAGE_W, 220) + " f\n";
    const margin = 36;
    const fit = Math.min((PAGE_W - margin * 2) / cardPhoto.w, (PAGE_H - margin * 2) / cardPhoto.h);
    const dw = cardPhoto.w * fit;
    const dh = cardPhoto.h * fit;
    const dx = (PAGE_W - dw) / 2;
    const dy = (PAGE_H - dh) / 2;
    card += `q ${dw.toFixed(1)} 0 0 ${dh.toFixed(1)} ${dx.toFixed(1)} ${dy.toFixed(1)} cm /Im1 Do Q\n`;
    return assemblePdf(card, cardPhoto);
  }
  const requested = data.photoUrl ? await photoToJpeg(data.photoUrl) : null;
  const photo = requested || (await photoToJpeg(roseArtUrl));

  // ---- Background & lighting ----
  let c = "";
  // Deep midnight gradient approximated with layered rectangles
  c += "0.031 0.051 0.110 rg " + rect(0, 0, PAGE_W, PAGE_H) + " f\n";
  c += "0.043 0.071 0.161 rg " + rect(0, PAGE_H - 260, PAGE_W, 260) + " f\n";
  c += "0.020 0.027 0.050 rg " + rect(0, 0, PAGE_W, 220) + " f\n";

  // Vignette
  c += "0.020 0.027 0.050 rg 0.6 w\n";
  for (let i = 0; i < 10; i++) {
    const inset = i * 14;
    c += `0.020 0.027 0.050 ${0.02 + i * 0.02} rg ` + rect(inset, inset, PAGE_W - inset * 2, PAGE_H - inset * 2) + " f\n";
  }

  // (No moon in the keepsake artwork — the star field carries the sky.)

  // Stars
  for (let i = 0; i < 140; i++) {
    const x = rand() * PAGE_W;
    const y = 120 + rand() * (PAGE_H - 200);
    const r = 0.35 + rand() * 1.3;
    const gold = rand() > 0.86;
    c += (gold ? "0.84 0.72 0.48" : "0.96 0.94 0.91") + " rg " + circle(x, y, r) + " f\n";
  }

  // Gold double border with subtle glow
  c += "0.84 0.72 0.48 RG 1.4 w " + rect(30, 30, PAGE_W - 60, PAGE_H - 60) + " S\n";
  c += "0.84 0.72 0.48 RG 0.4 w " + rect(40, 40, PAGE_W - 80, PAGE_H - 80) + " S\n";
  // Diamond finials where the borders meet
  c += "0.84 0.72 0.48 rg " + diamond(30, 30, 5) + " f\n";
  c += "0.84 0.72 0.48 rg " + diamond(PAGE_W - 30, 30, 5) + " f\n";
  c += "0.84 0.72 0.48 rg " + diamond(30, PAGE_H - 30, 5) + " f\n";
  c += "0.84 0.72 0.48 rg " + diamond(PAGE_W - 30, PAGE_H - 30, 5) + " f\n";

  // ---- Header ----
  let y = PAGE_H - 80;
  c += setFont("F2", 8, [0.84, 0.72, 0.48]);
  c += textCentred("A NIGHT WRITTEN IN FLOWERS", y, 8, "F2", [0.84, 0.72, 0.48]);
  y -= 46;
  c += textCentred("HAPPY BIRTHDAY", y, 32, "F1", [0.84, 0.72, 0.48]);
  y -= 56;
  c += textCentred(data.name, y, 44, "F1", [0.96, 0.94, 0.91]);
  y -= 24;
  c += textCentred(data.date.toUpperCase(), y, 9, "F2", [0.67, 0.64, 0.77]);

  // ---- Photo / botanical artwork frame ----
  const frameW = 210;
  const frameH = 260;
  const frameX = (PAGE_W - frameW) / 2;
  const frameY = y - frameH - 26;
  if (photo) {
    // Cover the frame elegantly (clipped), with only a fine gold rim — no pale mount.
    const scale = Math.max(frameW / photo.w, frameH / photo.h);
    const dw = photo.w * scale;
    const dh = photo.h * scale;
    const dx = frameX + (frameW - dw) / 2;
    const dy = frameY + (frameH - dh) / 2;
    c += `q ${rect(frameX, frameY, frameW, frameH)} W n ${dw.toFixed(1)} 0 0 ${dh.toFixed(1)} ${dx.toFixed(1)} ${dy.toFixed(1)} cm /Im1 Do Q\n`;
  } else {
    // Celestial medallion fallback if the artwork itself cannot be loaded.
    const mx = frameX + frameW / 2;
    const my = frameY + frameH / 2;
    c += "0.84 0.72 0.48 RG 1.0 w " + circle(mx, my, 78) + " S\n";
    c += "0.84 0.72 0.48 RG 0.4 w " + circle(mx, my, 64) + " S\n";
    c += "0.84 0.72 0.48 rg " + diamond(mx, my, 16) + " f\n";
  }
  c += "0.84 0.72 0.48 RG 1.1 w " + rect(frameX, frameY, frameW, frameH) + " S\n";
  c += "0.84 0.72 0.48 RG 0.35 w " + rect(frameX - 5, frameY - 5, frameW + 10, frameH + 10) + " S\n";

  // ---- Message below the photo ----
  let msgY = frameY - 42;
  c += setFont("F3", 15, [0.96, 0.94, 0.91]);
  // Greeting in italic
  const greetingLines = wrap(data.greeting, PAGE_W - 140, 15, "F3");
  for (const line of greetingLines) {
    c += textCentred(line, msgY, 15, "F3", [0.96, 0.94, 0.91]);
    msgY -= 20;
  }
  msgY -= 10;

  // Personal message in serif-italic (handwritten feel) at readable size
  c += setFont("F3", 13, [0.87, 0.84, 0.95]);
  const msgLines = wrap(data.message, PAGE_W - 140, 13, "F3");
  for (const line of msgLines) {
    c += textCentred(line, msgY, 13, "F3", [0.87, 0.84, 0.95]);
    msgY -= 18;
    if (msgY < 140) break; // safety margin
  }

  // Gold hairline
  c += "0.84 0.72 0.48 RG 0.6 w " + `${PAGE_W / 2 - 60} 110 m ${PAGE_W / 2 + 60} 110 l S\n`;

  c += textCentred(data.finalLine, 92, 12, "F3", [0.84, 0.72, 0.48]);
  c += textCentred(data.signature, 68, 11, "F2", [0.96, 0.94, 0.91]);

  // Corner ornamentation is carried by the border diamonds above.

  return assemblePdf(c, photo);
}
