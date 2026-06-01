import { createContext } from "react";
import type { PublicUser } from "../types/user";

// ─── Types ────────────────────────────────────────────────────────────────────

export type AuthState =
  | { status: "loading" }
  | { status: "anon" }
  | { status: "authed"; user: PublicUser; token: string };

export interface AuthValue {
  state: AuthState;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string, gender?: string, birth_date?: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

// ─── Contexte ─────────────────────────────────────────────────────────────────

export const AuthContext = createContext<AuthValue | null>(null);
