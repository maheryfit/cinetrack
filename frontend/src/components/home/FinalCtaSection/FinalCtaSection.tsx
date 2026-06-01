import React from 'react';
import { Button } from '../../common/Button/Button';
import './FinalCtaSection.scss';
import {Link} from "react-router-dom";

export const FinalCtaSection: React.FC = () => {
  return (
    <section className="section final-cta">
      <div className="container">
        <div className="final-cta__content">
          <h2>Prêt à construire ton univers cinématographique ?</h2>
          <p>Rejoignez dès aujourd'hui des milliers de cinéphiles sur CineTrack. C'est gratuit.</p>
          <div className="final-cta__actions">
            <Button variant="primary" size="large"> <Link to="/register">Créer ton compte</Link></Button>
          </div>
        </div>
      </div>
    </section>
  );
};
