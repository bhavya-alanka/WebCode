import { getDatabaseUrl, getJwtSecret } from '../server/config.js';
import { createApp } from '../server/app.js';
import { createPostgresStore } from '../server/stores/postgresStore.js';

let cachedApp = null;

function getApp() {
  if (cachedApp) return cachedApp;

  const databaseUrl = getDatabaseUrl();
  if (!databaseUrl) {
    return null;
  }

  const store = createPostgresStore(databaseUrl);
  const jwtSecret = getJwtSecret();

  cachedApp = createApp({
    store,
    jwtSecret,
    enableRateLimit: true,
    serveStatic: false,
    storageMode: 'postgres',
  });

  return cachedApp;
}

export default function handler(req, res) {
  const app = getApp();
  if (!app) {
    return res.status(503).json({
      error:
        'Cloud database is not configured yet. Add DATABASE_URL (Neon or Vercel Postgres) in Vercel Environment Variables and redeploy.',
    });
  }
  return app(req, res);
}
