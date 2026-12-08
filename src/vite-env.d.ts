/// <reference types="vite/client" />

/** Injected by the assetManifest plugin in vite.config.ts */
declare const __HAS_RESUME__: boolean;
declare const __ICONS__: string[];

interface ImportMetaEnv {
  readonly VITE_EMAILJS_SERVICE_ID?: string;
  readonly VITE_EMAILJS_TEMPLATE_ID?: string;
  readonly VITE_EMAILJS_PUBLIC_KEY?: string;
  readonly VITE_FORMSPREE_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
