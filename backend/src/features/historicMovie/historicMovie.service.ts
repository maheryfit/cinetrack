import { historicMovieRepository, HistoricMovieRow } from './historicMovie.repository';
import { CreateHistoricMovieDTO } from './historicMovie.schema';

export const historicMovieService = {
    createEntry(userId: string, dto: CreateHistoricMovieDTO) {
        return historicMovieRepository.insert(userId, dto.imdbMovieId, dto.duration);
    },

    getHistory(userId: string, page: number, limit: number) {
        const { items, total } = historicMovieRepository.findByUser(userId, page, limit);
        
        return {
            items: items.map(this.mapToResponse),
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        };
    },

    mapToResponse(row: HistoricMovieRow) {
        return {
            id: row.id,
            imdbMovieId: row.imdb_movie_id,
            userId: row.user_id,
            duration: row.duration,
            date: row.date
        };
    }
};
