import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { PlusCircle, Sparkles, TrendingUp, Award, Calculator } from 'lucide-react';
import SummaryCards from './SummaryCards';
import CategoryChart from './CategoryChart';
import MonthlyChart from './MonthlyChart';
import SearchAndFilter from './SearchAndFilter';
import ExpenseList from './ExpenseList';
import AnimatedNumber from './AnimatedNumber';
import { formatINR, formatMonthLabel } from '../utils/formatters';
import {
  BUTTON_PRESS_PROPS,
  CARD_HOVER_PROPS,
  cardEntranceVariants,
  staggerContainerVariants,
} from '../utils/motion';

export default function Dashboard({
  activeTab,
  expenses,
  monthlyExpenses,
  filteredExpenses,
  monthlyTotal,
  monthlyBudget,
  selectedMonth,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  selectedDate,
  onDateChange,
  sortOrder,
  onSortChange,
  onResetFilters,
  onOpenAddModal,
  onEditExpense,
  onDeleteExpense,
  onOpenBudgetModal,
  onLoadSampleData,
  onViewAllTransactions,
}) {
  const filteredTotal = useMemo(
    () => filteredExpenses.reduce((sum, item) => sum + item.amount, 0),
    [filteredExpenses]
  );

  const insights = useMemo(() => {
    if (monthlyExpenses.length === 0) {
      return { topCategory: '—', topAmount: 0, avgTransaction: 0 };
    }
    const byCat = {};
    for (const item of monthlyExpenses) {
      byCat[item.category] = (byCat[item.category] || 0) + item.amount;
    }
    let topCategory = '—';
    let topAmount = 0;
    for (const [cat, amt] of Object.entries(byCat)) {
      if (amt > topAmount) {
        topCategory = cat;
        topAmount = amt;
      }
    }
    const avgTransaction = monthlyTotal / monthlyExpenses.length;
    return { topCategory, topAmount, avgTransaction };
  }, [monthlyExpenses, monthlyTotal]);

  const showRecentLimit =
    activeTab === 'dashboard' &&
    searchQuery.trim() === '' &&
    selectedCategory === 'All' &&
    selectedDate === '' &&
    sortOrder === 'newest';

  const displayedDashboardExpenses = showRecentLimit
    ? filteredExpenses.slice(0, 6)
    : filteredExpenses;

  if (activeTab === 'transactions') {
    return (
      <div className="space-y-6">
        <motion.section
          variants={cardEntranceVariants}
          initial="initial"
          animate="animate"
          className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">All Transactions</h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Search, filter, sort, edit, or delete your recorded expenses
              </p>
            </div>
            <div className="flex items-center gap-3">
              {filteredExpenses.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs">
                  <span className="text-slate-500">Filtered Total: </span>
                  <strong className="font-bold text-slate-900">
                    <AnimatedNumber value={filteredTotal} formatter={formatINR} />
                  </strong>
                </div>
              )}
              <motion.button
                type="button"
                {...BUTTON_PRESS_PROPS}
                onClick={onOpenAddModal}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#132F54] focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                Add Expense
              </motion.button>
            </div>
          </div>

          <SearchAndFilter
            searchQuery={searchQuery}
            onSearchChange={onSearchChange}
            selectedCategory={selectedCategory}
            onCategoryChange={onCategoryChange}
            selectedDate={selectedDate}
            onDateChange={onDateChange}
            sortOrder={sortOrder}
            onSortChange={onSortChange}
            onResetFilters={onResetFilters}
            resultCount={filteredExpenses.length}
            totalCount={expenses.length}
          />

          <div className="mt-5">
            <ExpenseList
              expenses={filteredExpenses}
              totalExpenseCount={expenses.length}
              onEdit={onEditExpense}
              onDelete={onDeleteExpense}
              onAddNew={onOpenAddModal}
              onLoadSampleData={onLoadSampleData}
              onResetFilters={onResetFilters}
            />
          </div>
        </motion.section>
      </div>
    );
  }

  if (activeTab === 'analytics') {
    return (
      <div className="space-y-6">
        <SummaryCards
          monthlyTotal={monthlyTotal}
          monthlyCount={monthlyExpenses.length}
          totalTransactionsCount={expenses.length}
          monthlyBudget={monthlyBudget}
          selectedMonth={selectedMonth}
          onEditBudget={onOpenBudgetModal}
        />

        <motion.div
          variants={staggerContainerVariants}
          initial="initial"
          animate="animate"
          className="grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          <motion.div
            variants={cardEntranceVariants}
            {...CARD_HOVER_PROPS}
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
          >
            <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Award className="h-4 w-4 text-[#0F4C81]" aria-hidden="true" />
              Top Category ({formatMonthLabel(selectedMonth)})
            </div>
            <p className="mt-2 font-display text-xl font-bold text-slate-900">
              {insights.topCategory}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {insights.topAmount > 0 ? formatINR(insights.topAmount) : 'No expenses this month'}
            </p>
          </motion.div>

          <motion.div
            variants={cardEntranceVariants}
            {...CARD_HOVER_PROPS}
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
          >
            <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <Calculator className="h-4 w-4 text-teal-600" aria-hidden="true" />
              Avg. Per Expense
            </div>
            <p className="mt-2 font-display text-xl font-bold text-slate-900">
              <AnimatedNumber value={insights.avgTransaction} formatter={formatINR} />
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Across {monthlyExpenses.length} transaction{monthlyExpenses.length === 1 ? '' : 's'}
            </p>
          </motion.div>

          <motion.div
            variants={cardEntranceVariants}
            {...CARD_HOVER_PROPS}
            className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
          >
            <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <TrendingUp className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              Budget Status
            </div>
            <p className="mt-2 font-display text-xl font-bold text-slate-900">
              {monthlyTotal <= monthlyBudget ? 'On Track' : 'Over Budget'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {monthlyBudget > 0
                ? `${Math.round((monthlyTotal / monthlyBudget) * 100)}% of ${formatINR(monthlyBudget)} spent`
                : 'Set a monthly budget'}
            </p>
          </motion.div>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <CategoryChart expenses={monthlyExpenses} selectedMonth={selectedMonth} />
          <MonthlyChart
            expenses={expenses}
            selectedMonth={selectedMonth}
            monthlyBudget={monthlyBudget}
          />
        </div>
      </div>
    );
  }

  // Default: complete unified Dashboard
  return (
    <div className="space-y-6">
      <SummaryCards
        monthlyTotal={monthlyTotal}
        monthlyCount={monthlyExpenses.length}
        totalTransactionsCount={expenses.length}
        monthlyBudget={monthlyBudget}
        selectedMonth={selectedMonth}
        onEditBudget={onOpenBudgetModal}
      />

      {/* Charts & Breakdown */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <CategoryChart expenses={monthlyExpenses} selectedMonth={selectedMonth} />
        <MonthlyChart
          expenses={expenses}
          selectedMonth={selectedMonth}
          monthlyBudget={monthlyBudget}
        />
      </div>

      {/* Recent Transactions & Management */}
      <motion.section
        aria-label="Recent Transactions and Expense Management"
        variants={cardEntranceVariants}
        initial="initial"
        animate="animate"
        className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {showRecentLimit ? 'Recent Transactions' : 'Filtered Transactions'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Search, filter by category or date, edit, and manage your daily expenses
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {expenses.length === 0 && (
              <motion.button
                type="button"
                {...BUTTON_PRESS_PROPS}
                onClick={onLoadSampleData}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#0F4C81]" aria-hidden="true" />
                Load Sample Data
              </motion.button>
            )}
            <motion.button
              type="button"
              {...BUTTON_PRESS_PROPS}
              onClick={onOpenAddModal}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#132F54] focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              Add Expense
            </motion.button>
          </div>
        </div>

        <SearchAndFilter
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          selectedCategory={selectedCategory}
          onCategoryChange={onCategoryChange}
          selectedDate={selectedDate}
          onDateChange={onDateChange}
          sortOrder={sortOrder}
          onSortChange={onSortChange}
          onResetFilters={onResetFilters}
          resultCount={filteredExpenses.length}
          totalCount={expenses.length}
        />

        <div className="mt-4">
          <ExpenseList
            expenses={displayedDashboardExpenses}
            totalExpenseCount={expenses.length}
            onEdit={onEditExpense}
            onDelete={onDeleteExpense}
            onAddNew={onOpenAddModal}
            onLoadSampleData={onLoadSampleData}
            onResetFilters={onResetFilters}
          />
        </div>

        {showRecentLimit && filteredExpenses.length > 6 && (
          <div className="mt-4 flex justify-center border-t border-slate-100 pt-4">
            <motion.button
              type="button"
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.98 }}
              onClick={onViewAllTransactions}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-[#0F4C81] transition hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              View all {filteredExpenses.length} transactions →
            </motion.button>
          </div>
        )}
      </motion.section>
    </div>
  );
}
