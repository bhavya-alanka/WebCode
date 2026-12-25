import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PlusCircle, Save, X } from 'lucide-react';
import { CATEGORY_NAMES } from '../constants/categories';
import { getTodayDateString } from '../utils/formatters';
import {
  BUTTON_PRESS_PROPS,
  modalBackdropVariants,
  modalPanelVariants,
  validationErrorVariants,
} from '../utils/motion';

function getInitialFormState(initialExpense) {
  if (initialExpense) {
    return {
      date: initialExpense.date,
      amount: String(initialExpense.amount),
      category: initialExpense.category,
      description: initialExpense.description,
    };
  }
  return {
    date: getTodayDateString(),
    amount: '',
    category: 'Food',
    description: '',
  };
}

export default function ExpenseForm({
  isOpen = true,
  isModal = false,
  initialExpense = null,
  onSubmit,
  onCancel,
}) {
  const isEditing = Boolean(initialExpense);
  const [formData, setFormData] = useState(() => getInitialFormState(initialExpense));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setFormData(getInitialFormState(initialExpense));
      setErrors({});
    }
  }, [isOpen, initialExpense]);

  useEffect(() => {
    if (!isModal || !isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && onCancel) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModal, isOpen, onCancel]);

  const validate = () => {
    const nextErrors = {};

    if (!formData.date || !/^\d{4}-\d{2}-\d{2}$/.test(formData.date)) {
      nextErrors.date = 'Please select a valid date.';
    }

    const rawAmount = String(formData.amount).trim();
    const numericAmount = Number(rawAmount);
    if (!rawAmount || !Number.isFinite(numericAmount)) {
      nextErrors.amount = 'Please enter a valid expense amount.';
    } else if (numericAmount <= 0) {
      nextErrors.amount = 'Amount must be greater than ₹0.';
    } else if (numericAmount > 10000000) {
      nextErrors.amount = 'Amount cannot exceed ₹1,00,00,000.';
    }

    if (!CATEGORY_NAMES.includes(formData.category)) {
      nextErrors.category = 'Please choose a valid category.';
    }

    const trimmedDescription = formData.description.trim();
    if (!trimmedDescription) {
      nextErrors.description = 'Please enter a short description.';
    } else if (trimmedDescription.length < 2) {
      nextErrors.description = 'Description must be at least 2 characters.';
    } else if (trimmedDescription.length > 120) {
      nextErrors.description = 'Description must be 120 characters or fewer.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field) => (event) => {
    const value = event.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    const cleanAmount = Math.round(Number(formData.amount) * 100) / 100;
    onSubmit({
      date: formData.date,
      amount: cleanAmount,
      category: formData.category,
      description: formData.description.trim(),
    });

    if (!isEditing && !isModal) {
      setFormData(getInitialFormState(null));
      setErrors({});
    }
  };

  const formContent = (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="expense-date" className="block text-sm font-semibold text-slate-700">
            Date <span className="text-rose-600">*</span>
          </label>
          <input
            id="expense-date"
            type="date"
            value={formData.date}
            onChange={handleChange('date')}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={errors.date ? 'expense-date-error' : undefined}
            className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:outline-none focus:ring-2 ${
              errors.date
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                : 'border-slate-200 focus:border-[#0F4C81] focus:ring-blue-100'
            }`}
          />
          <AnimatePresence>
            {errors.date && (
              <motion.p
                id="expense-date-error"
                variants={validationErrorVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                role="alert"
                className="mt-1 text-xs font-medium text-rose-600"
              >
                {errors.date}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div>
          <label htmlFor="expense-amount" className="block text-sm font-semibold text-slate-700">
            Amount (INR ₹) <span className="text-rose-600">*</span>
          </label>
          <div className="relative mt-1.5">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
              ₹
            </span>
            <input
              id="expense-amount"
              type="number"
              min="0.01"
              step="0.01"
              inputMode="decimal"
              placeholder="0.00"
              value={formData.amount}
              onChange={handleChange('amount')}
              onKeyDown={(e) => {
                if (e.key === '-' || e.key === 'e' || e.key === 'E' || e.key === '+') {
                  e.preventDefault();
                }
              }}
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? 'expense-amount-error' : undefined}
              className={`w-full rounded-xl border bg-white py-2.5 pl-8 pr-3.5 text-sm font-medium text-slate-900 transition focus:outline-none focus:ring-2 ${
                errors.amount
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                  : 'border-slate-200 focus:border-[#0F4C81] focus:ring-blue-100'
              }`}
            />
          </div>
          <AnimatePresence>
            {errors.amount && (
              <motion.p
                id="expense-amount-error"
                variants={validationErrorVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                role="alert"
                className="mt-1 text-xs font-medium text-rose-600"
              >
                {errors.amount}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div>
        <label htmlFor="expense-category" className="block text-sm font-semibold text-slate-700">
          Category <span className="text-rose-600">*</span>
        </label>
        <select
          id="expense-category"
          value={formData.category}
          onChange={handleChange('category')}
          aria-invalid={Boolean(errors.category)}
          aria-describedby={errors.category ? 'expense-category-error' : undefined}
          className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:outline-none focus:ring-2 ${
            errors.category
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
              : 'border-slate-200 focus:border-[#0F4C81] focus:ring-blue-100'
          }`}
        >
          {CATEGORY_NAMES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
        <AnimatePresence>
          {errors.category && (
            <motion.p
              id="expense-category-error"
              variants={validationErrorVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              role="alert"
              className="mt-1 text-xs font-medium text-rose-600"
            >
              {errors.category}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="expense-description" className="block text-sm font-semibold text-slate-700">
            Description <span className="text-rose-600">*</span>
          </label>
          <span className="text-xs text-slate-400">{formData.description.length}/120</span>
        </div>
        <input
          id="expense-description"
          type="text"
          maxLength={120}
          placeholder="e.g., Campus canteen lunch, Metro pass, Textbooks"
          value={formData.description}
          onChange={handleChange('description')}
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? 'expense-description-error' : undefined}
          className={`mt-1.5 w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 transition focus:outline-none focus:ring-2 ${
            errors.description
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
              : 'border-slate-200 focus:border-[#0F4C81] focus:ring-blue-100'
          }`}
        />
        <AnimatePresence>
          {errors.description && (
            <motion.p
              id="expense-description-error"
              variants={validationErrorVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              role="alert"
              className="mt-1 text-xs font-medium text-rose-600"
            >
              {errors.description}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
        {onCancel && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={onCancel}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            Cancel
          </motion.button>
        )}
        <motion.button
          type="submit"
          {...BUTTON_PRESS_PROPS}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#132F54] focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
        >
          {isEditing ? (
            <>
              <Save className="h-4 w-4" aria-hidden="true" />
              Save Changes
            </>
          ) : (
            <>
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              Add Expense
            </>
          )}
        </motion.button>
      </div>
    </form>
  );

  if (!isModal) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="mb-4">
          <h3 className="text-base font-bold text-slate-900">
            {isEditing ? 'Edit Expense' : 'Quick Add Expense'}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Record daily student expenses in INR (₹)
          </p>
        </div>
        {formContent}
      </div>
    );
  }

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
          aria-labelledby="expense-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget && onCancel) onCancel();
          }}
        >
          <motion.div
            variants={modalPanelVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h3 id="expense-modal-title" className="text-lg font-bold text-slate-900">
                  {isEditing ? 'Edit Expense' : 'Add New Expense'}
                </h3>
                <p className="mt-0.5 text-sm text-slate-500">
                  {isEditing
                    ? 'Update the transaction details below.'
                    : 'Log a new student expense to update your budget and charts.'}
                </p>
              </div>
              {onCancel && (
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={onCancel}
                  aria-label="Close expense form"
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </motion.button>
              )}
            </div>
            {formContent}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
