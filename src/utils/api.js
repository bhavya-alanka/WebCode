export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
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

  if (!response.ok) {
    let message = data?.error;
    if (!message) {
      if (response.status >= 500) {
        message =
          'Backend server is unreachable. Start both frontend and backend using "npm run dev" or "npm start".';
      } else if (response.status === 404) {
        message =
          'Backend API endpoint not found. Ensure the Express server is running via "npm run dev" or "npm start".';
      } else {
        message = `Request failed with status ${response.status}.`;
      }
    }
    throw new ApiError(message, response.status);
  }

  return data;
}

export async function getCurrentUser() {
  const data = await request('/api/auth/me', { method: 'GET' });
  return data.user;
}

export async function registerUser({ name, email, password }) {
  const data = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  });
  return data.user;
}

export async function loginUser({ email, password }) {
  const data = await request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  return data.user;
}

export async function logoutUser() {
  return request('/api/auth/logout', { method: 'POST' });
}

export async function fetchExpenses() {
  const data = await request('/api/expenses', { method: 'GET' });
  return data.expenses || [];
}

export async function createExpense(payload) {
  const data = await request('/api/expenses', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.expense;
}

export async function updateExpense(id, payload) {
  const data = await request(`/api/expenses/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return data.expense;
}

export async function deleteExpense(id) {
  return request(`/api/expenses/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function loadSampleExpensesApi() {
  const data = await request('/api/expenses/sample', {
    method: 'POST',
  });
  return data.expenses || [];
}

export async function updateMonthlyBudgetApi(monthlyBudget) {
  const data = await request('/api/budget', {
    method: 'PUT',
    body: JSON.stringify({ monthlyBudget }),
  });
  return data.monthlyBudget;
}
