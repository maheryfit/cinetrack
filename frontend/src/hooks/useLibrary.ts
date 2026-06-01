import { useQuery } from '@tanstack/react-query';
import { libraryApi } from '../api/libraryApi';
import type { LibraryEntry, LibraryFilters } from '../types/library';

export function useLibrary(filters: LibraryFilters = {}) {
    return useQuery<LibraryEntry[], Error>({
        queryKey: ['library', filters],
        queryFn: ({ signal }) => libraryApi.getLibrary(filters, signal),
        staleTime: 1000 * 30,
    });
}
