import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { toastVariants } from '../utils/motion';

const TOAST_STYLES = {
  success: {
    container: 'border-emerald-200 bg-white text-slate-800 shadow-lg shadow-slate-900/10',
    icon: CheckCircle2,
    iconClass: 'text-emerald-600',
  },
  error: {
    container: 'border-rose-200 bg-white text-slate-800 shadow-lg shadow-slate-900/10',
    icon: AlertCircle,
    iconClass: 'text-rose-600',
  },
  info: {
    container: 'border-blue-200 bg-white text-slate-800 shadow-lg shadow-slate-900/10',
    icon: Info,
    iconClass: 'text-blue-700',
  },
};

export default function ToastContainer({ toasts, onDismiss }) {
  return (
    <div
      className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const style = TOAST_STYLES[toast.type] || TOAST_STYLES.info;
          const Icon = style.icon;

          return (
            <motion.div
              key={toast.id}
              layout
              variants={toastVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              role="status"
              className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${style.container}`}
            >
              <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${style.iconClass}`} aria-hidden="true" />
              <p className="flex-1 text-sm font-medium leading-snug text-slate-800">
                {toast.message}
              </p>
              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => onDismiss(toast.id)}
                aria-label="Dismiss notification"
                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
