import { useMemo } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { motion, useReducedMotion } from 'framer-motion';
import { PieChart } from 'lucide-react';
import AnimatedNumber from './AnimatedNumber';
import { CATEGORIES } from '../constants/categories';
import { formatINR, formatMonthLabel } from '../utils/formatters';
import { EASE_FINTECH, cardEntranceVariants } from '../utils/motion';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function CategoryChart({ expenses, selectedMonth }) {
  const shouldReduceMotion = useReducedMotion();

  const breakdown = useMemo(() => {
    const totals = new Map();
    for (const cat of CATEGORIES) {
      totals.set(cat.name, { ...cat, total: 0, count: 0 });
    }

    let grandTotal = 0;
    for (const expense of expenses) {
      const entry = totals.get(expense.category);
      if (entry) {
        entry.total += expense.amount;
        entry.count += 1;
        grandTotal += expense.amount;
      }
    }

    const active = Array.from(totals.values())
      .filter((item) => item.total > 0)
      .sort((a, b) => b.total - a.total)
      .map((item) => ({
        ...item,
        percentage: grandTotal > 0 ? Math.round((item.total / grandTotal) * 1000) / 10 : 0,
      }));

    return { items: active, grandTotal };
  }, [expenses]);

  const chartData = useMemo(
    () => ({
      labels: breakdown.items.map((item) => item.name),
      datasets: [
        {
          data: breakdown.items.map((item) => item.total),
          backgroundColor: breakdown.items.map((item) => item.color),
          borderColor: '#FFFFFF',
          borderWidth: 2,
          hoverOffset: 6,
        },
      ],
    }),
    [breakdown]
  );

  const chartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: '66%',
      animation: shouldReduceMotion
        ? false
        : {
            duration: 500,
            easing: 'easeOutQuart',
          },
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          backgroundColor: '#0B1F3A',
          padding: 12,
          cornerRadius: 10,
          titleFont: { family: 'Inter', size: 13, weight: '600' },
          bodyFont: { family: 'Inter', size: 12 },
          callbacks: {
            label: (ctx) => {
              const value = ctx.raw || 0;
              const pct =
                breakdown.grandTotal > 0
                  ? ((value / breakdown.grandTotal) * 100).toFixed(1)
                  : '0.0';
              return ` ${formatINR(value)} (${pct}%)`;
            },
          },
        },
      },
    }),
    [breakdown.grandTotal, shouldReduceMotion]
  );

  return (
    <motion.section
      aria-label="Category Spending Breakdown"
      variants={cardEntranceVariants}
      initial="initial"
      animate="animate"
      className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">Category Breakdown</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Spending distribution for {formatMonthLabel(selectedMonth, true)}
          </p>
        </div>
        {breakdown.grandTotal > 0 && (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            Total: <AnimatedNumber value={breakdown.grandTotal} formatter={formatINR} />
          </span>
        )}
      </div>

      {breakdown.items.length === 0 ? (
        <motion.div
          key="category-empty"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: EASE_FINTECH }}
          className="flex flex-1 flex-col items-center justify-center py-12 text-center"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <PieChart className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-700">No spending data yet</p>
          <p className="mt-1 max-w-xs text-xs text-slate-500">
            Add an expense for {formatMonthLabel(selectedMonth, true)} to see your category
            distribution.
          </p>
        </motion.div>
      ) : (
        <motion.div
          key="category-chart-grid"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.24, ease: EASE_FINTECH }}
          className="mt-5 grid grid-cols-1 items-center gap-6 md:grid-cols-12"
        >
            <div className="relative mx-auto h-52 w-52 md:col-span-5">
              <Doughnut data={chartData} options={chartOptions} />
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Total
                </span>
                <span className="mt-0.5 font-display text-lg font-bold text-slate-900">
                  <AnimatedNumber value={breakdown.grandTotal} formatter={formatINR} />
                </span>
              </div>
            </div>

            <div className="space-y-3 md:col-span-7">
              {breakdown.items.map((item) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.name}
                    layout
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.24, ease: EASE_FINTECH }}
                    className="space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                          style={{ backgroundColor: `${item.color}18`, color: item.color }}
                        >
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span className="truncate font-semibold text-slate-800">{item.name}</span>
                        <span className="text-xs text-slate-400">({item.count})</span>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="font-bold text-slate-900">{formatINR(item.total)}</span>
                        <span className="ml-1.5 text-xs font-medium text-slate-500">
                          {item.percentage}%
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <motion.div
                        className="h-full rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(item.percentage, 3)}%` }}
                        transition={{ duration: 0.45, ease: EASE_FINTECH }}
                        style={{ backgroundColor: item.color }}
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
      )}
    </motion.section>
  );
}
