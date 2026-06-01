import { apiFetch } from './client';
import type { PublicProfile, WatchedFilm } from '../types/profile';

export const usersApi = {
    async getProfile(username: string): Promise<PublicProfile> {
        const res = await apiFetch(`/users/${encodeURIComponent(username)}`);
        const body: { success: boolean; data: PublicProfile } = await res.json();
        return body.data;
    },

    async getWatched(username: string): Promise<WatchedFilm[]> {
        const res = await apiFetch(`/users/${encodeURIComponent(username)}/watched`);
        const body: { success: boolean; data: WatchedFilm[] } = await res.json();
        return body.data;
    },
};
