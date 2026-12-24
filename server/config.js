import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.join(__dirname, 'data');
export const DEFAULT_DB_PATH = path.join(DATA_DIR, 'expenses.db');
const SECRET_FILE_PATH = path.join(DATA_DIR, '.jwt-secret');

export const PORT = Number(process.env.PORT) || 5000;
export const JWT_COOKIE_NAME = 'scholarspend_token';
export const JWT_EXPIRES_IN = '7d';
export const JWT_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
export const DEFAULT_MONTHLY_BUDGET = 12000;

export function getDatabaseUrl() {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    ''
  ).trim();
}

export function getJwtSecret() {
  if (process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 32) {
    return process.env.JWT_SECRET.trim();
  }

  const databaseUrl = getDatabaseUrl();
  if (process.env.VERCEL || databaseUrl) {
    if (databaseUrl) {
      return crypto
        .createHmac('sha256', 'scholarspend-jwt-key-v1')
        .update(databaseUrl)
        .digest('hex');
    }
    throw new Error('JWT_SECRET environment variable must be set.');
  }

  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (fs.existsSync(SECRET_FILE_PATH)) {
    const existing = fs.readFileSync(SECRET_FILE_PATH, 'utf8').trim();
    if (existing.length >= 32) {
      return existing;
    }
  }

  const generated = crypto.randomBytes(48).toString('hex');
  fs.writeFileSync(SECRET_FILE_PATH, generated, { mode: 0o600 });
  return generated;
}
