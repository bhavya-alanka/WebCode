import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { Pencil, Trash2 } from 'lucide-react';
import { CATEGORY_MAP } from '../constants/categories';
import { formatDate, formatINR } from '../utils/formatters';
import { EASE_FINTECH, listItemVariants } from '../utils/motion';

const ExpenseItem = forwardRef(function ExpenseItem({ expense, onEdit, onDelete }, ref) {
  const categoryMeta = CATEGORY_MAP[expense.category] || CATEGORY_MAP.Other;
  const Icon = categoryMeta.icon;

  return (
    <motion.li
      ref={ref}
      layout="position"
      variants={listItemVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      whileHover={{ y: -1, transition: { duration: 0.14, ease: EASE_FINTECH } }}
      className="group flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-4 transition-colors hover:border-blue-200 hover:bg-slate-50/60 hover:shadow-xs sm:flex-row sm:items-center"
    >
      <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105"
          style={{ backgroundColor: `${categoryMeta.color}15`, color: categoryMeta.color }}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-900">{expense.description}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${categoryMeta.bgClass} ${categoryMeta.textClass} ${categoryMeta.borderClass}`}
            >
              {expense.category}
            </span>
            <span className="text-slate-400" aria-hidden="true">
              •
            </span>
            <time dateTime={expense.date} className="font-medium text-slate-500">
              {formatDate(expense.date)}
            </time>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-2.5 sm:justify-end sm:border-t-0 sm:pt-0">
        <span className="font-display text-base font-bold text-slate-900 sm:text-right">
          {formatINR(expense.amount)}
        </span>

        <div className="flex items-center gap-1">
          <motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => onEdit(expense)}
            aria-label={`Edit expense ${expense.description}`}
            title="Edit expense"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-[#0F4C81] focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => onDelete(expense)}
            aria-label={`Delete expense ${expense.description}`}
            title="Delete expense"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </motion.button>
        </div>
      </div>
    </motion.li>
  );
});

export default ExpenseItem;
