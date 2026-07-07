/* eslint-disable react-hooks/exhaustive-deps */
'use client';

import './reviews.css';
import { useMemo, useState, useEffect } from 'react';
import { useQuery } from '@apollo/client';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ReviewsDashboard,
  type ReviewBreakdownItem,
  type ReviewCardItem,
} from '@wtx/shared/ui';
import { GET_MY_REVIEWS } from 'apps/ppd/graphql/queries';
import Star from 'apps/ppd/components/star/star';
import PaginatedItems from 'apps/ppd/components/pagination/pagination';
import { useDebounce } from 'apps/ppd/hooks/useDebounce';
import {
  pageEnterVariants,
  pageChildVariants,
  listSoftenVariants,
  paginationVariants,
} from 'apps/ppd/utils/motionVariants';

type ReviewRatingFilter = 'All' | '1' | '2' | '3' | '4' | '5';

type ReviewItem = {
  createdAt?: string | null;
  comment: string | null;
  productName: string | null;
  overallRating?: number | null;
  reviewerBusinessName: string | null;
  reviewerAddress: string | null;
  revieweeImage?: string | null;
  reviewerImage?: string | null;  
  media?: Array<{
    id?: string | null;
    name?: string | null;
    type?: string | null;
    url?: string | null;
  }> | null;
  questionRatings: Array<{
    question?: { question?: string | null } | null;
    rating?: number | null;
  }> | null;
};

type SellerReviewsProps = {
  onOpenFilters?: () => void;
};

type ApiRatingBreakdownItem = {
  star?: number | null;
  count?: number | null;
};

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const pad2 = (n: number) => String(n).padStart(2, '0');

const isImageMedia = (
  media?: { name?: string | null; type?: string | null; url?: string | null } | null
) => {
  const mediaUrl = media?.url?.toLowerCase();
  const mediaType = media?.type?.toLowerCase();
  const mediaName = media?.name?.toLowerCase();

  if (!mediaUrl) {
    return false;
  }

  return Boolean(
    mediaType === 'image' ||
    mediaType?.startsWith('image/') ||
    mediaName === 'image' ||
    mediaName?.startsWith('image/') ||
    /\.(png|jpe?g|gif|webp|bmp|svg)(?:\?|$)/.test(mediaUrl)
  );
};

