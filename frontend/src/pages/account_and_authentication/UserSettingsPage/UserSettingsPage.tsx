import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Header } from "../../../components/layout/Header/Header";
import { useAuth } from "../../../hooks/useAuth";
import { settingsApi } from "../../../api/settingsApi";
import "./UserSettingsPage.scss";

type Section = "profil" | "compte" | "securite";

const SECTIONS: { key: Section; label: string }[] = [
    { key: "profil",   label: "Profil"   },
    { key: "compte",   label: "Compte"   },
    { key: "securite", label: "Sécurité" },
];

// ── Small feedback component ───────────────────────────────────────────────────
function Feedback({ success, error }: { success: boolean; error: string | null }) {
    if (!success && !error) return null;
    return (
        <p className={`settings-feedback ${success ? "settings-feedback--ok" : "settings-feedback--error"}`}>
            {success ? "Modifications enregistrées ✓" : error}
        </p>
    );
}

// ── Privacy toggle ─────────────────────────────────────────────────────────────
function PrivacyToggle({ checked, onChange, disabled }: { checked: boolean; onChange: (v: boolean) => void; disabled: boolean }) {
    return (
        <div className="settings-privacy">
            <div className="settings-privacy__info">
                <span className="settings-privacy__label">Profil privé</span>
                <span className="settings-privacy__hint">
                    Les visiteurs ne peuvent pas voir votre liste de films vus.
                </span>
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                disabled={disabled}
                className={`settings-toggle ${checked ? "settings-toggle--on" : ""}`}
                onClick={() => onChange(!checked)}
            >
                <span className="settings-toggle__thumb" />
            </button>
        </div>
    );
}

