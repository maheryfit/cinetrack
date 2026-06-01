import { useMemo, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Header } from '../components/layout/Header/Header';
import { LibraryEntryRow } from '../components/library/LibraryEntryRow/LibraryEntryRow';
import { LibraryFiltersBar } from '../components/library/LibraryFiltersBar/LibraryFiltersBar';
import { useLibrary } from '../hooks/useLibrary';
import { useDebounce } from '../hooks/useDebounce';
import { libraryApi } from '../api/libraryApi';
import type { ImportEntry, ImportResult } from '../api/libraryApi';
import type { LibraryFilters, WatchStatus } from '../types/library';
import './LibraryPage.scss';

type FilterTab = 'all' | WatchStatus;

const TABS: { key: FilterTab; label: string }[] = [
    { key: 'all',       label: 'Tous' },
    { key: 'a_voir',    label: 'À voir' },
    { key: 'en_cours',  label: 'En cours' },
    { key: 'vu',        label: 'Vus' },
    { key: 'abandonne', label: 'Abandonnés' },
];

export function LibraryPage() {
    const queryClient = useQueryClient();

    // ── Filter state ──────────────────────────────────────────────────────────
    const [activeTab, setActiveTab] = useState<FilterTab>('all');
    const [genre, setGenre]         = useState('');
    const [year, setYear]           = useState('');
    const [search, setSearch]       = useState('');
    const [minRating, setMinRating] = useState(0);
    const [sortBy, setSortBy]       = useState<'dateAjout' | 'title' | 'rating'>('dateAjout');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

    // ── Import/Export state ───────────────────────────────────────────────────
    const importInputRef                                = useRef<HTMLInputElement>(null);
    const [isExporting, setIsExporting]                 = useState(false);
    const [importResult, setImportResult]               = useState<ImportResult | null>(null);
    const [importParseError, setImportParseError]       = useState<string | null>(null);

    const importMutation = useMutation({
        mutationFn: (entries: ImportEntry[]) => libraryApi.importEntries(entries),
        onSuccess: (result) => {
            setImportResult(result);
            queryClient.invalidateQueries({ queryKey: ['library'] });
        },
    });

    async function handleExport() {
        setIsExporting(true);
        try {
            const entries = await libraryApi.getLibrary({ limit: 10000 });
            const payload = {
                version: 1,
                exportedAt: new Date().toISOString(),
                entries: entries.map(e => ({
                    imdbMovieId: e.imdbMovieId,
                    title:       e.title,
                    year:        e.year,
                    statut:      e.statut,
                    rating:      e.userRating,
                    review:      e.review,
                })),
            };
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
            const url  = URL.createObjectURL(blob);
            const a    = document.createElement('a');
            a.href     = url;
            a.download = `cinetrack-library-${new Date().toISOString().slice(0, 10)}.json`;
            a.click();
            URL.revokeObjectURL(url);
        } finally {
            setIsExporting(false);
        }
    }

    async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        e.target.value = '';
        setImportResult(null);
        setImportParseError(null);

        try {
            const text   = await file.text();
            const parsed = JSON.parse(text) as unknown;
            const entries: ImportEntry[] = Array.isArray(parsed)
                ? parsed
                : (parsed as Record<string, unknown>)?.entries as ImportEntry[];

            if (!Array.isArray(entries)) throw new Error('Format invalide : tableau "entries" manquant.');
            importMutation.mutate(entries);
        } catch (err) {
            setImportParseError(err instanceof Error ? err.message : 'Fichier JSON invalide.');
        }
    }

    const debouncedSearch = useDebounce(search, 300);

    const statusFilters: LibraryFilters = activeTab === 'all' ? {} : { statut: activeTab };
    const apiFilters: LibraryFilters = {
        ...statusFilters,
        ...(genre && { genre }),
        ...(year && { year: parseInt(year) }),
        ...(debouncedSearch && { search: debouncedSearch }),
        ...(minRating > 0 && { minRating }),
        sortBy,
        sortOrder,
    };

    const { data: entries, isLoading, error } = useLibrary(apiFilters);
    const { data: allForStatus } = useLibrary(statusFilters);

    const availableGenres = useMemo(() => {
        if (!allForStatus) return [];
        const set = new Set<string>();
        allForStatus.forEach(e => e.genres.forEach(g => set.add(g)));
        return Array.from(set).sort();
    }, [allForStatus]);

    function resetFilters() {
        setGenre('');
        setYear('');
        setSearch('');
        setMinRating(0);
        setSortBy('dateAjout');
        setSortOrder('desc');
    }

    return (
        <div className="library-page">
            <Header />

            <main className="library-page__main container">
                <div className="library-page__header">
                    <h1 className="library-page__title">Ma Bibliothèque</h1>
                    <div className="library-page__io">
                        <button
                            type="button"
                            className="library-page__io-btn"
                            onClick={handleExport}
                            disabled={isExporting}
                        >
                            {isExporting ? 'Export…' : '↓ Exporter JSON'}
                        </button>
                        <button
                            type="button"
                            className="library-page__io-btn library-page__io-btn--primary"
                            onClick={() => importInputRef.current?.click()}
                            disabled={importMutation.isPending}
                        >
                            {importMutation.isPending ? 'Import en cours…' : '↑ Importer JSON'}
                        </button>
                        <input
                            ref={importInputRef}
                            type="file"
                            accept=".json,application/json"
                            onChange={handleImportFile}
                            aria-hidden="true"
                            tabIndex={-1}
                            style={{ display: 'none' }}
                        />
                    </div>
                </div>

                {/* Import feedback */}
                {(importResult || importParseError || importMutation.isError) && (
                    <div className={`library-page__import-result ${(importParseError || importMutation.isError) ? 'library-page__import-result--error' : ''}`}>
                        {importParseError && <span>{importParseError}</span>}
                        {importMutation.isError && <span>{importMutation.error.message}</span>}
                        {importResult && (
                            <span>
                                {importResult.imported} film{importResult.imported !== 1 ? 's' : ''} importé{importResult.imported !== 1 ? 's' : ''}
                                {importResult.skipped > 0 && `, ${importResult.skipped} déjà présent${importResult.skipped !== 1 ? 's' : ''}`}
                                {importResult.failed > 0 && `, ${importResult.failed} échec${importResult.failed !== 1 ? 's' : ''}`}
                            </span>
                        )}
                        <button
                            type="button"
                            className="library-page__import-dismiss"
                            onClick={() => { setImportResult(null); setImportParseError(null); importMutation.reset(); }}
                            aria-label="Fermer"
                        >
                            ✕
                        </button>
                    </div>
                )}

                <div className="library-page__tabs" role="tablist">
                    {TABS.map((tab) => (
                        <button
                            key={tab.key}
                            role="tab"
                            aria-selected={activeTab === tab.key}
                            className={`library-page__tab ${activeTab === tab.key ? 'library-page__tab--active' : ''}`}
                            onClick={() => setActiveTab(tab.key)}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                <LibraryFiltersBar
                    availableGenres={availableGenres}
                    genre={genre}
                    year={year}
                    search={search}
                    minRating={minRating}
                    sortBy={sortBy}
                    sortOrder={sortOrder}
                    count={!isLoading && entries ? entries.length : undefined}
                    onGenreChange={setGenre}
                    onYearChange={setYear}
                    onSearchChange={setSearch}
                    onMinRatingChange={setMinRating}
                    onSortByChange={setSortBy}
                    onSortOrderChange={setSortOrder}
                    onReset={resetFilters}
                />

                {isLoading && (
                    <div className="library-page__feedback">
                        <p>Chargement…</p>
                    </div>
                )}

                {error && (
                    <div className="library-page__feedback library-page__feedback--error">
                        <p>{error.message}</p>
                    </div>
                )}

                {!isLoading && !error && entries?.length === 0 && (
                    <div className="library-page__feedback">
                        <p>Aucun film ne correspond à ces filtres.</p>
                    </div>
                )}

                {!isLoading && !error && entries && entries.length > 0 && (
                    <ul className="library-page__list">
                        {entries.map((entry) => (
                            <li key={entry.id}>
                                <LibraryEntryRow entry={entry} />
                            </li>
                        ))}
                    </ul>
                )}
            </main>
        </div>
    );
}
