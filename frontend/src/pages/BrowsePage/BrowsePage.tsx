import { useState } from 'react';
import { Header } from '../../components/layout/Header/Header';
import { SearchBar } from '../../components/common/SearchBar/SearchBar';
import { MovieCard } from '../../components/cards/MovieCard/MovieCard';
import { LoadingState } from '../../components/common/LoadingState/LoadingState';
import { ErrorState } from '../../components/common/ErrorState/ErrorState';
import { EmptyState } from '../../components/common/EmptyState/EmptyState';
import { useDebounce } from '../../hooks/useDebounce';
import { useTmdbSearch } from '../../hooks/useTmdbSearch';
import { useTmdbDiscover } from '../../hooks/useTmdbDiscover';
import { useTmdbGenres } from '../../hooks/useTmdbGenres';
import { usePopularMovies } from '../../hooks/usePopularMovies';
import { mapTmdbMovieToHomeMovie } from '../../api/tmdbApi';
import type { DiscoverParams } from '../../api/tmdbApi';
import './BrowsePage.scss';

const SORT_OPTIONS = [
    { value: 'popularity.desc',    label: 'Popularité' },
    { value: 'vote_average.desc',  label: 'Mieux notés' },
    { value: 'release_date.desc',  label: 'Plus récents' },
    { value: 'release_date.asc',   label: 'Plus anciens' },
] as const;

function Pagination({
    page,
    totalPages,
    onChange,
}: {
    page: number;
    totalPages: number;
    onChange: (p: number) => void;
}) {
    if (totalPages <= 1) return null;

    const pages: number[] = [];
    const start = Math.max(1, page - 2);
    const end = Math.min(totalPages, page + 2);
    for (let i = start; i <= end; i++) pages.push(i);

    return (
        <nav className="browse-pagination" aria-label="Pagination">
            <button
                className="browse-pagination__btn"
                disabled={page === 1}
                onClick={() => onChange(page - 1)}
                aria-label="Page précédente"
            >
                ‹
            </button>

            {start > 1 && (
                <>
                    <button className="browse-pagination__btn" onClick={() => onChange(1)}>1</button>
                    {start > 2 && <span className="browse-pagination__ellipsis">…</span>}
                </>
            )}

            {pages.map((p) => (
                <button
                    key={p}
                    className={`browse-pagination__btn ${p === page ? 'browse-pagination__btn--active' : ''}`}
                    onClick={() => onChange(p)}
                    aria-current={p === page ? 'page' : undefined}
                >
                    {p}
                </button>
            ))}

            {end < totalPages && (
                <>
                    {end < totalPages - 1 && <span className="browse-pagination__ellipsis">…</span>}
                    <button className="browse-pagination__btn" onClick={() => onChange(totalPages)}>
                        {totalPages}
                    </button>
                </>
            )}

            <button
                className="browse-pagination__btn"
                disabled={page === totalPages}
                onClick={() => onChange(page + 1)}
                aria-label="Page suivante"
            >
                ›
            </button>
        </nav>
    );
}

