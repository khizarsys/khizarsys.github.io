# Khizar Hayat: 3D Portfolio

An immersive 3D portfolio built with **React + Vite + TypeScript**, **Three.js** (`@react-three/fiber`, `drei`, `postprocessing`), **GSAP ScrollTrigger**, **Framer Motion**, **Lenis**, **Tailwind CSS v4** and **Zustand**.

The signature section is **Project City Road**: a low-poly night road with one neon billboard per project. Byte, an original cartoon cat in a hoodie and headphones, walks to the billboard you pick.

---

## 1. Setup

Requirements: **Node.js 18+** and npm.

```bash
npm install          # install dependencies
npm run fetch-assets # download screenshots, profile photo and skill icons from GitHub
npm run dev          # start the dev server (http://localhost:5173)
npm run build        # type-check + production build into dist/
npm run preview      # serve the production build locally
```

The downloaded assets are stored in `public/` and should be committed, so the hosting platform does not need to download them again.

### What `npm run fetch-assets` does

`scripts/fetch-assets.mjs` uses plain Node (global `fetch`) and does the following:

| Step | Source | Destination |
|---|---|---|
| Screenshots | `raw.githubusercontent.com/khizarsys/<repo>/main/screenshots/<file>` | `public/projects/<slug>/<file>` |
| Profile picture | `github.com/khizarsys.png?size=460` | `public/profile.jpg` |
| Skill icons | Devicon on jsDelivr (`-original`, falling back to `-plain`) | `public/icons/<name>.svg` |
| WebP | `sharp` (max 1600 px) plus a 480 px `-thumb.webp` | next to each PNG |
| OG image | `public/og-image.svg` | `public/og-image.png` (1200×630) |

- Each file is logged as `✓ downloaded`, `↷ skipped` (already exists) or `✗ failed`.
- A failed download is retried twice. A failed image never breaks the build: the UI shows a gradient placeholder with the project name instead.
- Existing files are **never overwritten** unless you run `npm run fetch-assets -- --force`.

---

## 2. Editing content: `src/data/portfolio.ts`

All text, links and lists live in **`src/data/portfolio.ts`**, so you never need to touch a component to change content:

- `profile`: name, roles for the typewriter, tagline, about text, interests, location and socials
- `stats`: the animated counters in the About section
- `skillGroups`: the skill chips and the 3D skill sphere. `icon` is a Devicon folder name. A skill without an icon shows as a text monogram chip.
- `education`, `certifications`: certification cards grow automatically into a grid as you add more.
- `journey`: the timeline cards. `project: '<slug>'` makes a card clickable, which sends the cat to that project.
- `projects`: the billboards, cards and detail modals

---

## 3. Adding a new project

1. **Asset script:** add an entry to `PROJECTS` in `scripts/fetch-assets.mjs`:
   ```js
   { repo: 'my-new-repo', slug: 'my-project', files: ['home.png', 'detail.png'] },
   ```
   Your repo needs the images under `screenshots/` on the `main` branch.
2. **Data file:** add an object to `projects` in `src/data/portfolio.ts`. Copy an existing one and use the same `slug`:
   ```ts
   screenshots: [shot('my-project', 'My Project', 'home'), shot('my-project', 'My Project', 'detail')],
   ```
   The first screenshot becomes the billboard texture and the card thumbnail. Set `device: 'phone'` for mobile apps (phone mockup frame) and `theme: 'terminal'` for a green DOS-style billboard.
3. Run `npm run fetch-assets`.

The new billboard is created **automatically**: billboards are spaced evenly along the road (`src/three/world.ts`).

---

## 4. Replacing the profile photo

Put your own square photo (about 460×460 or larger) at **`public/profile.jpg`**. The asset script will not overwrite it, because it skips existing files unless you use `--force`.

## 5. Adding a resume

Put your resume at **`public/resume.pdf`** and restart `npm run dev` or rebuild. The "Download Resume" buttons in the hero, the navbar and the mobile menu appear automatically. Without the file, they stay hidden. `vite.config.ts` checks for the file at build time.

