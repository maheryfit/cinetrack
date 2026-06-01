import { apiFetch } from './client';
import type { LibraryEntry, LibraryFilters, WatchStatus } from '../types/library';

export interface AddEntryPayload {
    imdbMovieId: string;
    statut: WatchStatus;
    rating?: number | null;
    review?: string;
}

export interface UpdateEntryPayload {
    statut?: WatchStatus;
    rating?: number | null;
    review?: string;
}

export interface ImportEntry {
    imdbMovieId: string;
    statut?: string;
    rating?: number | null;
    review?: string;
}

export interface ImportResult {
    imported: number;
    skipped: number;
    failed: number;
    errors: string[];
}

function buildQuery(filters: LibraryFilters): string {
    const params = new URLSearchParams();
    if (filters.statut)              params.set('statut', filters.statut);
    if (filters.genre)               params.set('genre', filters.genre);
    if (filters.year !== undefined)  params.set('year', String(filters.year));
    if (filters.search)              params.set('search', filters.search);
    if (filters.minRating !== undefined) params.set('minRating', String(filters.minRating));
    if (filters.sortBy)              params.set('sortBy', filters.sortBy);
    if (filters.sortOrder)           params.set('sortOrder', filters.sortOrder);
    if (filters.tmdbCategory)        params.set('tmdbCategory', filters.tmdbCategory);
    if (filters.page !== undefined)  params.set('page', String(filters.page));
    if (filters.limit !== undefined) params.set('limit', String(filters.limit));
    const qs = params.toString();
    return qs ? `?${qs}` : '';
}

export const libraryApi = {
    async getLibrary(filters: LibraryFilters = {}, signal?: AbortSignal): Promise<LibraryEntry[]> {
        const res = await apiFetch(`/library${buildQuery(filters)}`, { signal });
        const body: { success: boolean; data: { items: LibraryEntry[]; total: number; page: number; limit: number; totalPages: number } } = await res.json();
        return body.data.items;
    },

    async addEntry(payload: AddEntryPayload): Promise<LibraryEntry> {
        const res = await apiFetch('/library', { method: 'POST', body: JSON.stringify(payload) });
        const body: { success: boolean; data: LibraryEntry } = await res.json();
        return body.data;
    },

    async updateEntry(id: number, payload: UpdateEntryPayload): Promise<LibraryEntry> {
        const res = await apiFetch(`/library/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
        const body: { success: boolean; data: LibraryEntry } = await res.json();
        return body.data;
    },

    async deleteEntry(id: number): Promise<void> {
        await apiFetch(`/library/${id}`, { method: 'DELETE' });
    },

    async importEntries(entries: ImportEntry[]): Promise<ImportResult> {
        const res = await apiFetch('/library/import', {
            method: 'POST',
            body: JSON.stringify({ entries }),
        });
        const body: { success: boolean; data: ImportResult } = await res.json();
        return body.data;
    },
};
