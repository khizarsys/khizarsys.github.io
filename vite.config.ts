import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { existsSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Build-time asset manifest.
 * Exposes two compile-time constants to the app:
 *   __HAS_RESUME__  true when public/resume.pdf exists (shows "Download Resume")
 *   __ICONS__       list of Devicon icon names present in public/icons
 * Restart the dev server after adding/removing these files.
 */
function assetManifest(): Plugin {
  const pub = resolve(dirname(fileURLToPath(import.meta.url)), 'public');
  const icons = existsSync(resolve(pub, 'icons'))
    ? readdirSync(resolve(pub, 'icons'))
        .filter((f) => f.endsWith('.svg'))
        .map((f) => f.replace(/\.svg$/, ''))
    : [];
  return {
    name: 'asset-manifest',
    config: () => ({
      define: {
        __HAS_RESUME__: JSON.stringify(existsSync(resolve(pub, 'resume.pdf'))),
        __ICONS__: JSON.stringify(icons),
      },
    }),
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), assetManifest()],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 1200,
  },
});
