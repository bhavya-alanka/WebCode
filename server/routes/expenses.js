import crypto from 'node:crypto';
import express from 'express';
import {
  buildSampleExpenses,
  validateBudgetInput,
  validateExpenseInput,
} from '../utils/validators.js';

export function createExpensesRouter({ store, requireAuth }) {
  const router = express.Router();

  router.use(requireAuth);

  router.get('/expenses', async (req, res) => {
    const expenses = await store.listExpensesByUser(req.user.id);
    return res.status(200).json({ expenses });
  });

  router.post('/expenses', async (req, res) => {
    const validation = validateExpenseInput(req.body);
    if (!validation.ok) {
      return res.status(400).json({ error: validation.error });
    }

    const { date, amount, category, description } = validation.value;
    const expense = await store.createExpense({
      id: crypto.randomUUID(),
      userId: req.user.id,
      date,
      amount,
      category,
      description,
      createdAt: Date.now(),
    });

    return res.status(201).json({ expense });
  });

  router.post('/expenses/sample', async (req, res) => {
    const total = await store.countExpensesByUser(req.user.id);
    if (total > 0) {
      return res.status(400).json({
        error: 'Sample data can only be loaded when your expense list is empty.',
      });
    }

    const samples = buildSampleExpenses();
    const expenses = await store.createManyExpenses(req.user.id, samples);
    return res.status(201).json({ expenses });
  });

  router.put('/expenses/:id', async (req, res) => {
    const validation = validateExpenseInput(req.body);
    if (!validation.ok) {
      return res.status(400).json({ error: validation.error });
    }

    const { date, amount, category, description } = validation.value;
    const expense = await store.updateExpense({
      id: req.params.id,
      userId: req.user.id,
      date,
      amount,
      category,
      description,
      updatedAt: Date.now(),
    });

    if (!expense) {
      return res.status(404).json({ error: 'Expense not found.' });
    }

    return res.status(200).json({ expense });
  });

  router.delete('/expenses/:id', async (req, res) => {
    const deleted = await store.deleteExpense(req.params.id, req.user.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Expense not found.' });
    }
    return res.status(200).json({ ok: true });
  });

  router.put('/budget', async (req, res) => {
    const validation = validateBudgetInput(req.body);
    if (!validation.ok) {
      return res.status(400).json({ error: validation.error });
    }

    const { monthlyBudget } = validation.value;
    await store.updateUserBudget(req.user.id, monthlyBudget);

    return res.status(200).json({ monthlyBudget });
  });

  return router;
}
