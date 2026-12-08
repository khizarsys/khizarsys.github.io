import * as THREE from 'three';
import type { Project } from '../data/portfolio';

/**
 * Builds the billboard "screen" texture on a canvas:
 *  - loads the project's first screenshot thumbnail (WebP, PNG fallback)
 *  - fits it into a 16:10 frame (portrait phone shots get a phone outline)
 *  - Eclipse Vault gets a DOS green-on-black terminal treatment
 *  - if every image fails, draws a styled gradient placeholder with the name
 */

export const BOARD_W = 1024;
export const BOARD_H = 640;

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function loadFirstAvailable(srcs: string[]) {
  for (const s of srcs) {
    try {
      return await loadImage(s);
    } catch {
      /* try next */
    }
  }
  return null;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Gradient placeholder with the project name (used when images fail). */
export function drawPlaceholder(ctx: CanvasRenderingContext2D, project: Project, w = BOARD_W, h = BOARD_H) {
  const terminal = project.theme === 'terminal';
  const g = ctx.createLinearGradient(0, 0, w, h);
  if (terminal) {
    g.addColorStop(0, '#000a02');
    g.addColorStop(1, '#021a08');
  } else {
    g.addColorStop(0, '#0b1030');
    g.addColorStop(0.5, project.accent + '55');
    g.addColorStop(1, '#2a0f55');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = terminal ? 'rgba(51,255,102,0.15)' : 'rgba(255,255,255,0.06)';
  for (let x = 0; x < w; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  ctx.fillStyle = terminal ? '#33ff66' : '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = `700 ${Math.round(h * 0.13)}px "Space Grotesk", "JetBrains Mono", sans-serif`;
  ctx.fillText(project.shortName, w / 2, h / 2);
  ctx.font = `400 ${Math.round(h * 0.05)}px "Inter", sans-serif`;
  ctx.globalAlpha = 0.7;
  ctx.fillText(project.category, w / 2, h / 2 + h * 0.1);
  ctx.globalAlpha = 1;
}

export async function createBillboardTexture(project: Project): Promise<THREE.CanvasTexture> {
  try {
    await document.fonts.ready;
  } catch {
    /* ignore */
  }
  const canvas = document.createElement('canvas');
  canvas.width = BOARD_W;
  canvas.height = BOARD_H;
  const ctx = canvas.getContext('2d')!;
  const terminal = project.theme === 'terminal';
  const first = project.screenshots[0];
  const img = first ? await loadFirstAvailable([first.thumb, first.src, first.png]) : null;

  if (!img) {
    drawPlaceholder(ctx, project);
  } else {
    // Background
    const bg = ctx.createLinearGradient(0, 0, BOARD_W, BOARD_H);
    if (terminal) {
      bg.addColorStop(0, '#000');
      bg.addColorStop(1, '#031a08');
    } else {
      bg.addColorStop(0, '#0a0f2a');
      bg.addColorStop(1, '#1d0f45');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, BOARD_W, BOARD_H);

    const portrait = img.height > img.width * 1.15;
    if (portrait) {
      // Phone outline + screenshot, plus project name on the side
      const ph = BOARD_H * 0.88;
      const pw = ph * (img.width / img.height);
      const px = BOARD_W * 0.62 - pw / 2;
      const py = (BOARD_H - ph) / 2;
      ctx.save();
      ctx.fillStyle = '#05060f';
      roundRect(ctx, px - 12, py - 12, pw + 24, ph + 24, 36);
      ctx.fill();
      ctx.strokeStyle = project.accent;
      ctx.lineWidth = 4;
      ctx.stroke();
      roundRect(ctx, px, py, pw, ph, 26);
      ctx.clip();
      ctx.drawImage(img, px, py, pw, ph);
      ctx.restore();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.font = '700 64px "Space Grotesk", sans-serif';
      ctx.fillText(project.shortName, 56, BOARD_H * 0.42);
      ctx.font = '400 28px "Inter", sans-serif';
      ctx.fillStyle = project.accent;
      ctx.fillText(project.category, 58, BOARD_H * 0.42 + 48);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.font = '400 24px "Inter", sans-serif';
      wrapText(ctx, project.oneLiner, 58, BOARD_H * 0.42 + 100, BOARD_W * 0.62 - pw / 2 - 100, 32);
    } else {
      // Contain the image in the frame
      const scale = Math.min(BOARD_W / img.width, BOARD_H / img.height);
      const w = img.width * scale;
      const h = img.height * scale;
      ctx.drawImage(img, (BOARD_W - w) / 2, (BOARD_H - h) / 2, w, h);
    }

    if (terminal) {
      // Green phosphor tint + scanlines + DOS prompt header
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = '#3dff6e';
      ctx.fillRect(0, 0, BOARD_W, BOARD_H);
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      for (let y = 0; y < BOARD_H; y += 4) ctx.fillRect(0, y, BOARD_W, 2);
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(0, 0, BOARD_W, 48);
      ctx.fillStyle = '#33ff66';
      ctx.font = '700 26px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('C:\\> ECLIPSE.EXE  _', 20, 34);
    }
  }

  // Vignette for a lit-screen look
  const v = ctx.createRadialGradient(BOARD_W / 2, BOARD_H / 2, BOARD_H * 0.3, BOARD_W / 2, BOARD_H / 2, BOARD_W * 0.7);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, BOARD_W, BOARD_H);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number) {
  const words = text.split(' ');
  let line = '';
  for (const w of words) {
    const test = line + w + ' ';
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y);
      line = w + ' ';
      y += lh;
    } else line = test;
  }
  ctx.fillText(line, x, y);
}

/**
 * Neon title texture (project name + category) drawn with the page's
 * self-hosted fonts. Rendered on a transparent plane above the billboard;
 * the material colour is pushed above 1.0 so bloom makes it glow.
 */
export async function createTitleTexture(project: Project, index: number): Promise<THREE.CanvasTexture> {
  const terminal = project.theme === 'terminal';
  const family = terminal ? '"JetBrains Mono", monospace' : '"Space Grotesk", sans-serif';
  try {
    await Promise.all([document.fonts.load(`700 120px ${family}`), document.fonts.load('500 40px "Space Grotesk"')]);
  } catch {
    /* fall back to system fonts */
  }
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const title = terminal ? `> ${project.shortName.toUpperCase()}_` : project.shortName;
  let size = 120;
  ctx.font = `700 ${size}px ${family}`;
  while (ctx.measureText(title).width > 960 && size > 40) ctx.font = `700 ${(size -= 6)}px ${family}`;
  // Neon: coloured halo passes, then a bright core
  ctx.shadowColor = project.accent;
  for (const blur of [40, 22, 10]) {
    ctx.shadowBlur = blur;
    ctx.fillStyle = project.accent;
    ctx.fillText(title, 512, 100);
  }
  ctx.shadowBlur = 6;
  ctx.fillStyle = terminal ? '#c8ffd6' : '#ffffff';
  ctx.fillText(title, 512, 100);
  ctx.shadowBlur = 0;
  ctx.font = `500 34px "Space Grotesk", sans-serif`;
  ctx.fillStyle = project.accent;
  const sub = `0${index + 1} · ${project.category.toUpperCase()}`.split('').join(String.fromCharCode(8202));
  ctx.fillText(sub, 512, 210);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
