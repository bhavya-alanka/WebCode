import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Menu,
  PlusCircle,
  CalendarDays,
  LayoutDashboard,
  ReceiptText,
  PieChart,
  GraduationCap,
} from 'lucide-react';
import AuthScreen from './components/AuthScreen';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ExpenseForm from './components/ExpenseForm';
import ConfirmationModal from './components/ConfirmationModal';
import BudgetModal from './components/BudgetModal';
import ToastContainer from './components/ToastContainer';
import {
  ApiError,
  createExpense,
  deleteExpense,
  fetchExpenses,
  getCurrentUser,
  loadSampleExpensesApi,
  loginUser,
  logoutUser,
  registerUser,
  updateExpense,
  updateMonthlyBudgetApi,
} from './utils/api';
import { formatMonthLabel, getCurrentMonthKey } from './utils/formatters';

const DEFAULT_BUDGET = 12000;

const TAB_TITLES = {
  dashboard: {
    title: 'Expense Dashboard',
    subtitle: 'Track your monthly budget, spending breakdown, and recent transactions.',
  },
  transactions: {
    title: 'Transactions',
    subtitle: 'Search, filter, sort, edit, and manage all recorded expenses.',
  },
  analytics: {
    title: 'Spending Analytics',
    subtitle: 'Visual breakdown of categories and 6-month expenditure trends.',
  },
};

