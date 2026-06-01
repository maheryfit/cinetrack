import { useParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useUserProfile } from "../hooks/useUserProfile";
import { useWatchedFilms } from "../hooks/useWatchedFilms";
import { Header } from "../components/layout/Header/Header";
import "./ProfilePage.scss";

export default function ProfilePage() {
    const { username } = useParams<{ username: string }>();
    const { state } = useAuth();

    const isOwnProfile =
        state.status === "authed" && state.user.username === username;

    const { data: profile, isPending, error } = useUserProfile(username);
    const { data: watchedFilms = [], isLoading: watchedLoading } = useWatchedFilms(username);

    if (isPending) {
        return (
            <>
                <Header />
                <main className="profile-page">
                    <div className="profile-state">Chargement…</div>
                </main>
            </>
        );
    }

    if (error || !profile) {
        return (
            <>
                <Header />
                <main className="profile-page">
                    <div className="profile-state profile-state--error">
                        Utilisateur introuvable.
                    </div>
                </main>
            </>
        );
    }

    const initials = profile.username.charAt(0).toUpperCase();
    const joinedDate = new Date(profile.created_at).toLocaleDateString("fr-FR", {
        year: "numeric",
        month: "long",
    });

    return (
        <>
            <Header />
            <main className="profile-page">
                <header className="profile-header">
                    <div className="profile-avatar">
                        {profile.avatar_url ? (
                            <img src={profile.avatar_url} alt={profile.username} />
                        ) : (
                            <span aria-hidden="true">{initials}</span>
                        )}
                    </div>

                    <div className="profile-info">
                        <div className="profile-name-row">
                            <h1 className="profile-username">@{profile.username}</h1>
                            {isOwnProfile && (
                                <span className="profile-badge">Vous</span>
                            )}
                            {profile.is_private === 1 && (
                                <span className="profile-badge profile-badge--private">Privé</span>
                            )}
                        </div>
                        {profile.bio && (
                            <p className="profile-bio">{profile.bio}</p>
                        )}
                        <span className="profile-joined">Membre depuis {joinedDate}</span>
                    </div>
                </header>

                <section className="profile-watched">
                    <h2 className="profile-section-title">
                        Films vus
                        {!watchedLoading && (
                            <span className="profile-section-count">{watchedFilms.length}</span>
                        )}
                    </h2>

                    {profile.is_private === 1 && !isOwnProfile ? (
                        <p className="profile-empty">Ce profil est privé.</p>
                    ) : watchedLoading ? (
                        <p className="profile-empty">Chargement…</p>
                    ) : watchedFilms.length === 0 ? (
                        <p className="profile-empty">
                            Aucun film marqué comme vu pour l&apos;instant.
                        </p>
                    ) : (
                        <div className="profile-films-grid">
                            {watchedFilms.map((film, i) => (
                                <div key={i} className="profile-film-card">
                                    {film.poster ? (
                                        <img
                                            src={film.poster}
                                            alt={film.title}
                                            className="profile-film-poster"
                                            loading="lazy"
                                        />
                                    ) : (
                                        <div
                                            className="profile-film-placeholder"
                                            title={film.title}
                                        />
                                    )}
                                    <p className="profile-film-title">{film.title}</p>
                                    {film.userRating !== null && (
                                        <p className="profile-film-rating">
                                            ★ {film.userRating}<span>/10</span>
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </>
    );
}
