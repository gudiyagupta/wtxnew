'use client';

import { useQuery } from '@apollo/client';
import {
  ReviewsDashboard,
  type ReviewBreakdownItem,
  type ReviewCardItem,
  type ReviewSideRow,
} from '@wtx/shared/ui';
import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { pageEnterVariants } from '../../../utils/motionVariants';
import { useRouter } from 'next/navigation';

import Star from '../../../components/star/star';
import PaginatedItems from '../../../../seller/components/pagination/pagination';
import { GET_MY_REVIEWS } from '../../../graphql/queries/review';
import Cookies from 'js-cookie';
import { formatDate } from 'apps/seller/utils/functions';
import styles from './review-list.module.css';

type ReviewRatingFilter = 'All' | '1' | '2' | '3' | '4' | '5';

interface ReviewMediaItem {
  id?: string | null;
  name?: string | null;
  type?: string | null;
  url?: string | null;
}

interface ReviewQuestionItem {
  question?: string | null;
}

interface ReviewQuestionRating {
  question?: ReviewQuestionItem | null;
  rating?: number | null;
}

interface MyReviewItem {
  id?: string | null;
  orderId?: string | null;
  productId?: string | null;
  productName?: string | null;
  reviewerId?: string | null;
  reviewerName?: string | null;
  reviewerBusinessName?: string | null;
  reviewerAddress?: string | null;
  revieweeId?: string | null;
  revieweeName?: string | null;
  target?: string | null;
  reviewType?: string | null;
  overallRating?: number | null;
  comment?: string | null;
  media?: ReviewMediaItem[] | null;
  questionRatings?: ReviewQuestionRating[] | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

interface ApiRatingBreakdownItem {
  star?: number | null;
  count?: number | null;
}

interface SellerReviewCardItem extends ReviewCardItem {
  reviewStatusValue: 'ACTIVE' | 'INACTIVE';
  createdAtValue?: string | null;
}

const FILTER_OPTIONS = [
  { label: 'All', value: 'All' },
  { label: '1 Star', value: '1' },
  { label: '2 Star', value: '2' },
  { label: '3 Star', value: '3' },
  { label: '4 Star', value: '4' },
  { label: '5 Star', value: '5' },
];

const pad2 = (value: number) => String(value).padStart(2, '0');

const normalizeStatus = (status?: string | null): 'ACTIVE' | 'INACTIVE' =>
  status?.toUpperCase() === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE';

const getSafeTime = (dateValue?: string | null) => {
  if (!dateValue) return null;
  const timestamp = new Date(dateValue).getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
};

const getRoundedRating = (rating?: number | null) => {
  const numericRating =
    typeof rating === 'number' && Number.isFinite(rating) ? rating : 0;
  return Math.max(0, Math.min(Math.round(numericRating), 5));
};

const getAverageRating = (reviews: SellerReviewCardItem[]) => {
  if (!reviews.length) return 0;

  const total = reviews.reduce(
    (sum, review) => sum + (review.overallRating ?? 0),
    0
  );
  return total / reviews.length;
};

const buildStatusBadge = (status: 'ACTIVE' | 'INACTIVE') => (
  <span
    className={`${styles.statusBadge} ${status === 'INACTIVE' ? styles.statusInactive : styles.statusActive
      }`}
  >
    {status === 'INACTIVE' ? 'Inactive' : 'Active'}
  </span>
);

const getQuestionAverage = (questionRatings?: ReviewQuestionRating[] | null) => {
  const ratings = (questionRatings ?? [])
    .map((questionRating) =>
      typeof questionRating?.rating === 'number' ? questionRating.rating : null
    )
    .filter((rating): rating is number => rating !== null);

  if (!ratings.length) {
    return 0;
  }

  return ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length;
};

const getReviewRating = (review: MyReviewItem) => {
  if (
    typeof review.overallRating === 'number' &&
    Number.isFinite(review.overallRating)
  ) {
    return review.overallRating;
  }

  return getQuestionAverage(review.questionRatings);
};

const getFallbackRows = (
  status: 'ACTIVE' | 'INACTIVE',
  createdAt?: string | null,
  updatedAt?: string | null,
  reviewType?: string | null,
  target?: string | null
): ReviewSideRow[] => {
  const reviewMeta = [reviewType, target]
    .filter((value): value is string => Boolean(value))
    .join(' | ');

  const rows: Array<ReviewSideRow | null> = [
    { label: 'Status', value: buildStatusBadge(status) },
    reviewMeta ? { label: 'Review type', value: reviewMeta } : null,
    { label: 'Posted on', value: createdAt ? formatDate(createdAt) : '-' },
    { label: 'Updated on', value: updatedAt ? formatDate(updatedAt) : '-' },
  ];

  return rows.filter((row): row is ReviewSideRow => Boolean(row));
};

const getSearchableText = (review: SellerReviewCardItem) =>
  [review.companyName, review.secondaryText, review.title, review.description]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

const isImageMedia = (media?: ReviewMediaItem | null) => {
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

const ReviewList = () => {
  const router = useRouter();
  const [currentSeller, setCurrentSeller] = useState<string | null>(null);
  const [reviewRating, setReviewRating] =
    useState<ReviewRatingFilter>('All');

  const [itemOffset, setItemOffset] = useState<number>(0);
  const [itemsPerPage] = useState(10);
  const [searchValue, setSearchValue] = useState('');
  const [debouncedSearchValue, setDebouncedSearchValue] = useState('');
  const [updatedReviewList, setUpdatedReviewList] = useState<
    SellerReviewCardItem[]
  >([]);
  const [currentItems, setCurrentItems] = useState<SellerReviewCardItem[]>([]);

  useEffect(() => {
    const getToken = Cookies.get('userId');
    if (getToken) {
      setCurrentSeller(getToken);
    }
  }, []);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchValue(searchValue);
    }, 1000);