const getReviewAverage = (review: ReviewItem) => {
  if (
    typeof review.overallRating === 'number' &&
    Number.isFinite(review.overallRating)
  ) {
    return review.overallRating;
  }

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

const FILTER_OPTIONS = [
  { label: 'All', value: 'All' },
  { label: '1 Star', value: '1' },
  { label: '2 Star', value: '2' },
  { label: '3 Star', value: '3' },
  { label: '4 Star', value: '4' },
  { label: '5 Star', value: '5' },
];

const SellerReviews = ({ onOpenFilters }: SellerReviewsProps) => {
  const [search, setSearch] = useState('');
  const [reviewRating, setReviewRating] =
    useState<ReviewRatingFilter>('All');
  const [currentPage, setCurrentPage] = useState(0);
  const [hasFetched, setHasFetched] = useState(false);
  const itemsPerPage = 10;

  const debouncedSearch = useDebounce(search, 1000);


  const reviewQueryVariables = useMemo(
    () => {
      const normalizedSearch = debouncedSearch.trim();
      const filters: { rating?: number; search?: string } = {};

      if (reviewRating !== 'All') {
        filters.rating = Number(reviewRating);
      }

      if (normalizedSearch) {
        filters.search = normalizedSearch;
      }

      return {
        filters: Object.keys(filters).length ? filters : undefined,
        skip: currentPage,
        limit: itemsPerPage,
      };
    },
    [currentPage, itemsPerPage, reviewRating, debouncedSearch]
  );
  const { data, loading, error } = useQuery(GET_MY_REVIEWS, {
    variables: reviewQueryVariables,
    fetchPolicy: 'network-only',
    notifyOnNetworkStatusChange: true,
    onCompleted: () => {
      setHasFetched(true);
    },
  });

  const reviews: ReviewItem[] = data?.getMyReviews?.items ?? [];
  const apiTotalCount: number | null = data?.getMyReviews?.totalCount ?? null;
  const apiAvgRating: number | null =
    data?.getMyReviews?.totalReviewAverage ?? null;
  const apiRatingBreakdown: ApiRatingBreakdownItem[] =
    data?.getMyReviews?.ratingBreakdown ?? [];

  const paginationItems = useMemo(
    () =>
      Array.from(
        { length: Math.max(apiTotalCount ?? 0, 0) },
        (_, index) => index
      ),
    [apiTotalCount]
  );

  const { filteredReviews, breakdownCounts, stats } = useMemo(() => {
    const nowMs = Date.now();
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
    const list2 = reviews;

    const counts = [0, 0, 0, 0, 0]; // index 0 => 1 star ... index 4 => 5 stars
    let last30DaysCount = 0;
    let hasAnyCreatedAt = false;

    list2.forEach((r) => {
      const reviewAvg = getReviewAverage(r);

      const rounded = clamp(Math.round(reviewAvg), 1, 5);
      counts[rounded - 1] += 1;

      const createdAtMs = safeDateMs(r.createdAt);
      if (createdAtMs !== null) {
        hasAnyCreatedAt = true;
        if (nowMs - createdAtMs <= thirtyDaysMs) last30DaysCount += 1;
      }
    });

    const computedAvg =
      list2.length > 0
        ? list2.reduce((sum, review) => sum + getReviewAverage(review), 0) /
        list2.length
        : 0;

    const apiBreakdownCounts = [0, 0, 0, 0, 0];
    apiRatingBreakdown.forEach((item) => {
      const star =
        typeof item?.star === 'number' ? Math.round(item.star) : 0;
      const count = typeof item?.count === 'number' ? item.count : 0;

      if (star >= 1 && star <= 5) {
        apiBreakdownCounts[star - 1] = count;
      }
    });

    const totalCountFromItems = list2.length;
    const totalCount =
      typeof apiTotalCount === 'number'
        ? apiTotalCount
        : totalCountFromItems;

    const averageRating =
      typeof apiAvgRating === 'number' &&
        Number.isFinite(apiAvgRating)
        ? apiAvgRating
        : computedAvg;

    const hasApiBreakdown =
      apiBreakdownCounts.some((count) => count > 0);

    const totalReviewsValue =
      typeof apiTotalCount === 'number'
        ? apiTotalCount
        : hasAnyCreatedAt
          ? last30DaysCount
          : totalCount;
    const totalReviewsSubtext =
      typeof apiTotalCount === 'number'
        ? 'Last 30 days'
        : hasAnyCreatedAt
          ? 'Last 30 days'
          : 'All time';

    return {
      filteredReviews: list2,
      breakdownCounts: hasApiBreakdown ? apiBreakdownCounts : counts,
      stats: {
        totalCount,
        averageRating,
        totalReviewsValue,
        totalReviewsSubtext,
        breakdownDenominator: totalCount,
      },
    };
  }, [apiAvgRating, apiRatingBreakdown, apiTotalCount, reviews]);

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
          logoSrc: review.reviewerImage ?? null,
          logoAlt: review.reviewerBusinessName ?? 'Reviewer',
          companyName: review.reviewerBusinessName ?? 'N/A',
          secondaryText: review.reviewerAddress ?? null,
          title: review.productName ?? null,
          description: review.comment ?? null,
          overallRating: perReviewAvg,
          media: (review.media ?? [])
            .filter((mediaItem) => isImageMedia(mediaItem))
            .slice(0, 2)
            .map((mediaItem, mediaIndex) => ({
              id: mediaItem?.id ?? `${idx}-media-${mediaIndex}`,
              src: mediaItem?.url ?? null,
              alt: review.productName ?? 'Review image',
            })),
          rightRows: qRatings.map((qr, rowIndex) => ({
            id: `${idx}-question-${rowIndex}`,
            label: qr?.question?.question ?? 'N/A',
            rating: typeof qr?.rating === 'number' ? qr.rating : 0,
          })),
          rightEmptyText: 'No question ratings',
          menuAriaLabel: 'Open review options',
          hideEmptyMedia: true,
          enableMediaPreview: true,
        };
      }),
    [filteredReviews]
  );

  const isSoftening = loading && hasFetched && reviews.length > 0;

  if (error) return <div className="reviews-page reviews-page--state">Error: {error.message}</div>;

  return (
    <motion.section
      className="reviews-page"
      variants={pageEnterVariants}
      initial="hidden"
      animate="visible"
    >
      <motion.div className="reviews-page__header" variants={pageChildVariants}>
        <div className="reviews-page__title">Customer Ratings &amp; Reviews</div>

        {/* {onOpenFilters ? (
          <button type="button" className="reviews-page__filter-btn" onClick={onOpenFilters}>
            <i className="bi bi-funnel" aria-hidden="true" />
            <span>Filters</span>
          </button>
        ) : null} */}
      </motion.div>

      <motion.div variants={pageChildVariants}>
      <motion.div
        variants={listSoftenVariants}
        animate={isSoftening ? 'transitioning' : 'idle'}
        style={{ willChange: 'opacity' }}
      >
      <ReviewsDashboard
        totalReviewsValue={stats.totalReviewsValue}
        totalReviewsSubtitle={stats.totalReviewsSubtext}
        averageRating={stats.averageRating}
        breakdownRows={breakdownRows}
        searchValue={search}
        onSearchChange={(value) => {
          setSearch(value);
        }}
        filterValue={reviewRating}
        onFilterChange={(value) => {
          setCurrentPage(0);
          setReviewRating(value as ReviewRatingFilter);
        }}
        filterOptions={FILTER_OPTIONS}
        reviews={reviewCards}
        renderStars={(rating) => (
          <Star rating={rating} maxRating={5} allowHalf />
        )}
        emptyStateText="No reviews found."
        isLoading={loading}
      />
      </motion.div>
      </motion.div>

      <AnimatePresence>
        {stats.totalCount > itemsPerPage && (
          <motion.div
            variants={paginationVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <PaginatedItems
              itemsPerPage={itemsPerPage}
              items={paginationItems}
              setItemOffset={setCurrentPage}
              currentPage={currentPage}
              totalItemsCount={stats.totalCount}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
};

export default SellerReviews;
