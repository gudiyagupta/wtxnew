'use client';

import { useState } from 'react';
import styles from '../page.module.css';

interface RatingData {
  responsive: number;
  productAsDescribed: number;
  priceFair: number;
  packagingProper: number;
  comments: string;
}

export default function SellerRatingSection() {
  const [ratings, setRatings] = useState<RatingData>({
    responsive: 0,
    productAsDescribed: 0,
    priceFair: 0,
    packagingProper: 0,
    comments: '',
  });

  const handleStarClick = (category: keyof Omit<RatingData, 'comments'>, value: number) => {
    setRatings((prev) => ({
      ...prev,
      [category]: value,
    }));
  };

  const handleCommentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setRatings((prev) => ({
      ...prev,
      comments: e.target.value,
    }));
  };

  const handleNoThanks = () => {
    // Handle "No Thanks" action
    console.log('No Thanks clicked');
  };

  const handleGiveRating = () => {
    // Handle "Give Seller Rating" action
    console.log('Rating submitted:', ratings);
  };

  const StarRating = ({ 
    category, 
    value 
  }: { 
    category: keyof Omit<RatingData, 'comments'>; 
    value: number;
  }) => {
    return (
      <div className={styles.starRating}>
        {[1, 2, 3, 4, 5].map((star) => (
          <i
            key={star}
            className={`bi ${star <= value ? 'bi-star-fill' : 'bi-star'}`}
            onClick={() => handleStarClick(category, star)}
            style={{
              color: star <= value ? '#E4A11B' : '#d1d5db',
              fontSize: '20px',
              cursor: 'pointer',
              marginRight: '4px',
              transition: 'color 0.2s ease',
            }}
          />
        ))}
      </div>
    );
  };

  return (
    <div className={styles.ratingSection}>
      <div className={styles.ratingHeader}>
        <h6 className={styles.ratingTitle}>Post your Feedback and Confirm order</h6>
        {/* <div className={styles.ratingButtons}>
          <button
            className={styles.noThanksButton}
            onClick={handleNoThanks}
          >
            No Thanks
          </button>
          <button
            className={styles.giveRatingButton}
            onClick={handleGiveRating}
          >
            
          </button>
        </div> */}
      </div>

      <div className={styles.ratingQuestions}>
        <div className={styles.ratingColumn}>
          <div className={styles.ratingQuestion}>
            <p className={styles.ratingQuestionText}>Was the driver polite and responsive?
            </p>
            <StarRating category="responsive" value={ratings.responsive} />
          </div>
          <div className={styles.ratingQuestion}>
            <p className={styles.ratingQuestionText}>Was the delivery on time?</p>
            <StarRating category="productAsDescribed" value={ratings.productAsDescribed} />
          </div>
        </div>
        <div className={styles.ratingColumn}>
          <div className={styles.ratingQuestion}>
            <p className={styles.ratingQuestionText}>Was the packaging handled properly?
           </p>
            <StarRating category="priceFair" value={ratings.priceFair} />
          </div>
          <div className={styles.ratingQuestion}>
            <p className={styles.ratingQuestionText}> Was the overall service worth the price?</p>
            <StarRating category="packagingProper" value={ratings.packagingProper} />
          </div>
        </div>
      </div>

      <div className={styles.ratingComments}>
        <textarea
          className={styles.commentsTextarea}
          placeholder="Type your Comments (optional)"
          value={ratings.comments}
          onChange={handleCommentChange}
          rows={4}
        />
      </div>
    </div>
  );
}

