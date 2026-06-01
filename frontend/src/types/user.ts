export interface PublicUser {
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
