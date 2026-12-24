import jwt from 'jsonwebtoken';
import { JWT_COOKIE_MAX_AGE_MS, JWT_COOKIE_NAME, JWT_EXPIRES_IN } from '../config.js';

export function getCookieOptions(req) {
  const isHttps = Boolean(req?.secure || req?.headers?.['x-forwarded-proto'] === 'https');
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    maxAge: JWT_COOKIE_MAX_AGE_MS,
  };
}

export function issueSessionCookie(req, res, userId, jwtSecret) {
  const token = jwt.sign({ sub: userId }, jwtSecret, {
    algorithm: 'HS256',
    expiresIn: JWT_EXPIRES_IN,
  });
  res.cookie(JWT_COOKIE_NAME, token, getCookieOptions(req));
}

export function clearSessionCookie(req, res) {
  const isHttps = Boolean(req?.secure || req?.headers?.['x-forwarded-proto'] === 'https');
  res.clearCookie(JWT_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
  });
}

export function createAuthMiddleware(db, jwtSecret) {
  const findUserById = db.prepare(
    'SELECT id, name, email, monthly_budget AS monthlyBudget FROM users WHERE id = ?'
  );

  return function requireAuth(req, res, next) {
    const token = req.cookies?.[JWT_COOKIE_NAME];
    if (!token || typeof token !== 'string') {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    try {
      const payload = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
      if (!payload || typeof payload.sub !== 'string') {
        return res.status(401).json({ error: 'Invalid session.' });
      }

      const user = findUserById.get(payload.sub);
      if (!user) {
        clearSessionCookie(req, res);
        return res.status(401).json({ error: 'Session expired. Please log in again.' });
      }

      req.user = user;
      return next();
    } catch {
      clearSessionCookie(req, res);
      return res.status(401).json({ error: 'Session expired. Please log in again.' });
    }
  };
}
