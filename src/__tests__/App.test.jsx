import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import { getCurrentMonthKey, getTodayDateString } from '../utils/formatters';

function getSummaryCard(titleText) {
  const summarySection = screen.getByRole('region', { name: 'Monthly Financial Summary' });
  const heading = within(summarySection).getByText(titleText);
  return heading.closest('article');
}

function createMockServerFetch(initialState = {}) {
  const state = {
    currentUser: initialState.currentUser ?? null,
    users: initialState.users ?? [],
    expensesByUser: initialState.expensesByUser ?? {},
  };

  let idCounter = 100;

  const jsonResponse = (status, body) => ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  });

  const mockFetch = vi.fn(async (url, options = {}) => {
    const method = (options.method || 'GET').toUpperCase();
    const body = options.body ? JSON.parse(options.body) : null;

    if (url === '/api/auth/me' && method === 'GET') {
      if (!state.currentUser) return jsonResponse(401, { error: 'Authentication required.' });
      return jsonResponse(200, { user: state.currentUser });
    }

    if (url === '/api/auth/register' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      if (state.users.some((u) => u.email === email)) {
        return jsonResponse(409, { error: 'An account with this email already exists.' });
      }
      const newUser = {
        id: `user-${++idCounter}`,
        name: body.name,
        email,
        password: body.password,
        monthlyBudget: 12000,
      };
      state.users.push(newUser);
      state.expensesByUser[newUser.id] = [];
      state.currentUser = {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        monthlyBudget: newUser.monthlyBudget,
      };
      return jsonResponse(201, { user: state.currentUser });
    }

    if (url === '/api/auth/login' && method === 'POST') {
      const email = String(body.email || '').trim().toLowerCase();
      const match = state.users.find((u) => u.email === email && u.password === body.password);
      if (!match) return jsonResponse(401, { error: 'Invalid email or password.' });
      state.currentUser = {
        id: match.id,
        name: match.name,
        email: match.email,
        monthlyBudget: match.monthlyBudget,
      };
      return jsonResponse(200, { user: state.currentUser });
    }

    if (url === '/api/auth/logout' && method === 'POST') {
      state.currentUser = null;
      return jsonResponse(200, { ok: true });
    }

    if (!state.currentUser) {
      return jsonResponse(401, { error: 'Authentication required.' });
    }

    const userExpenses = state.expensesByUser[state.currentUser.id] || [];

    if (url === '/api/expenses' && method === 'GET') {
      return jsonResponse(200, { expenses: [...userExpenses] });
    }

    if (url === '/api/expenses' && method === 'POST') {
      const created = {
        id: `exp-${++idCounter}`,
        ...body,
        createdAt: Date.now(),
      };
      state.expensesByUser[state.currentUser.id] = [created, ...userExpenses];
      return jsonResponse(201, { expense: created });
    }

    if (url === '/api/expenses/sample' && method === 'POST') {
      const today = getTodayDateString();
      const samples = [
        { id: `s-${++idCounter}`, date: today, amount: 4500, category: 'Hostel', description: 'Hostel room share', createdAt: 3000 },
        { id: `s-${++idCounter}`, date: today, amount: 2200, category: 'Food', description: 'Mess coupon', createdAt: 2000 },
      ];
      state.expensesByUser[state.currentUser.id] = samples;
      return jsonResponse(201, { expenses: samples });
    }

    if (url.startsWith('/api/expenses/') && method === 'PUT') {
      const id = decodeURIComponent(url.replace('/api/expenses/', ''));
      const idx = userExpenses.findIndex((item) => item.id === id);
      if (idx === -1) return jsonResponse(404, { error: 'Expense not found.' });
      const updated = { ...userExpenses[idx], ...body, updatedAt: Date.now() };
      userExpenses[idx] = updated;
      return jsonResponse(200, { expense: updated });
    }

    if (url.startsWith('/api/expenses/') && method === 'DELETE') {
      const id = decodeURIComponent(url.replace('/api/expenses/', ''));
      const next = userExpenses.filter((item) => item.id !== id);
      state.expensesByUser[state.currentUser.id] = next;
      return jsonResponse(200, { ok: true });
    }

    if (url === '/api/budget' && method === 'PUT') {
      state.currentUser = { ...state.currentUser, monthlyBudget: body.monthlyBudget };
      const u = state.users.find((item) => item.id === state.currentUser.id);
      if (u) u.monthlyBudget = body.monthlyBudget;
      return jsonResponse(200, { monthlyBudget: body.monthlyBudget });
    }

    return jsonResponse(404, { error: 'Not found' });
  });

  globalThis.fetch = mockFetch;
  return state;
}

