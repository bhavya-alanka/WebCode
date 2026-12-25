import { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import { motion, useReducedMotion } from 'framer-motion';
import { BarChart3 } from 'lucide-react';
import { formatINR, formatMonthLabel, getLastNMonths } from '../utils/formatters';
import { EASE_FINTECH, cardEntranceVariants } from '../utils/motion';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export default function MonthlyChart({ expenses, selectedMonth, monthlyBudget }) {
  const shouldReduceMotion = useReducedMotion();

  const monthlySeries = useMemo(() => {
    const monthKeys = getLastNMonths(6, selectedMonth);
    const totalsByMonth = Object.fromEntries(monthKeys.map((key) => [key, 0]));

    for (const expense of expenses) {
      const monthKey = expense.date.slice(0, 7);
      if (Object.prototype.hasOwnProperty.call(totalsByMonth, monthKey)) {
        totalsByMonth[monthKey] += expense.amount;
      }
    }

    const values = monthKeys.map((key) => totalsByMonth[key]);
    const hasAnyData = values.some((val) => val > 0);

    return {
      monthKeys,
      labels: monthKeys.map((key) => formatMonthLabel(key)),
      values,
      hasAnyData,
    };
  }, [expenses, selectedMonth]);

  const chartData = useMemo(
    () => ({
      labels: monthlySeries.labels,
      datasets: [
        {
          label: 'Monthly Spending (₹)',
          data: monthlySeries.values,
          backgroundColor: monthlySeries.monthKeys.map((key) =>
            key === selectedMonth ? '#0F4C81' : '#BFDBFE'
          ),
          hoverBackgroundColor: monthlySeries.monthKeys.map((key) =>
            key === selectedMonth ? '#0B1F3A' : '#60A5FA'
          ),
          borderRadius: 8,
          borderSkipped: false,
          maxBarThickness: 42,
        },
      ],
    }),
    [monthlySeries, selectedMonth]
  );

  const chartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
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
              const spent = ctx.raw || 0;
              const diff = monthlyBudget - spent;
              const budgetNote =
                diff >= 0
                  ? `${formatINR(diff)} under budget`
                  : `${formatINR(Math.abs(diff))} over budget`;
              return [` Spent: ${formatINR(spent)}`, ` Status: ${budgetNote}`];
            },
          },
        },
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
          ticks: {
            color: '#64748B',
            font: { family: 'Inter', size: 12, weight: '500' },
          },
        },
        y: {
          beginAtZero: true,
          grid: {
            color: '#F1F5F9',
          },
          border: {
            display: false,
          },
          ticks: {
            color: '#64748B',
            font: { family: 'Inter', size: 11 },
            callback: (value) => {
              if (value >= 1000) {
                return `₹${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)}k`;
              }
              return `₹${value}`;
            },
          },
        },
      },
    }),
    [monthlyBudget, shouldReduceMotion]
  );

  return (
    <motion.section
      aria-label="Monthly Spending Trends"
      variants={cardEntranceVariants}
      initial="initial"
      animate="animate"
      className="flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">Monthly Spending Trend</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            6-month expenditure history (Budget: {formatINR(monthlyBudget)}/mo)
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#0F4C81]" aria-hidden="true" />
            Selected Month
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#BFDBFE]" aria-hidden="true" />
            Other Months
          </span>
        </div>
      </div>

      {!monthlySeries.hasAnyData ? (
        <motion.div
          key="monthly-empty"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: EASE_FINTECH }}
          className="flex flex-1 flex-col items-center justify-center py-12 text-center"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <BarChart3 className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-700">No monthly trends yet</p>
          <p className="mt-1 max-w-xs text-xs text-slate-500">
            Once you record expenses, your 6-month spending comparison will appear here.
          </p>
        </motion.div>
      ) : (
        <motion.div
          key="monthly-bar"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.24, ease: EASE_FINTECH }}
          className="mt-5 h-64 w-full"
        >
          <Bar data={chartData} options={chartOptions} />
        </motion.div>
      )}
    </motion.section>
  );
}
