import crypto from 'node:crypto';
import express from 'express';
import { DEFAULT_MONTHLY_BUDGET } from '../config.js';
import { clearSessionCookie, issueSessionCookie } from '../middleware/auth.js';
import { hashPassword, verifyPassword } from '../utils/crypto.js';
import { validateLoginInput, validateRegisterInput } from '../utils/validators.js';

export function createAuthRouter({ db, jwtSecret, requireAuth, authLimiter }) {
  const router = express.Router();

  const findByEmail = db.prepare(
    'SELECT id, name, email, password_hash AS passwordHash, monthly_budget AS monthlyBudget FROM users WHERE email = ?'
  );
  const insertUser = db.prepare(
    'INSERT INTO users (id, name, email, password_hash, monthly_budget, created_at) VALUES (?, ?, ?, ?, ?, ?)'
  );

  const applyAuthLimit = authLimiter ? [authLimiter] : [];

  router.post('/register', ...applyAuthLimit, (req, res) => {
    const validation = validateRegisterInput(req.body);
    if (!validation.ok) {
      return res.status(400).json({ error: validation.error });
    }

    const { name, email, password } = validation.value;
    const existing = findByEmail.get(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const userId = crypto.randomUUID();
    const passwordHash = hashPassword(password);
    const createdAt = Date.now();

    insertUser.run(userId, name, email, passwordHash, DEFAULT_MONTHLY_BUDGET, createdAt);
    issueSessionCookie(req, res, userId, jwtSecret);

    return res.status(201).json({
      user: {
        id: userId,
        name,
        email,
        monthlyBudget: DEFAULT_MONTHLY_BUDGET,
      },
    });
  });

  router.post('/login', ...applyAuthLimit, (req, res) => {
    const validation = validateLoginInput(req.body);
    if (!validation.ok) {
      return res.status(400).json({ error: validation.error });
    }

    const { email, password } = validation.value;
    const user = findByEmail.get(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    issueSessionCookie(req, res, user.id, jwtSecret);

    return res.status(200).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        monthlyBudget: user.monthlyBudget,
      },
    });
  });

  router.post('/logout', (req, res) => {
    clearSessionCookie(req, res);
    return res.status(200).json({ ok: true });
  });

  router.get('/me', requireAuth, (req, res) => {
    return res.status(200).json({ user: req.user });
  });

  return router;
}
