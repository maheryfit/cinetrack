import React, { useState } from 'react';
import './MovieCard.scss';
import type { HomeMovie } from '../../../types/movie';
import { MovieModal } from '../../home/MovieModal/MovieModal';

interface MovieCardProps {
  movie: HomeMovie;
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <div className="movie-card">
        <div className="movie-card__poster">
          <img src={movie.posterUrl || 'https://via.placeholder.com/500x750?text=No+Poster'} alt={movie.title} loading="lazy" />
          <div className="movie-card__overlay">
            <button className="movie-card__action" onClick={() => setIsModalOpen(true)}>
              Détails
            </button>
          </div>
        </div>
        <div className="movie-card__info">
          <h3 className="movie-card__title">{movie.title}</h3>
          <div className="movie-card__meta">
            <span className="movie-card__year">{movie.releaseYear || 'N/A'}</span>
            <span className="movie-card__rating">⭐ {movie.rating !== null ? movie.rating.toFixed(1) : 'NR'}</span>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <MovieModal movieId={movie.id} onClose={() => setIsModalOpen(false)} />
      )}
    </>
  );
};
