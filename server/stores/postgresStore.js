import crypto from 'node:crypto';
import pg from 'pg';
import { DEFAULT_MONTHLY_BUDGET } from '../config.js';

const { Pool } = pg;

function mapUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    monthlyBudget: Number(row.monthlyBudget),
  };
}

function mapExpense(row) {
  if (!row) return null;
  return {
    id: row.id,
    date: row.date,
    amount: Number(row.amount),
    category: row.category,
    description: row.description,
    createdAt: Number(row.createdAt),
    updatedAt: row.updatedAt !== null && row.updatedAt !== undefined ? Number(row.updatedAt) : null,
  };
}

export function createPostgresStore(databaseUrl) {
  const isLocal =
    databaseUrl.includes('localhost') || databaseUrl.includes('127.0.0.1');

  const pool = new Pool({
    connectionString: databaseUrl,
    max: 5,
    ssl: isLocal ? false : { rejectUnauthorized: false },
  });

  let schemaPromise = null;

  async function ensureSchema() {
    if (!schemaPromise) {
      schemaPromise = (async () => {
        await pool.query(`
          CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            monthly_budget DOUBLE PRECISION NOT NULL DEFAULT ${DEFAULT_MONTHLY_BUDGET},
            created_at BIGINT NOT NULL
          );
        `);

        await pool.query(`
          CREATE TABLE IF NOT EXISTS expenses (
            id TEXT PRIMARY KEY,
            user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            date TEXT NOT NULL,
            amount DOUBLE PRECISION NOT NULL,
            category TEXT NOT NULL,
            description TEXT NOT NULL,
            created_at BIGINT NOT NULL,
            updated_at BIGINT
          );
        `);

        await pool.query(`
          CREATE INDEX IF NOT EXISTS idx_expenses_user_date
            ON expenses(user_id, date DESC, created_at DESC);
        `);
      })().catch((err) => {
        schemaPromise = null;
        throw err;
      });
    }
    return schemaPromise;
  }

  return {
    async findUserById(id) {
      await ensureSchema();
      const { rows } = await pool.query(
        'SELECT id, name, email, monthly_budget AS "monthlyBudget" FROM users WHERE id = $1',
        [id]
      );
      return mapUser(rows[0]);
    },

    async findUserByEmail(email) {
      await ensureSchema();
      const { rows } = await pool.query(
        'SELECT id, name, email, password_hash AS "passwordHash", monthly_budget AS "monthlyBudget" FROM users WHERE email = $1',
        [email]
      );
      if (!rows[0]) return null;
      return {
        ...mapUser(rows[0]),
        passwordHash: rows[0].passwordHash,
      };
    },

    async createUser({ id, name, email, passwordHash, monthlyBudget, createdAt }) {
      await ensureSchema();
      await pool.query(
        'INSERT INTO users (id, name, email, password_hash, monthly_budget, created_at) VALUES ($1, $2, $3, $4, $5, $6)',
        [id, name, email, passwordHash, monthlyBudget, createdAt]
      );
      return { id, name, email, monthlyBudget };
    },

    async updateUserBudget(userId, monthlyBudget) {
      await ensureSchema();
      await pool.query(
        'UPDATE users SET monthly_budget = $1 WHERE id = $2',
        [monthlyBudget, userId]
      );
    },

    async listExpensesByUser(userId) {
      await ensureSchema();
      const { rows } = await pool.query(
        `SELECT id, date, amount, category, description, created_at AS "createdAt", updated_at AS "updatedAt"
         FROM expenses
         WHERE user_id = $1
         ORDER BY date DESC, created_at DESC`,
        [userId]
      );
      return rows.map(mapExpense);
    },

    async countExpensesByUser(userId) {
      await ensureSchema();
      const { rows } = await pool.query(
        'SELECT COUNT(*)::int AS total FROM expenses WHERE user_id = $1',
        [userId]
      );
      return Number(rows[0]?.total || 0);
    },

    async getExpenseById(id, userId) {
      await ensureSchema();
      const { rows } = await pool.query(
        `SELECT id, date, amount, category, description, created_at AS "createdAt", updated_at AS "updatedAt"
         FROM expenses
         WHERE id = $1 AND user_id = $2`,
        [id, userId]
      );
      return mapExpense(rows[0]);
    },

    async createExpense({ id, userId, date, amount, category, description, createdAt }) {
      await ensureSchema();
      const { rows } = await pool.query(
        `INSERT INTO expenses (id, user_id, date, amount, category, description, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, date, amount, category, description, created_at AS "createdAt", updated_at AS "updatedAt"`,
        [id, userId, date, amount, category, description, createdAt]
      );
      return mapExpense(rows[0]);
    },

    async createManyExpenses(userId, items) {
      await ensureSchema();
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        for (const item of items) {
          await client.query(
            `INSERT INTO expenses (id, user_id, date, amount, category, description, created_at)
             VALUES ($1, $2, $3, $4, $5, $6, $7)`,
            [
              crypto.randomUUID(),
              userId,
              item.date,
              item.amount,
              item.category,
              item.description,
              item.createdAt,
            ]
          );
        }
        await client.query('COMMIT');
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally {
        client.release();
      }
      return this.listExpensesByUser(userId);
    },

    async updateExpense({ id, userId, date, amount, category, description, updatedAt }) {
      await ensureSchema();
      const { rows } = await pool.query(
        `UPDATE expenses
         SET date = $1, amount = $2, category = $3, description = $4, updated_at = $5
         WHERE id = $6 AND user_id = $7
         RETURNING id, date, amount, category, description, created_at AS "createdAt", updated_at AS "updatedAt"`,
        [date, amount, category, description, updatedAt, id, userId]
      );
      return mapExpense(rows[0]);
    },

    async deleteExpense(id, userId) {
      await ensureSchema();
      const result = await pool.query(
        'DELETE FROM expenses WHERE id = $1 AND user_id = $2',
        [id, userId]
      );
      return (result.rowCount || 0) > 0;
    },

    async close() {
      await pool.end();
    },
  };
}
