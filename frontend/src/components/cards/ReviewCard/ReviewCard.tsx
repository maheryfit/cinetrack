import React from 'react';
import './ReviewCard.scss';

interface ReviewCardProps {
  review: {
    id: number;
    author: string;
    avatar: string;
    movie: string;
    rating: number;
    content: string;
    likes: number;
    comments: number;
  };
}

export const ReviewCard: React.FC<ReviewCardProps> = ({ review }) => {
  return (
    <div className="review-card">
      <div className="review-card__header">
        <div className="review-card__user">
          <img src={review.avatar} alt={review.author} />
          <div>
            <h4>{review.author}</h4>
            <span className="review-card__movie">Review of {review.movie}</span>
          </div>
        </div>
        <div className="review-card__rating">
          {'⭐'.repeat(review.rating)}
        </div>
      </div>
      <p className="review-card__content">{review.content}</p>
      <div className="review-card__footer">
        <button>❤️ {review.likes}</button>
        <button>💬 {review.comments}</button>
      </div>
    </div>
  );
};
