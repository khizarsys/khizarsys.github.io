import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../../store/useStore';
import { CheckIcon, CloseIcon } from './Icons';

/** Global toast notifications (top-center). */
export function Toaster() {
  const toasts = useStore((s) => s.toasts);
  const dismiss = useStore((s) => s.dismissToast);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex flex-col items-center gap-2 px-4" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            className="glass pointer-events-auto flex items-center gap-3 px-4 py-3 text-sm"
            role="status"
          >
            <span
              className={`grid h-6 w-6 place-items-center rounded-full ${
                t.tone === 'error' ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'
              }`}
            >
              {t.tone === 'error' ? <CloseIcon size={14} /> : <CheckIcon size={14} />}
            </span>
            {t.message}
            <button className="ml-2 text-muted hover:text-ink" onClick={() => dismiss(t.id)} aria-label="Dismiss">
              <CloseIcon size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
