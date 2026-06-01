import React from 'react';
import { SectionHeading } from '../../common/SectionHeading/SectionHeading';
import './LibraryPreviewSection.scss';

export const LibraryPreviewSection: React.FC = () => {
  return (
    <section className="section library-preview" id="library">
      <div className="container">
        <div className="library-preview__grid">
          <div className="library-preview__content">
            <SectionHeading 
              title="Organise ta vie cinématique"
              subtitle="Gardez une trace de ce que vous avez vu, de ce que vous voulez voir et de tout le reste. Collections personnalisées, étiquettes et statuts."
            />
            <ul className="library-preview__features">
              <li>✨ Créez des listes personnalisées illimitées</li>
              <li>🏷️ Ajoutez des étiquettes et des notes personnelles</li>
              <li>📊 Filtrez et ordonne avec une facilité</li>
              <li>📥 Exportez tes données à tout moment</li>
            </ul>
          </div>
          <div className="library-preview__visual">
            <div className="library-preview__board">
              <div className="library-preview__column">
                <h4>À voir <span>3</span></h4>
                <div className="library-preview__card skeleton"></div>
                <div className="library-preview__card skeleton"></div>
                <div className="library-preview__card skeleton"></div>
              </div>
              <div className="library-preview__column">
                <h4>En cours <span>1</span></h4>
                <div className="library-preview__card highlight"></div>
              </div>
              <div className="library-preview__column">
                <h4>Vu <span>124</span></h4>
                <div className="library-preview__card skeleton"></div>
                <div className="library-preview__card skeleton"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
