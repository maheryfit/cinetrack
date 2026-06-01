import React, { useState } from 'react';
import { ThemeToggle } from '../../common/ThemeToggle/ThemeToggle';
// import { useScrollSpy } from '../../../hooks/useScrollSpy';
import { useAuth } from '../../../hooks/useAuth';
import { ConnexionButton } from './ConnexionButton';
import { InscriptionButton } from './InscriptionButton';
import { UserMenu } from './UserMenu';
import './Header.scss';
import { Link } from "react-router-dom";

export const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // const activeSection = useScrollSpy(['discover', 'library', 'community'], 200);
  const { state } = useAuth();
  const authed = state.status === "authed";

  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className={`header ${isMenuOpen ? 'header--menu-open' : ''}`}>
      <div className="container header__content">
        <div className="header__logo"><Link to="/">CineTrack</Link></div>
        <nav className={`header__nav ${isMenuOpen ? 'header__nav--open' : ''}`}>
          {authed && (
            <>
              <Link to="/browse" onClick={closeMenu} className="header__nav-link">
                Parcourir
              </Link>
              <Link to="/stats" onClick={closeMenu} className="header__nav-link">
                Stats
              </Link>
            </>
          )}

          {!authed && (
            <div className="header__mobile-actions">
              <ConnexionButton onClick={closeMenu} />
              <InscriptionButton onClick={closeMenu} />
            </div>
          )}
        </nav>
        <div className="header__actions">
          <ThemeToggle />
          {authed && state.status === "authed" ? (
            <UserMenu user={state.user} />
          ) : (
            <div className="header__desktop-actions">
              <ConnexionButton />
              <InscriptionButton />
            </div>
          )}
          <button
            className="header__hamburger"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    </header>
  );
};