export function BrowsePage() {
    const [query, setQuery]           = useState('');
    const [page, setPage]             = useState(1);
    const [genreId, setGenreId]       = useState<number | null>(null);
    const [year, setYear]             = useState('');
    const [sortBy, setSortBy]         = useState('popularity.desc');

    const debouncedQuery = useDebounce(query, 300);
    const isSearching    = debouncedQuery.trim().length > 0;
    const hasFilters     = genreId !== null || !!year || sortBy !== 'popularity.desc';
    const isDiscoverMode = !isSearching && hasFilters;

    const { data: genres } = useTmdbGenres();

    const searchFilters = { year: year || undefined, genreId: genreId ?? undefined };

    const discoverParams: DiscoverParams = {
        page,
        genreIds: genreId !== null ? [genreId] : undefined,
        year: year || undefined,
        sortBy,
    };

    const { results: searchResults, totalPages: searchTotalPages, isLoading: searchLoading, error: searchError, refetch: searchRefetch } =
        useTmdbSearch(debouncedQuery, page, searchFilters);

    const { results: discoverResults, totalPages: discoverTotalPages, isLoading: discoverLoading, error: discoverError, refetch: discoverRefetch } =
        useTmdbDiscover(discoverParams, isDiscoverMode);

    const { movies: popular, isLoading: popularLoading } = usePopularMovies('top_rated');

    const results    = isSearching ? searchResults    : isDiscoverMode ? discoverResults    : [];
    const totalPages = isSearching ? searchTotalPages : isDiscoverMode ? discoverTotalPages : 0;
    const isLoading  = isSearching ? searchLoading    : isDiscoverMode ? discoverLoading    : popularLoading;
    const error      = isSearching ? searchError      : isDiscoverMode ? discoverError      : null;
    const refetch    = isSearching ? searchRefetch    : discoverRefetch;

    function handleQueryChange(value: string) {
        setQuery(value);
        setPage(1);
    }

    function handlePageChange(p: number) {
        setPage(p);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function handleGenreChange(value: string) {
        setGenreId(value ? Number(value) : null);
        setPage(1);
    }

    function handleYearChange(value: string) {
        setYear(value);
        setPage(1);
    }

    function handleSortChange(value: string) {
        setSortBy(value);
        setPage(1);
    }

    function resetFilters() {
        setGenreId(null);
        setYear('');
        setSortBy('popularity.desc');
        setPage(1);
    }

    const activeFiltersWithoutSort = genreId !== null || !!year;

    return (
        <div className="browse-page">
            <Header />

            <main className="browse-page__main container">
                <div className="browse-page__hero">
                    <h1 className="browse-page__title">Parcourir les films</h1>
                    <p className="browse-page__subtitle">
                        Recherchez parmi des milliers de films et explorez les tendances.
                    </p>
                    <SearchBar
                        value={query}
                        onChange={handleQueryChange}
                        placeholder="Rechercher un film…"
                        isLoading={isSearching && searchLoading}
                    />
                </div>

                {/* ── Filters bar ── */}
                <div className="browse-filters">
                    <div className="browse-filters__controls">
                        <div className="browse-filters__field">
                            <label htmlFor="browse-genre">Genre</label>
                            <select
                                id="browse-genre"
                                value={genreId ?? ''}
                                onChange={e => handleGenreChange(e.target.value)}
                            >
                                <option value="">Tous les genres</option>
                                {genres?.map(g => (
                                    <option key={g.id} value={g.id}>{g.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="browse-filters__field">
                            <label htmlFor="browse-year">Année</label>
                            <input
                                id="browse-year"
                                type="number"
                                value={year}
                                onChange={e => handleYearChange(e.target.value)}
                                placeholder="ex : 2023"
                                min="1900"
                                max={new Date().getFullYear()}
                            />
                        </div>

                        <div className="browse-filters__field">
                            <label htmlFor="browse-sort">Trier par</label>
                            <select
                                id="browse-sort"
                                value={isSearching ? '' : sortBy}
                                onChange={e => handleSortChange(e.target.value)}
                                disabled={isSearching}
                                title={isSearching ? 'Non disponible en mode recherche (résultats par pertinence)' : undefined}
                            >
                                {isSearching && <option value="">Pertinence</option>}
                                {SORT_OPTIONS.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                        </div>

                        {(hasFilters || activeFiltersWithoutSort) && (
                            <div className="browse-filters__field browse-filters__field--reset">
                                <label>&nbsp;</label>
                                <button type="button" className="browse-filters__reset" onClick={resetFilters}>
                                    Réinitialiser
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* ── Results ── */}
                {isSearching && (
                    <section>
                        <h2 className="browse-page__section-label">
                            Résultats pour &ldquo;{debouncedQuery}&rdquo;
                            {activeFiltersWithoutSort && <span className="browse-page__filter-badge">filtres actifs</span>}
                        </h2>

                        {isLoading && <LoadingState />}
                        {!isLoading && error && <ErrorState message={error.message} onRetry={() => refetch()} />}
                        {!isLoading && !error && results.length === 0 && (
                            <EmptyState message={`Aucun film trouvé pour "${debouncedQuery}".`} />
                        )}
                        {!isLoading && !error && results.length > 0 && (
                            <>
                                <div className="browse-page__grid">
                                    {results.map((m) => <MovieCard key={m.id} movie={mapTmdbMovieToHomeMovie(m)} />)}
                                </div>
                                <Pagination page={page} totalPages={totalPages} onChange={handlePageChange} />
                            </>
                        )}
                    </section>
                )}

                {isDiscoverMode && (
                    <section>
                        <h2 className="browse-page__section-label">Résultats filtrés</h2>

                        {isLoading && <LoadingState />}
                        {!isLoading && error && <ErrorState message={error.message} onRetry={() => refetch()} />}
                        {!isLoading && !error && results.length === 0 && (
                            <EmptyState message="Aucun film ne correspond à ces filtres." />
                        )}
                        {!isLoading && !error && results.length > 0 && (
                            <>
                                <div className="browse-page__grid">
                                    {results.map((m) => <MovieCard key={m.id} movie={mapTmdbMovieToHomeMovie(m)} />)}
                                </div>
                                <Pagination page={page} totalPages={totalPages} onChange={handlePageChange} />
                            </>
                        )}
                    </section>
                )}

                {!isSearching && !isDiscoverMode && (
                    <section>
                        <h2 className="browse-page__section-label">Films populaires</h2>

                        {popularLoading && <LoadingState />}
                        {!popularLoading && (
                            <div className="browse-page__grid">
                                {popular.map((m) => <MovieCard key={m.id} movie={m} />)}
                            </div>
                        )}
                    </section>
                )}
            </main>
        </div>
    );
}
