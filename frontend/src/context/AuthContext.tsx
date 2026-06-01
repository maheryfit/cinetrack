import {
  useEffect,
  useReducer,
  type ReactNode,
} from "react";
import { apiFetch, AUTH_EXPIRED_EVENT } from "../api/client";
import type { PublicUser } from "../types/user";
import { AuthContext } from "./authTypes";

// ─── Actions ──────────────────────────────────────────────────────────────────

type AuthAction =
  | { type: "AUTH_SUCCESS"; user: PublicUser; token: string }
  | { type: "AUTH_FAILURE" }
  | { type: "LOGOUT" };

type AuthState =
  | { status: "loading" }
  | { status: "anon" }
  | { status: "authed"; user: PublicUser; token: string };

function authReducer(_state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "AUTH_SUCCESS":
      return { status: "authed", user: action.user, token: action.token };
    case "AUTH_FAILURE":
      return { status: "anon" };
    case "LOGOUT":
      return { status: "anon" };
  }
}

// ─── Token helpers ────────────────────────────────────────────────────────────

const TOKEN_KEY = "cinetrack.token";

function saveToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, { status: "loading" });

  // Au mount : si un token est en localStorage, on vérifie sa validité avec /auth/me
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      dispatch({ type: "AUTH_FAILURE" });
      return;
    }

    apiFetch("/auth/me")
      .then((res) => res.json() as Promise<{ success: boolean; data: PublicUser }>)
      .then(({ data: user }) => {
        dispatch({ type: "AUTH_SUCCESS", user, token });
      })
      .catch(() => {
        clearToken();
        dispatch({ type: "AUTH_FAILURE" });
      });
  }, []);

  // Bonus #1 — déconnexion automatique sur 401
  useEffect(() => {
    function handleExpired() {
      clearToken();
      dispatch({ type: "LOGOUT" });
    }
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
  }, []);

  // ─── login ──────────────────────────────────────────────────────────────────
  async function login(email: string, password: string): Promise<void> {
    const res = await apiFetch("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    const { data }: { data: { user: PublicUser; access_token: string } } = await res.json();
    saveToken(data.access_token);
    dispatch({ type: "AUTH_SUCCESS", user: data.user, token: data.access_token });
  }

  // ─── register ───────────────────────────────────────────────────────────────
  async function register(
    username: string,
    email: string,
    password: string,
    gender?: string,
    birth_date?: string
  ): Promise<void> {
    await apiFetch("/auth/register", {
      method: "POST",
      body: JSON.stringify({ username, email, password, gender, birth_date }),
    });
    await login(email, password);
  }

  // ─── logout ─────────────────────────────────────────────────────────────────
  function logout(): void {
    clearToken();
    dispatch({ type: "LOGOUT" });
  }

  // ─── refreshUser ──────────────────────────────────────────────────────────
  async function refreshUser(): Promise<void> {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return;
    try {
      const res = await apiFetch("/auth/me");
      const { data: user }: { data: PublicUser } = await res.json();
      dispatch({ type: "AUTH_SUCCESS", user, token });
    } catch {
      // ignore — a real 401 will log the user out via AUTH_EXPIRED_EVENT
    }
  }

  return (
    <AuthContext.Provider value={{ state, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}
