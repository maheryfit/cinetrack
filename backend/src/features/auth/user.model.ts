// Type qui reflète exactement la table SQLite
export interface UserRow {
    id: string;
    username: string;
    email: string;
    password: string;       // hash bcrypt, jamais exposé
    avatar_url: string | null;
    bio: string;
    is_private: 0 | 1;
    created_at: string;
    updated_at: string;
    gender: 'male' | 'female' | 'other' | null;
    birth_date: string | null;
}

// DTO sans le mot de passe — ce qu'on renvoie au client
export type PublicUser = Omit<UserRow, 'password'>;
