const API = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

function getToken(): string | null {
    return localStorage.getItem("cinetrack.token");
}

/**
 * Événement global émis quand le backend renvoie 401.
 * AuthContext écoute cet événement pour déclencher le logout.
 * Pattern : évite la dépendance circulaire apiFetch ↔ AuthContext.
 */
export const AUTH_EXPIRED_EVENT = "cinetrack:401";

export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
    const token = getToken();
    const res = await fetch(`${API}${path}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...options.headers,
        },
    });

    if (res.status === 401) {
        // Émet l'événement pour que AuthContext puisse faire logout
        window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }

    if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? `HTTP ${res.status}`);
    }
    return res;
}



// import type { ProfileUser, WatchedFilm } from "../types/profile.ts";

// export async function getUserProfile(username: string): Promise<ProfileUser> {
//     // const res = await apiFetch(`/users/${username}`);
//     const users: ProfileUser[] = [
//         {
//             id: "usr_001",
//             username: "cine_addict",
//             email: "cine.addict@gmail.com",
//             avatar_url: "https://avatars.example.com/cine_addict.jpg",
//             bio: "Passionate about cinema and storytelling.",
//             is_private: 0,
//             created_at: "2023-04-12T08:30:00Z",
//             updated_at: "2024-11-20T14:15:00Z",
//             gender: "male",
//             birth_date: "1995-07-23",
//         },
//         {
//             id: "usr_002",
//             username: "nova_screen",
//             email: "nova.screen@outlook.com",
//             avatar_url: null,
//             bio: "Horror & sci-fi enthusiast. 🎬",
//             is_private: 1,
//             created_at: "2022-09-01T11:00:00Z",
//             updated_at: "2025-01-05T09:45:00Z",
//             gender: "female",
//             birth_date: "2000-03-14",
//         },
//         {
//             id: "usr_003",
//             username: "reelwatcher",
//             email: "reelwatcher@proton.me",
//             avatar_url: "https://avatars.example.com/reelwatcher.png",
//             bio: "",
//             is_private: 0,
//             created_at: "2024-01-18T17:22:00Z",
//             updated_at: "2024-12-30T20:00:00Z",
//             gender: null,
//             birth_date: null,
//         },
//     ];
//     const res = users;
//     // const body: { success: boolean; data: ProfileUser } = await res.json();
//     const body = { success: true, data: res.filter(u => u.username === username)[0] }
//     return body.data;
// }

// export async function getWatchedFilms(): Promise<WatchedFilm[]> {
//     const watchedFilms: WatchedFilm[] = [
//         { nom: "Inception", posterPath: "/posters/inception.jpg" },
//         { nom: "Interstellar", posterPath: "/posters/interstellar.jpg" },
//         { nom: "The Dark Knight", posterPath: "/posters/dark_knight.jpg" },
//         { nom: "Parasite", posterPath: "/posters/parasite.jpg" },
//         { nom: "The Shawshank Redemption", posterPath: null },
//         { nom: "Spirited Away", posterPath: "/posters/spirited_away.jpg" },
//         { nom: "Pulp Fiction", posterPath: "/posters/pulp_fiction.jpg" },
//         { nom: "The Matrix", posterPath: "/posters/matrix.jpg" },
//         { nom: "Amélie", posterPath: "/posters/amelie.jpg" },
//         { nom: "2001: A Space Odyssey", posterPath: null },
//         { nom: "Oldboy", posterPath: "/posters/oldboy.jpg" },
//         { nom: "Mad Max: Fury Road", posterPath: "/posters/fury_road.jpg" },
//         { nom: "Get Out", posterPath: "/posters/get_out.jpg" },
//         { nom: "Everything Everywhere All at Once", posterPath: "/posters/eeaao.jpg" },
//         { nom: "Blade Runner 2049", posterPath: "/posters/blade_runner_2049.jpg" },
//     ];
//     // const res = await apiFetch('/library?status=watched');
//     const res = watchedFilms;
//     // const body: { success: boolean; data: Array<{ tmdb_data: { title: string; poster_path: string | null } }> } = await res.json();
//     const body = {
//         success: true,
//         data: res.map(w => ({ tmdb_data: { title: w.nom, poster_path: w.posterPath } }))
//     };
//     return body.data.map(entry => ({
//         nom: entry.tmdb_data.title,
//         posterPath: entry.tmdb_data.poster_path,
//     }));
// }
