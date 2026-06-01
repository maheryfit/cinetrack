import React, { useCallback, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom';
import './MovieModal.scss';
import { useMovieDetails } from '../../../hooks/useMovieDetails';
import { LoadingState } from '../../common/LoadingState/LoadingState';
import { ErrorState } from '../../common/ErrorState/ErrorState';
import { MovieLibrarySection } from '../MovieLibrarySection/MovieLibrarySection';

interface MovieModalProps {
    movieId: number;
    onClose: () => void;
}

export const MovieModal: React.FC<MovieModalProps> = ({ movieId, onClose }) => {
    const { movie, isLoading, error } = useMovieDetails(movieId);

    // Close on escape key
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    // Prevent body scroll when modal is open
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = '';
        };
    }, []);

    // Cast carousel ref & scroll handlers
    const castRef = useRef<HTMLDivElement>(null);

    const scrollCast = useCallback((dir: 'left' | 'right') => {
        if (castRef.current) {
            castRef.current.scrollBy({ left: dir === 'right' ? 280 : -280, behavior: 'smooth' });
        }
    }, []);

    // Close when clicking on overlay
    const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    const modalContent = (
        <div className="movie-modal-overlay" onClick={handleOverlayClick}>
            <div className="movie-modal" role="dialog" aria-modal="true">
                <button className="movie-modal__close" onClick={onClose} aria-label="Fermer">
                    &times;
                </button>

                {isLoading && (
                    <div className="movie-modal__loading">
                        <LoadingState />
                    </div>
                )}

                {error && (
                    <div className="movie-modal__error">
                        <ErrorState message="Impossible de charger les détails du film." />
                    </div>
                )}

                {movie && (
                    <>
                        <div className="movie-modal__header" style={{ backgroundImage: `url(${movie.backdropUrl || ''})` }}>
                            <div className="movie-modal__header-overlay"></div>
                            <div className="movie-modal__header-content">
                                {movie.posterUrl && (
                                    <img src={movie.posterUrl} alt={`Affiche de ${movie.title}`} className="movie-modal__poster" />
                                )}
                                <div className="movie-modal__title-group">
                                    <h2 className="movie-modal__title">{movie.title}</h2>
                                    <div className="movie-modal__meta">
                                        {movie.releaseYear && <span className="movie-modal__year">{movie.releaseYear}</span>}
                                        {movie.runtime && <span className="movie-modal__runtime">{movie.runtime} min</span>}
                                        {movie.rating !== null && <span className="movie-modal__rating">⭐ {movie.rating.toFixed(1)}</span>}
                                    </div>
                                    <div className="movie-modal__genres">
                                        {movie.genres.map(genre => (
                                            <span key={genre} className="movie-modal__genre">{genre}</span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="movie-modal__body">
                            <div className="movie-modal__section">
                                <h3>Synopsis</h3>
                                <p>{movie.overview || "Aucun synopsis disponible."}</p>
                            </div>

                            {movie.cast && movie.cast.length > 0 && (
                                <div className="movie-modal__section">
                                    <h3>Casting Principal</h3>
                                    <div className="movie-modal__cast-wrapper">
                                        <button
                                            className="movie-modal__cast-arrow movie-modal__cast-arrow--left"
                                            onClick={() => scrollCast('left')}
                                            aria-label="Défiler vers la gauche"
                                        >
                                            &#8249;
                                        </button>
                                        <div className="movie-modal__cast" ref={castRef}>
                                            {movie.cast.map(member => (
                                                <div key={member.id} className="movie-modal__cast-member">
                                                    {member.profileUrl ? (
                                                        <img src={member.profileUrl} alt={member.name} />
                                                    ) : (
                                                        <div className="movie-modal__cast-placeholder"></div>
                                                    )}
                                                    <span className="movie-modal__cast-name">{member.name}</span>
                                                    <span className="movie-modal__cast-character">{member.character}</span>
                                                </div>
                                            ))}
                                        </div>
                                        <button
                                            className="movie-modal__cast-arrow movie-modal__cast-arrow--right"
                                            onClick={() => scrollCast('right')}
                                            aria-label="Défiler vers la droite"
                                        >
                                            &#8250;
                                        </button>
                                    </div>
                                </div>
                            )}

                            <div className="movie-modal__section">
                                <MovieLibrarySection tmdbId={movieId} />
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );

    return document.body ? ReactDOM.createPortal(modalContent, document.body) : null;
};
