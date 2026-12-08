import { useEffect, useRef, useState, type RefObject } from 'react';

/**
 * Tracks whether an element is in (or near) the viewport.
 * `once` keeps it true after the first intersection (used to lazy-mount 3D).
 */
export function useInView<T extends Element>(
  options: { rootMargin?: string; once?: boolean; threshold?: number } = {},
): [RefObject<T | null>, boolean] {
  const { rootMargin = '0px', once = false, threshold = 0 } = options;
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin, threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin, once, threshold]);

  return [ref, inView];
}
