import crypto from 'node:crypto';
import express from 'express';
import {
  buildSampleExpenses,
  validateBudgetInput,
  validateExpenseInput,
} from '../utils/validators.js';

export function createExpensesRouter({ db, requireAuth }) {
  const router = express.Router();

  router.use(requireAuth);

  const listExpensesStmt = db.prepare(`
    SELECT id, date, amount, category, description, created_at AS createdAt, updated_at AS updatedAt
    FROM expenses
    WHERE user_id = ?
    ORDER BY date DESC, created_at DESC
  `);

  const insertExpenseStmt = db.prepare(`
    INSERT INTO expenses (id, user_id, date, amount, category, description, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const updateExpenseStmt = db.prepare(`
    UPDATE expenses
    SET date = ?, amount = ?, category = ?, description = ?, updated_at = ?
    WHERE id = ? AND user_id = ?
  `);

  const getExpenseByIdStmt = db.prepare(`
    SELECT id, date, amount, category, description, created_at AS createdAt, updated_at AS updatedAt
    FROM expenses
    WHERE id = ? AND user_id = ?
  `);

  const deleteExpenseStmt = db.prepare(`
    DELETE FROM expenses
    WHERE id = ? AND user_id = ?
  `);

  const countExpensesStmt = db.prepare(`
    SELECT COUNT(*) AS total FROM expenses WHERE user_id = ?
  `);

  const updateBudgetStmt = db.prepare(`
    UPDATE users SET monthly_budget = ? WHERE id = ?
  `);

  router.get('/expenses', (req, res) => {
    const expenses = listExpensesStmt.all(req.user.id);
    return res.status(200).json({ expenses });
  });

  router.post('/expenses', (req, res) => {
    const validation = validateExpenseInput(req.body);
    if (!validation.ok) {
      return res.status(400).json({ error: validation.error });
    }

    const { date, amount, category, description } = validation.value;
    const id = crypto.randomUUID();
    const createdAt = Date.now();

    insertExpenseStmt.run(id, req.user.id, date, amount, category, description, createdAt);
    const expense = getExpenseByIdStmt.get(id, req.user.id);

    return res.status(201).json({ expense });
  });

  router.post('/expenses/sample', (req, res) => {
    const row = countExpensesStmt.get(req.user.id);
    if (row && row.total > 0) {
      return res.status(400).json({
        error: 'Sample data can only be loaded when your expense list is empty.',
      });
    }

    const samples = buildSampleExpenses();
    db.exec('BEGIN');
    try {
      for (const item of samples) {
        insertExpenseStmt.run(
          crypto.randomUUID(),
          req.user.id,
          item.date,
          item.amount,
          item.category,
          item.description,
          item.createdAt
        );
      }
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }

    const expenses = listExpensesStmt.all(req.user.id);
    return res.status(201).json({ expenses });
  });

  router.put('/expenses/:id', (req, res) => {
    const expenseId = req.params.id;
    const validation = validateExpenseInput(req.body);
    if (!validation.ok) {
      return res.status(400).json({ error: validation.error });
    }

    const { date, amount, category, description } = validation.value;
    const updatedAt = Date.now();
    const result = updateExpenseStmt.run(
      date,
      amount,
      category,
      description,
      updatedAt,
      expenseId,
      req.user.id
    );

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Expense not found.' });
    }

    const expense = getExpenseByIdStmt.get(expenseId, req.user.id);
    return res.status(200).json({ expense });
  });

  router.delete('/expenses/:id', (req, res) => {
    const result = deleteExpenseStmt.run(req.params.id, req.user.id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Expense not found.' });
    }
    return res.status(200).json({ ok: true });
  });

  router.put('/budget', (req, res) => {
    const validation = validateBudgetInput(req.body);
    if (!validation.ok) {
      return res.status(400).json({ error: validation.error });
    }

    const { monthlyBudget } = validation.value;
    updateBudgetStmt.run(monthlyBudget, req.user.id);

    return res.status(200).json({ monthlyBudget });
  });

  return router;
}
