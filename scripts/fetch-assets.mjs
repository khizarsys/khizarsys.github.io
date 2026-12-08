#!/usr/bin/env node
/**
 * fetch-assets.mjs
 * ------------------------------------------------------------------
 * Downloads every asset the portfolio needs from GitHub / jsDelivr:
 *   1. Project screenshots  -> public/projects/<slug>/<file>.png
 *   2. Profile picture      -> public/profile.jpg
 *   3. Devicon skill icons  -> public/icons/<name>.svg
 *   4. Converts screenshots to WebP (max 1600px) + 480px thumbnails
 *   5. Renders the Open Graph image (public/og-image.png)
 *
 * Plain Node 18+ (global fetch). "sharp" is optional: when it is missing
 * the PNGs are kept and the UI still works.
 *
 * Usage:  npm run fetch-assets            (skip files that already exist)
 *         npm run fetch-assets -- --force (re-download + re-convert all)
 *
 * The script NEVER exits with an error code because of a failed image:
 * the UI shows a styled gradient placeholder for anything missing.
 * ------------------------------------------------------------------
 */
import { mkdir, writeFile, access, readFile, stat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = join(ROOT, 'public');
const FORCE = process.argv.includes('--force');
const GITHUB_USER = 'khizarsys';

/* ------------------------------------------------------------------ */
/* CONFIG: add a new project here (repo -> slug -> screenshot files).  */
/* Keep it in sync with src/data/portfolio.ts.                         */
/* ------------------------------------------------------------------ */
export const PROJECTS = [
  {
    repo: 'sehtsnap-nutrition-app-python',
    slug: 'sehtsnap',
    files: ['home.png', 'food-detail.png', 'history.png', 'advice.png'],
  },
  {
    repo: 'eventora-django',
    slug: 'eventora',
    files: [
      'home.png', 'event-detail.png', 'booking-confirmation.png', 'my-bookings.png',
      'dashboard.png', 'create-event.png', 'admin.png', 'mobile.png',
    ],
  },
  {
    repo: 'smartcart-ecommerce',
    slug: 'smartcart',
    files: [
      'home.png', 'shop.png', 'product.png', 'cart.png',
      'checkout.png', 'admin.png', 'dark-mode.png', 'mobile.png',
    ],
  },
  {
    repo: 'eclipse-vault-8086',
    slug: 'eclipse-vault',
    files: ['menu.png', 'password.png', 'lock.png', 'unlock.png'],
  },
];

/** Devicon folder names. Missing icons fall back to a text chip in the UI. */
export const ICONS = [
  'python', 'javascript', 'dart', 'html5', 'css3', 'cplusplus', 'java',
  'django', 'fastapi', 'nodejs', 'express', 'react', 'nextjs', 'tailwindcss',
  'bootstrap', 'flutter', 'mysql', 'sqlite', 'postgresql', 'firebase', 'git',
  'github', 'vscode', 'docker', 'postman', 'figma', 'unity', 'google', 'typescript',
];

const DEVICON = (name, variant) =>
  `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${name}/${name}-${variant}.svg`;

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */
const stats = { downloaded: 0, skipped: 0, failed: 0, converted: 0 };
const failures = [];

const c = {
  green: (s) => `\x1b[32m${s}\x1b[0m`,
  yellow: (s) => `\x1b[33m${s}\x1b[0m`,
  red: (s) => `\x1b[31m${s}\x1b[0m`,
  cyan: (s) => `\x1b[36m${s}\x1b[0m`,
  dim: (s) => `\x1b[2m${s}\x1b[0m`,
};

const exists = async (p) => {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
};

const rel = (p) => p.replace(ROOT, '').replace(/\\/g, '/').replace(/^\//, '');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** GET a URL as a Buffer, retrying failed attempts twice (3 tries total). */
async function fetchBuffer(url, retries = 2) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url, {
        redirect: 'follow',
        headers: { 'User-Agent': 'portfolio-asset-fetcher' },
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (err) {
      lastError = err;
      // 404 will not fix itself; do not waste retries on it.
      if (String(err.message).includes('HTTP 404')) break;
      if (attempt < retries) await sleep(600 * (attempt + 1));
    }
  }
  throw lastError;
}

/**
 * Download one file unless it already exists (or --force).
 * @returns {Promise<'downloaded'|'skipped'|'failed'>}
 */
async function download(url, dest, { transform, label } = {}) {
  const name = label ?? rel(dest);
  if (!FORCE && (await exists(dest))) {
    stats.skipped++;
    console.log(`  ${c.yellow('↷ skipped')}    ${name} ${c.dim('(exists)')}`);
    return 'skipped';
  }
  try {
    let buf = await fetchBuffer(url);
    if (transform) buf = await transform(buf);
    await mkdir(dirname(dest), { recursive: true });
    await writeFile(dest, buf);
    stats.downloaded++;
    console.log(`  ${c.green('✓ downloaded')} ${name} ${c.dim(`(${(buf.length / 1024).toFixed(0)} KB)`)}`);
    return 'downloaded';
  } catch (err) {
    stats.failed++;
    failures.push(`${name}: ${err.message}`);
    console.log(`  ${c.red('✗ failed')}     ${name} ${c.dim(`(${err.message})`)}`);
    return 'failed';
  }
}

/** Load sharp lazily so the script still works without it. */
async function loadSharp() {
  try {
    const mod = await import('sharp');
    return mod.default;
  } catch {
    console.log(c.yellow('\n  sharp is not installed: skipping WebP conversion (PNGs will be used).'));
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Steps                                                                */
/* ------------------------------------------------------------------ */
async function fetchScreenshots() {
  console.log(c.cyan('\n▸ Project screenshots'));
  for (const p of PROJECTS) {
    for (const file of p.files) {
      const url = `https://raw.githubusercontent.com/${GITHUB_USER}/${p.repo}/main/screenshots/${file}`;
      await download(url, join(PUBLIC, 'projects', p.slug, file));
    }
  }
}

async function fetchProfile(sharp) {
  console.log(c.cyan('\n▸ Profile picture'));
  const dest = join(PUBLIC, 'profile.jpg');
  // GitHub serves PNG avatars; convert to a real JPEG when sharp is available.
  await download(`https://github.com/${GITHUB_USER}.png?size=460`, dest, {
    transform: sharp ? (buf) => sharp(buf).jpeg({ quality: 86, mozjpeg: true }).toBuffer() : undefined,
  });
}

async function fetchIcons() {
  console.log(c.cyan('\n▸ Devicon skill icons'));
  const found = [];
  for (const name of ICONS) {
    const dest = join(PUBLIC, 'icons', `${name}.svg`);
    if (!FORCE && (await exists(dest))) {
      stats.skipped++;
      found.push(name);
      console.log(`  ${c.yellow('↷ skipped')}    icons/${name}.svg ${c.dim('(exists)')}`);
      continue;
    }
    // Some icons only exist as "-plain", so try a few variants.
    let ok = false;
    for (const variant of ['original', 'plain', 'original-wordmark', 'plain-wordmark']) {
      try {
        const buf = await fetchBuffer(DEVICON(name, variant), 1);
        await mkdir(dirname(dest), { recursive: true });
        await writeFile(dest, buf);
        stats.downloaded++;
        found.push(name);
        console.log(`  ${c.green('✓ downloaded')} icons/${name}.svg ${c.dim(`(${variant})`)}`);
        ok = true;
        break;
      } catch {
        /* try the next variant */
      }
    }
    if (!ok) {
      stats.failed++;
      failures.push(`icons/${name}.svg: not on Devicon (UI shows a text chip)`);
      console.log(`  ${c.red('✗ failed')}     icons/${name}.svg ${c.dim('(text chip fallback)')}`);
    }
  }
  return found;
}

/** PNG -> WebP (max 1600px wide) + 480px "-thumb.webp" for billboards/cards. */
async function convertScreenshots(sharp) {
  if (!sharp) return;
  console.log(c.cyan('\n▸ WebP conversion'));
  for (const p of PROJECTS) {
    for (const file of p.files) {
      const png = join(PUBLIC, 'projects', p.slug, file);
      if (!(await exists(png))) continue;
      const base = png.replace(/\.png$/i, '');
      const targets = [
        { out: `${base}.webp`, width: 1600, quality: 82 },
        { out: `${base}-thumb.webp`, width: 480, quality: 74 },
      ];
      for (const t of targets) {
        try {
          if (!FORCE && (await exists(t.out))) {
            const [a, b] = await Promise.all([stat(png), stat(t.out)]);
            if (b.mtimeMs >= a.mtimeMs) continue; // already up to date
          }
          await sharp(png)
            .resize({ width: t.width, withoutEnlargement: true })
            .webp({ quality: t.quality, effort: 5 })
            .toFile(t.out);
          stats.converted++;
          console.log(`  ${c.green('✓ converted')}  ${rel(t.out)}`);
        } catch (err) {
          failures.push(`${rel(t.out)}: ${err.message}`);
          console.log(`  ${c.red('✗ failed')}     ${rel(t.out)} ${c.dim(`(${err.message})`)}`);
        }
      }
    }
  }
}

/** Rasterise public/og-image.svg (the hero design) to a 1200x630 PNG. */
async function renderOgImage(sharp) {
  if (!sharp) return;
  console.log(c.cyan('\n▸ Open Graph image'));
  const svg = join(PUBLIC, 'og-image.svg');
  const out = join(PUBLIC, 'og-image.png');
  if (!(await exists(svg))) return;
  if (!FORCE && (await exists(out))) {
    console.log(`  ${c.yellow('↷ skipped')}    og-image.png ${c.dim('(exists)')}`);
    return;
  }
  try {
    await sharp(await readFile(svg)).resize(1200, 630).png({ compressionLevel: 9 }).toFile(out);
    console.log(`  ${c.green('✓ rendered')}   og-image.png`);
  } catch (err) {
    console.log(`  ${c.red('✗ failed')}     og-image.png ${c.dim(`(${err.message})`)}`);
  }
}

/* ------------------------------------------------------------------ */
async function main() {
  console.log(c.cyan(`\nKhizar Hayat portfolio: asset fetcher${FORCE ? ' (--force)' : ''}`));
  const sharp = await loadSharp();

  await fetchScreenshots();
  await fetchProfile(sharp);
  await fetchIcons();
  await convertScreenshots(sharp);
  await renderOgImage(sharp);

  // Summary
  let shots = 0;
  const totalShots = PROJECTS.reduce((n, p) => n + p.files.length, 0);
  for (const p of PROJECTS)
    for (const f of p.files) if (await exists(join(PUBLIC, 'projects', p.slug, f))) shots++;
  const profile = await exists(join(PUBLIC, 'profile.jpg'));

  console.log(c.cyan('\n▸ Summary'));
  console.log(`  screenshots on disk : ${shots}/${totalShots}`);
  console.log(`  profile picture     : ${profile ? 'yes' : 'no'}`);
  console.log(
    `  downloaded ${stats.downloaded}, skipped ${stats.skipped}, failed ${stats.failed}, converted ${stats.converted}`,
  );
  if (failures.length) {
    console.log(c.yellow('\n  Non-fatal problems (the UI falls back to placeholders):'));
    for (const f of failures) console.log(c.dim(`   - ${f}`));
  }
  console.log('');
}

main().catch((err) => {
  // Never break `npm run build` / CI because of assets.
  console.error(c.red(`Asset script error (ignored): ${err?.message ?? err}`));
  process.exitCode = 0;
});
