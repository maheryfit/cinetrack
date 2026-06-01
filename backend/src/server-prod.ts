import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import { errorHandler } from './shared/middleware/errorHandler';
import router from './routes';
import { runMigrations } from './features/auth/migrations/runner';
import path from 'path';

const PORT = process.env.PORT || 3000;
const CLIENT_URL = process.env.CLIENT_URL || '*';

async function bootstrap() {
  // 1. Migrations
  runMigrations();

  // 2. Initialisation Express
  const app = express();

  app.use(cors({ origin: CLIENT_URL, credentials: true }));
  app.use(express.json());

  // Middleware de logging
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

  // ==========================================
  // ROUTES BACKEND (API)
  // ==========================================
  app.use('/api', router);
  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  // ==========================================
  // SERVIR LE FRONTEND (Généré par le Dockerfile)
  // ==========================================
  // Utilisation de process.cwd() : pointe vers la racine d'exécution (/app/backend)
  const publicPath = path.join(process.cwd(), 'public');

  app.use(express.static(publicPath));

  app.get('*', (req, res) => {
    res.sendFile(path.join(publicPath, 'index.html'));
  });

  // ==========================================
  // GESTION DES ERREURS
  // ==========================================
  app.use(errorHandler);

  app.listen(PORT, () => {
    console.log(`[server] Running on port ${PORT}`);
  });
}

bootstrap().catch(console.error);
