// @vitest-environment node
import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import { createDatabase } from '../../server/db.js';
import { createApp } from '../../server/app.js';

const TEST_SECRET = 'scholarspend-test-secret-minimum-32-chars-012345';

function createTestServer() {
  const db = createDatabase(':memory:');
  const app = createApp({
    db,
    jwtSecret: TEST_SECRET,
    enableRateLimit: false,
    serveStatic: false,
  });
  return { db, app };
}

describe('Backend API, Authentication & Multi-User Isolation', () => {
  let app;

  beforeEach(() => {
    ({ app } = createTestServer());
  });

  it('sets security headers and blocks unauthenticated access to protected routes', async () => {
    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.headers['x-powered-by']).toBeUndefined();
    expect(health.headers['x-content-type-options']).toBe('nosniff');
    expect(health.headers['content-security-policy']).toContain("default-src 'self'");

    const meRes = await request(app).get('/api/auth/me');
    expect(meRes.status).toBe(401);

    const expRes = await request(app).get('/api/expenses');
    expect(expRes.status).toBe(401);

    const budgetRes = await request(app).put('/api/budget').send({ monthlyBudget: 9000 });
    expect(budgetRes.status).toBe(401);
  });

  it('registers, logs in, rejects invalid credentials, and clears cookie on logout', async () => {
    // Reject weak password
    const weakRes = await request(app).post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@example.edu',
      password: 'short',
    });
    expect(weakRes.status).toBe(400);

    // Register valid user
    const agent = request.agent(app);
    const regRes = await agent.post('/api/auth/register').send({
      name: 'Alice Sharma',
      email: 'ALICE@example.edu',
      password: 'Password123',
    });
    expect(regRes.status).toBe(201);
    expect(regRes.body.user).toMatchObject({
      name: 'Alice Sharma',
      email: 'alice@example.edu',
      monthlyBudget: 12000,
    });
    expect(regRes.body.user.passwordHash).toBeUndefined();
    expect(regRes.headers['set-cookie']?.[0]).toContain('HttpOnly');

    // Duplicate email rejected
    const dupRes = await request(app).post('/api/auth/register').send({
      name: 'Alice Two',
      email: 'alice@example.edu',
      password: 'Password123',
    });
    expect(dupRes.status).toBe(409);

    // Authenticated /me works
    const meRes = await agent.get('/api/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe('alice@example.edu');

    // Logout clears session
    const logoutRes = await agent.post('/api/auth/logout');
    expect(logoutRes.status).toBe(200);

    const meAfterLogout = await agent.get('/api/auth/me');
    expect(meAfterLogout.status).toBe(401);

    // Wrong password returns generic 401
    const badLogin = await request(app).post('/api/auth/login').send({
      email: 'alice@example.edu',
      password: 'WrongPassword1',
    });
    expect(badLogin.status).toBe(401);
    expect(badLogin.body.error).toBe('Invalid email or password.');

    // Tampered JWT cookie rejected
    const tampered = await request(app)
      .get('/api/auth/me')
      .set('Cookie', ['scholarspend_token=tampered.jwt.value']);
    expect(tampered.status).toBe(401);
  });

  it('strictly isolates expenses and budgets between separate users', async () => {
    const alice = request.agent(app);
    const bob = request.agent(app);

    await alice.post('/api/auth/register').send({
      name: 'Alice',
      email: 'alice@college.edu',
      password: 'Password1',
    });
    await bob.post('/api/auth/register').send({
      name: 'Bob',
      email: 'bob@college.edu',
      password: 'Password1',
    });

    // Alice creates an expense and updates budget
    const createRes = await alice.post('/api/expenses').send({
      date: '2026-12-03',
      amount: 1250,
      category: 'Food',
      description: 'Monthly mess pass',
    });
    expect(createRes.status).toBe(201);
    const aliceExpenseId = createRes.body.expense.id;

    await alice.put('/api/budget').send({ monthlyBudget: 18000 });

    // Bob cannot see Alice's expenses or budget
    const bobExpenses = await bob.get('/api/expenses');
    expect(bobExpenses.status).toBe(200);
    expect(bobExpenses.body.expenses).toEqual([]);

    const bobMe = await bob.get('/api/auth/me');
    expect(bobMe.body.user.monthlyBudget).toBe(12000);

    // Bob cannot update or delete Alice's expense
    const bobEdit = await bob.put(`/api/expenses/${aliceExpenseId}`).send({
      date: '2026-12-03',
      amount: 1,
      category: 'Other',
      description: 'Hacked',
    });
    expect(bobEdit.status).toBe(404);

    const bobDelete = await bob.delete(`/api/expenses/${aliceExpenseId}`);
    expect(bobDelete.status).toBe(404);

    // Alice's expense remains intact
    const aliceExpenses = await alice.get('/api/expenses');
    expect(aliceExpenses.body.expenses).toHaveLength(1);
    expect(aliceExpenses.body.expenses[0].description).toBe('Monthly mess pass');
  });

  it('validates expense inputs and supports full CRUD + sample seeding', async () => {
    const user = request.agent(app);
    await user.post('/api/auth/register').send({
      name: 'Riya',
      email: 'riya@college.edu',
      password: 'Password1',
    });

    // Invalid calendar date (Feb 31)
    const badDate = await user.post('/api/expenses').send({
      date: '2026-02-31',
      amount: 200,
      category: 'Food',
      description: 'Bad date',
    });
    expect(badDate.status).toBe(400);

    // Negative amount
    const badAmount = await user.post('/api/expenses').send({
      date: '2026-12-03',
      amount: -50,
      category: 'Food',
      description: 'Negative',
    });
    expect(badAmount.status).toBe(400);

    // Invalid category
    const badCategory = await user.post('/api/expenses').send({
      date: '2026-12-03',
      amount: 100,
      category: 'Crypto',
      description: 'Invalid category',
    });
    expect(badCategory.status).toBe(400);

    // Load sample data on empty account
    const sampleRes = await user.post('/api/expenses/sample');
    expect(sampleRes.status).toBe(201);
    expect(sampleRes.body.expenses.length).toBeGreaterThan(10);

    // Cannot load sample data again when non-empty
    const dupSampleRes = await user.post('/api/expenses/sample');
    expect(dupSampleRes.status).toBe(400);

    // Update & delete one expense
    const targetId = sampleRes.body.expenses[0].id;
    const updRes = await user.put(`/api/expenses/${targetId}`).send({
      date: '2026-12-03',
      amount: 999,
      category: 'Education',
      description: 'Updated book',
    });
    expect(updRes.status).toBe(200);
    expect(updRes.body.expense.amount).toBe(999);

    const delRes = await user.delete(`/api/expenses/${targetId}`);
    expect(delRes.status).toBe(200);
  });
});