    setItemOffset(0);
    return () => {
      clearTimeout(handler);
    };
  }, [searchValue]);

  const reviewQueryVariables = useMemo(
    () => {
      const normalizedSearch = debouncedSearchValue.trim();
      const filters: { rating?: number; search?: string } = {};

      if (reviewRating !== 'All') {
        filters.rating = Number(reviewRating);
      }

      if (normalizedSearch) {
        filters.search = normalizedSearch;
      }

      return {
        filters: Object.keys(filters).length ? filters : undefined,
        skip: itemOffset,
        limit: itemsPerPage,
      };
    },
    [debouncedSearchValue, itemOffset, itemsPerPage, reviewRating]
  );

  const {
    loading: myReviewsLoading,
    data: myReviewsData,
  } = useQuery(
    GET_MY_REVIEWS,
    {
      variables: reviewQueryVariables,
      skip: !currentSeller,
      fetchPolicy: 'network-only',
      notifyOnNetworkStatusChange: true,
    }
  );

  const myReviewItems = useMemo<MyReviewItem[]>(
    () => myReviewsData?.getMyReviews?.items ?? [],
    [myReviewsData]
  );

  const apiTotalCount: number | null = myReviewsData?.getMyReviews?.totalCount ?? null;
  const apiAverageRating: number | null =
    myReviewsData?.getMyReviews?.totalReviewAverage ??
    myReviewsData?.getMyReviews?.averageRating ??
    null;

  const apiRatingBreakdown = useMemo<ApiRatingBreakdownItem[]>(
    () => myReviewsData?.getMyReviews?.ratingBreakdown ?? [],
    [myReviewsData]
  );

  const reviewCardSource = useMemo<SellerReviewCardItem[]>(() => {
    return myReviewItems.map((review, index) => {
      const statusValue = normalizeStatus();
      const imageItems = (review.media ?? [])
        .filter((media) => isImageMedia(media))
        .slice(0, 2)
        .map((media, mediaIndex) => ({
          id: media?.id ?? `${review.id ?? review.productId ?? index}-${mediaIndex}`,
          src: media?.url ?? undefined,
          alt: review.productName ?? 'Review image',
        }));

      const questionRows =
        review.questionRatings?.length
          ? review.questionRatings
            .slice(0, 4)
            .map((questionRating, questionIndex) => ({
              id: `${review.id ?? review.productId ?? index}-question-${questionIndex}`,
              label: questionRating?.question?.question ?? 'N/A',
              rating:
                typeof questionRating?.rating === 'number'
                  ? questionRating.rating
                  : 0,
            }))
          : getFallbackRows(
            statusValue,
            review.createdAt,
            review.updatedAt,
            review.reviewType,
            review.target
          );

      const titleParts = [
        review.productName,
        review.orderId ? `PO ID: ${review.orderId}` : null,
      ].filter((value): value is string => Boolean(value));

      const secondaryParts = [review.target, review.reviewType].filter(
        (value): value is string => Boolean(value)
      );

      return {
        id: review.id ?? `${review.productId ?? 'review'}-${index}`,
        companyName:
          review.reviewerBusinessName ??
          review.reviewerName ??
          review.revieweeName ??
          'Customer Review',
        secondaryText:
          review.reviewerAddress ??
          (secondaryParts.length ? secondaryParts.join(' | ') : null),
        title: titleParts.length ? titleParts.join(' | ') : 'N/A',
        description: review.comment ?? null,
        overallRating: getReviewRating(review),
        media: imageItems,
        rightRows: questionRows,
        reviewStatusValue: statusValue,
        createdAtValue: review.createdAt,
        hideEmptyMedia: true,
        enableMediaPreview: true,
        onMenuClick: review.productId
          ? () => router.push(`/app/review/${review.productId}`)
          : undefined,
        menuAriaLabel: 'View review details',
        hideMenu: !review.productId,
      };
    });
  }, [myReviewItems, router]);

  const filteredReviewList = useMemo(() => {
    return reviewCardSource;
  }, [reviewCardSource]);

  useEffect(() => {
    setUpdatedReviewList(filteredReviewList);
  }, [filteredReviewList]);

  useEffect(() => {
    if (updatedReviewList) {
      setCurrentItems(updatedReviewList);
    }
  }, [updatedReviewList]);

  const stats = useMemo(() => {
    const nowMs = Date.now();
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
    const breakdownCountsFromList = [0, 0, 0, 0, 0];
    let last30DaysCount = 0;
    let hasAnyCreatedAt = false;

    updatedReviewList.forEach((review) => {
      const roundedRating = getRoundedRating(review.overallRating);
      if (roundedRating > 0) {
        breakdownCountsFromList[roundedRating - 1] += 1;
      }

      const createdAtMs = getSafeTime(review.createdAtValue);
      if (createdAtMs !== null) {
        hasAnyCreatedAt = true;
        if (nowMs - createdAtMs <= thirtyDaysMs) {
          last30DaysCount += 1;
        }
      }
    });

    const apiBreakdownCounts = [0, 0, 0, 0, 0];
    apiRatingBreakdown.forEach((item) => {
      const star =
        typeof item?.star === 'number' ? Math.round(item.star) : 0;
      const count = typeof item?.count === 'number' ? item.count : 0;

      if (star >= 1 && star <= 5) {
        apiBreakdownCounts[star - 1] = count;
      }
    });

    const totalCount =
      typeof apiTotalCount === 'number' ? apiTotalCount : updatedReviewList.length;
    const averageRating =
      typeof apiAverageRating === 'number' &&
        Number.isFinite(apiAverageRating)
        ? apiAverageRating
        : getAverageRating(updatedReviewList);
    const hasApiBreakdown = apiBreakdownCounts.some((count) => count > 0);
    const totalReviewsValue =
      typeof apiTotalCount === 'number'
        ? apiTotalCount
        : hasAnyCreatedAt
          ? last30DaysCount
          : totalCount;
    const totalReviewsSubtitle =
      typeof apiTotalCount === 'number'
        ? 'Last 30 days'
        : hasAnyCreatedAt
          ? 'Last 30 days'
          : 'All time';

    return {
      totalCount,
      averageRating,
      totalReviewsValue,
      totalReviewsSubtitle,
      breakdownCounts: hasApiBreakdown
        ? apiBreakdownCounts
        : breakdownCountsFromList,
    };
  }, [
    apiAverageRating,
    apiRatingBreakdown,
    apiTotalCount,
    updatedReviewList,
  ]);

  const breakdownRows = useMemo<ReviewBreakdownItem[]>(
    () =>
      [1, 2, 3, 4, 5].map((star) => ({
        label: pad2(star),
        count: stats.breakdownCounts[star - 1],
        countLabel: pad2(stats.breakdownCounts[star - 1]),
        progress:
          stats.totalCount > 0
            ? (stats.breakdownCounts[star - 1] / stats.totalCount) * 100
            : 0,
      })),
    [stats.breakdownCounts, stats.totalCount]
  );

  const displayAverageRating = useMemo(
    () => Number(stats.averageRating.toFixed(1)),
    [stats.averageRating]
  );

  // hasFetched: stays false until the first real query response arrives.
  // currentSeller starts null → query is skipped → myReviewsLoading stays false.
  // Without this guard the dashboard renders with reviews=[] while the query
  // is still pending (skipped), which triggers the empty-state prematurely.
  const [hasFetched, setHasFetched] = useState(false);
  useEffect(() => {
    if (currentSeller && !myReviewsLoading) {
      setHasFetched(true);
    }
  }, [currentSeller, myReviewsLoading]);

  // True only while a real (non-skipped) fetch is in flight — used to show
  // the structural skeleton. After the first fetch completes, subsequent
  // refetches (search/filter) use the ReviewsDashboard's own isLoading prop.
  const isInitialLoading = !hasFetched;

  const shimmer: React.CSSProperties = {
    background: 'linear-gradient(90deg,#f0f2f5 25%,#e4e8ee 50%,#f0f2f5 75%)',
    backgroundSize: '1200px 100%',
    animation: 'reviewShimmer 1.4s ease-in-out infinite',
    borderRadius: 6,
    display: 'block',
  };
  const bone = (w: string, h: string, extra?: React.CSSProperties): React.CSSProperties => ({
    ...shimmer, width: w, height: h, ...extra,
  });

  return (
    <motion.section
      className={styles.page}
      variants={pageEnterVariants}
      initial="hidden"
      animate="visible"
    >
      <style>{`
        @keyframes reviewShimmer {
          0%   { background-position: -1200px 0; }
          100% { background-position:  1200px 0; }
        }
      `}</style>
      <div className="container p-0 mt-3">
        {isInitialLoading ? (
          /* Structural skeleton — mirrors ReviewsDashboard layout exactly so
             the page chrome stays stable when real content fades in. */
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {/* Summary grid: 3 cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 16, marginBottom: 16 }}>
              {[0, 1, 2].map((i) => (
                <div key={i} style={{ minHeight: 110, background: '#fff', border: '1px solid #e8e8e8', borderRadius: 12, overflow: 'hidden' }}>
                  <div style={{ padding: '11px 16px 10px', borderBottom: '1px solid #f1f1f1' }}>
                    <div style={bone('90px', '13px')} />
                  </div>
                  <div style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={bone('48px', '34px', { borderRadius: 4 })} />
                    {i === 0 && <div style={bone('70px', '12px')} />}
                    {i === 1 && <div style={bone('80px', '14px')} />}
                    {i === 2 && (
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {[90, 75, 60, 45, 30].map((w, j) => (
                          <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={bone('18px', '10px')} />
                            <div style={{ flex: 1, height: 4, background: '#f0f0f0', borderRadius: 999 }} />
                            <div style={bone('24px', '10px')} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Toolbar skeleton */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
              <div style={bone('100%', '44px', { flex: 1, borderRadius: 10 })} />
              <div style={bone('110px', '44px', { borderRadius: 10, flexShrink: 0 })} />
            </div>

            {/* Review card skeletons */}
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1 - i * 0.15, y: 0 }}
                transition={{ duration: 0.32, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                style={{ background: '#fff', border: '1px solid #e8e8e8', borderRadius: 12, overflow: 'hidden', marginBottom: 16 }}
              >
                {/* Card header */}
                <div style={{ padding: '14px 16px', borderBottom: '1px solid #f1f1f1', display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={bone('36px', '36px', { borderRadius: 8, flexShrink: 0 })} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                    <div style={bone('140px', '14px')} />
                    <div style={bone('100px', '11px')} />
                  </div>
                  <div style={bone('32px', '32px', { borderRadius: 8, flexShrink: 0 })} />
                </div>
                {/* Card body */}
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.08fr) minmax(280px,0.92fr)' }}>
                  <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={bone('55%', '13px')} />
                    <div style={bone('90%', '12px')} />
                    <div style={bone('75%', '12px')} />
                    <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                      <div style={bone('80px', '14px')} />
                      <div style={bone('28px', '14px')} />
                    </div>
                  </div>
                  <div style={{ padding: 16, borderLeft: '1px solid #f1f1f1', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {[0, 1, 2, 3].map((j) => (
                      <div key={j} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: j < 3 ? '1px solid #f8f8f8' : 'none' }}>
                        <div style={bone('100px', '12px')} />
                        <div style={bone('60px', '12px')} />
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <>
            <ReviewsDashboard
              totalReviewsValue={stats.totalReviewsValue}
              totalReviewsSubtitle={stats.totalReviewsSubtitle}
              averageRating={displayAverageRating}
              breakdownRows={breakdownRows}
              searchValue={searchValue}
              onSearchChange={setSearchValue}
              filterValue={reviewRating}
              onFilterChange={(value) => {
                setItemOffset(0);
                setReviewRating(value as ReviewRatingFilter);
              }}
              filterOptions={FILTER_OPTIONS}
              reviews={currentItems}
              renderStars={(rating) => (
                <Star rating={rating} maxRating={5} allowHalf />
              )}
              searchPlaceholder="Search based on business name, description"
              emptyStateText="No reviews found."
              isLoading={myReviewsLoading}
            />

            {stats.totalCount > itemsPerPage && (
              <div className={styles.paginationWrap}>
                <PaginatedItems
                  itemsPerPage={itemsPerPage}
                  items={updatedReviewList}
                  setItemOffset={setItemOffset}
                  currentPage={itemOffset}
                  totalItemsCount={stats.totalCount}
                />
              </div>
            )}
          </>
        )}
      </div>
    </motion.section>
  );
};

export default ReviewList;
