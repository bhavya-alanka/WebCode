import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Wallet, X } from 'lucide-react';
import { formatINR } from '../utils/formatters';
import {
  BUTTON_PRESS_PROPS,
  modalBackdropVariants,
  modalPanelVariants,
  validationErrorVariants,
} from '../utils/motion';

const PRESET_BUDGETS = [5000, 10000, 15000, 20000];

export default function BudgetModal({ isOpen, currentBudget, onSave, onClose }) {
  const [amount, setAmount] = useState(String(currentBudget));
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setAmount(String(currentBudget));
      setError('');
    }
  }, [isOpen, currentBudget]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const numeric = Number(amount);
    if (!amount.trim() || !Number.isFinite(numeric) || numeric <= 0) {
      setError('Please enter a valid positive budget amount in INR.');
      return;
    }
    if (numeric > 10000000) {
      setError('Budget cannot exceed ₹1,00,00,000.');
      return;
    }
    onSave(Math.round(numeric * 100) / 100);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          variants={modalBackdropVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="budget-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            variants={modalPanelVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0F4C81]">
                  <Wallet className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 id="budget-modal-title" className="text-lg font-bold text-slate-900">
                    Set Monthly Budget
                  </h3>
                  <p className="mt-0.5 text-sm text-slate-500">
                    Track your spending limit in INR (₹)
                  </p>
                </div>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={onClose}
                aria-label="Close budget modal"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </motion.button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="monthly-budget-input"
                  className="block text-sm font-semibold text-slate-700"
                >
                  Monthly Budget (INR ₹) <span className="text-rose-600">*</span>
                </label>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
                    ₹
                  </span>
                  <input
                    id="monthly-budget-input"
                    type="number"
                    min="1"
                    step="100"
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      if (error) setError('');
                    }}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'budget-error' : undefined}
                    placeholder="e.g. 12000"
                    className={`w-full rounded-xl border py-2.5 pl-8 pr-4 text-sm font-medium text-slate-900 transition focus:outline-none focus:ring-2 ${
                      error
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                        : 'border-slate-200 focus:border-[#0F4C81] focus:ring-blue-100'
                    }`}
                  />
                </div>
                <AnimatePresence>
                  {error && (
                    <motion.p
                      id="budget-error"
                      variants={validationErrorVariants}
                      initial="initial"
                      animate="animate"
                      exit="exit"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-rose-600"
                    >
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500">Quick student presets</p>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {PRESET_BUDGETS.map((preset) => (
                    <motion.button
                      key={preset}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        setAmount(String(preset));
                        setError('');
                      }}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                        Number(amount) === preset
                          ? 'border-[#0F4C81] bg-blue-50 text-[#0F4C81]'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {formatINR(preset)}
                    </motion.button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={onClose}
                  className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  Cancel
                </motion.button>
                <motion.button
                  type="submit"
                  {...BUTTON_PRESS_PROPS}
                  className="inline-flex items-center justify-center rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#132F54] focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
                >
                  Save Budget
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
