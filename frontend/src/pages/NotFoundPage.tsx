import { Link } from 'react-router-dom';
import { Header } from '../components/layout/Header/Header';
import './NotFoundPage.scss';

export function NotFoundPage() {
    return (
        <div className="not-found-page">
            <Header />
            <main className="not-found-page__main">
                <span className="not-found-page__code">404</span>
                <h1 className="not-found-page__title">Page introuvable</h1>
                <p className="not-found-page__desc">
                    Cette page n&apos;existe pas ou a été déplacée.
                </p>
                <Link to="/" className="not-found-page__btn">
                    Retour à l&apos;accueil
                </Link>
            </main>
        </div>
    );
}
