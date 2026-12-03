import { useEffect } from 'react';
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

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0B1F3A] px-4 py-6 text-slate-100">
      <div>
        {/* Brand */}
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/20 text-blue-300 ring-1 ring-blue-400/30">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="font-display text-lg font-bold tracking-tight text-white">
                ScholarSpend
              </span>
              <p className="text-[11px] font-medium text-blue-200/75">Student Expense Tracker</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Quick Add CTA */}
        <div className="mt-6">
          <button
            type="button"
            onClick={() => {
              onOpenAddModal();
              onCloseMobile();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-[#0B1F3A]"
          >
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            Add Expense
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Primary navigation" className="mt-6 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                  isActive
                    ? 'bg-white/12 text-white shadow-xs ring-1 ring-white/15'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 ${isActive ? 'text-blue-300' : 'text-slate-400'}`}
                    aria-hidden="true"
                  />
                  {item.label}
                </span>
                {item.id === 'transactions' && transactionCount > 0 && (
                  <span className="rounded-full bg-white/12 px-2 py-0.5 text-[11px] font-semibold text-blue-200">
                    {transactionCount}
                  </span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              onOpenBudgetModal();
              onCloseMobile();
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/8 hover:text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <Wallet className="h-4 w-4 text-slate-400" aria-hidden="true" />
            Monthly Budget
          </button>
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
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isOverBudget ? 'bg-rose-400' : percentUsed >= 80 ? 'bg-amber-400' : 'bg-emerald-400'
              }`}
              style={{ width: `${percentUsed}%` }}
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
            <button
              type="button"
              onClick={() => {
                onLogout();
                onCloseMobile();
              }}
              aria-label="Sign out"
              title="Sign out"
              className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white focus:outline-none focus:ring-2 focus:ring-blue-400"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-50 w-72 max-w-[85vw]">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
