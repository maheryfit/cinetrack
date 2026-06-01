import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { errorHandler } from './shared/middleware/errorHandler';
import router from './routes';
import { runMigrations } from './features/auth/migrations/runner';

const PORT = process.env.PORT!;
const CLIENT_URL = process.env.CLIENT_URL!;

async function bootstrap() {
  // 1. Migrations SQLite
  runMigrations();

  // 2. Express
  const app = express();
  app.use(cors({ origin: CLIENT_URL, credentials: true }));
  app.use(express.json());

  // Middleware pour voir les logs des requêtes entrantes
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

  app.use('/api', router);

  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  app.use(errorHandler);

  app.listen(PORT, () => console.log(`[server] Running on http://localhost:${PORT}`));
}

bootstrap().catch(console.error);