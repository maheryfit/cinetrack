import db from '../../shared/config/sqlite.js';

export interface HistoricMovieRow {
    id: number;
    imdb_movie_id: string;
    user_id: string;
    duration: number;
    date: string;
}

export const historicMovieRepository = {
    insert(userId: string, imdbMovieId: string, duration: number): HistoricMovieRow {
        const stmt = db.prepare(`
            INSERT INTO historic_movie (imdb_movie_id, user_id, duration, date)
            VALUES (@imdb_movie_id, @user_id, @duration, @date)
        `);
        
        const date = new Date().toISOString();
        const info = stmt.run({
            imdb_movie_id: imdbMovieId,
            user_id: userId,
            duration,
            date
        });

        return this.findById(info.lastInsertRowid as number);
    },

    findById(id: number): HistoricMovieRow {
        return db.prepare('SELECT * FROM historic_movie WHERE id = ?').get(id) as HistoricMovieRow;
    },

    findByUser(userId: string, page: number, limit: number): { items: HistoricMovieRow[], total: number } {
        const offset = (page - 1) * limit;
        
        const items = db.prepare(`
            SELECT * FROM historic_movie 
            WHERE user_id = ? 
            ORDER BY date DESC 
            LIMIT ? OFFSET ?
        `).all(userId, limit, offset) as HistoricMovieRow[];

        const totalRow = db.prepare('SELECT COUNT(*) as count FROM historic_movie WHERE user_id = ?').get(userId) as { count: number };
        
        return {
            items,
            total: totalRow.count
        };
    }
};
