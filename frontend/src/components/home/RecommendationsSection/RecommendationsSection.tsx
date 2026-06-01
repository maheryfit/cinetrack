import React, { useMemo } from 'react';
import { SectionHeading } from '../../common/SectionHeading/SectionHeading';
import { MovieCard } from '../../cards/MovieCard/MovieCard';
import { usePopularMovies } from '../../../hooks/usePopularMovies';
import { LoadingState } from '../../common/LoadingState/LoadingState';
import { ErrorState } from '../../common/ErrorState/ErrorState';
import { EmptyState } from '../../common/EmptyState/EmptyState';
import './RecommendationsSection.scss';

export const RecommendationsSection: React.FC = () => {
  const { movies, isLoading, error } = usePopularMovies('top_rated');

  // Mémorisation des films affichés comme demandé
  const memoizedMovies = useMemo(() => movies, [movies]);

  return (
    <section className="section recommendations-section">
      <div className="container">
        <SectionHeading
          title="Recommendations intelligentes"
          subtitle="Découvre des pépites les mieux notées selon la communauté TMDB."
        />

        {isLoading && <LoadingState />}

        {error && <ErrorState message="Impossible de charger les films recommandés." />}

        {!isLoading && !error && memoizedMovies.length === 0 && (
          <EmptyState message="Aucun film recommandé trouvé pour le moment." />
        )}

        {!isLoading && !error && memoizedMovies.length > 0 && (
          <div className="recommendations-section__grid">
            {memoizedMovies.map(movie => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
