import React from 'react';
import { Button } from '../../common/Button/Button';
import './HeroSection.scss';
import {Link} from "react-router-dom";

export const HeroSection: React.FC = () => {
  return (
    <section className="hero-section">
      <div className="hero-section__background">
        <div className="hero-section__glow"></div>
      </div>
      <div className="container hero-section__content">
        <h1 className="hero-section__title">Ton univers cinématique, <span>organisé</span>.</h1>
        <p className="hero-section__subtitle">
          Traque tes films, construis ton propre bibliothèque, donne tes avis, et connecte avec une communauté de cinéphile.
        </p>
        <div className="hero-section__actions">
          <Button variant="primary" size="large"><Link to="/login">Commencer à explorer</Link></Button>
          <Button variant="secondary" size="large"><Link to="/register">Créer un compte</Link></Button>
        </div>
      </div>
    </section>
  );
};
