/*
 * In-browser PNG keepsake generator (replaces the former PDF export).
 * Draws a finished birthday keepsake on a high-resolution canvas —
 * midnight navy, gold double border, star field, the framed birthday
 * card artwork (contain-fitted, never cropped), the greeting and the
 * personal message — and returns it as a PNG blob to download.
 * Everything is drawn locally; no external service is involved.
 */

import roseArtUrl from "../assets/scene4/rose.jpg";

export interface KeepsakeImageData {
  name: string;
  date: string;
  message: string;
  finalLine: string;
  /** Birthday card artwork URL (same-origin); contain-fitted into the frame */
  cardImageUrl?: string;
}

const W = 1600;
const H = 2263; // A4 portrait ratio at high resolution

const GOLD = "#d8b978";
const GOLD_BRIGHT = "#f0dcb0";
const LAVENDER = "#a9a7c5";
const SERIF = `"Cormorant Garamond", Georgia, "Times New Roman", serif`;
const SANS = `Inter, system-ui, -apple-system, "Segoe UI", sans-serif`;

/** Deterministic RNG so the star field is stable between generations */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

/** Centred text with manual letter-spacing (consistent in every browser) */
function drawSpaced(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  spacing: number
) {
  const chars = [...text];
  const widths = chars.map((c) => ctx.measureText(c).width);
  const total = widths.reduce((s, w) => s + w, 0) + spacing * (chars.length - 1);
  let x = cx - total / 2;
  const prevAlign = ctx.textAlign;
  ctx.textAlign = "left";
  chars.forEach((c, i) => {
    ctx.fillText(c, x, y);
    x += widths[i] + spacing;
  });
  ctx.textAlign = prevAlign;
}

/** Greedy word wrap measured against the real font */
function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const candidate = line ? `${line} ${w}` : w;
    if (line && ctx.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = w;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Shrink a one-line heading until it fits maxWidth (sets ctx.font) */
function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  weight: number,
  family: string,
  startSize: number,
  maxWidth: number
) {
  let size = startSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && size > 24) {
    size -= 4;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

function diamond(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r, y);
  ctx.closePath();
  ctx.fill();
}

function hairline(ctx: CanvasRenderingContext2D, y: number, half: number) {
  const cx = W / 2;
  ctx.save();
  ctx.strokeStyle = "rgba(216, 185, 120, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - half, y);
  ctx.lineTo(cx - 16, y);
  ctx.moveTo(cx + 16, y);
  ctx.lineTo(cx + half, y);
  ctx.stroke();
  ctx.fillStyle = GOLD;
  diamond(ctx, cx, y, 8);
  ctx.restore();
}

