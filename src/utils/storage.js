import { CATEGORY_NAMES } from '../constants/categories.js';

const EXPENSES_STORAGE_KEY = 'scholarspend_expenses_v1';
const BUDGET_STORAGE_KEY = 'scholarspend_budget_v1';
export const DEFAULT_MONTHLY_BUDGET = 12000;

function isValidExpense(item) {
  return (
    item &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    typeof item.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(item.date) &&
    typeof item.amount === 'number' &&
    Number.isFinite(item.amount) &&
    item.amount > 0 &&
    CATEGORY_NAMES.includes(item.category) &&
    typeof item.description === 'string'
  );
}

export function loadExpenses() {
  try {
    const raw = window.localStorage.getItem(EXPENSES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidExpense);
  } catch (error) {
    console.error('Failed to load expenses from LocalStorage:', error);
    return [];
  }
}

export function saveExpenses(expenses) {
  try {
    window.localStorage.setItem(EXPENSES_STORAGE_KEY, JSON.stringify(expenses));
    return { ok: true };
  } catch (error) {
    console.error('Failed to save expenses to LocalStorage:', error);
    return { ok: false, error: 'Unable to save expenses to browser storage.' };
  }
}

export function loadBudget() {
  try {
    const raw = window.localStorage.getItem(BUDGET_STORAGE_KEY);
    if (!raw) return DEFAULT_MONTHLY_BUDGET;
    const parsed = Number(JSON.parse(raw));
    if (!Number.isFinite(parsed) || parsed <= 0) return DEFAULT_MONTHLY_BUDGET;
    return parsed;
  } catch (error) {
    console.error('Failed to load budget from LocalStorage:', error);
    return DEFAULT_MONTHLY_BUDGET;
  }
}

export function saveBudget(budget) {
  try {
    window.localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(budget));
    return { ok: true };
  } catch (error) {
    console.error('Failed to save budget to LocalStorage:', error);
    return { ok: false, error: 'Unable to save budget to browser storage.' };
  }
}

function makeRelativeDate(monthsAgo, dayOfMonth) {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
  const maxDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  const clampedDay = Math.min(dayOfMonth, now.getMonth() === target.getMonth() && now.getFullYear() === target.getFullYear() ? now.getDate() : maxDay);
  const y = target.getFullYear();
  const m = String(target.getMonth() + 1).padStart(2, '0');
  const d = String(Math.max(1, clampedDay)).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function generateSampleExpenses() {
  const baseTime = Date.now();
  const items = [
    { date: makeRelativeDate(0, 1), amount: 4500, category: 'Hostel', description: 'Monthly hostel room & electricity share' },
    { date: makeRelativeDate(0, 2), amount: 2200, category: 'Food', description: 'College mess monthly coupon recharge' },
    { date: makeRelativeDate(0, 2), amount: 480, category: 'Education', description: 'Algorithms reference handbook & prints' },
    { date: makeRelativeDate(0, 3), amount: 350, category: 'Travel', description: 'Metro smart card top-up' },
    { date: makeRelativeDate(0, 3), amount: 260, category: 'Health', description: 'Vitamin supplements & pharmacy' },
    { date: makeRelativeDate(0, 3), amount: 390, category: 'Entertainment', description: 'Weekend movie ticket with friends' },
    { date: makeRelativeDate(0, 2), amount: 640, category: 'Shopping', description: 'Desk lamp and notebook bundle' },
    { date: makeRelativeDate(1, 5), amount: 4500, category: 'Hostel', description: 'Hostel rent & Wi-Fi split' },
    { date: makeRelativeDate(1, 10), amount: 2450, category: 'Food', description: 'Mess meals & evening canteen snacks' },
    { date: makeRelativeDate(1, 15), amount: 950, category: 'Education', description: 'Lab manual & project components' },
    { date: makeRelativeDate(1, 20), amount: 520, category: 'Travel', description: 'Bus pass & auto rides' },
    { date: makeRelativeDate(2, 4), amount: 4500, category: 'Hostel', description: 'Hostel accommodation fee' },
    { date: makeRelativeDate(2, 12), amount: 2100, category: 'Food', description: 'Cafeteria & groceries' },
    { date: makeRelativeDate(2, 18), amount: 1200, category: 'Shopping', description: 'Winter hoodie & backpack' },
    { date: makeRelativeDate(3, 6), amount: 4500, category: 'Hostel', description: 'Hostel rent' },
    { date: makeRelativeDate(3, 14), amount: 1850, category: 'Food', description: 'Tiffin service & snacks' },
    { date: makeRelativeDate(3, 22), amount: 780, category: 'Other', description: 'SIM recharge & laundry' },
  ];

  return items.map((item, idx) => ({
    id: `sample-${baseTime}-${idx}`,
    ...item,
    createdAt: baseTime - idx * 60000,
  }));
}
