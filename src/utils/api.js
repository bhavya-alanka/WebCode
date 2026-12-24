import { localAuthStore } from './localAuthStore';

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

class BackendUnavailableError extends Error {
  constructor() {
    super('Static hosting mode');
    this.name = 'BackendUnavailableError';
  }
}

let useLocalFallback = false;

export function resetApiModeForTests() {
  useLocalFallback = false;
}

function isStaticHostingResponse(response, data) {
  if (response.status === 404 && !data?.error) {
    return true;
  }
  if (response.ok && data === null) {
    return true;
  }
  return false;
}

async function request(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new ApiError(
      'Unable to reach the server. Start the app with "npm run dev" or "npm start".',
      0
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (isStaticHostingResponse(response, data)) {
    throw new BackendUnavailableError();
  }

  if (!response.ok) {
    let message = data?.error;
    if (!message) {
      if (response.status >= 500) {
        message =
          'Backend server is unreachable. Start both frontend and backend using "npm run dev" or "npm start".';
      } else {
        message = `Request failed with status ${response.status}.`;
      }
    }
    throw new ApiError(message, response.status);
  }

  return data;
}

async function runWithFallback(remoteFn, localFn) {
  if (useLocalFallback) {
    try {
      return await localFn();
    } catch (err) {
      throw new ApiError(err.message, err.status || 400);
    }
  }

  try {
    return await remoteFn();
  } catch (err) {
    if (err instanceof BackendUnavailableError) {
      useLocalFallback = true;
      try {
        return await localFn();
      } catch (localErr) {
        throw new ApiError(localErr.message, localErr.status || 400);
      }
    }
    throw err;
  }
}

export function getCurrentUser() {
  return runWithFallback(
    async () => {
      const data = await request('/api/auth/me', { method: 'GET' });
      return data.user;
    },
    () => localAuthStore.getCurrentUser()
  );
}

export function registerUser(payload) {
  return runWithFallback(
    async () => {
      const data = await request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return data.user;
    },
    () => localAuthStore.registerUser(payload)
  );
}

export function loginUser(payload) {
  return runWithFallback(
    async () => {
      const data = await request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return data.user;
    },
    () => localAuthStore.loginUser(payload)
  );
}

export function logoutUser() {
  return runWithFallback(
    () => request('/api/auth/logout', { method: 'POST' }),
    () => localAuthStore.logoutUser()
  );
}

export function fetchExpenses() {
  return runWithFallback(
    async () => {
      const data = await request('/api/expenses', { method: 'GET' });
      return data.expenses || [];
    },
    () => localAuthStore.fetchExpenses()
  );
}

export function createExpense(payload) {
  return runWithFallback(
    async () => {
      const data = await request('/api/expenses', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      return data.expense;
    },
    () => localAuthStore.createExpense(payload)
  );
}

export function updateExpense(id, payload) {
  return runWithFallback(
    async () => {
      const data = await request(`/api/expenses/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      return data.expense;
    },
    () => localAuthStore.updateExpense(id, payload)
  );
}

export function deleteExpense(id) {
  return runWithFallback(
    () => request(`/api/expenses/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    () => localAuthStore.deleteExpense(id)
  );
}

export function loadSampleExpensesApi() {
  return runWithFallback(
    async () => {
      const data = await request('/api/expenses/sample', { method: 'POST' });
      return data.expenses || [];
    },
    () => localAuthStore.loadSampleExpensesApi()
  );
}

export function updateMonthlyBudgetApi(monthlyBudget) {
  return runWithFallback(
    async () => {
      const data = await request('/api/budget', {
        method: 'PUT',
        body: JSON.stringify({ monthlyBudget }),
      });
      return data.monthlyBudget;
    },
    () => localAuthStore.updateMonthlyBudgetApi(monthlyBudget)
  );
}
