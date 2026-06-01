import db from '../../../shared/config/sqlite.js';
import { up as migration001 } from './sqlite/001_create_users.js';
import { up as migration002 } from './sqlite/002_library_and_history.js';

// Table interne pour suivre les migrations appliquées
db.exec(`
  CREATE TABLE IF NOT EXISTS _migrations (
    name       TEXT PRIMARY KEY,
    applied_at TEXT DEFAULT (datetime('now'))
  );
`);

const migrations: { name: string; up: () => void }[] = [
    { name: '001_create_users', up: migration001 },
    { name: '002_library_and_history', up: migration002 },
];

export function runMigrations(): void {
    const applied = db
        .prepare('SELECT name FROM _migrations')
        .all()
        .map((r) => (r as { name: string }).name);

    for (const migration of migrations) {
        if (!applied.includes(migration.name)) {
            console.log(`[migration] Applying ${migration.name}...`);
            migration.up();
            db.prepare('INSERT INTO _migrations (name) VALUES (?)').run(migration.name);
            console.log(`[migration] ✓ ${migration.name}`);
        }
    }
}