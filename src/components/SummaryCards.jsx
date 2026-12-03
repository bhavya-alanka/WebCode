import {
  IndianRupee,
  ReceiptText,
  Wallet,
  PiggyBank,
  Pencil,
  TrendingUp,
} from 'lucide-react';
import { formatINR, formatMonthLabel } from '../utils/formatters';

export default function SummaryCards({
  monthlyTotal,
  monthlyCount,
  totalTransactionsCount,
  monthlyBudget,
  selectedMonth,
  onEditBudget,
}) {
  const remaining = monthlyBudget - monthlyTotal;
  const isOverBudget = remaining < 0;
  const percentUsed = monthlyBudget > 0 ? Math.min(100, Math.round((monthlyTotal / monthlyBudget) * 100)) : 0;
  const rawPercentUsed = monthlyBudget > 0 ? Math.round((monthlyTotal / monthlyBudget) * 100) : 0;

  let remainingTone = {
    badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconBg: 'bg-emerald-50 text-emerald-700',
    amountColor: 'text-emerald-700',
    barColor: 'bg-emerald-600',
    statusText: `${Math.max(0, 100 - rawPercentUsed)}% left`,
  };

  if (isOverBudget) {
    remainingTone = {
      badgeBg: 'bg-rose-50 text-rose-700 border-rose-200',
      iconBg: 'bg-rose-50 text-rose-600',
      amountColor: 'text-rose-600',
      barColor: 'bg-rose-600',
      statusText: `Over by ${formatINR(Math.abs(remaining))}`,
    };
  } else if (rawPercentUsed >= 80) {
    remainingTone = {
      badgeBg: 'bg-amber-50 text-amber-800 border-amber-200',
      iconBg: 'bg-amber-50 text-amber-600',
      amountColor: 'text-amber-700',
      barColor: 'bg-amber-500',
      statusText: `${rawPercentUsed}% used`,
    };
  }

  return (
    <section aria-label="Monthly Financial Summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {/* Total Monthly Spending */}
      <article className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Monthly Spending
            </p>
            <p className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900">
              {formatINR(monthlyTotal)}
            </p>
          </div>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0B1F3A] text-white shadow-xs">
            <IndianRupee className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
          <span>{formatMonthLabel(selectedMonth, true)}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#0F4C81]">
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
            {rawPercentUsed}% of budget
          </span>
        </div>
      </article>

      {/* Total Number of Transactions */}
      <article className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Transactions
            </p>
            <p className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900">
              {monthlyCount}
            </p>
          </div>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0F4C81]">
            <ReceiptText className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
          <span>In {formatMonthLabel(selectedMonth)}</span>
          <span className="font-medium text-slate-600">{totalTransactionsCount} all-time</span>
        </div>
      </article>

      {/* Monthly Budget */}
      <article className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Monthly Budget
            </p>
            <p className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900">
              {formatINR(monthlyBudget)}
            </p>
          </div>
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between text-xs">
          <span className="text-slate-500">Target limit</span>
          <button
            type="button"
            onClick={onEditBudget}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold text-[#0F4C81] transition hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <Pencil className="h-3 w-3" aria-hidden="true" />
            Edit Budget
          </button>
        </div>
      </article>

      {/* Remaining Budget */}
      <article className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition hover:shadow-md">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Remaining Budget
            </p>
            <p className={`mt-2 font-display text-2xl font-bold tracking-tight ${remainingTone.amountColor}`}>
              {isOverBudget ? `-${formatINR(Math.abs(remaining))}` : formatINR(remaining)}
            </p>
          </div>
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${remainingTone.iconBg}`}>
            <PiggyBank className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        <div className="mt-3.5 space-y-1.5">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-300 ${remainingTone.barColor}`}
              style={{ width: `${percentUsed}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">Budget utilization</span>
            <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${remainingTone.badgeBg}`}>
              {remainingTone.statusText}
            </span>
          </div>
        </div>
      </article>
    </section>
  );
}
