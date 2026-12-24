import { getDatabaseUrl, getJwtSecret, PORT } from './config.js';
import { createApp } from './app.js';
import { createSqliteStore } from './stores/sqliteStore.js';
import { createPostgresStore } from './stores/postgresStore.js';

const databaseUrl = getDatabaseUrl();
const store = databaseUrl ? createPostgresStore(databaseUrl) : createSqliteStore();
const storageMode = databaseUrl ? 'postgres' : 'sqlite';
const jwtSecret = getJwtSecret();

const app = createApp({
  store,
  jwtSecret,
  serveStatic: true,
  storageMode,
});

app.listen(PORT, () => {
  console.log(`ScholarSpend server (${storageMode}) listening on http://localhost:${PORT}`);
});
