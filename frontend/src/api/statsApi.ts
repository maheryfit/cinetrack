import { apiFetch } from './client';
import type { StatsResult } from '../types/stats';

export const statsApi = {
    async getStats(signal?: AbortSignal): Promise<StatsResult> {
        const res = await apiFetch('/stats', { signal });
        const body: { success: boolean; data: StatsResult } = await res.json();
        return body.data;
    },
};
