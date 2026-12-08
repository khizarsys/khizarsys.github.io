import { useSyncExternalStore } from 'react';

/** Subscribe to a CSS media query. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', cb);
      return () => mql.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** True when the user asked the OS to reduce motion. */
export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');

/** True on touch-first devices (no hover, coarse pointer). */
export const useIsTouch = () => useMediaQuery('(hover: none), (pointer: coarse)');

/** True on small screens. */
export const useIsMobile = () => useMediaQuery('(max-width: 767px)');
