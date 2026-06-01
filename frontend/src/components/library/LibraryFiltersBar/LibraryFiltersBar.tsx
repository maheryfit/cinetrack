import React from 'react';
import './LibraryFiltersBar.scss';

type SortBy = 'dateAjout' | 'title' | 'rating';
type SortOrder = 'asc' | 'desc';

interface LibraryFiltersBarProps {
    availableGenres: string[];
    genre: string;
    year: string;
    search: string;
    minRating: number;
    sortBy: SortBy;
    sortOrder: SortOrder;
    count: number | undefined;
    onGenreChange: (value: string) => void;
    onYearChange: (value: string) => void;
    onSearchChange: (value: string) => void;
    onMinRatingChange: (value: number) => void;
    onSortByChange: (value: SortBy) => void;
    onSortOrderChange: (value: SortOrder) => void;
    onReset: () => void;
}

const MIN_RATING_OPTIONS = [
    { value: 0,   label: 'Toutes notes' },
    { value: 5,   label: '★ 5+' },
    { value: 6,   label: '★ 6+' },
    { value: 7,   label: '★ 7+' },
    { value: 7.5, label: '★ 7.5+' },
    { value: 8,   label: '★ 8+' },
    { value: 8.5, label: '★ 8.5+' },
    { value: 9,   label: '★ 9+' },
];

export const LibraryFiltersBar: React.FC<LibraryFiltersBarProps> = ({
    availableGenres,
    genre,
    year,
    search,
    minRating,
    sortBy,
    sortOrder,
    count,
    onGenreChange,
    onYearChange,
    onSearchChange,
    onMinRatingChange,
    onSortByChange,
    onSortOrderChange,
    onReset,
}) => {
    const hasActiveFilters = genre !== '' || year !== '' || search !== '' || minRating !== 0 || sortBy !== 'dateAjout' || sortOrder !== 'desc';

    return (
        <div className="library-filters">
            <div className="library-filters__controls">
                <div className="library-filters__field library-filters__field--search">
                    <label htmlFor="filter-search">Recherche</label>
                    <input
                        id="filter-search"
                        type="text"
                        value={search}
                        onChange={e => onSearchChange(e.target.value)}
                        placeholder="Titre, genre, commentaire…"
                    />
                </div>

                <div className="library-filters__field">
                    <label htmlFor="filter-genre">Genre</label>
                    <select
                        id="filter-genre"
                        value={genre}
                        onChange={e => onGenreChange(e.target.value)}
                    >
                        <option value="">Tous les genres</option>
                        {availableGenres.map(g => (
                            <option key={g} value={g}>{g}</option>
                        ))}
                    </select>
                </div>

                <div className="library-filters__field">
                    <label htmlFor="filter-year">Année</label>
                    <input
                        id="filter-year"
                        type="number"
                        value={year}
                        onChange={e => onYearChange(e.target.value)}
                        placeholder="ex : 2023"
                        min="1900"
                        max={new Date().getFullYear()}
                    />
                </div>

                <div className="library-filters__field">
                    <label htmlFor="filter-min-rating">Note TMDB min.</label>
                    <select
                        id="filter-min-rating"
                        value={minRating}
                        onChange={e => onMinRatingChange(Number(e.target.value))}
                    >
                        {MIN_RATING_OPTIONS.map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                </div>

                <div className="library-filters__field">
                    <label htmlFor="filter-sort">Trier par</label>
                    <select
                        id="filter-sort"
                        value={sortBy}
                        onChange={e => onSortByChange(e.target.value as SortBy)}
                    >
                        <option value="dateAjout">Date d&apos;ajout</option>
                        <option value="title">Titre</option>
                        <option value="rating">Note</option>
                    </select>
                </div>

                <div className="library-filters__field library-filters__field--order">
                    <label>Ordre</label>
                    <button
                        type="button"
                        className={`library-filters__order-btn ${sortOrder === 'asc' ? 'library-filters__order-btn--active' : ''}`}
                        onClick={() => onSortOrderChange(sortOrder === 'asc' ? 'desc' : 'asc')}
                        aria-label={sortOrder === 'asc' ? 'Tri croissant' : 'Tri décroissant'}
                    >
                        {sortOrder === 'asc' ? '↑ Croissant' : '↓ Décroissant'}
                    </button>
                </div>
            </div>

            <div className="library-filters__meta">
                {count !== undefined && (
                    <span className="library-filters__count">
                        {count} film{count !== 1 ? 's' : ''}
                    </span>
                )}
                {hasActiveFilters && (
                    <button className="library-filters__reset" onClick={onReset}>
                        Réinitialiser
                    </button>
                )}
            </div>
        </div>
    );
};
