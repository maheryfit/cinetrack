import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useLogin } from "../../../hooks/useLogin";
import "./LoginPage.scss";

export default function LoginPage() {
    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const loginMutation = useLogin();

    async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
        e.preventDefault();
        try {
            await loginMutation.mutateAsync({ email, password });
            const from =
                (location.state as { from?: { pathname: string } } | null)?.from
                    ?.pathname ?? "/";
            navigate(from, { replace: true });
        } catch {
            // l'erreur est capturée dans loginMutation.error
        }
    }

    return (
        <div className="auth-page">
            <main className="auth-main">
            <div className="auth-card">
                <h1 className="auth-logo">CineTrack</h1>
                <h2 className="auth-title">Connexion</h2>

                <form className="auth-form" onSubmit={handleSubmit} noValidate>
                    <div className="auth-field">
                        <label htmlFor="login-email">Adresse e-mail</label>
                        <input
                            id="login-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="ex : alice@exemple.com"
                            required
                            autoComplete="email"
                            autoFocus
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="login-password">Mot de passe</label>
                        <input
                            id="login-password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                            autoComplete="current-password"
                        />
                    </div>

                    {loginMutation.error && (
                        <p className="auth-error" role="alert">
                            {loginMutation.error.message}
                        </p>
                    )}

                    <button
                        id="login-submit"
                        type="submit"
                        className="auth-btn"
                        disabled={loginMutation.isPending}
                    >
                        {loginMutation.isPending ? "Connexion…" : "Se connecter"}
                    </button>
                </form>

                <p className="auth-link">
                    Pas encore de compte ?{" "}
                    <Link to="/register">Créer un compte</Link>
                </p>
            </div>
            </main>
        </div>
    );
}
