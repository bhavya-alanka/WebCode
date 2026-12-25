import { AnimatePresence, motion } from 'framer-motion';
import { Search, SlidersHorizontal, ArrowUpDown, RotateCcw, Calendar } from 'lucide-react';
import { CATEGORY_NAMES } from '../constants/categories';
import { EASE_FINTECH } from '../utils/motion';

export default function SearchAndFilter({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedDate,
  onDateChange,
  sortOrder,
  onSortChange,
  onResetFilters,
  resultCount,
  totalCount,
}) {
  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedDate !== '' ||
    sortOrder !== 'newest';

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        {/* Search input */}
        <div className="relative lg:col-span-5">
          <label htmlFor="expense-search" className="sr-only">
            Search transactions
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="expense-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search description, category, or amount..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#0F4C81] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* Category filter */}
        <div className="relative lg:col-span-3">
          <label htmlFor="filter-category" className="sr-only">
            Filter by category
          </label>
          <SlidersHorizontal
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <select
            id="filter-category"
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3 text-sm font-medium text-slate-700 transition hover:border-slate-300 focus:border-[#0F4C81] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
          >
            <option value="All">All Categories</option>
            {CATEGORY_NAMES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Date filter */}
        <div className="relative lg:col-span-2">
          <label htmlFor="filter-date" className="sr-only">
            Filter by date
          </label>
          <Calendar
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 lg:hidden"
            aria-hidden="true"
          />
          <input
            id="filter-date"
            type="date"
            value={selectedDate}
            onChange={(e) => onDateChange(e.target.value)}
            aria-label="Filter by exact date"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-2.5 text-sm text-slate-700 transition hover:border-slate-300 focus:border-[#0F4C81] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 lg:pl-3"
          />
        </div>

        {/* Sort order */}
        <div className="relative lg:col-span-2">
          <label htmlFor="sort-order" className="sr-only">
            Sort transactions
          </label>
          <ArrowUpDown
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <select
            id="sort-order"
            value={sortOrder}
            onChange={(e) => onSortChange(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 text-sm font-medium text-slate-700 transition hover:border-slate-300 focus:border-[#0F4C81] focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          Showing <strong className="font-semibold text-slate-800">{resultCount}</strong> of{' '}
          <strong className="font-semibold text-slate-800">{totalCount}</strong> transactions
          {selectedDate ? ` on ${selectedDate}` : ''}
        </span>

        <AnimatePresence>
          {hasActiveFilters && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.16, ease: EASE_FINTECH }}
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-semibold text-[#0F4C81] transition hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Filters
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
