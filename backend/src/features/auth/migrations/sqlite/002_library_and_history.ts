import db from '../../../../shared/config/sqlite.js';

export function up(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS library (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      imdb_movie_id TEXT NOT NULL,
      rating REAL,
      date_ajout TEXT NOT NULL,
      statut TEXT NOT NULL,
      user_id TEXT NOT NULL,
      review TEXT,
      UNIQUE(user_id, imdb_movie_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS historic_movie (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      imdb_movie_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      duration INTEGER NOT NULL,
      date TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS tmdb_movie_cache (
      imdb_movie_id TEXT PRIMARY KEY,
      tmdb_id INTEGER NOT NULL UNIQUE,
      snapshot_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}
