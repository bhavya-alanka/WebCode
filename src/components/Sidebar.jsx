import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  ReceiptText,
  PieChart,
  PlusCircle,
  Wallet,
  GraduationCap,
  X,
  LogOut,
} from 'lucide-react';
import { formatINR } from '../utils/formatters';
import {
  BUTTON_PRESS_PROPS,
  EASE_FINTECH,
  drawerVariants,
  modalBackdropVariants,
} from '../utils/motion';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: ReceiptText },
  { id: 'analytics', label: 'Analytics', icon: PieChart },
];

export default function Sidebar({
  user,
  activeTab,
  onSelectTab,
  onOpenAddModal,
  onOpenBudgetModal,
  onLogout,
  monthlyTotal,
  monthlyBudget,
  transactionCount,
  isMobileOpen,
  onCloseMobile,
}) {
  useEffect(() => {
    if (!isMobileOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  const percentUsed =
    monthlyBudget > 0 ? Math.min(100, Math.round((monthlyTotal / monthlyBudget) * 100)) : 0;
  const isOverBudget = monthlyTotal > monthlyBudget;

  const renderSidebarContent = (variant) => (
    <div className="flex h-full flex-col justify-between bg-[#0B1F3A] px-4 py-6 text-slate-100">
      <div>
        {/* Brand */}
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ rotate: -4, scale: 1.04 }}
              transition={{ duration: 0.16, ease: EASE_FINTECH }}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/20 text-blue-300 ring-1 ring-blue-400/30"
            >
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </motion.div>
            <div>
              <span className="font-display text-lg font-bold tracking-tight text-white">
                ScholarSpend
              </span>
              <p className="text-[11px] font-medium text-blue-200/75">Student Expense Tracker</p>
            </div>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </motion.button>
        </div>

        {/* Quick Add CTA */}
        <div className="mt-6">
          <motion.button
            type="button"
            {...BUTTON_PRESS_PROPS}
            onClick={() => {
              onOpenAddModal();
              onCloseMobile();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-[#0B1F3A]"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Add Expense
          </motion.button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Primary navigation" className="mt-6 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileTap={{ scale: 0.985 }}
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={`sidebar-active-pill-${variant}`}
                    transition={{ duration: 0.24, ease: EASE_FINTECH }}
                    className="absolute inset-0 rounded-xl bg-white/12 shadow-xs ring-1 ring-white/15"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10 flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 transition-colors ${
                      isActive ? 'text-blue-300' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  {item.label}
                </span>
                {item.id === 'transactions' && transactionCount > 0 && (
                  <motion.span
                    key={transactionCount}
                    initial={{ scale: 0.85, opacity: 0.7 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.2, ease: EASE_FINTECH }}
                    className="relative z-10 rounded-full bg-white/12 px-2 py-0.5 text-[11px] font-semibold text-blue-200"
                  >
                    {transactionCount}
                  </motion.span>
                )}
              </motion.button>
            );
          })}

          <motion.button
            type="button"
            whileTap={{ scale: 0.985 }}
            onClick={() => {
              onOpenBudgetModal();
              onCloseMobile();
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/8 hover:text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <Wallet className="h-4 w-4 text-slate-400" aria-hidden="true" />
            Monthly Budget
          </motion.button>
        </nav>
      </div>

      {/* Bottom Budget Snapshot & Account Controls */}
      <div className="space-y-3">
        <div className="rounded-2xl border border-white/10 bg-white/6 p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-blue-200/80">Monthly Limit</span>
            <button
              type="button"
              onClick={() => {
                onOpenBudgetModal();
                onCloseMobile();
              }}
              className="font-semibold text-blue-300 transition hover:text-white"
            >
              Adjust
            </button>
          </div>
          <p className="mt-1 font-display text-base font-bold text-white">
            {formatINR(monthlyTotal)}{' '}
            <span className="text-xs font-normal text-slate-300">/ {formatINR(monthlyBudget)}</span>
          </p>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
            <motion.div
              className={`h-full rounded-full ${
                isOverBudget ? 'bg-rose-400' : percentUsed >= 80 ? 'bg-amber-400' : 'bg-emerald-400'
              }`}
              initial={{ width: 0 }}
              animate={{ width: `${percentUsed}%` }}
              transition={{ duration: 0.45, ease: EASE_FINTECH }}
            />
          </div>
        </div>

        {user && (
          <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-500/30 text-xs font-bold uppercase text-blue-200">
                {user.name?.slice(0, 2) || 'ST'}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white">{user.name}</p>
                <p className="truncate text-[11px] text-slate-400">{user.email}</p>
              </div>
            </div>
            <motion.button
              type="button"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => {
                onLogout();
                onCloseMobile();
              }}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </motion.button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {renderSidebarContent('desktop')}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileOpen && (
          <div
            className="fixed inset-0 z-40 flex lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <motion.div
              variants={modalBackdropVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
              onClick={onCloseMobile}
              aria-hidden="true"
            />
            <motion.div
              variants={drawerVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="relative z-50 w-72 max-w-[85vw]"
            >
              {renderSidebarContent('mobile')}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
