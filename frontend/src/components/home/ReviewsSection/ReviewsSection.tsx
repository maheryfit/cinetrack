import React from 'react';
import { SectionHeading } from '../../common/SectionHeading/SectionHeading';
import { ReviewCard } from '../../cards/ReviewCard/ReviewCard';
import { mockReviews } from '../../../data/home/mockReviews';
import './ReviewsSection.scss';

export const ReviewsSection: React.FC = () => {
  return (
    <section className="section reviews-section">
      <div className="container">
        <SectionHeading 
          title="Partage tes options"
          subtitle="Ecris tes revues détaillées, note des films, et soit engagé avec d'autres personnes."
        />
        
        <div className="reviews-section__grid">
          {mockReviews.map(review => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      </div>
    </section>
  );
};
