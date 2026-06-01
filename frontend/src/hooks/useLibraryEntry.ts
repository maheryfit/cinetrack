import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { tmdbApi } from '../api/tmdbApi';
import { libraryApi } from '../api/libraryApi';
import type { AddEntryPayload, UpdateEntryPayload } from '../api/libraryApi';
import { useAuth } from './useAuth';

export function useLibraryEntry(tmdbId: number) {
    const { state } = useAuth();
    const isAuthed = state.status === 'authed';
    const queryClient = useQueryClient();

    const statusQuery = useQuery({
        queryKey: ['library', 'status', tmdbId],
        queryFn: ({ signal }) => tmdbApi.getLibraryStatus(tmdbId, signal),
        enabled: isAuthed,
        staleTime: 1000 * 60,
    });

    function invalidate() {
        queryClient.invalidateQueries({ queryKey: ['library', 'status', tmdbId] });
        queryClient.invalidateQueries({ queryKey: ['library'] });
        queryClient.invalidateQueries({ queryKey: ['stats'] });
        queryClient.invalidateQueries({ queryKey: ['users'] });
    }

    const addMutation = useMutation({
        mutationFn: (payload: AddEntryPayload) => libraryApi.addEntry(payload),
        onSuccess: invalidate,
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, payload }: { id: number; payload: UpdateEntryPayload }) =>
            libraryApi.updateEntry(id, payload),
        onSuccess: invalidate,
    });

    const deleteMutation = useMutation({
        mutationFn: (id: number) => libraryApi.deleteEntry(id),
        onSuccess: invalidate,
    });

    return {
        isAuthed,
        status: statusQuery.data,
        isLoadingStatus: statusQuery.isLoading,
        addMutation,
        updateMutation,
        deleteMutation,
    };
}
