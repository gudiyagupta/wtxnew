/* eslint-disable react-hooks/exhaustive-deps */
'use client';

import './reviews.css';
import { useMemo, useState } from 'react';
import { useQuery } from '@apollo/client';
import { GET_MY_REVIEWS } from 'apps/ppd/graphql/queries';
import Star from 'apps/ppd/components/star/star';

type ReviewItem = {
  createdAt?: string | null;
  comment: string | null;
  productName: string | null;
  reviewerBusinessName: string | null;
  reviewerAddress: string | null;
  revieweeImage?: string | null;
  questionRatings: Array<{
    question?: { question?: string | null } | null;
    rating?: number | null;
  }> | null;
};

type SellerReviewsProps = {
  onOpenFilters?: () => void;
};

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const pad2 = (n: number) => String(n).padStart(2, '0');

const getReviewAverage = (review: ReviewItem) => {
  const ratings = (review.questionRatings ?? [])
    .map((qr) => (typeof qr?.rating === 'number' ? qr.rating : null))
    .filter((x): x is number => x !== null);

  return ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
};

const safeDateMs = (iso?: string | null) => {
  if (!iso) return null;
  const t = new Date(iso).getTime();
  return Number.isFinite(t) ? t : null;
};

const SellerReviews = ({ onOpenFilters }: SellerReviewsProps) => {
  const { data, loading, error } = useQuery(GET_MY_REVIEWS);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'ALL'>('ALL');

  const reviews: ReviewItem[] = data?.getMyReviews?.items ?? [];
  const apiTotalCount: number | null = data?.getMyReviews?.totalCount ?? null;
  const apiAvgRating: number | null = data?.getMyReviews?.totalReviewAverage ?? null;

  const { filteredReviews, breakdownCounts, stats } = useMemo(() => {
    const nowMs = Date.now();
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;

    const q = search.trim().toLowerCase();
    const list = reviews.filter((r) => {
      if (!q) return true;
      return (
        (r.reviewerBusinessName ?? '').toLowerCase().includes(q) ||
        (r.reviewerAddress ?? '').toLowerCase().includes(q) ||
        (r.productName ?? '').toLowerCase().includes(q) ||
        (r.comment ?? '').toLowerCase().includes(q)
      );
    });

    const list2 = filter === 'ALL' ? list : list;

    const counts = [0, 0, 0, 0, 0]; // index 0 => 1 star ... index 4 => 5 stars
    let computedAvgSum = 0;
    let computedAvgCount = 0;
    let last30DaysCount = 0;
    let hasAnyCreatedAt = false;

    reviews.forEach((r) => {
      const reviewAvg = getReviewAverage(r);
      computedAvgSum += reviewAvg;
      computedAvgCount += 1;

      const rounded = clamp(Math.round(reviewAvg), 1, 5);
      counts[rounded - 1] += 1;

      const createdAtMs = safeDateMs(r.createdAt);
      if (createdAtMs !== null) {
        hasAnyCreatedAt = true;
        if (nowMs - createdAtMs <= thirtyDaysMs) last30DaysCount += 1;
      }
    });

    const computedAvg = computedAvgCount > 0 ? computedAvgSum / computedAvgCount : 0;

    const totalCountFromItems = reviews.length;
    const totalCount =
      typeof apiTotalCount === 'number' && apiTotalCount > 0 ? apiTotalCount : totalCountFromItems;

    const averageRating =
      typeof apiAvgRating === 'number' && apiAvgRating > 0 ? apiAvgRating : computedAvg;

    const totalReviewsValue = hasAnyCreatedAt ? last30DaysCount : totalCount;
    const totalReviewsSubtext = hasAnyCreatedAt ? 'Last 30 days' : 'All time';

    return {
      filteredReviews: list2,
      breakdownCounts: counts,
      stats: {
        totalCount,
        averageRating,
        totalReviewsValue,
        totalReviewsSubtext,
        breakdownDenominator: totalCountFromItems,
      },
    };
  }, [reviews, search, filter, apiTotalCount, apiAvgRating]);

  if (loading) return <div className="container">Loading...</div>;
  if (error) return <div className="container">Error: {error.message}</div>;

  return (
    <div className="container">
      <div className="page-header">
        <div className="page-title">{stats.totalCount} Customer Ratings &amp; Reviews</div>

        {onOpenFilters ? (
          <button type="button" className="review-filter-btn" onClick={onOpenFilters}>
            <i className="bi bi-funnel" aria-hidden="true" />
            <span>Filters</span>
          </button>
        ) : null}
      </div>

      {/* Header Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-label">Total Reviews</div>
          </div>
          <div className="stat-main">
            <div className="stat-value">{stats.totalReviewsValue}</div>
            <div className="stat-subtext">{stats.totalReviewsSubtext}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-card-header">
            <div className="stat-label">Average Rating</div>
          </div>
          <div className="rating-display">
            <span className="stat-value">{stats.averageRating.toFixed(1)}</span>
            <span
              className="stat-stars"
              aria-label={`Average rating ${stats.averageRating.toFixed(1)} out of 5`}
            >
              <Star rating={stats.averageRating} maxRating={5} />
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="rating-breakdown">
            {[1, 2, 3, 4, 5].map((star) => (
              <div key={star} className="breakdown-row">
                <span className="breakdown-label">{pad2(star)}</span>

                <div className="progress-bar" aria-hidden="true">
                  <div
                    className="progress-fill"
                    style={{
                      width:
                        stats.breakdownDenominator > 0
                          ? `${(breakdownCounts[star - 1] / stats.breakdownDenominator) * 100}%`
                          : '0%',
                    }}
                  />
                </div>

                <span className="count">{pad2(breakdownCounts[star - 1])}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="search-section">
        <div className="search-field">
          <i className="bi bi-search search-icon" aria-hidden="true" />
          <input
            type="text"
            placeholder="Search based on business name, description"
            className="search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search reviews"
          />
        </div>

        <div className="filter-field" aria-label="Filter reviews">
          <select
            className="filter-select"
            value={filter}
            onChange={(e) => setFilter(e.target.value as 'ALL')}
            aria-label="Select filter"
          >
            <option value="ALL">All</option>
          </select>
          <i className="bi bi-chevron-down filter-chevron" aria-hidden="true" />
        </div>
      </div>

      {/* Reviews */}
      {filteredReviews.length === 0 ? (
        <div className="review-card">
          <div className="review-empty">No reviews found.</div>
        </div>
      ) : (
        filteredReviews.map((review, idx) => {
          const qRatings = review.questionRatings ?? [];
          const perReviewAvg = getReviewAverage(review);

          const initials: string =
            (review.reviewerBusinessName ?? '')
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map((w: string) => w[0]?.toUpperCase())
              .join('') || 'N/A';

          return (
            <div key={idx} className="review-card">
              <div className="review-header">
                <div className="review-header-left">
                  <div className="avatar">
                    {review.revieweeImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={review.revieweeImage}
                        alt={review.reviewerBusinessName ?? 'Reviewer'}
                        className="avatar-img"
                        loading="lazy"
                      />
                    ) : (
                      <span>{initials}</span>
                    )}
                  </div>

                  <div className="review-header-text">
                    <div className="review-header-top">
                      <div className="company-name">{review.reviewerBusinessName ?? 'N/A'}</div>
                      <span className="inline-stars review-stars">
                        <Star rating={perReviewAvg} maxRating={5} />
                      </span>
                    </div>

                    {review.reviewerAddress ? (
                      <div className="company-address">{review.reviewerAddress}</div>
                    ) : null}
                  </div>
                </div>

                <button type="button" className="review-menu" aria-label="Review menu">
                  <i className="bi bi-three-dots-vertical" />
                </button>
              </div>

              <div className="review-content">
                <div className="review-left">
                  <div className="review-media" aria-hidden="true">
                    <div className="review-thumb">
                      {review.revieweeImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={review.revieweeImage}
                          alt=""
                          className="review-thumb-img"
                          loading="lazy"
                        />
                      ) : (
                        <i className="bi bi-image" />
                      )}
                    </div>
                    <div className="review-thumb">
                      <i className="bi bi-image" />
                    </div>
                  </div>

                  {review.productName ? <div className="product-title">{review.productName}</div> : null}

                  {review.comment ? <p className="review-text">{review.comment}</p> : null}

                  <div className="rating">
                    <span className="inline-stars">
                      <Star rating={perReviewAvg} maxRating={5} />
                    </span>
                    <span className="rating-score">{perReviewAvg.toFixed(1)}</span>
                  </div>
                </div>

                <div className="review-right">
                  {qRatings.length === 0 ? (
                    <div className="question-row">
                      <span>No question ratings</span>
                    </div>
                  ) : (
                    qRatings.map((qr, i: number) => (
                      <div key={i} className="question-row">
                        <span className="question-text">{qr?.question?.question ?? 'N/A'}</span>
                        <div className="question-rating">
                          <span className="inline-stars">
                            <Star
                              rating={typeof qr?.rating === 'number' ? qr.rating : 0}
                              maxRating={5}
                            />
                          </span>
                          <span className="rating-score">
                            {typeof qr?.rating === 'number' ? qr.rating.toFixed(1) : '0.0'}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};

export default SellerReviews;
