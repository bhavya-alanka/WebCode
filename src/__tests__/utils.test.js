import { describe, it, expect } from 'vitest';
import {
  formatINR,
  formatDate,
  formatMonthLabel,
  getLastNMonths,
  getTodayDateString,
  getCurrentMonthKey,
} from '../utils/formatters';
import {
  loadExpenses,
  saveExpenses,
  loadBudget,
  saveBudget,
  generateSampleExpenses,
  DEFAULT_MONTHLY_BUDGET,
} from '../utils/storage';
import { CATEGORY_NAMES } from '../constants/categories';

describe('Categories', () => {
  it('contains all 8 required student expense categories', () => {
    expect(CATEGORY_NAMES).toEqual([
      'Food',
      'Travel',
      'Education',
      'Shopping',
      'Entertainment',
      'Health',
      'Hostel',
      'Other',
    ]);
  });
});

describe('Formatters', () => {
  it('formats INR amounts with Indian numbering system', () => {
    expect(formatINR(0)).toBe('₹0');
    expect(formatINR(450)).toBe('₹450');
    expect(formatINR(1250)).toBe('₹1,250');
    expect(formatINR(100000)).toBe('₹1,00,000');
    expect(formatINR(199.5)).toBe('₹199.5');
    expect(formatINR(Number.NaN)).toBe('₹0');
  });

  it('formats dates and month labels accurately', () => {
    expect(formatDate('2026-12-03')).toBe('03 Dec 2026');
    expect(formatDate('2026-01-09')).toBe('09 Jan 2026');
    expect(formatMonthLabel('2026-12')).toBe('Dec 2026');
    expect(formatMonthLabel('2026-12', true)).toBe('December 2026');
  });

  it('computes last N months across year boundaries', () => {
    expect(getLastNMonths(4, '2026-02')).toEqual([
      '2025-11',
      '2025-12',
      '2026-01',
      '2026-02',
    ]);
    expect(getTodayDateString()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(getCurrentMonthKey()).toMatch(/^\d{4}-\d{2}$/);
  });
});

describe('LocalStorage utilities', () => {
  it('returns sensible defaults when storage is empty', () => {
    expect(loadExpenses()).toEqual([]);
    expect(loadBudget()).toBe(DEFAULT_MONTHLY_BUDGET);
  });

  it('persists and filters invalid expense records safely', () => {
    const valid = [
      {
        id: 'exp-1',
        date: '2026-12-03',
        amount: 320,
        category: 'Food',
        description: 'Mess lunch',
      },
    ];
    const invalid = [
      { id: 'bad-1', date: '2026-12-03', amount: -20, category: 'Food', description: 'Negative' },
      { id: 'bad-2', date: 'bad-date', amount: 100, category: 'Food', description: 'Bad date' },
      { id: 'bad-3', date: '2026-12-03', amount: 100, category: 'InvalidCat', description: 'Bad cat' },
    ];

    expect(saveExpenses([...valid, ...invalid]).ok).toBe(true);
    expect(loadExpenses()).toEqual(valid);
  });

  it('persists and validates monthly budget', () => {
    expect(saveBudget(15000).ok).toBe(true);
    expect(loadBudget()).toBe(15000);

    window.localStorage.setItem('scholarspend_budget_v1', JSON.stringify(-500));
    expect(loadBudget()).toBe(DEFAULT_MONTHLY_BUDGET);
  });

  it('generates valid sample expenses across multiple months', () => {
    const sample = generateSampleExpenses();
    expect(sample.length).toBeGreaterThan(10);
    saveExpenses(sample);
    expect(loadExpenses()).toHaveLength(sample.length);
  });
});
