import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { StateRepository } from './db.js';
import { createApp } from './app.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 8787);
const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'reclaim.sqlite');

const repo = new StateRepository(dbPath);
const app = createApp(repo);

const server = app.listen(port, () => {
  console.log(`Reclaim Coach API listening on http://localhost:${port}`);
});

function shutdown() {
  server.close(() => {
    repo.close();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