## 6. Contact form

Copy `.env.example` to `.env` and fill **one** of these:

- **EmailJS:** `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY`. The template receives `from_name`, `from_email`, `reply_to` and `message`.
- **Formspree:** `VITE_FORMSPREE_ID` (just the form id).

With no keys set, the form validates the input and then opens the visitor's email app with a prefilled `mailto:` link.

## 7. Optional extras

- **Ambient sound** is off by default (speaker icon in the navbar). Drop a looping `public/sounds/ambient.mp3` to use your own track. Without it, a soft Web Audio pad is generated.
- **Custom 3D models:** all models are built from primitives in code. Draco-compressed `.glb` files can go in `public/models/` and be loaded with drei's `useGLTF('/models/x.glb')`.
- **Domain:** the site URL `khizarsys.github.io` appears in `index.html` (canonical, OG tags), `public/sitemap.xml` and `public/robots.txt`. Change it there if you move to another domain.

---

## 8. Deploying

### GitHub Pages (current setup)
The site is live at **https://khizarsys.github.io/**, served from the `khizarsys/khizarsys.github.io` repo.

- `.github/workflows/deploy.yml` builds the site and publishes `dist/` on every push to `main`. To update the live site, commit and push.
- In the repo, **Settings → Pages → Source** is set to **GitHub Actions**.
- Contact form keys: add them under **Settings → Secrets and variables → Actions** with the same `VITE_…` names. The workflow passes them to the build.
- The repo must be named `<username>.github.io` so the site is served from the root. Any other name serves it under `/<repo>/`, which needs `base` in `vite.config.ts` and breaks the absolute `/projects/…` and `/icons/…` paths.

### Vercel
1. Push the project to a GitHub repo, including `public/` with the downloaded assets.
2. On vercel.com, choose **Add New → Project** and import the repo. The Vite preset is detected automatically: build command `npm run build`, output directory `dist`.
3. Add the `VITE_…` contact variables under **Settings → Environment Variables** if you use EmailJS or Formspree.

### Netlify
1. On app.netlify.com, choose **Add new site → Import an existing project** and pick the repo.
2. Build command `npm run build`, publish directory `dist` (both detected automatically).
3. Add the environment variables under **Site configuration → Environment variables**.

It is a single page, so no redirects or extra config are needed.

---

## Project structure

```
scripts/fetch-assets.mjs        asset downloader + WebP/thumbnail/OG generator
src/data/portfolio.ts           ALL content
src/store/useStore.ts           Zustand: theme, sound, cat/billboard/modal state, toasts
src/hooks/                      Lenis, in-view, media queries, device tier, magnetic, sound
src/three/                      road curve + layout (world.ts), starfield, billboard textures
src/components/
  Loader, Navbar, Cursor, ScrollProgress, Hero (+HeroScene), About (+ProfilePhoto),
  Skills (+SkillSphere), Journey, Certifications, GithubActivity, Contact (+Laptop3D), Footer
  Projects/ index (section), ProjectList, ProjectWorld, Road, Billboard, Cat,
            ProjectModal, ProjectCards (list view), Screenshot (with placeholder)
  ui/       Icons, Reveal, MagneticButton, SkillIcon, Toaster
public/     profile.jpg, icons/, projects/, sounds/, models/, favicon.svg, og-image.png, sitemap.xml
```

## Performance notes

- 3D canvases are lazy-loaded (code-split), mounted only near the viewport and paused (`frameloop="never"`) when off-screen.
- The city uses `InstancedMesh` for dashes, lamps, buildings and trees, so it needs only a few draw calls.
- `AdaptiveDpr` / `AdaptiveEvents` are enabled. Low-end and mobile devices get fewer objects and no post-processing.
- Without WebGL, the site falls back to the card list automatically.
- `prefers-reduced-motion` disables smooth scrolling and decorative animations.