export default function App() {
  const [user, setUser] = useState(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [isDataLoading, setIsDataLoading] = useState(false);

  const [expenses, setExpenses] = useState([]);
  const [monthlyBudget, setMonthlyBudget] = useState(DEFAULT_BUDGET);
  const [selectedMonth, setSelectedMonth] = useState(() => getCurrentMonthKey());
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Filters & sorting
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDate, setSelectedDate] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');

  // Modals
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedDate('');
    setSortOrder('newest');
  }, []);

  const clearSessionState = useCallback(() => {
    setUser(null);
    setExpenses([]);
    setMonthlyBudget(DEFAULT_BUDGET);
    setIsExpenseModalOpen(false);
    setEditingExpense(null);
    setExpenseToDelete(null);
    setIsBudgetModalOpen(false);
    setActiveTab('dashboard');
    handleResetFilters();
  }, [handleResetFilters]);

  const handleApiError = useCallback(
    (error, fallbackMessage) => {
      if (error instanceof ApiError && error.status === 401) {
        clearSessionState();
        addToast('Your session expired. Please sign in again.', 'info');
        return;
      }
      addToast(error?.message || fallbackMessage, 'error');
    },
    [clearSessionState, addToast]
  );

  const loadUserWorkspace = useCallback(async (authenticatedUser) => {
    setIsDataLoading(true);
    try {
      const items = await fetchExpenses();
      setExpenses(items);
      setMonthlyBudget(authenticatedUser.monthlyBudget || DEFAULT_BUDGET);
      setUser(authenticatedUser);
    } finally {
      setIsDataLoading(false);
    }
  }, []);

  // Check active session on mount
  useEffect(() => {
    let active = true;
    async function bootstrapSession() {
      try {
        const currentUser = await getCurrentUser();
        if (!active) return;
        await loadUserWorkspace(currentUser);
      } catch (error) {
        if (!active) return;
        if (!(error instanceof ApiError && error.status === 401)) {
          addToast('Could not connect to server. Please try again.', 'error');
        }
        setUser(null);
      } finally {
        if (active) setIsAuthChecking(false);
      }
    }
    bootstrapSession();
    return () => {
      active = false;
    };
  }, [loadUserWorkspace, addToast]);

  const handleLogin = useCallback(
    async (credentials) => {
      const loggedInUser = await loginUser(credentials);
      handleResetFilters();
      setSelectedMonth(getCurrentMonthKey());
      await loadUserWorkspace(loggedInUser);
      addToast(`Welcome back, ${loggedInUser.name}!`, 'success');
    },
    [handleResetFilters, loadUserWorkspace, addToast]
  );

  const handleRegister = useCallback(
    async (payload) => {
      const createdUser = await registerUser(payload);
      handleResetFilters();
      setSelectedMonth(getCurrentMonthKey());
      await loadUserWorkspace(createdUser);
      addToast(`Account created. Welcome, ${createdUser.name}!`, 'success');
    },
    [handleResetFilters, loadUserWorkspace, addToast]
  );

  const handleLogout = useCallback(async () => {
    try {
      await logoutUser();
    } catch {
      // Clear local session regardless
    }
    clearSessionState();
    addToast('Signed out successfully.', 'info');
  }, [clearSessionState, addToast]);

  // Derived data for selected month
  const monthlyExpenses = useMemo(
    () => expenses.filter((expense) => expense.date.startsWith(selectedMonth)),
    [expenses, selectedMonth]
  );

  const monthlyTotal = useMemo(
    () => monthlyExpenses.reduce((sum, expense) => sum + expense.amount, 0),
    [monthlyExpenses]
  );

  // Filtered and sorted transactions
  const filteredExpenses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = expenses.filter((expense) => {
      if (selectedCategory !== 'All' && expense.category !== selectedCategory) {
        return false;
      }
      if (selectedDate && expense.date !== selectedDate) {
        return false;
      }
      if (query) {
        const matchesDesc = expense.description.toLowerCase().includes(query);
        const matchesCat = expense.category.toLowerCase().includes(query);
        const matchesAmt = String(expense.amount).includes(query);
        const matchesDate = expense.date.includes(query);
        if (!matchesDesc && !matchesCat && !matchesAmt && !matchesDate) {
          return false;
        }
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      const dateCompare = a.date.localeCompare(b.date);
      if (dateCompare !== 0) {
        return sortOrder === 'newest' ? -dateCompare : dateCompare;
      }
      const createdA = a.createdAt || 0;
      const createdB = b.createdAt || 0;
      return sortOrder === 'newest' ? createdB - createdA : createdA - createdB;
    });
  }, [expenses, searchQuery, selectedCategory, selectedDate, sortOrder]);

  // Modal & CRUD handlers
  const handleOpenAddModal = useCallback(() => {
    setEditingExpense(null);
    setIsExpenseModalOpen(true);
  }, []);

  const handleOpenEditModal = useCallback((expense) => {
    setEditingExpense(expense);
    setIsExpenseModalOpen(true);
  }, []);

  const handleCloseExpenseModal = useCallback(() => {
    setIsExpenseModalOpen(false);
    setEditingExpense(null);
  }, []);

  const handleSaveExpense = useCallback(
    async (formValues) => {
      const expenseMonth = formValues.date.slice(0, 7);

      try {
        if (editingExpense) {
          const updated = await updateExpense(editingExpense.id, formValues);
          setExpenses((prev) =>
            prev.map((item) => (item.id === editingExpense.id ? updated : item))
          );
          if (expenseMonth !== selectedMonth) {
            setSelectedMonth(expenseMonth);
          }
          addToast('Expense updated successfully.', 'success');
        } else {
          const created = await createExpense(formValues);
          setExpenses((prev) => [created, ...prev]);
          if (expenseMonth !== selectedMonth) {
            setSelectedMonth(expenseMonth);
          }
          addToast('Expense added successfully.', 'success');
        }

        handleCloseExpenseModal();
      } catch (error) {
        handleApiError(error, 'Failed to save expense.');
      }
    },
    [editingExpense, selectedMonth, addToast, handleCloseExpenseModal, handleApiError]
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!expenseToDelete) return;
    const targetId = expenseToDelete.id;
    try {
      await deleteExpense(targetId);
      setExpenses((prev) => prev.filter((item) => item.id !== targetId));
      setExpenseToDelete(null);
      addToast('Expense deleted.', 'info');
    } catch (error) {
      setExpenseToDelete(null);
      handleApiError(error, 'Failed to delete expense.');
    }
  }, [expenseToDelete, addToast, handleApiError]);

  const handleSaveBudget = useCallback(
    async (newBudget) => {
      try {
        const savedBudget = await updateMonthlyBudgetApi(newBudget);
        setMonthlyBudget(savedBudget);
        setUser((prev) => (prev ? { ...prev, monthlyBudget: savedBudget } : prev));
        setIsBudgetModalOpen(false);
        addToast('Monthly budget updated.', 'success');
      } catch (error) {
        handleApiError(error, 'Failed to update monthly budget.');
      }
    },
    [addToast, handleApiError]
  );

  const handleLoadSampleData = useCallback(async () => {
    try {
      const sample = await loadSampleExpensesApi();
      setExpenses(sample);
      setSelectedMonth(getCurrentMonthKey());
      handleResetFilters();
      addToast('Sample student expenses loaded.', 'info');
    } catch (error) {
      handleApiError(error, 'Failed to load sample expenses.');
    }
  }, [addToast, handleResetFilters, handleApiError]);

  if (isAuthChecking) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0B1F3A] text-blue-300 shadow-sm">
          <GraduationCap className="h-6 w-6 animate-pulse" aria-hidden="true" />
        </div>
        <p className="mt-4 text-sm font-semibold text-slate-700">Loading ScholarSpend...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <AuthScreen onLogin={handleLogin} onRegister={handleRegister} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  const pageMeta = TAB_TITLES[activeTab] || TAB_TITLES.dashboard;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        user={user}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenAddModal={handleOpenAddModal}
        onOpenBudgetModal={() => setIsBudgetModalOpen(true)}
        onLogout={handleLogout}
        monthlyTotal={monthlyTotal}
        monthlyBudget={monthlyBudget}
        transactionCount={expenses.length}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col pb-20 lg:pb-8 lg:pl-64">
        {/* Top Header */}
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsMobileSidebarOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-xl border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600 lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>

              <div>
                <h1 className="font-display text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                  {pageMeta.title}
                </h1>
                <p className="hidden text-xs text-slate-500 sm:block">{pageMeta.subtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Month Picker */}
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
                <CalendarDays className="h-4 w-4 text-[#0F4C81]" aria-hidden="true" />
                <label htmlFor="dashboard-month-picker" className="sr-only">
                  Select dashboard month
                </label>
                <input
                  id="dashboard-month-picker"
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => {
                    if (e.target.value) setSelectedMonth(e.target.value);
                  }}
                  title={`Viewing ${formatMonthLabel(selectedMonth, true)}`}
                  className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none sm:text-sm"
                />
              </div>

              <button
                type="button"
                onClick={handleOpenAddModal}
                className="hidden items-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-[#132F54] focus:outline-none focus:ring-2 focus:ring-blue-600 sm:inline-flex"
              >
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                Add Expense
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {isDataLoading ? (
            <div className="flex items-center justify-center py-20 text-sm font-medium text-slate-500">
              Loading your expenses...
            </div>
          ) : (
            <Dashboard
              activeTab={activeTab}
              expenses={expenses}
              monthlyExpenses={monthlyExpenses}
              filteredExpenses={filteredExpenses}
              monthlyTotal={monthlyTotal}
              monthlyBudget={monthlyBudget}
              selectedMonth={selectedMonth}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              selectedDate={selectedDate}
              onDateChange={setSelectedDate}
              sortOrder={sortOrder}
              onSortChange={setSortOrder}
              onResetFilters={handleResetFilters}
              onOpenAddModal={handleOpenAddModal}
              onEditExpense={handleOpenEditModal}
              onDeleteExpense={setExpenseToDelete}
              onOpenBudgetModal={() => setIsBudgetModalOpen(true)}
              onLoadSampleData={handleLoadSampleData}
              onViewAllTransactions={() => setActiveTab('transactions')}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-2 py-1.5 backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto flex max-w-md items-center justify-around">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition ${
              activeTab === 'dashboard' ? 'text-[#0F4C81]' : 'text-slate-500'
            }`}
          >
            <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
            Dashboard
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('transactions')}
            className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition ${
              activeTab === 'transactions' ? 'text-[#0F4C81]' : 'text-slate-500'
            }`}
          >
            <ReceiptText className="h-5 w-5" aria-hidden="true" />
            Transactions
          </button>

          <button
            type="button"
            onClick={handleOpenAddModal}
            aria-label="Add Expense"
            className="flex flex-col items-center gap-0.5 rounded-xl bg-[#0B1F3A] px-3.5 py-1.5 text-[11px] font-semibold text-white shadow-xs"
          >
            <PlusCircle className="h-5 w-5" aria-hidden="true" />
            Add
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('analytics')}
            className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-semibold transition ${
              activeTab === 'analytics' ? 'text-[#0F4C81]' : 'text-slate-500'
            }`}
          >
            <PieChart className="h-5 w-5" aria-hidden="true" />
            Analytics
          </button>
        </div>
      </nav>

      {/* Modals */}
      <ExpenseForm
        isModal
        isOpen={isExpenseModalOpen}
        initialExpense={editingExpense}
        onSubmit={handleSaveExpense}
        onCancel={handleCloseExpenseModal}
      />

      <ConfirmationModal
        isOpen={Boolean(expenseToDelete)}
        title="Delete Expense"
        message="Are you sure you want to permanently remove this transaction from your records?"
        confirmLabel="Delete Expense"
        expense={expenseToDelete}
        onConfirm={handleConfirmDelete}
        onCancel={() => setExpenseToDelete(null)}
      />

      <BudgetModal
        isOpen={isBudgetModalOpen}
        currentBudget={monthlyBudget}
        onSave={handleSaveBudget}
        onClose={() => setIsBudgetModalOpen(false)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
