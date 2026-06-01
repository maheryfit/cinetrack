import { useState } from 'react';
import { useLibraryEntry } from '../../../hooks/useLibraryEntry';
import type { MovieLibraryStatus } from '../../../api/tmdbApi';
import type { WatchStatus } from '../../../types/library';
import type { UseMutationResult } from '@tanstack/react-query';
import type { AddEntryPayload, UpdateEntryPayload } from '../../../api/libraryApi';
import './MovieLibrarySection.scss';

const STATUS_OPTIONS: { value: WatchStatus; label: string }[] = [
    { value: 'a_voir',    label: 'À voir' },
    { value: 'en_cours',  label: 'En cours' },
    { value: 'vu',        label: 'Vu' },
    { value: 'abandonne', label: 'Abandonné' },
];

interface FormProps {
    status: MovieLibraryStatus;
    addMutation:    UseMutationResult<unknown, Error, AddEntryPayload>;
    updateMutation: UseMutationResult<unknown, Error, { id: number; payload: UpdateEntryPayload }>;
    deleteMutation: UseMutationResult<unknown, Error, number>;
}

function LibraryForm({ status, addMutation, updateMutation, deleteMutation }: FormProps) {
    const [statut, setStatut] = useState<WatchStatus>((status.statut as WatchStatus) ?? 'a_voir');
    const [rating, setRating] = useState<number | null>(status.rating ?? null);
    const [review, setReview] = useState(status.review ?? '');
    const [hovered, setHovered] = useState<number | null>(null);

    const isPending = addMutation.isPending || updateMutation.isPending || deleteMutation.isPending;
    const mutationError =
        addMutation.error?.message ??
        updateMutation.error?.message ??
        deleteMutation.error?.message ??
        null;

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!status.imdb_id) return;
        if (status.in_library && status.library_id !== undefined) {
            updateMutation.mutate({ id: status.library_id, payload: { statut, rating, review: review || undefined } });
        } else {
            addMutation.mutate({ imdbMovieId: status.imdb_id, statut, rating, review: review || undefined });
        }
    }

    function handleDelete() {
        if (status.library_id !== undefined) deleteMutation.mutate(status.library_id);
    }

    const displayRating = hovered ?? rating;

    return (
        <form className="movie-library-section__form" onSubmit={handleSubmit}>
            <div className="movie-library-section__field">
                <label className="movie-library-section__label">Statut</label>
                <div className="movie-library-section__status-group">
                    {STATUS_OPTIONS.map((opt) => (
                        <button
                            key={opt.value}
                            type="button"
                            className={`movie-library-section__status-btn ${statut === opt.value ? 'movie-library-section__status-btn--active' : ''}`}
                            onClick={() => setStatut(opt.value)}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="movie-library-section__field">
                <label className="movie-library-section__label">
                    Note <span className="movie-library-section__optional">(optionnelle)</span>
                </label>
                <div className="movie-library-section__stars">
                    {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                        <button
                            key={n}
                            type="button"
                            className={`movie-library-section__star ${n <= (displayRating ?? 0) ? 'movie-library-section__star--filled' : ''}`}
                            onMouseEnter={() => setHovered(n)}
                            onMouseLeave={() => setHovered(null)}
                            onClick={() => setRating(rating === n ? null : n)}
                            aria-label={`${n}/10`}
                        >
                            ★
                        </button>
                    ))}
                    {rating !== null && (
                        <span className="movie-library-section__star-value">{rating}/10</span>
                    )}
                </div>
            </div>

            <div className="movie-library-section__field">
                <label className="movie-library-section__label">
                    Commentaire <span className="movie-library-section__optional">(optionnel)</span>
                </label>
                <textarea
                    className="movie-library-section__textarea"
                    value={review}
                    onChange={(e) => setReview(e.target.value)}
                    placeholder="Votre avis sur ce film…"
                    rows={3}
                    maxLength={1000}
                />
            </div>

            {mutationError && (
                <p className="movie-library-section__error">{mutationError}</p>
            )}

            <div className="movie-library-section__actions">
                <button
                    type="submit"
                    className="movie-library-section__btn movie-library-section__btn--primary"
                    disabled={isPending}
                >
                    {isPending
                        ? 'Enregistrement…'
                        : status.in_library
                        ? 'Mettre à jour'
                        : 'Ajouter à ma bibliothèque'}
                </button>

                {status.in_library && (
                    <button
                        type="button"
                        className="movie-library-section__btn movie-library-section__btn--danger"
                        disabled={isPending}
                        onClick={handleDelete}
                    >
                        Retirer
                    </button>
                )}
            </div>
        </form>
    );
}

interface Props {
    tmdbId: number;
}

export function MovieLibrarySection({ tmdbId }: Props) {
    const { isAuthed, status, isLoadingStatus, addMutation, updateMutation, deleteMutation } = useLibraryEntry(tmdbId);

    if (!isAuthed) return null;

    if (isLoadingStatus) {
        return (
            <div className="movie-library-section">
                <h3>Ma bibliothèque</h3>
                <p className="movie-library-section__loading">Chargement…</p>
            </div>
        );
    }

    return (
        <div className="movie-library-section">
            <h3>Ma bibliothèque</h3>

            {!status?.imdb_id && (
                <p className="movie-library-section__unavailable">
                    Film non disponible pour la bibliothèque.
                </p>
            )}

            {status?.imdb_id && (
                <LibraryForm
                    key={status.library_id ?? 'new'}
                    status={status}
                    addMutation={addMutation}
                    updateMutation={updateMutation}
                    deleteMutation={deleteMutation}
                />
            )}
        </div>
    );
}
