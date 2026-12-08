import { useEffect, useRef } from 'react';
import { useIsTouch, useReducedMotion } from '../hooks/useMediaQuery';
import { useStore } from '../store/useStore';

/**
 * Custom cursor: a dot that tracks the pointer exactly + a trailing ring.
 * Elements with `data-cursor="View"` (or the 3D billboards via the store)
 * grow the ring and show a label. Not rendered on touch devices.
 */
export function Cursor() {
  const touch = useIsTouch();
  const reduce = useReducedMotion();
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const storeLabel = useStore((s) => s.cursorLabel);
  const domLabel = useRef<string | null>(null);

  const enabled = !touch;

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add('has-custom-cursor');
    const pos = { x: innerWidth / 2, y: innerHeight / 2 };
    const ringPos = { ...pos };
    let visible = false;
    let raf = 0;

    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) {
        visible = true;
        ringPos.x = pos.x;
        ringPos.y = pos.y;
        dot.current!.style.opacity = '1';
        ring.current!.style.opacity = '1';
      }
      // Detect hoverable elements for the label / hover state
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor], a, button, [role="button"], input, textarea');
      const l = target?.dataset.cursor ?? null;
      domLabel.current = l;
      ring.current!.dataset.hover = target ? 'true' : 'false';
      update();
    };
    const leave = () => {
      visible = false;
      dot.current!.style.opacity = '0';
      ring.current!.style.opacity = '0';
    };
    const down = () => ring.current!.style.setProperty('--s', '0.8');
    const up = () => ring.current!.style.setProperty('--s', '1');

    const loop = () => {
      const k = reduce ? 1 : 0.18;
      ringPos.x += (pos.x - ringPos.x) * k;
      ringPos.y += (pos.y - ringPos.y) * k;
      dot.current!.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      ring.current!.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    const update = () => {
      const text = useStore.getState().cursorLabel ?? domLabel.current;
      label.current!.textContent = text ?? '';
      ring.current!.dataset.label = text ? 'true' : 'false';
    };

    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    const unsub = useStore.subscribe(update);
    raf = requestAnimationFrame(loop);
    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      unsub();
      cancelAnimationFrame(raf);
    };
  }, [enabled, reduce]);

  // Keep the 3D-driven label in sync even if the pointer is still
  useEffect(() => {
    if (!ring.current || !label.current) return;
    const text = storeLabel ?? domLabel.current;
    label.current.textContent = text ?? '';
    ring.current.dataset.label = text ? 'true' : 'false';
  }, [storeLabel]);

  if (!enabled) return null;

  return (
    <>
      <style>{`
        .cursor-ring { --s: 1; }
        .cursor-ring > div { transform: translate(-50%,-50%) scale(var(--s)); transition: width .3s cubic-bezier(.2,.8,.2,1), height .3s cubic-bezier(.2,.8,.2,1), background-color .3s, border-color .3s; }
        .cursor-ring[data-hover="true"] > div { width: 54px; height: 54px; border-color: var(--cyan); background: color-mix(in srgb, var(--cyan) 8%, transparent); }
        .cursor-ring[data-label="true"] > div { width: 78px; height: 78px; background: color-mix(in srgb, var(--cyan) 90%, transparent); border-color: transparent; mix-blend-mode: normal; }
        .cursor-ring[data-label="true"] span { opacity: 1; }
      `}</style>
      <div
        ref={dot}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[200] opacity-0"
        style={{ willChange: 'transform' }}
      >
        <div className="h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan shadow-[0_0_10px_var(--cyan)]" />
      </div>
      <div
        ref={ring}
        aria-hidden
        className="cursor-ring pointer-events-none fixed left-0 top-0 z-[199] opacity-0"
        style={{ willChange: 'transform' }}
      >
        <div className="grid h-8 w-8 place-items-center rounded-full border border-ink/40">
          <span
            ref={label}
            className="font-display text-[11px] font-bold tracking-widest text-[#04121a] uppercase opacity-0 transition-opacity"
          />
        </div>
      </div>
    </>
  );
}
