import React from 'react';
import styles from './star.module.css';

export interface StarProps {
  rating: number | undefined;
  maxRating: number;
  allowHalf?: boolean;
}

export function Star(props: StarProps) {
  const ratingValue =
    typeof props.rating === 'number' && Number.isFinite(props.rating)
      ? Math.max(0, Math.min(props.rating, props.maxRating))
      : 0;
  const isWholeNumber = Math.abs(ratingValue - Math.round(ratingValue)) < 0.001;
  const normalizedRating = props.allowHalf
    ? isWholeNumber
      ? ratingValue
      : Math.min(props.maxRating, Math.floor(ratingValue) + 0.5)
    : ratingValue;
  const fullStars = Math.floor(normalizedRating);
  const hasHalfStar =
    props.allowHalf && Math.abs(normalizedRating - fullStars - 0.5) < 0.001;

  const stars = Array.from({ length: props.maxRating }, (_, index) => {
    const isFullStar = index < fullStars;
    const isHalfStar = !isFullStar && hasHalfStar && index === fullStars;

    return (
      <span key={index}>
        <i
          className={`bi ${isHalfStar ? 'bi-star-half' : 'bi-star-fill'} m-1`}
          style={{ color: isFullStar || isHalfStar ? '#E4A11B' : '#79797969' }}
        />
      </span>
    );
  });

  return <div className={styles.container}>{stars}</div>;
}

export default Star;
