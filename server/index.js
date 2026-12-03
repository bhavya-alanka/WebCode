import { getJwtSecret, PORT } from './config.js';
import { createDatabase } from './db.js';
import { createApp } from './app.js';

const db = createDatabase();
const jwtSecret = getJwtSecret();
const app = createApp({ db, jwtSecret, serveStatic: true });

app.listen(PORT, () => {
  console.log(`ScholarSpend server listening on http://localhost:${PORT}`);
});
