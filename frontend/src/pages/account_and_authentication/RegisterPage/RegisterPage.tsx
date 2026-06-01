import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useRegister } from "../../../hooks/useRegister";
import "../LoginPage/LoginPage.scss";

export default function RegisterPage() {
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [dateNaissance, setDateNaissance] = useState("");
    const [sexe, setSexe] = useState("");
    const [passwordError, setPasswordError] = useState("");

    const registerMutation = useRegister();

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (password !== confirmPassword) {
            setPasswordError("Les mots de passe ne correspondent pas.");
            return;
        }
        setPasswordError("");

        try {
            await registerMutation.mutateAsync({
                username,
                email,
                password,
                gender: sexe || undefined,
                birth_date: dateNaissance || undefined,
            });
            navigate("/", { replace: true });
        } catch {
            // captured in registerMutation.error
        }
    }

    return (
        <div className="auth-page">
            <main className="auth-main">
                <div className="auth-card">
                    <h1 className="auth-logo">CineTrack</h1>
                    <h2 className="auth-title">Créer un compte</h2>

                    <form className="auth-form" onSubmit={handleSubmit} noValidate>
                        <div className="auth-field">
                            <label htmlFor="register-username">Tag d&apos;utilisateur</label>
                            <input
                                id="register-username"
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="ex : alice"
                                required
                                autoFocus
                                autoComplete="username"
                            />
                        </div>

                        <div className="auth-field">
                            <label htmlFor="register-email">Adresse e-mail</label>
                            <input
                                id="register-email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="ex : alice@exemple.com"
                                required
                                autoComplete="email"
                            />
                        </div>

                        <div className="auth-row">
                            <div className="auth-field">
                                <label htmlFor="register-dob">Date de naissance</label>
                                <input
                                    id="register-dob"
                                    type="date"
                                    value={dateNaissance}
                                    onChange={(e) => setDateNaissance(e.target.value)}
                                    autoComplete="bday"
                                />
                            </div>

                            <div className="auth-field">
                                <label htmlFor="register-sexe">Sexe</label>
                                <select
                                    id="register-sexe"
                                    value={sexe}
                                    onChange={(e) => setSexe(e.target.value)}
                                >
                                    <option value="">Choisir…</option>
                                    <option value="male">Homme</option>
                                    <option value="female">Femme</option>
                                    <option value="other">Autre</option>
                                </select>
                            </div>
                        </div>

                        <div className="auth-field">
                            <label htmlFor="register-password">Mot de passe</label>
                            <input
                                id="register-password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                autoComplete="new-password"
                            />
                        </div>

                        <div className="auth-field">
                            <label htmlFor="register-confirm-password">Confirmer le mot de passe</label>
                            <input
                                id="register-confirm-password"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                autoComplete="new-password"
                            />
                        </div>

                        {(passwordError || registerMutation.error) && (
                            <p className="auth-error" role="alert">
                                {passwordError || registerMutation.error?.message}
                            </p>
                        )}

                        <button
                            id="register-submit"
                            type="submit"
                            className="auth-btn"
                            disabled={registerMutation.isPending}
                        >
                            {registerMutation.isPending ? "Inscription…" : "S'inscrire"}
                        </button>
                    </form>

                    <p className="auth-link">
                        Déjà un compte ?{" "}
                        <Link to="/login">Se connecter</Link>
                    </p>
                </div>
            </main>
        </div>
    );
}
