export interface ProfileUser {
  id: string;
  username: string;
  email: string;
  avatar_url: string | null;
  bio: string;
  is_private: 0 | 1;
  created_at: string;
  updated_at: string;
  gender: 'male' | 'female' | 'other' | null;
  birth_date: string | null;
}

/** Shape returned by GET /api/users/:username */
export interface PublicProfile {
  id: string;
  username: string;
  avatar_url: string | null;
  bio: string;
  is_private: 0 | 1;
  created_at: string;
}

/** Shape returned by GET /api/users/:username/watched */
export interface WatchedFilm {
  title: string;
  poster: string | null;
  year: number | null;
  userRating: number | null;
  tmdbAverageRating: number | null;
}