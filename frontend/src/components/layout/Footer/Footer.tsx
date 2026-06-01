import React from 'react';
import './Footer.scss';
import {Link} from "react-router-dom";

export const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="container footer__content">
        <div className="footer__brand">
          <div className="footer__logo"><Link to="/">CineTrack</Link></div>
          <p>Ton plateforme de ciné-tracking personnel .</p>
        </div>
      </div>
      <div className="container footer__bottom">
        <p>&copy; {new Date().getFullYear()} CineTrack. All rights reserved. Data provided by TMDB.</p>
      </div>
    </footer>
  );
};
