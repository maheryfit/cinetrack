/* eslint-disable @typescript-eslint/no-explicit-any */
import db from '../../shared/config/sqlite.js';
import { LibraryQuery } from './library.schema';

export interface LibraryRow {
    id: number;
    imdb_movie_id: string;
    rating: number | null;
    date_ajout: string;
    statut: string;
    user_id: string;
    review: string | null;
}

export interface TmdbCacheRow {
    imdb_movie_id: string;
    tmdb_id: number;
    snapshot_json: string;
    updated_at: string;
}

export const libraryRepository = {
    insertCache(imdbMovieId: string, tmdbId: number, snapshot: any) {
        db.prepare(`
            INSERT OR REPLACE INTO tmdb_movie_cache (imdb_movie_id, tmdb_id, snapshot_json, updated_at)
            VALUES (@imdb_movie_id, @tmdb_id, @snapshot_json, @updated_at)
        `).run({
            imdb_movie_id: imdbMovieId,
            tmdb_id: tmdbId,
            snapshot_json: JSON.stringify(snapshot),
            updated_at: new Date().toISOString()
        });
    },

    insert(userId: string, imdbMovieId: string, rating: number | null, statut: string, review: string | null) {
        const stmt = db.prepare(`
            INSERT INTO library (imdb_movie_id, rating, date_ajout, statut, user_id, review)
            VALUES (@imdb_movie_id, @rating, @date_ajout, @statut, @user_id, @review)
        `);
        const info = stmt.run({
            imdb_movie_id: imdbMovieId,
            rating,
            date_ajout: new Date().toISOString(),
            statut,
            user_id: userId,
            review
        });
        return this.findById(info.lastInsertRowid as number);
    },

    update(userId: string, id: number, rating: number | null, statut: string | undefined, review: string | null) {
        let sql = 'UPDATE library SET rating = @rating, review = @review';
        const params: any = { id, user_id: userId, rating, review };

        if (statut) {
            sql += ', statut = @statut';
            params.statut = statut;
        }

        sql += ' WHERE id = @id AND user_id = @user_id';

        db.prepare(sql).run(params);
        return this.findById(id);
    },

    updateStatus(userId: string, id: number, statut: string) {
        db.prepare('UPDATE library SET statut = @statut WHERE id = @id AND user_id = @user_id')
            .run({ id, user_id: userId, statut });
        return this.findById(id);
    },

    delete(userId: string, id: number) {
        const result = db.prepare('DELETE FROM library WHERE id = ? AND user_id = ?').run(id, userId);
        return result.changes > 0;
    },

    findById(id: number): LibraryRow {
        return db.prepare('SELECT * FROM library WHERE id = ?').get(id) as LibraryRow;
    },

    findByUserAndImdbId(userId: string, imdbMovieId: string): LibraryRow | undefined {
        return db.prepare('SELECT * FROM library WHERE user_id = ? AND imdb_movie_id = ?').get(userId, imdbMovieId) as LibraryRow | undefined;
    },

    findByUserWithFilters(userId: string, filters: LibraryQuery) {
        let sql = `
            SELECT l.*, c.tmdb_id, c.snapshot_json
            FROM library l
            JOIN tmdb_movie_cache c ON l.imdb_movie_id = c.imdb_movie_id
            WHERE l.user_id = @user_id
        `;
        const params: any = { user_id: userId };

        if (filters.statut) {
            sql += ` AND l.statut = @statut`;
            params.statut = filters.statut;
        }

        const items = db.prepare(sql).all(params) as any[];

        // In-memory filtering for JSON content (since SQLite JSON functions can be complex)
        let filtered = items.map(item => {
            const snapshot = JSON.parse(item.snapshot_json);

            // Reverse map english DB status to french for frontend compatibility
            const englishToFrenchMap: Record<string, string> = {
                'to_watch': 'a_voir',
                'watching': 'en_cours',
                'watched': 'vu',
                'abandoned': 'abandonne'
            };

            return {
                id: item.id,
                imdbMovieId: item.imdb_movie_id,
                tmdbId: item.tmdb_id,
                title: snapshot.title,
                poster: snapshot.poster_path ? `https://image.tmdb.org/t/p/w500${snapshot.poster_path}` : null,
                status: item.statut,
                statut: englishToFrenchMap[item.statut] || item.statut,
                genres: snapshot.genres || [],
                year: snapshot.release_year,
                runtime: snapshot.runtime,
                tmdbAverageRating: snapshot.tmdb_rating,
                userRating: item.rating,
                review: item.review,
                dateAjout: item.date_ajout,
                popularity: snapshot.popularity
            };
        });

        if (filters.genre) {
            filtered = filtered.filter(i => i.genres.includes(filters.genre!));
        }

        if (filters.year) {
            filtered = filtered.filter(i => i.year === filters.year);
        }

        if (filters.minRating !== undefined) {
            filtered = filtered.filter(i => (i.tmdbAverageRating ?? 0) >= filters.minRating!);
        }

        if (filters.search) {
            const searchLower = filters.search.toLowerCase();
            filtered = filtered.filter(i =>
                i.title?.toLowerCase().includes(searchLower) ||
                i.review?.toLowerCase().includes(searchLower) ||
                i.genres.some((g: string) => g.toLowerCase().includes(searchLower))
            );
        }

        // Sorting
        filtered.sort((a, b) => {
            let valA: any, valB: any;

            if (filters.tmdbCategory === 'top_rated') {
                valA = a.tmdbAverageRating || 0;
                valB = b.tmdbAverageRating || 0;
            } else if (filters.tmdbCategory === 'popular') {
                valA = a.popularity || 0;
                valB = b.popularity || 0;
            } else {
                switch (filters.sortBy) {
                    case 'title':
                        valA = a.title || '';
                        valB = b.title || '';
                        break;
                    case 'rating':
                        valA = a.userRating || 0;
                        valB = b.userRating || 0;
                        break;
                    case 'dateAjout':
                    default:
                        valA = new Date(a.dateAjout).getTime();
                        valB = new Date(b.dateAjout).getTime();
                        break;
                }
            }

            if (valA < valB) return filters.sortOrder === 'asc' ? -1 : 1;
            if (valA > valB) return filters.sortOrder === 'asc' ? 1 : -1;
            return 0;
        });

        const total = filtered.length;
        const offset = (filters.page - 1) * filters.limit;
        const paginated = filtered.slice(offset, offset + filters.limit);

        return { items: paginated, total };
    },

    getStatusMap(userId: string): Record<number, { status: string; rating: number | null }> {
        const entries = db.prepare(`
            SELECT l.statut, l.rating, c.tmdb_id
            FROM library l
            JOIN tmdb_movie_cache c ON l.imdb_movie_id = c.imdb_movie_id
            WHERE l.user_id = @user_id
        `).all({ user_id: userId }) as any[];

        return entries.reduce((map, e) => {
            map[e.tmdb_id] = { status: e.statut, rating: e.rating };
            return map;
        }, {} as Record<number, { status: string; rating: number | null }>);
    },

    watchedByMonth(userId: string): Array<{ month: string; count: number }> {
        return db.prepare(`
            SELECT strftime('%Y-%m', h.date) as month, count(*) as count
            FROM historic_movie h
            JOIN library l ON h.imdb_movie_id = l.imdb_movie_id AND h.user_id = l.user_id
            WHERE h.user_id = @user_id AND l.statut = 'watched'
            GROUP BY month
            ORDER BY month ASC
        `).all({ user_id: userId }) as Array<{ month: string; count: number }>;
    },

    watchTimeProgression(userId: string): { current: number; previous: number } {
        const query = `
            SELECT SUM(h.duration) as total
            FROM historic_movie h
            JOIN library l ON h.imdb_movie_id = l.imdb_movie_id AND h.user_id = l.user_id
            WHERE h.user_id = @user_id AND l.statut = 'watched'
              AND h.date >= datetime('now', 'start of month', @modifier1)
              AND h.date < datetime('now', 'start of month', @modifier2)
        `;

        const currentRes = db.prepare(query).get({ user_id: userId, modifier1: '+0 months', modifier2: '+1 months' }) as { total: number | null };
        const previousRes = db.prepare(query).get({ user_id: userId, modifier1: '-1 months', modifier2: '+0 months' }) as { total: number | null };

        return {
            current: currentRes?.total || 0,
            previous: previousRes?.total || 0
        };
    },

    libraryCountProgression(userId: string): { current: number; previous: number } {
        const query = `
            SELECT COUNT(*) as total
            FROM library
            WHERE user_id = @user_id
              AND date_ajout >= datetime('now', 'start of month', @modifier1)
              AND date_ajout < datetime('now', 'start of month', @modifier2)
        `;

        const currentRes = db.prepare(query).get({ user_id: userId, modifier1: '+0 months', modifier2: '+1 months' }) as { total: number | null };
        const previousRes = db.prepare(query).get({ user_id: userId, modifier1: '-1 months', modifier2: '+0 months' }) as { total: number | null };

        return {
            current: currentRes?.total || 0,
            previous: previousRes?.total || 0
        };
    },

    watchedByGenre(userId: string): Array<{ genre: string; count: number }> {
        const rows = db.prepare(`
            SELECT c.snapshot_json
            FROM library l
            JOIN tmdb_movie_cache c ON l.imdb_movie_id = c.imdb_movie_id
            WHERE l.user_id = @user_id AND l.statut = 'watched'
        `).all({ user_id: userId }) as Array<{ snapshot_json: string }>;

        const genreCounts: Record<string, number> = {};
        for (const row of rows) {
            try {
                const snapshot = JSON.parse(row.snapshot_json);
                if (snapshot.genres && Array.isArray(snapshot.genres)) {
                    for (const genre of snapshot.genres) {
                        genreCounts[genre] = (genreCounts[genre] || 0) + 1;
                    }
                }
            } catch {
                // Ignore parsing errors for individual rows
            }
        }

        return Object.entries(genreCounts).map(([genre, count]) => ({ genre, count }));
    }
};