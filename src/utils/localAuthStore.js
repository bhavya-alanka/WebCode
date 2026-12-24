import { CATEGORY_NAMES } from '../constants/categories';
import { DEFAULT_MONTHLY_BUDGET, generateSampleExpenses } from './storage';

const USERS_KEY = 'scholarspend_local_users_v1';
const SESSION_KEY = 'scholarspend_local_session_v1';
const EXPENSES_KEY_PREFIX = 'scholarspend_local_expenses_v1_';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function createHttpError(message, status) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw createHttpError('Unable to save data to browser storage.', 500);
  }
}

function createId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function toHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function deriveHash(password, saltHex) {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoder = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      encoder.encode(password),
      'PBKDF2',
      false,
      ['deriveBits']
    );
    const derivedBits = await crypto.subtle.deriveBits(
      {
        name: 'PBKDF2',
        salt: fromHex(saltHex),
        iterations: 100000,
        hash: 'SHA-256',
      },
      keyMaterial,
      256
    );
    return `pbkdf2:${saltHex}:${toHex(new Uint8Array(derivedBits))}`;
  }

  // Fallback for non-secure contexts without crypto.subtle
  let h = 2166136261;
  const input = `${saltHex}:${password}`;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv:${saltHex}:${(h >>> 0).toString(16)}`;
}

async function hashPassword(password) {
  const saltBytes = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(saltBytes);
  } else {
    for (let i = 0; i < saltBytes.length; i += 1) {
      saltBytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return deriveHash(password, toHex(saltBytes));
}

async function verifyPassword(password, storedHash) {
  if (typeof storedHash !== 'string') return false;
  const parts = storedHash.split(':');
  if (parts.length !== 3) return false;
  const [, saltHex] = parts;
  if (!saltHex) return false;
  const computed = await deriveHash(password, saltHex);
  return constantTimeEqual(computed, storedHash);
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    monthlyBudget: Number.isFinite(user.monthlyBudget)
      ? user.monthlyBudget
      : DEFAULT_MONTHLY_BUDGET,
  };
}

function isValidCalendarDate(dateStr) {
  if (typeof dateStr !== 'string' || !DATE_REGEX.test(dateStr)) return false;
  const [year, month, day] = dateStr.split('-').map(Number);
  const dt = new Date(year, month - 1, day);
  return dt.getFullYear() === year && dt.getMonth() === month - 1 && dt.getDate() === day;
}

function validateExpensePayload(payload) {
  const date = typeof payload?.date === 'string' ? payload.date.trim() : '';
  const amount = Number(payload?.amount);
  const category = typeof payload?.category === 'string' ? payload.category.trim() : '';
  const description = typeof payload?.description === 'string' ? payload.description.trim() : '';

  if (!isValidCalendarDate(date)) {
    throw createHttpError('Please provide a valid calendar date (YYYY-MM-DD).', 400);
  }
  if (!Number.isFinite(amount) || amount <= 0 || amount > 10000000) {
    throw createHttpError('Amount must be greater than ₹0 and at most ₹1,00,00,000.', 400);
  }
  if (!CATEGORY_NAMES.includes(category)) {
    throw createHttpError('Please choose a valid expense category.', 400);
  }
  if (description.length < 2 || description.length > 120) {
    throw createHttpError('Description must be between 2 and 120 characters.', 400);
  }

  return {
    date,
    amount: Math.round(amount * 100) / 100,
    category,
    description,
  };
}

function requireActiveUser() {
  const session = readJson(SESSION_KEY, null);
  if (!session || typeof session.userId !== 'string') {
    throw createHttpError('Authentication required.', 401);
  }
  const users = readJson(USERS_KEY, []);
  const user = Array.isArray(users) ? users.find((u) => u.id === session.userId) : null;
  if (!user) {
    window.localStorage.removeItem(SESSION_KEY);
    throw createHttpError('Session expired. Please log in again.', 401);
  }
  return { user, users };
}

export const localAuthStore = {
  async getCurrentUser() {
    const { user } = requireActiveUser();
    return sanitizeUser(user);
  },

  async registerUser({ name, email, password }) {
    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const rawPassword = typeof password === 'string' ? password : '';

    if (cleanName.length < 2 || cleanName.length > 60) {
      throw createHttpError('Name must be between 2 and 60 characters.', 400);
    }
    if (!EMAIL_REGEX.test(cleanEmail) || cleanEmail.length > 120) {
      throw createHttpError('Please provide a valid email address.', 400);
    }
    if (rawPassword.length < 8 || rawPassword.length > 128) {
      throw createHttpError('Password must be between 8 and 128 characters.', 400);
    }
    if (!/[A-Za-z]/.test(rawPassword) || !/\d/.test(rawPassword)) {
      throw createHttpError('Password must contain at least one letter and one number.', 400);
    }

    const users = readJson(USERS_KEY, []);
    const list = Array.isArray(users) ? users : [];
    if (list.some((u) => u.email === cleanEmail)) {
      throw createHttpError('An account with this email already exists.', 409);
    }

    const newUser = {
      id: createId(),
      name: cleanName,
      email: cleanEmail,
      passwordHash: await hashPassword(rawPassword),
      monthlyBudget: DEFAULT_MONTHLY_BUDGET,
      createdAt: Date.now(),
    };

    writeJson(USERS_KEY, [...list, newUser]);
    writeJson(`${EXPENSES_KEY_PREFIX}${newUser.id}`, []);
    writeJson(SESSION_KEY, { userId: newUser.id });

    return sanitizeUser(newUser);
  },

  async loginUser({ email, password }) {
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const rawPassword = typeof password === 'string' ? password : '';

    if (!EMAIL_REGEX.test(cleanEmail) || !rawPassword) {
      throw createHttpError('Email and password are required.', 400);
    }

    const users = readJson(USERS_KEY, []);
    const list = Array.isArray(users) ? users : [];
    const user = list.find((u) => u.email === cleanEmail);
    if (!user || !(await verifyPassword(rawPassword, user.passwordHash))) {
      throw createHttpError('Invalid email or password.', 401);
    }

    writeJson(SESSION_KEY, { userId: user.id });
    return sanitizeUser(user);
  },

  async logoutUser() {
    window.localStorage.removeItem(SESSION_KEY);
    return { ok: true };
  },

  async fetchExpenses() {
    const { user } = requireActiveUser();
    const items = readJson(`${EXPENSES_KEY_PREFIX}${user.id}`, []);
    return Array.isArray(items) ? items : [];
  },

  async createExpense(payload) {
    const { user } = requireActiveUser();
    const validated = validateExpensePayload(payload);
    const items = readJson(`${EXPENSES_KEY_PREFIX}${user.id}`, []);
    const list = Array.isArray(items) ? items : [];

    const created = {
      id: createId(),
      ...validated,
      createdAt: Date.now(),
    };

    writeJson(`${EXPENSES_KEY_PREFIX}${user.id}`, [created, ...list]);
    return created;
  },

  async updateExpense(id, payload) {
    const { user } = requireActiveUser();
    const validated = validateExpensePayload(payload);
    const items = readJson(`${EXPENSES_KEY_PREFIX}${user.id}`, []);
    const list = Array.isArray(items) ? items : [];

    const index = list.findIndex((item) => item.id === id);
    if (index === -1) {
      throw createHttpError('Expense not found.', 404);
    }

    const updated = {
      ...list[index],
      ...validated,
      updatedAt: Date.now(),
    };
    list[index] = updated;
    writeJson(`${EXPENSES_KEY_PREFIX}${user.id}`, list);
    return updated;
  },

  async deleteExpense(id) {
    const { user } = requireActiveUser();
    const items = readJson(`${EXPENSES_KEY_PREFIX}${user.id}`, []);
    const list = Array.isArray(items) ? items : [];

    const next = list.filter((item) => item.id !== id);
    if (next.length === list.length) {
      throw createHttpError('Expense not found.', 404);
    }

    writeJson(`${EXPENSES_KEY_PREFIX}${user.id}`, next);
    return { ok: true };
  },

  async loadSampleExpensesApi() {
    const { user } = requireActiveUser();
    const items = readJson(`${EXPENSES_KEY_PREFIX}${user.id}`, []);
    if (Array.isArray(items) && items.length > 0) {
      throw createHttpError(
        'Sample data can only be loaded when your expense list is empty.',
        400
      );
    }

    const samples = generateSampleExpenses();
    writeJson(`${EXPENSES_KEY_PREFIX}${user.id}`, samples);
    return samples;
  },

  async updateMonthlyBudgetApi(monthlyBudget) {
    const { user, users } = requireActiveUser();
    const numeric = Number(monthlyBudget);
    if (!Number.isFinite(numeric) || numeric <= 0 || numeric > 10000000) {
      throw createHttpError('Monthly budget must be between ₹1 and ₹1,00,00,000.', 400);
    }

    const rounded = Math.round(numeric * 100) / 100;
    const nextUsers = users.map((u) =>
      u.id === user.id ? { ...u, monthlyBudget: rounded } : u
    );
    writeJson(USERS_KEY, nextUsers);
    return rounded;
  },
};