export default function UserSettingsPage() {
    const { state, refreshUser } = useAuth();
    const user = state.status === "authed" ? state.user : null;

    const [activeSection, setActiveSection] = useState<Section>("profil");

    // ── Profil ────────────────────────────────────────────────────────────────
    const [bio, setBio] = useState(user?.bio ?? "");
    const [isPrivate, setIsPrivate] = useState<boolean>((user?.is_private ?? 0) === 1);
    const avatarInputRef = useRef<HTMLInputElement>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

    const profileMutation = useMutation({
        mutationFn: () => settingsApi.updateProfile(bio),
        onSuccess: () => refreshUser(),
    });

    const avatarMutation = useMutation({
        mutationFn: (base64: string) => settingsApi.uploadAvatar(base64),
        onSuccess: () => refreshUser(),
    });

    const privacyMutation = useMutation({
        mutationFn: (value: boolean) => settingsApi.updatePrivacy(value),
        onSuccess: () => refreshUser(),
    });

    function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        setAvatarPreview(URL.createObjectURL(file));
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                avatarMutation.mutate(reader.result);
            }
        };
        reader.readAsDataURL(file);
    }

    function handlePrivacyToggle(value: boolean) {
        setIsPrivate(value);
        privacyMutation.mutate(value);
    }

    // ── Compte ────────────────────────────────────────────────────────────────
    const [username, setUsername]     = useState(user?.username    ?? "");
    const [email, setEmail]           = useState(user?.email       ?? "");
    const [birthDate, setBirthDate]   = useState(user?.birth_date  ?? "");
    const [gender, setGender]         = useState(user?.gender      ?? "");

    const accountMutation = useMutation({
        mutationFn: () => settingsApi.updateAccount({
            username:   username   || undefined,
            email:      email      || undefined,
            gender:     gender     || null,
            birth_date: birthDate  || null,
        }),
        onSuccess: () => refreshUser(),
    });

    // ── Sécurité ──────────────────────────────────────────────────────────────
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword,     setNewPassword]     = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [confirmError,    setConfirmError]    = useState<string | null>(null);

    const passwordMutation = useMutation({
        mutationFn: () => settingsApi.changePassword(currentPassword, newPassword),
        onSuccess: () => {
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
        },
    });

    function handlePasswordSubmit(e: React.FormEvent) {
        e.preventDefault();
        setConfirmError(null);
        if (newPassword !== confirmPassword) {
            setConfirmError("Les mots de passe ne correspondent pas.");
            return;
        }
        passwordMutation.mutate();
    }

    if (!user) return null;

    const initials = user.username.charAt(0).toUpperCase();

    return (
        <div className="settings-page">
            <Header />
            <main className="settings-main">
                {/* ── Sidebar ── */}
                <aside className="settings-sidebar">
                    <p className="settings-sidebar-heading">Paramètres</p>
                    <nav className="settings-nav">
                        {SECTIONS.map(({ key, label }) => (
                            <button
                                key={key}
                                type="button"
                                className={`settings-nav-item${activeSection === key ? " settings-nav-item--active" : ""}`}
                                onClick={() => setActiveSection(key)}
                            >
                                {label}
                            </button>
                        ))}
                    </nav>
                </aside>

                {/* ── Contenu ── */}
                <div className="settings-content">

                    {/* ──────── Profil ──────── */}
                    {activeSection === "profil" && (
                        <section className="settings-section">
                            <h2 className="settings-section-title">Profil</h2>
                            <p className="settings-section-desc">
                                Ces informations sont visibles sur votre page de profil.
                            </p>

                            {/* Avatar */}
                            <div className="settings-avatar-row">
                                <div
                                    className="settings-avatar"
                                    onClick={() => avatarInputRef.current?.click()}
                                    role="button"
                                    tabIndex={0}
                                    aria-label="Changer la photo de profil"
                                    onKeyDown={(e) => e.key === "Enter" && avatarInputRef.current?.click()}
                                >
                                    {avatarPreview || user.avatar_url ? (
                                        <img src={avatarPreview ?? user.avatar_url!} alt="Photo de profil" />
                                    ) : (
                                        <span aria-hidden="true">{initials}</span>
                                    )}
                                    <div className="settings-avatar-overlay" aria-hidden="true">
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                                            <circle cx="12" cy="13" r="4"/>
                                        </svg>
                                    </div>
                                </div>
                                <div className="settings-avatar-info">
                                    <p className="settings-avatar-name">@{user.username}</p>
                                    <p className="settings-avatar-hint">
                                        {avatarMutation.isPending
                                            ? 'Envoi en cours…'
                                            : avatarMutation.isSuccess
                                            ? 'Photo mise à jour ✓'
                                            : avatarMutation.isError
                                            ? avatarMutation.error.message
                                            : 'Cliquez sur la photo pour changer — JPG, PNG ou GIF, max 1.5 Mo.'}
                                    </p>
                                    <input
                                        ref={avatarInputRef}
                                        type="file"
                                        accept="image/jpeg,image/png,image/gif"
                                        onChange={handleAvatarChange}
                                        className="settings-avatar-input"
                                        aria-hidden="true"
                                        tabIndex={-1}
                                    />
                                </div>
                            </div>

                            <form className="settings-form" onSubmit={(e) => { e.preventDefault(); profileMutation.mutate(); }}>
                                <div className="auth-field">
                                    <label htmlFor="settings-bio">Bio</label>
                                    <textarea
                                        id="settings-bio"
                                        value={bio}
                                        onChange={(e) => setBio(e.target.value)}
                                        placeholder="Parlez de vous en quelques mots…"
                                        rows={3}
                                        maxLength={160}
                                    />
                                    <span className="settings-char-count">{bio.length} / 160</span>
                                </div>

                                <Feedback
                                    success={profileMutation.isSuccess}
                                    error={profileMutation.error?.message ?? null}
                                />

                                <div className="settings-actions">
                                    <button
                                        type="submit"
                                        className="auth-btn settings-save-btn"
                                        disabled={profileMutation.isPending}
                                    >
                                        {profileMutation.isPending ? "Enregistrement…" : "Enregistrer"}
                                    </button>
                                </div>
                            </form>

                            <hr className="settings-divider" />

                            <PrivacyToggle
                                checked={isPrivate}
                                onChange={handlePrivacyToggle}
                                disabled={privacyMutation.isPending}
                            />
                            {privacyMutation.isError && (
                                <p className="settings-feedback settings-feedback--error">
                                    {privacyMutation.error?.message}
                                </p>
                            )}
                        </section>
                    )}

                    {/* ──────── Compte ──────── */}
                    {activeSection === "compte" && (
                        <section className="settings-section">
                            <h2 className="settings-section-title">Compte</h2>
                            <p className="settings-section-desc">
                                Vos informations d&apos;identification et données personnelles.
                            </p>

                            <form className="settings-form" onSubmit={(e) => { e.preventDefault(); accountMutation.mutate(); }}>
                                <div className="auth-field">
                                    <label htmlFor="settings-username">Nom d&apos;utilisateur</label>
                                    <input
                                        id="settings-username"
                                        type="text"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        autoComplete="username"
                                    />
                                </div>

                                <div className="auth-field">
                                    <label htmlFor="settings-email">Adresse e-mail</label>
                                    <input
                                        id="settings-email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        autoComplete="email"
                                    />
                                </div>

                                <div className="settings-row">
                                    <div className="auth-field">
                                        <label htmlFor="settings-dob">Date de naissance</label>
                                        <input
                                            id="settings-dob"
                                            type="date"
                                            value={birthDate}
                                            onChange={(e) => setBirthDate(e.target.value)}
                                            autoComplete="bday"
                                        />
                                    </div>
                                    <div className="auth-field">
                                        <label htmlFor="settings-gender">Sexe</label>
                                        <select
                                            id="settings-gender"
                                            value={gender}
                                            onChange={(e) => setGender(e.target.value)}
                                        >
                                            <option value="">Non précisé</option>
                                            <option value="male">Homme</option>
                                            <option value="female">Femme</option>
                                            <option value="other">Autre</option>
                                        </select>
                                    </div>
                                </div>

                                <Feedback
                                    success={accountMutation.isSuccess}
                                    error={accountMutation.error?.message ?? null}
                                />

                                <div className="settings-actions">
                                    <button
                                        type="submit"
                                        className="auth-btn settings-save-btn"
                                        disabled={accountMutation.isPending}
                                    >
                                        {accountMutation.isPending ? "Enregistrement…" : "Enregistrer"}
                                    </button>
                                </div>
                            </form>
                        </section>
                    )}

                    {/* ──────── Sécurité ──────── */}
                    {activeSection === "securite" && (
                        <section className="settings-section">
                            <h2 className="settings-section-title">Sécurité</h2>
                            <p className="settings-section-desc">
                                Choisissez un mot de passe fort et unique.
                            </p>

                            <form className="settings-form" onSubmit={handlePasswordSubmit}>
                                <div className="auth-field">
                                    <label htmlFor="settings-current-pw">Mot de passe actuel</label>
                                    <input
                                        id="settings-current-pw"
                                        type="password"
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        placeholder="••••••••"
                                        autoComplete="current-password"
                                        required
                                    />
                                </div>

                                <div className="auth-field">
                                    <label htmlFor="settings-new-pw">Nouveau mot de passe</label>
                                    <input
                                        id="settings-new-pw"
                                        type="password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="••••••••"
                                        autoComplete="new-password"
                                        minLength={8}
                                        required
                                    />
                                </div>

                                <div className="auth-field">
                                    <label htmlFor="settings-confirm-pw">Confirmer le nouveau mot de passe</label>
                                    <input
                                        id="settings-confirm-pw"
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="••••••••"
                                        autoComplete="new-password"
                                        required
                                    />
                                </div>

                                <Feedback
                                    success={passwordMutation.isSuccess}
                                    error={confirmError ?? passwordMutation.error?.message ?? null}
                                />

                                <div className="settings-actions">
                                    <button
                                        type="submit"
                                        className="auth-btn settings-save-btn"
                                        disabled={passwordMutation.isPending}
                                    >
                                        {passwordMutation.isPending ? "Mise à jour…" : "Mettre à jour le mot de passe"}
                                    </button>
                                </div>
                            </form>
                        </section>
                    )}
                </div>
            </main>
        </div>
    );
}
