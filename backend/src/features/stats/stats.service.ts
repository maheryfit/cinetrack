/* eslint-disable @typescript-eslint/no-explicit-any */
import { libraryRepository } from '../library/library.repository';

export const statsService = {
    async getStats(userId: string) {
        // All entries — client computes chart breakdowns from this
        const { items: allItems } = libraryRepository.findByUserWithFilters(userId, {
            page: 1,
            limit: 100000,
            sortBy: 'dateAjout',
            sortOrder: 'desc',
        } as any);

        const all_entries = allItems.map((e: any) => ({
            statut:     e.statut,
            date_ajout: e.dateAjout,
            genres:     e.genres || [],
            runtime:    e.runtime ?? null,
        }));

        const watched = allItems.filter((e: any) => e.statut === 'vu');
        const avgRating = watched.length
            ? watched.reduce((sum: number, e: any) => sum + (e.userRating || 0), 0) / watched.length
            : 0;

        const watchTimeData = libraryRepository.watchTimeProgression(userId);
        const libraryData   = libraryRepository.libraryCountProgression(userId);
        const byMonth       = libraryRepository.watchedByMonth(userId);
        const byGenre       = libraryRepository.watchedByGenre(userId);

        const calculateProgression = (current: number, previous: number) => {
            if (previous === 0) return current > 0 ? 100 : 0;
            return Math.round(((current - previous) / previous) * 100);
        };

        return {
            total_watched: watched.length,
            avg_rating:    Math.round(avgRating * 10) / 10,
            watch_time: {
                current:     watchTimeData.current,
                progression: calculateProgression(watchTimeData.current, watchTimeData.previous),
            },
            library_movies: {
                current:     libraryData.current,
                progression: calculateProgression(libraryData.current, libraryData.previous),
            },
            by_month: byMonth,
            by_genre: byGenre,
            all_entries,
        };
    },
};