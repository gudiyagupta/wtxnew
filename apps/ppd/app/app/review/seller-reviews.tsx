/* eslint-disable react-hooks/exhaustive-deps */
'use client';

import './reviews.css';
import { useMemo, useState } from 'react';
import { useQuery } from '@apollo/client';
import {
  ReviewsDashboard,
  type ReviewBreakdownItem,
  type ReviewCardItem,
} from '@wtx/shared/ui';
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

  const breakdownRows = useMemo<ReviewBreakdownItem[]>(
    () =>
      [1, 2, 3, 4, 5].map((star) => ({
        label: pad2(star),
        count: breakdownCounts[star - 1],
        countLabel: pad2(breakdownCounts[star - 1]),
        progress:
          stats.breakdownDenominator > 0
            ? (breakdownCounts[star - 1] / stats.breakdownDenominator) * 100
            : 0,
      })),
    [breakdownCounts, stats.breakdownDenominator]
  );

  const reviewCards = useMemo<ReviewCardItem[]>(
    () =>
      filteredReviews.map((review, idx) => {
        const qRatings = review.questionRatings ?? [];
        const perReviewAvg = getReviewAverage(review);

        return {
          id: `${review.reviewerBusinessName ?? 'review'}-${idx}`,
          logoSrc: review.revieweeImage ?? null,
          logoAlt: review.reviewerBusinessName ?? 'Reviewer',
          companyName: review.reviewerBusinessName ?? 'N/A',
          secondaryText: review.reviewerAddress ?? null,
          title: review.productName ?? 'N/A',
          description: review.comment ?? null,
          overallRating: perReviewAvg,
          media: review.revieweeImage
            ? [{ id: `${idx}-media`, src: review.revieweeImage, alt: review.productName ?? '' }]
            : [],
          rightRows: qRatings.map((qr, rowIndex) => ({
            id: `${idx}-question-${rowIndex}`,
            label: qr?.question?.question ?? 'N/A',
            rating: typeof qr?.rating === 'number' ? qr.rating : 0,
          })),
          rightEmptyText: 'No question ratings',
          menuAriaLabel: 'Open review options',
        };
      }),
    [filteredReviews]
  );

  if (loading) return <div className="reviews-page reviews-page--state">Loading...</div>;
  if (error) return <div className="reviews-page reviews-page--state">Error: {error.message}</div>;

  return (
    <div className="reviews-page">
      <div className="reviews-page__header">
        <div className="reviews-page__title">{stats.totalCount} Customer Ratings &amp; Reviews</div>

        {onOpenFilters ? (
          <button type="button" className="reviews-page__filter-btn" onClick={onOpenFilters}>
            <i className="bi bi-funnel" aria-hidden="true" />
            <span>Filters</span>
          </button>
        ) : null}
      </div>

      <ReviewsDashboard
        totalReviewsValue={stats.totalReviewsValue}
        totalReviewsSubtitle={stats.totalReviewsSubtext}
        averageRating={stats.averageRating}
        breakdownRows={breakdownRows}
        searchValue={search}
        onSearchChange={setSearch}
        filterValue={filter}
        onFilterChange={(value) => setFilter(value as 'ALL')}
        filterOptions={[{ label: 'All', value: 'ALL' }]}
        reviews={reviewCards}
        renderStars={(rating) => <Star rating={rating} maxRating={5} />}
        emptyStateText="No reviews found."
      />
    </div>
  );
};

export default SellerReviews;