export async function buildKeepsakePng(data: KeepsakeImageData): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is unavailable in this browser.");

  try {
    await document.fonts.ready;
  } catch {
    /* Webfonts are a nicety here; the serif fallbacks still look right. */
  }

  const cardImg = data.cardImageUrl ? await loadImage(data.cardImageUrl) : null;
  const artImg = cardImg ?? (await loadImage(roseArtUrl));

  // ---- Midnight ground: deep navy gradient with burgundy + gold light ----
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#0d1531");
  bg.addColorStop(0.55, "#070b18");
  bg.addColorStop(1, "#04050a");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const burgundy = ctx.createRadialGradient(150, H - 120, 40, 150, H - 120, 760);
  burgundy.addColorStop(0, "rgba(143, 44, 77, 0.20)");
  burgundy.addColorStop(1, "rgba(143, 44, 77, 0)");
  ctx.fillStyle = burgundy;
  ctx.fillRect(0, 0, W, H);

  const goldGlow = ctx.createRadialGradient(W / 2, 170, 30, W / 2, 170, 660);
  goldGlow.addColorStop(0, "rgba(232, 201, 122, 0.10)");
  goldGlow.addColorStop(1, "rgba(232, 201, 122, 0)");
  ctx.fillStyle = goldGlow;
  ctx.fillRect(0, 0, W, H);

  // ---- Star field ----
  const rand = mulberry32(20240314);
  for (let i = 0; i < 250; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 0.8 + rand() * 1.9;
    const gold = rand() > 0.86;
    ctx.fillStyle = gold
      ? `rgba(232, 201, 122, ${0.35 + rand() * 0.5})`
      : `rgba(245, 242, 235, ${0.2 + rand() * 0.55})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---- Gold double border with diamond finials ----
  ctx.strokeStyle = "rgba(216, 185, 120, 0.85)";
  ctx.lineWidth = 3;
  ctx.strokeRect(54, 54, W - 108, H - 108);
  ctx.strokeStyle = "rgba(216, 185, 120, 0.4)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(74, 74, W - 148, H - 148);
  ctx.fillStyle = GOLD;
  diamond(ctx, 54, 54, 10);
  diamond(ctx, W - 54, 54, 10);
  diamond(ctx, 54, H - 54, 10);
  diamond(ctx, W - 54, H - 54, 10);

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // ---- Header ----
  let y = 176;
  ctx.fillStyle = "#c9a45c";
  ctx.font = `600 30px ${SANS}`;
  drawSpaced(ctx, "A NIGHT WRITTEN IN FLOWERS", W / 2, y, 12);

  y += 128;
  const title = `Happy Birthday, ${data.name}`;
  fitFontSize(ctx, title, 600, SERIF, 126, W - 220);
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.fillText(title, W / 2, y);

  y += 66;
  ctx.fillStyle = LAVENDER;
  ctx.font = `600 32px ${SANS}`;
  drawSpaced(ctx, data.date.toUpperCase(), W / 2, y, 9);

  y += 58;
  hairline(ctx, y, 230);

  // ---- Framed artwork (contain-fitted: her portrait is never cropped) ----
  const frameX = 210;
  const frameW = W - frameX * 2;
  const frameY = y + 44;
  const frameH = 1120;
  if (artImg && artImg.naturalWidth > 0) {
    const scale = Math.min(frameW / artImg.naturalWidth, frameH / artImg.naturalHeight);
    const dw = artImg.naturalWidth * scale;
    const dh = artImg.naturalHeight * scale;
    const dx = frameX + (frameW - dw) / 2;
    const dy = frameY + (frameH - dh) / 2;
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
    ctx.shadowBlur = 46;
    ctx.shadowOffsetY = 20;
    ctx.drawImage(artImg, dx, dy, dw, dh);
    ctx.restore();
    ctx.strokeStyle = "rgba(216, 185, 120, 0.55)";
    ctx.lineWidth = 2;
    ctx.strokeRect(frameX, frameY, frameW, frameH);
  } else {
    // Celestial medallion fallback if the artwork itself cannot be loaded
    const mx = W / 2;
    const my = frameY + frameH / 2;
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(mx, my, 210, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(232, 201, 122, 0.16)";
    diamond(ctx, mx, my, 120);
    ctx.strokeStyle = "rgba(216, 185, 120, 0.55)";
    ctx.lineWidth = 2;
    ctx.strokeRect(frameX, frameY, frameW, frameH);
  }

  // ---- Personal message ----
  y = frameY + frameH + 96;
  ctx.fillStyle = "#ddd6ea";
  ctx.font = `italic 500 42px ${SERIF}`;
  const lines = wrapLines(ctx, data.message, frameW);
  for (const line of lines) {
    ctx.fillText(line, W / 2, y);
    y += 62;
  }

  y += 26;
  hairline(ctx, y, 150);

  y += 92;
  ctx.fillStyle = GOLD_BRIGHT;
  ctx.font = `italic 600 58px ${SERIF}`;
  ctx.fillText(data.finalLine, W / 2, y);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("The keepsake picture could not be created."));
    }, "image/png");
  });
}
