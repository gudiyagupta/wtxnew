'use client';

import React, { useMemo } from 'react';
import { X } from 'lucide-react';
import { useQuery } from '@apollo/client';
import { GET_PPD_REVIEW, GET_SELLER_REVIEW } from '../../graphql/queries';
import styles from './CustomerReviewsModal.module.css';

export interface Review {
  id: string;
  reviewerName: string;
  reviewerInitials: string;
  rating: number;
  reviewText: string;
  timeAgo: string;
}

interface CustomerReviewsModalProps {
  isOpen: boolean;
  onClose: () => void;
  vendorName: string;
  overallRating: number;
  totalReviews: number;
  reviews?: Review[]; // Made optional since we'll fetch from API
  sellerId?: string; // Add sellerId prop
  reviewType?: 'seller' | 'ppd'; // Add type prop to differentiate between seller and ppd
}

// Helper function to format time ago
const formatTimeAgo = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
  
  if (diffInDays === 0) return 'Today';
  if (diffInDays === 1) return '1 day ago';
  if (diffInDays < 7) return `${diffInDays} days ago`;
  if (diffInDays < 14) return '1 week ago';
  if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
  if (diffInDays < 365) return `${Math.floor(diffInDays / 30)} months ago`;
  return `${Math.floor(diffInDays / 365)} years ago`;
};

// Helper function to get initials from name
const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
};

export const CustomerReviewsModal: React.FC<CustomerReviewsModalProps> = ({
  isOpen,
  onClose,
  vendorName,
  overallRating,
  totalReviews,
  reviews: propReviews,
  sellerId,
  reviewType = 'seller', // Default to 'seller' for backward compatibility
}) => {
  const shouldFetchSellerReviews = isOpen && !!sellerId && reviewType !== 'ppd';
  const shouldFetchPpdReviews = isOpen && !!sellerId && reviewType === 'ppd';

  const { data: sellerReviewData, loading: sellerReviewsLoading } = useQuery(GET_SELLER_REVIEW, {
    variables: {
      revieweeId: sellerId || '',
      skip: 0,
      limit: 50, // Fetch up to 50 reviews
    },
    skip: !shouldFetchSellerReviews,
    fetchPolicy: 'network-only',
  });

  const { data: ppdReviewData, loading: ppdReviewsLoading } = useQuery(GET_PPD_REVIEW, {
    variables: {
      revieweeId: sellerId || '',
      skip: 0,
      limit: 50,
    },
    skip: !shouldFetchPpdReviews,
    fetchPolicy: 'network-only',
  });

  const reviewsLoading = reviewType === 'ppd' ? ppdReviewsLoading : sellerReviewsLoading;
  const reviewResponse =
    reviewType === 'ppd' ? ppdReviewData?.getppdReview : sellerReviewData?.getsellerReview;

  // Transform API response to Review format
  const reviews = useMemo(() => {
    // If reviews are provided as props, use them (for backward compatibility)
    if (propReviews && propReviews.length > 0) {
      return propReviews;
    }

    // Otherwise, use API data
    if (reviewResponse?.items) {
      return reviewResponse.items.map((item: any) => ({
        id: item.id,
        reviewerName: item.reviewerName || item.reviewerBusinessName || 'Anonymous',
        reviewerInitials: getInitials(item.reviewerName || item.reviewerBusinessName || 'A'),
        rating: item.overallRating || 0,
        reviewText: item.comment || '',
        timeAgo: formatTimeAgo(item.createdAt || new Date().toISOString()),
      }));
    }

    return [];
  }, [propReviews, reviewResponse]);

  // Use API data for overall rating and total reviews if available
  const displayRating = reviewResponse?.averageRating ?? overallRating;
  const displayTotalReviews = reviewResponse?.totalCount ?? totalReviews;

  if (!isOpen) return null;

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <span
        key={index}
        className={`${styles.star} ${index < rating ? styles.starFilled : styles.starEmpty}`}
      >
        ★
      </span>
    ));
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.header}>
          <h2 className={styles.title}>Customer Reviews</h2>
          <button className={styles.closeButton} onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        {/* Overall Rating */}
        <div className={styles.overallRating}>
          <span className={styles.largeStar}>★</span>
          <div className={styles.ratingInfo}>
            <span className={styles.ratingNumber}>{displayRating.toFixed(1)}</span>
            <span className={styles.reviewCountText}>({displayTotalReviews} reviews)</span>
          </div>
        </div>

        {/* Reviews List */}
        <div className={styles.reviewsList}>
          {reviewsLoading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <p>Loading reviews...</p>
            </div>
          ) : reviews.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <p>No reviews available yet.</p>
            </div>
          ) : (
            reviews.map((review: Review) => (
            <div key={review.id} className={styles.reviewItem}>
              <div className={styles.reviewHeader}>
                <div className={styles.avatar}>
                  {review.reviewerInitials}
                </div>
                <div className={styles.reviewerInfo}>
                  <span className={styles.reviewerName}>{review.reviewerName}</span>
                  <span className={styles.timeAgo}>{review.timeAgo}</span>
                </div>
              </div>
              <div className={styles.starsContainer}>
                {renderStars(review.rating)}
              </div>
              <p className={styles.reviewText}>{review.reviewText}</p>
            </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

