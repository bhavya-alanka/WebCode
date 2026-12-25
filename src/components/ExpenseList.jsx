import { AnimatePresence, motion } from 'framer-motion';
import { PlusCircle, Receipt, SearchX, Sparkles } from 'lucide-react';
import ExpenseItem from './ExpenseItem';
import { BUTTON_PRESS_PROPS, EASE_FINTECH, cardEntranceVariants } from '../utils/motion';

export default function ExpenseList({
  expenses,
  totalExpenseCount,
  onEdit,
  onDelete,
  onAddNew,
  onLoadSampleData,
  onResetFilters,
}) {
  if (totalExpenseCount === 0) {
    return (
      <motion.div
        variants={cardEntranceVariants}
        initial="initial"
        animate="animate"
        className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-6 py-14 text-center"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3, ease: EASE_FINTECH }}
          className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0B1F3A] text-white shadow-sm"
        >
          <Receipt className="h-7 w-7" aria-hidden="true" />
        </motion.div>
        <h3 className="mt-4 text-base font-bold text-slate-900">No expenses recorded yet</h3>
        <p className="mt-1.5 max-w-md text-sm text-slate-500">
          Start tracking your hostel fees, mess meals, books, and daily student spending in INR
          (₹). Your expenses are stored securely in your account.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <motion.button
            type="button"
            {...BUTTON_PRESS_PROPS}
            onClick={onAddNew}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#132F54] focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Add First Expense
          </motion.button>
          {onLoadSampleData && (
            <motion.button
              type="button"
              {...BUTTON_PRESS_PROPS}
              onClick={onLoadSampleData}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <Sparkles className="h-4 w-4 text-[#0F4C81]" aria-hidden="true" />
              Load Sample Data
            </motion.button>
          )}
        </div>
      </motion.div>
    );
  }

  if (expenses.length === 0) {
    return (
      <motion.div
        variants={cardEntranceVariants}
        initial="initial"
        animate="animate"
        className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-12 text-center"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <SearchX className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-3 text-sm font-bold text-slate-800">No matching transactions</h3>
        <p className="mt-1 max-w-sm text-xs text-slate-500">
          Try adjusting your search term, category filter, or date selection.
        </p>
        {onResetFilters && (
          <motion.button
            type="button"
            {...BUTTON_PRESS_PROPS}
            onClick={onResetFilters}
            className="mt-4 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0F4C81] transition hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            Clear All Filters
          </motion.button>
        )}
      </motion.div>
    );
  }

  return (
    <ul className="space-y-2.5" aria-label="Expense transactions">
      <AnimatePresence initial={false}>
        {expenses.map((expense) => (
          <ExpenseItem
            key={expense.id}
            expense={expense}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </AnimatePresence>
    </ul>
  );
}
