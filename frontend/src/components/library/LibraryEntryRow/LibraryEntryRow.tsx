import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { LibraryEntry, WatchStatus } from '../../../types/library';
import { libraryApi } from '../../../api/libraryApi';
import { MovieModal } from '../../home/MovieModal/MovieModal';
import './LibraryEntryRow.scss';

const STATUS_LABELS: Record<WatchStatus, string> = {
    a_voir:    'À voir',
    en_cours:  'En cours',
    vu:        'Vu',
    abandonne: 'Abandonné',
};

const STATUS_MOD: Record<WatchStatus, string> = {
    a_voir:    'to-watch',
    en_cours:  'watching',
    vu:        'watched',
    abandonne: 'abandoned',
};

interface LibraryEntryRowProps {
    entry: LibraryEntry;
}

export const LibraryEntryRow: React.FC<LibraryEntryRowProps> = ({ entry }) => {
    const { id, tmdbId, poster, statut, userRating, tmdbAverageRating, genres, year, title, review } = entry;
    const [isModalOpen, setIsModalOpen] = useState(false);
    const queryClient = useQueryClient();

    const deleteMutation = useMutation({
        mutationFn: () => libraryApi.deleteEntry(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['library'] });
            queryClient.invalidateQueries({ queryKey: ['stats'] });
            queryClient.invalidateQueries({ queryKey: ['users'] });
        },
    });

    return (
        <>
            <article className="library-row">
                <div className="library-row__poster">
                    {poster ? (
                        <img src={poster} alt={title} loading="lazy" />
                    ) : (
                        <div className="library-row__poster-fallback">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                <rect x="2" y="3" width="20" height="18" rx="2" />
                                <circle cx="8.5" cy="8.5" r="1.5" />
                                <path d="M21 15l-5-5L5 21" />
                            </svg>
                        </div>
                    )}
                </div>

                <div className="library-row__info">
                    <div className="library-row__header">
                        <h3 className="library-row__title">{title}</h3>
                        <span className={`library-row__status library-row__status--${STATUS_MOD[statut]}`}>
                            {STATUS_LABELS[statut]}
                        </span>
                    </div>

                    <div className="library-row__meta">
                        {year && (
                            <span className="library-row__meta-item">{year}</span>
                        )}
                        {tmdbAverageRating !== null && (
                            <span className="library-row__meta-item library-row__tmdb-rating">
                                ★ {tmdbAverageRating.toFixed(1)}
                            </span>
                        )}
                    </div>

                    {genres.length > 0 && (
                        <div className="library-row__genres">
                            {genres.map((g) => (
                                <span key={g} className="library-row__genre">{g}</span>
                            ))}
                        </div>
                    )}

                    {userRating !== null && (
                        <div className="library-row__user-rating">
                            <span className="library-row__user-rating-label">Ma note</span>
                            <span className="library-row__user-rating-value">{userRating}<span>/10</span></span>
                        </div>
                    )}

                    {review && (
                        <p className="library-row__review">{review}</p>
                    )}

                    <div className="library-row__actions">
                        <button
                            className="library-row__action-btn library-row__action-btn--edit"
                            onClick={() => setIsModalOpen(true)}
                        >
                            Modifier
                        </button>
                        <button
                            className="library-row__action-btn library-row__action-btn--delete"
                            onClick={() => deleteMutation.mutate()}
                            disabled={deleteMutation.isPending}
                        >
                            {deleteMutation.isPending ? 'Suppression…' : 'Retirer'}
                        </button>
                        {deleteMutation.isError && (
                            <span className="library-row__action-error">
                                {deleteMutation.error.message}
                            </span>
                        )}
                    </div>
                </div>
            </article>

            {isModalOpen && (
                <MovieModal movieId={tmdbId} onClose={() => setIsModalOpen(false)} />
            )}
        </>
    );
};
