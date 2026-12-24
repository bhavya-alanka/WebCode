import crypto from 'node:crypto';
import { createDatabase } from '../db.js';
import { DEFAULT_DB_PATH } from '../config.js';

export function createSqliteStore(dbOrPath = DEFAULT_DB_PATH) {
  const db = typeof dbOrPath === 'string' ? createDatabase(dbOrPath) : dbOrPath;

  const findUserByIdStmt = db.prepare(
    'SELECT id, name, email, monthly_budget AS monthlyBudget FROM users WHERE id = ?'
  );
  const findUserByEmailStmt = db.prepare(
    'SELECT id, name, email, password_hash AS passwordHash, monthly_budget AS monthlyBudget FROM users WHERE email = ?'
  );
  const insertUserStmt = db.prepare(
    'INSERT INTO users (id, name, email, password_hash, monthly_budget, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const updateBudgetStmt = db.prepare(
    'UPDATE users SET monthly_budget = ? WHERE id = ?'
  );
  const listExpensesStmt = db.prepare(`
    SELECT id, date, amount, category, description, created_at AS createdAt, updated_at AS updatedAt
    FROM expenses
    WHERE user_id = ?
    ORDER BY date DESC, created_at DESC
  `);
  const countExpensesStmt = db.prepare(
    'SELECT COUNT(*) AS total FROM expenses WHERE user_id = ?'
  );
  const getExpenseByIdStmt = db.prepare(`
    SELECT id, date, amount, category, description, created_at AS createdAt, updated_at AS updatedAt
    FROM expenses
    WHERE id = ? AND user_id = ?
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
  const deleteExpenseStmt = db.prepare(
    'DELETE FROM expenses WHERE id = ? AND user_id = ?'
  );

  return {
    async findUserById(id) {
      return findUserByIdStmt.get(id) || null;
    },

    async findUserByEmail(email) {
      return findUserByEmailStmt.get(email) || null;
    },

    async createUser({ id, name, email, passwordHash, monthlyBudget, createdAt }) {
      insertUserStmt.run(id, name, email, passwordHash, monthlyBudget, createdAt);
      return { id, name, email, monthlyBudget };
    },

    async updateUserBudget(userId, monthlyBudget) {
      updateBudgetStmt.run(monthlyBudget, userId);
    },

    async listExpensesByUser(userId) {
      return listExpensesStmt.all(userId);
    },

    async countExpensesByUser(userId) {
      const row = countExpensesStmt.get(userId);
      return Number(row?.total || 0);
    },

    async getExpenseById(id, userId) {
      return getExpenseByIdStmt.get(id, userId) || null;
    },

    async createExpense({ id, userId, date, amount, category, description, createdAt }) {
      insertExpenseStmt.run(id, userId, date, amount, category, description, createdAt);
      return getExpenseByIdStmt.get(id, userId);
    },

    async createManyExpenses(userId, items) {
      db.exec('BEGIN');
      try {
        for (const item of items) {
          insertExpenseStmt.run(
            crypto.randomUUID(),
            userId,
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
      return listExpensesStmt.all(userId);
    },

    async updateExpense({ id, userId, date, amount, category, description, updatedAt }) {
      const result = updateExpenseStmt.run(
        date,
        amount,
        category,
        description,
        updatedAt,
        id,
        userId
      );
      if (result.changes === 0) return null;
      return getExpenseByIdStmt.get(id, userId);
    },

    async deleteExpense(id, userId) {
      const result = deleteExpenseStmt.run(id, userId);
      return result.changes > 0;
    },

    async close() {
      db.close();
    },
  };
}
