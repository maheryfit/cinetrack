import React, { useState } from 'react';
import { SectionHeading } from '../../common/SectionHeading/SectionHeading';
import { MovieCard } from '../../cards/MovieCard/MovieCard';
import { SearchBar } from '../../common/SearchBar/SearchBar';
import { useMovieSearch } from '../../../hooks/useMovieSearch';
import { useDebounce } from '../../../hooks/useDebounce';
import { LoadingState } from '../../common/LoadingState/LoadingState';
import { ErrorState } from '../../common/ErrorState/ErrorState';
import { EmptyState } from '../../common/EmptyState/EmptyState';
import { usePopularMovies } from '../../../hooks/usePopularMovies';
import './SearchMoviesSection.scss';

export const SearchMoviesSection: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const debouncedSearchTerm = useDebounce(searchTerm, 300);

    const { results, isLoading, error } = useMovieSearch(debouncedSearchTerm);
    const { movies: popularMovies, isLoading: isLoadingPopular, error: errorPopular } = usePopularMovies();

    // If search is empty, display popular movies as fallback
    const isSearchEmpty = debouncedSearchTerm.trim() === '';
    const displayedMovies = isSearchEmpty ? popularMovies : results;
    const isDisplayLoading = isSearchEmpty ? isLoadingPopular : isLoading;
    const displayError = isSearchEmpty ? errorPopular : error;

    return (
        <section className="section search-movies" id="discover">
            <div className="container">
                <SectionHeading
                    title="Découvre ton prochain film préféré"
                    subtitle="Une recherche rapide, une expérience de recherche optimisée grâce au catalogue exhaustif de TMDB."
                    centered
                />

                <div className="search-movies__mockup">
                    <SearchBar
                        value={searchTerm}
                        onChange={setSearchTerm}
                        placeholder="Rechercher un film, un genre..."
                        isLoading={isLoading}
                    />

                    <div className="search-movies__content">
                        {isDisplayLoading && <LoadingState />}

                        {displayError && !isDisplayLoading && (
                            <ErrorState message="Une erreur s'est produite lors de la récupération des films." />
                        )}

                        {!isDisplayLoading && !displayError && displayedMovies.length === 0 && (
                            <EmptyState message={isSearchEmpty ? "Aucun film suggéré." : "Aucun film trouvé pour cette recherche."} />
                        )}

                        {!isDisplayLoading && !displayError && displayedMovies.length > 0 && (
                            <div className="search-movies__results">
                                {displayedMovies.map(movie => (
                                    <MovieCard key={movie.id} movie={movie} />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};
