import { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { spring } from '../../config/motion';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    ({ message, type = 'info', duration = 3200, actionLabel, onAction }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, message, type, actionLabel, onAction }]);
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ showToast, dismiss }}>
      {children}
      <div
        className="fixed top-4 left-1/2 -translate-x-1/2 z-[150] flex flex-col items-center gap-2 w-full max-w-md px-4 pointer-events-none"
        aria-live="polite"
      >
        <AnimatePresence>
          {toasts.map((t) => {
            const Icon =
              t.type === 'success' ? CheckCircle2 : t.type === 'error' ? AlertCircle : Info;
            const color =
              t.type === 'success'
                ? 'var(--green)'
                : t.type === 'error'
                  ? 'var(--red)'
                  : 'var(--blue)';

            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: -24, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 0.94 }}
                transition={spring.snappy}
                drag="y"
                dragConstraints={{ top: -40, bottom: 0 }}
                onDragEnd={(_, info) => {
                  if (info.offset.y < -18) dismiss(t.id);
                }}
                className="pointer-events-auto ms-glass rounded-full pl-3.5 pr-2 py-2 flex items-center gap-2.5 text-[14px] font-medium"
                style={{ boxShadow: 'var(--shadow-lg)', color: 'var(--text)' }}
              >
                <Icon size={16} style={{ color, flexShrink: 0 }} />
                <span className="leading-snug">{t.message}</span>
                {t.actionLabel && t.onAction && (
                  <button
                    type="button"
                    onClick={() => {
                      t.onAction();
                      dismiss(t.id);
                    }}
                    className="px-2.5 py-1 rounded-full text-[13px] font-semibold cursor-pointer"
                    style={{ background: 'var(--fill)', color: 'var(--blue)' }}
                  >
                    {t.actionLabel}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => dismiss(t.id)}
                  aria-label="Dismiss notification"
                  className="w-6 h-6 rounded-full flex items-center justify-center opacity-60 hover:opacity-100 cursor-pointer"
                >
                  <X size={13} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
