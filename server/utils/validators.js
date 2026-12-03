export const ALLOWED_CATEGORIES = [
  'Food',
  'Travel',
  'Education',
  'Shopping',
  'Entertainment',
  'Health',
  'Hostel',
  'Other',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidCalendarDate(dateStr) {
  if (typeof dateStr !== 'string' || !DATE_REGEX.test(dateStr)) {
    return false;
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  const dt = new Date(year, month - 1, day);
  return (
    dt.getFullYear() === year &&
    dt.getMonth() === month - 1 &&
    dt.getDate() === day
  );
}

export function validateRegisterInput(body) {
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (name.length < 2 || name.length > 60) {
    return { ok: false, error: 'Name must be between 2 and 60 characters.' };
  }
  if (!EMAIL_REGEX.test(email) || email.length > 120) {
    return { ok: false, error: 'Please provide a valid email address.' };
  }
  if (password.length < 8 || password.length > 128) {
    return { ok: false, error: 'Password must be between 8 and 128 characters.' };
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return { ok: false, error: 'Password must contain at least one letter and one number.' };
  }

  return { ok: true, value: { name, email, password } };
}

export function validateLoginInput(body) {
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!EMAIL_REGEX.test(email) || !password) {
    return { ok: false, error: 'Email and password are required.' };
  }

  return { ok: true, value: { email, password } };
}

export function validateExpenseInput(body) {
  const date = typeof body?.date === 'string' ? body.date.trim() : '';
  const rawAmount = body?.amount;
  const amount = typeof rawAmount === 'number' ? rawAmount : Number(rawAmount);
  const category = typeof body?.category === 'string' ? body.category.trim() : '';
  const description = typeof body?.description === 'string' ? body.description.trim() : '';

  if (!isValidCalendarDate(date)) {
    return { ok: false, error: 'Please provide a valid calendar date (YYYY-MM-DD).' };
  }
  if (!Number.isFinite(amount) || amount <= 0 || amount > 10000000) {
    return { ok: false, error: 'Amount must be greater than ₹0 and at most ₹1,00,00,000.' };
  }
  if (!ALLOWED_CATEGORIES.includes(category)) {
    return { ok: false, error: 'Please choose a valid expense category.' };
  }
  if (description.length < 2 || description.length > 120) {
    return { ok: false, error: 'Description must be between 2 and 120 characters.' };
  }

  return {
    ok: true,
    value: {
      date,
      amount: Math.round(amount * 100) / 100,
      category,
      description,
    },
  };
}

export function validateBudgetInput(body) {
  const rawBudget = body?.monthlyBudget;
  const monthlyBudget = typeof rawBudget === 'number' ? rawBudget : Number(rawBudget);

  if (!Number.isFinite(monthlyBudget) || monthlyBudget <= 0 || monthlyBudget > 10000000) {
    return { ok: false, error: 'Monthly budget must be between ₹1 and ₹1,00,00,000.' };
  }

  return {
    ok: true,
    value: { monthlyBudget: Math.round(monthlyBudget * 100) / 100 },
  };
}

function makeRelativeDate(monthsAgo, dayOfMonth) {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
  const maxDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  const isCurrentMonth =
    now.getMonth() === target.getMonth() && now.getFullYear() === target.getFullYear();
  const clampedDay = Math.min(dayOfMonth, isCurrentMonth ? now.getDate() : maxDay);
  const y = target.getFullYear();
  const m = String(target.getMonth() + 1).padStart(2, '0');
  const d = String(Math.max(1, clampedDay)).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function buildSampleExpenses() {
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
    ...item,
    createdAt: baseTime - idx * 60000,
  }));
}
