import { apiFetch } from './client';
import type { PublicUser } from '../types/user';

export const settingsApi = {
    async updateProfile(bio: string): Promise<PublicUser> {
        const res = await apiFetch('/auth/profile', { method: 'PATCH', body: JSON.stringify({ bio }) });
        const body: { success: boolean; data: PublicUser } = await res.json();
        return body.data;
    },

    async updateAccount(fields: {
        username?: string;
        email?: string;
        gender?: string | null;
        birth_date?: string | null;
    }): Promise<PublicUser> {
        const res = await apiFetch('/auth/account', { method: 'PATCH', body: JSON.stringify(fields) });
        const body: { success: boolean; data: PublicUser } = await res.json();
        return body.data;
    },

    async changePassword(currentPassword: string, newPassword: string): Promise<void> {
        await apiFetch('/auth/password', { method: 'PATCH', body: JSON.stringify({ currentPassword, newPassword }) });
    },

    async updatePrivacy(isPrivate: boolean): Promise<PublicUser> {
        const res = await apiFetch('/auth/privacy', { method: 'PATCH', body: JSON.stringify({ is_private: isPrivate }) });
        const body: { success: boolean; data: PublicUser } = await res.json();
        return body.data;
    },

    async uploadAvatar(base64DataUrl: string): Promise<PublicUser> {
        const res = await apiFetch('/auth/avatar', { method: 'PATCH', body: JSON.stringify({ avatar: base64DataUrl }) });
        const body: { success: boolean; data: PublicUser } = await res.json();
        return body.data;
    },
};