describe('Student Expense Tracker Multi-User App', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('shows AuthScreen when logged out, validates registration, and signs into empty dashboard', async () => {
    createMockServerFetch();
    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();

    // Switch to Create Account
    await user.click(screen.getByRole('tab', { name: 'Create Account' }));
    await user.type(screen.getByLabelText(/full name/i), 'Aarav');
    await user.type(screen.getByLabelText(/email address/i), 'aarav@college.edu');
    await user.type(screen.getByLabelText(/^password/i), 'weak');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(screen.getByText('Password must be at least 8 characters.')).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/^password/i));
    await user.type(screen.getByLabelText(/^password/i), 'Password123');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(await screen.findByText('No expenses recorded yet')).toBeInTheDocument();
    expect(within(getSummaryCard('Monthly Spending')).getByText('₹0')).toBeInTheDocument();
    expect(within(getSummaryCard('Monthly Budget')).getByText('₹12,000')).toBeInTheDocument();
    expect(screen.getByText('Aarav')).toBeInTheDocument();

    // Sign out returns to AuthScreen, then sign back in
    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();

    await user.type(screen.getByLabelText(/email address/i), 'aarav@college.edu');
    await user.type(screen.getByLabelText(/^password/i), 'Password123');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(await screen.findByText('No expenses recorded yet')).toBeInTheDocument();
  });

  it('validates ExpenseForm fields and rejects empty, zero, or negative amounts', async () => {
    createMockServerFetch({
      currentUser: { id: 'u1', name: 'Aarav', email: 'aarav@college.edu', monthlyBudget: 12000 },
      users: [{ id: 'u1', name: 'Aarav', email: 'aarav@college.edu', password: 'Password123', monthlyBudget: 12000 }],
      expensesByUser: { u1: [] },
    });
    const user = userEvent.setup();
    render(<App />);

    await user.click(await screen.findByRole('button', { name: /add first expense/i }));
    const dialog = screen.getByRole('dialog');

    await user.click(within(dialog).getByRole('button', { name: /add expense/i }));
    expect(within(dialog).getByText('Please enter a valid expense amount.')).toBeInTheDocument();
    expect(within(dialog).getByText('Please enter a short description.')).toBeInTheDocument();

    const amountInput = within(dialog).getByLabelText(/amount \(inr ₹\)/i);
    await user.type(amountInput, '0');
    await user.click(within(dialog).getByRole('button', { name: /add expense/i }));
    expect(within(dialog).getByText('Amount must be greater than ₹0.')).toBeInTheDocument();

    fireEvent.change(amountInput, { target: { value: '-150' } });
    await user.click(within(dialog).getByRole('button', { name: /add expense/i }));
    expect(within(dialog).getByText('Amount must be greater than ₹0.')).toBeInTheDocument();
  });

  it('supports full CRUD lifecycle (Add, Edit, Delete with Confirmation) and updates analytics in real time', async () => {
    createMockServerFetch({
      currentUser: { id: 'u1', name: 'Aarav', email: 'aarav@college.edu', monthlyBudget: 12000 },
      users: [{ id: 'u1', name: 'Aarav', email: 'aarav@college.edu', password: 'Password123', monthlyBudget: 12000 }],
      expensesByUser: { u1: [] },
    });
    const user = userEvent.setup();
    render(<App />);

    // 1. Add Expense
    await user.click(await screen.findByRole('button', { name: /add first expense/i }));
    let dialog = screen.getByRole('dialog');

    await user.type(within(dialog).getByLabelText(/amount \(inr ₹\)/i), '1500');
    await user.selectOptions(within(dialog).getByLabelText(/category/i), 'Education');
    await user.type(within(dialog).getByLabelText(/description/i), 'Algorithms textbook');
    await user.click(within(dialog).getByRole('button', { name: /add expense/i }));

    expect(await screen.findByText('Expense added successfully.')).toBeInTheDocument();
    expect(await within(getSummaryCard('Monthly Spending')).findByText('₹1,500')).toBeInTheDocument();
    expect(await within(getSummaryCard('Transactions')).findByText('1')).toBeInTheDocument();
    expect(await within(getSummaryCard('Remaining Budget')).findByText('₹10,500')).toBeInTheDocument();

    const doughnut = screen.getByTestId('doughnut-chart');
    expect(JSON.parse(doughnut.getAttribute('data-labels'))).toEqual(['Education']);
    expect(JSON.parse(doughnut.getAttribute('data-values'))).toEqual([1500]);

    // 2. Edit Expense
    await user.click(screen.getByRole('button', { name: 'Edit expense Algorithms textbook' }));
    dialog = screen.getByRole('dialog');

    const amountInput = within(dialog).getByLabelText(/amount \(inr ₹\)/i);
    await user.clear(amountInput);
    await user.type(amountInput, '2000');
    await user.selectOptions(within(dialog).getByLabelText(/category/i), 'Hostel');
    await user.click(within(dialog).getByRole('button', { name: /save changes/i }));

    expect(await screen.findByText('Expense updated successfully.')).toBeInTheDocument();
    expect(await within(getSummaryCard('Monthly Spending')).findByText('₹2,000')).toBeInTheDocument();
    expect(
      JSON.parse(screen.getByTestId('doughnut-chart').getAttribute('data-labels'))
    ).toEqual(['Hostel']);

    // 3. Delete Expense - Cancel first, then Confirm
    await user.click(screen.getByRole('button', { name: 'Delete expense Algorithms textbook' }));
    dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByText('Algorithms textbook')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete expense Algorithms textbook' }));
    dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Delete Expense' }));

    expect(await screen.findByText('Expense deleted.')).toBeInTheDocument();
    expect(screen.getByText('No expenses recorded yet')).toBeInTheDocument();
  });

  it('filters by search query, category, date, and sorts by newest and oldest', async () => {
    const month = getCurrentMonthKey();
    createMockServerFetch({
      currentUser: { id: 'u1', name: 'Aarav', email: 'aarav@college.edu', monthlyBudget: 12000 },
      users: [{ id: 'u1', name: 'Aarav', email: 'aarav@college.edu', password: 'Password123', monthlyBudget: 12000 }],
      expensesByUser: {
        u1: [
          { id: '1', date: `${month}-01`, amount: 450, category: 'Food', description: 'Campus mess coupon', createdAt: 1000 },
          { id: '2', date: `${month}-03`, amount: 300, category: 'Travel', description: 'Metro smart card', createdAt: 2000 },
          { id: '3', date: `${month}-02`, amount: 900, category: 'Education', description: 'Python lab book', createdAt: 3000 },
        ],
      },
    });
    const user = userEvent.setup();
    render(<App />);

    await screen.findByText('Metro smart card');

    let listItems = screen.getAllByRole('listitem');
    expect(listItems.map((li) => li.textContent)).toEqual([
      expect.stringContaining('Metro smart card'),
      expect.stringContaining('Python lab book'),
      expect.stringContaining('Campus mess coupon'),
    ]);

    await user.selectOptions(screen.getByLabelText('Sort transactions'), 'oldest');
    listItems = screen.getAllByRole('listitem');
    expect(listItems.map((li) => li.textContent)).toEqual([
      expect.stringContaining('Campus mess coupon'),
      expect.stringContaining('Python lab book'),
      expect.stringContaining('Metro smart card'),
    ]);

    await user.selectOptions(screen.getByLabelText('Filter by category'), 'Education');
    await waitFor(() => expect(screen.getAllByRole('listitem')).toHaveLength(1));
    expect(screen.getByText('Python lab book')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /reset filters/i }));
    await waitFor(() => expect(screen.getAllByRole('listitem')).toHaveLength(3));

    await user.type(screen.getByLabelText('Search transactions'), 'mess');
    await waitFor(() => expect(screen.getAllByRole('listitem')).toHaveLength(1));
    expect(screen.getByText('Campus mess coupon')).toBeInTheDocument();

    await user.clear(screen.getByLabelText('Search transactions'));
    fireEvent.change(screen.getByLabelText('Filter by exact date'), {
      target: { value: `${month}-03` },
    });
    await waitFor(() => expect(screen.getAllByRole('listitem')).toHaveLength(1));
    expect(screen.getByText('Metro smart card')).toBeInTheDocument();
  });

  it('updates monthly budget, detects over-budget state, and restores session across reloads', async () => {
    const today = getTodayDateString();
    createMockServerFetch({
      currentUser: { id: 'u1', name: 'Aarav', email: 'aarav@college.edu', monthlyBudget: 12000 },
      users: [{ id: 'u1', name: 'Aarav', email: 'aarav@college.edu', password: 'Password123', monthlyBudget: 12000 }],
      expensesByUser: {
        u1: [
          { id: 'exp-1', date: today, amount: 6500, category: 'Hostel', description: 'Hostel monthly rent', createdAt: 1000 },
        ],
      },
    });
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await screen.findByText('Hostel monthly rent');

    await user.click(screen.getByRole('button', { name: /edit budget/i }));
    const dialog = screen.getByRole('dialog');
    const budgetInput = within(dialog).getByLabelText(/monthly budget \(inr ₹\)/i);

    await user.clear(budgetInput);
    await user.type(budgetInput, '-100');
    await user.click(within(dialog).getByRole('button', { name: /save budget/i }));
    expect(
      within(dialog).getByText('Please enter a valid positive budget amount in INR.')
    ).toBeInTheDocument();

    await user.clear(budgetInput);
    await user.type(budgetInput, '5000');
    await user.click(within(dialog).getByRole('button', { name: /save budget/i }));

    expect(await screen.findByText('Monthly budget updated.')).toBeInTheDocument();
    expect(await within(getSummaryCard('Monthly Budget')).findByText('₹5,000')).toBeInTheDocument();
    expect(await within(getSummaryCard('Remaining Budget')).findByText('-₹1,500')).toBeInTheDocument();
    expect(within(getSummaryCard('Remaining Budget')).getByText('Over by ₹1,500')).toBeInTheDocument();

    // Unmount and remount to verify server-backed session restoration
    unmount();
    render(<App />);

    expect(await screen.findByText('Hostel monthly rent')).toBeInTheDocument();
    expect(await within(getSummaryCard('Monthly Budget')).findByText('₹5,000')).toBeInTheDocument();
    expect(await within(getSummaryCard('Monthly Spending')).findByText('₹6,500')).toBeInTheDocument();
  });

  it('loads sample data and switches between Dashboard, Transactions, and Analytics tabs', async () => {
    createMockServerFetch({
      currentUser: { id: 'u1', name: 'Aarav', email: 'aarav@college.edu', monthlyBudget: 12000 },
      users: [{ id: 'u1', name: 'Aarav', email: 'aarav@college.edu', password: 'Password123', monthlyBudget: 12000 }],
      expensesByUser: { u1: [] },
    });
    const user = userEvent.setup();
    render(<App />);

    const sampleButtons = await screen.findAllByRole('button', { name: /load sample data/i });
    await user.click(sampleButtons[0]);

    expect(await screen.findByText('Sample student expenses loaded.')).toBeInTheDocument();
    expect(screen.getByTestId('doughnut-chart')).toBeInTheDocument();
    expect(screen.getByTestId('bar-chart')).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: /transactions/i })[0]);
    expect(screen.getByRole('heading', { name: 'All Transactions' })).toBeInTheDocument();

    await user.click(screen.getAllByRole('button', { name: /analytics/i })[0]);
    expect(screen.getByRole('heading', { name: 'Spending Analytics' })).toBeInTheDocument();
    expect(screen.getByText(/avg\. per expense/i)).toBeInTheDocument();
  });

  it('falls back seamlessly on static hosting (404 /api) with per-user isolated accounts', { timeout: 10000 }, async () => {
    globalThis.fetch = vi.fn(async () => ({
      ok: false,
      status: 404,
      json: async () => {
        throw new Error('Not JSON');
      },
    }));

    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();

    // Register User 1 (Srikanth Vatti)
    await user.click(screen.getByRole('tab', { name: 'Create Account' }));
    await user.type(screen.getByLabelText(/full name/i), 'Srikanth Vatti');
    await user.type(screen.getByLabelText(/email address/i), 'srikanthv@jntu.com');
    await user.type(screen.getByLabelText(/^password/i), 'Pass12345');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(await screen.findByText('No expenses recorded yet')).toBeInTheDocument();
    expect(screen.getByText('Srikanth Vatti')).toBeInTheDocument();

    // Add an expense as User 1
    await user.click(screen.getByRole('button', { name: /add first expense/i }));
    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByLabelText(/amount \(inr ₹\)/i), '750');
    await user.type(within(dialog).getByLabelText(/description/i), 'Hostel tiffin');
    await user.click(within(dialog).getByRole('button', { name: /add expense/i }));
    expect(await screen.findByText('Hostel tiffin')).toBeInTheDocument();

    // Sign out and register User 2 -> isolated empty workspace
    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Create Account' }));
    await user.type(screen.getByLabelText(/full name/i), 'Second Student');
    await user.type(screen.getByLabelText(/email address/i), 'student2@jntu.com');
    await user.type(screen.getByLabelText(/^password/i), 'Pass12345');
    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(await screen.findByText('No expenses recorded yet')).toBeInTheDocument();
    expect(screen.queryByText('Hostel tiffin')).not.toBeInTheDocument();

    // Sign out and sign back in as User 1 -> sees own expense
    await user.click(screen.getByRole('button', { name: 'Sign out' }));
    await user.type(screen.getByLabelText(/email address/i), 'srikanthv@jntu.com');
    await user.type(screen.getByLabelText(/^password/i), 'Pass12345');
    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(await screen.findByText('Hostel tiffin')).toBeInTheDocument();
  });
});
