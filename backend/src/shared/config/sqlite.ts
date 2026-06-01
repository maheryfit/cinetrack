import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = process.env.SQLITE_PATH || './data/cinetrack.db';

// S'assurer que le dossier parent existe (better-sqlite3 ne le fait pas)
const dbDir = path.dirname(DB_PATH);
if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
}

// Singleton — une seule connexion partagée
const db = new Database(DB_PATH);

// Performance : WAL mode pour les lectures concurrentes
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export default db;