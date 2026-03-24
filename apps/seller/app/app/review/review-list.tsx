'use client';

import { useQuery } from '@apollo/client';
import {
  ReviewsDashboard,
  type ReviewBreakdownItem,
  type ReviewCardItem,
  type ReviewSideRow,
} from '@wtx/shared/ui';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

import Star from '../../../components/star/star';
import PaginatedItems from '../../../../seller/components/pagination/pagination';
import { GET_REVIEW_LIST, GET_SELLER_REVIEW } from '../../../graphql/queries/review';
import Cookies from 'js-cookie';
import { formatDate } from 'apps/seller/utils/functions';
import styles from './review-list.module.css';

type ReviewStatusFilter = 'All' | 'ACTIVE' | 'INACTIVE';


interface ProductReviewMediaItem {
  id?: string | null;
  type?: string | null;
  url?: string | null;
}

interface ProductReviewItem {
  productId?: string | null;
  productImage?: string | null;
  productName?: string | null;
  rating?: number | null;
  title?: string | null;
  updatedAt?: string | null;
  status?: string | null;
  comment?: string | null;
  createdAt?: string | null;
  media?: ProductReviewMediaItem[] | null;
}

interface SellerReviewMediaItem {
  id?: string | null;
  type?: string | null;
  url?: string | null;
}

interface SellerReviewQuestionItem {
  question?: string | null;
}

interface SellerReviewQuestionRating {
  question?: SellerReviewQuestionItem | null;
  rating?: number | null;
}

interface SellerReviewItem {
  id?: string | null;
  orderId?: string | null;
  productId?: string | null;
  productName?: string | null;
  reviewerName?: string | null;
  reviewerBusinessName?: string | null;
  reviewerAddress?: string | null;
  revieweeName?: string | null;
  overallRating?: number | null;
  comment?: string | null;
  media?: SellerReviewMediaItem[] | null;
  questionRatings?: SellerReviewQuestionRating[] | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

interface SellerReviewCardItem extends ReviewCardItem {
  reviewStatusValue: 'ACTIVE' | 'INACTIVE';
  createdAtValue?: string | null;
}

const FILTER_OPTIONS = [
  { label: 'All', value: 'All' },
  { label: 'Active', value: 'ACTIVE' },
  { label: 'Inactive', value: 'INACTIVE' },
];

const pad2 = (value: number) => String(value).padStart(2, '0');

const normalizeStatus = (status?: string | null): 'ACTIVE' | 'INACTIVE' =>
  status?.toUpperCase() === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE';

const getStatusLabel = (status?: string | null) =>
  normalizeStatus(status) === 'INACTIVE' ? 'Inactive' : 'Active';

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

const getFallbackRows = (
  status: 'ACTIVE' | 'INACTIVE',
  createdAt?: string | null,
  updatedAt?: string | null,
  title?: string | null
): ReviewSideRow[] => {
  const rows: Array<ReviewSideRow | null> = [
    { label: 'Status', value: buildStatusBadge(status) },
    title ? { label: 'Review title', value: title } : null,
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

const ReviewList = () => {
  const router = useRouter();
  const [currentSeller, setCurrentSeller] = useState<string | null>(null);
  const [reviewStatus, setReviewStatus] =
    useState<ReviewStatusFilter>('All');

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

  useEffect(() => {
    setItemOffset(0);
  }, [reviewStatus]);

  const { loading: reviewMetaLoading, data: reviewMetaData } = useQuery(
    GET_REVIEW_LIST,
    {
      variables: {
        sellerId: currentSeller,
      },
      skip: !currentSeller,
    }
  );

  const { loading: sellerReviewsLoading, data: sellerReviewsData } = useQuery(
    GET_SELLER_REVIEW,
    {
      variables: {
        revieweeId: currentSeller,
        skip: 0,
        limit: 1000,
      },
      skip: !currentSeller,
      fetchPolicy: 'network-only',
    }
  );

  const productReviewData = useMemo<ProductReviewItem[]>(
    () => reviewMetaData?.getProductWiseReviewBySellerId?.data ?? [],
    [reviewMetaData]
  );

  const sellerReviewItems = useMemo<SellerReviewItem[]>(
    () => sellerReviewsData?.getsellerReview?.items ?? [],
    [sellerReviewsData]
  );

  const metaByProductId = useMemo(() => {
    const productMap = new Map<string, ProductReviewItem>();

    productReviewData.forEach((item) => {
      if (item?.productId && !productMap.has(item.productId)) {
        productMap.set(item.productId, item);
      }
    });

    return productMap;
  }, [productReviewData]);

  const reviewCardSource = useMemo<SellerReviewCardItem[]>(() => {
    if (sellerReviewItems.length > 0) {
      return sellerReviewItems.map((review, index) => {
        const productMeta = review.productId
          ? metaByProductId.get(review.productId)
          : undefined;
        const statusValue = normalizeStatus(productMeta?.status);
        const imageItems = (review.media ?? [])
          .filter((media) => media?.type === 'image' && media?.url)
          .slice(0, 2)
          .map((media, mediaIndex) => ({
            id:
              media?.id ??
              `${review.id ?? review.productId ?? index}-${mediaIndex}`,
            src: media?.url ?? undefined,
            alt:
              review.productName ??
              productMeta?.productName ??
              'Review image',
          }));

        if (!imageItems.length) {
          const metaImages = (productMeta?.media ?? [])
            .filter((media) => media?.type === 'image' && media?.url)
            .slice(0, 2)
            .map((media, mediaIndex) => ({
              id:
                media?.id ??
                `${review.id ?? review.productId ?? index}-meta-${mediaIndex}`,
              src: media?.url ?? undefined,
              alt:
                review.productName ??
                productMeta?.productName ??
                'Product image',
            }));

          imageItems.push(...metaImages);
        }

        if (!imageItems.length && productMeta?.productImage) {
          imageItems.push({
            id: `${review.id ?? review.productId ?? index}-fallback-image`,
            src: productMeta.productImage,
            alt:
              review.productName ?? productMeta.productName ?? 'Product image',
          });
        }

        const questionRows =
          review.questionRatings?.length
            ? review.questionRatings.slice(0, 4).map((questionRating, questionIndex) => ({
              id: `${review.id ?? review.productId ?? index}-question-${questionIndex}`,
              label: questionRating?.question?.question ?? 'N/A',
              rating:
                typeof questionRating?.rating === 'number'
                  ? questionRating.rating
                  : 0,
            }))
            : getFallbackRows(
              statusValue,
              review.createdAt ?? productMeta?.createdAt,
              review.updatedAt ?? productMeta?.updatedAt,
              productMeta?.title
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
            (productMeta?.status
              ? `${getStatusLabel(productMeta.status)} review`
              : null),
          title: [
            review.productName ?? productMeta?.productName,
            review.orderId ? `PO ID: ${review.orderId}` : null,
          ]
            .filter(Boolean)
            .join(' | '),
          description: review.comment ?? productMeta?.comment ?? null,
          overallRating: review.overallRating ?? productMeta?.rating ?? 0,
          media: imageItems,
          rightRows: questionRows,
          reviewStatusValue: statusValue,
          createdAtValue: review.createdAt ?? productMeta?.createdAt,
          onMenuClick:
            review.productId || productMeta?.productId
              ? () =>
                router.push(
                  `/app/review/${review.productId ?? productMeta?.productId}`
                )
              : undefined,
          menuAriaLabel: 'View review details',
          hideMenu: !(review.productId || productMeta?.productId),
        };
      });
    }

    return productReviewData.map((item, index) => {
      const statusValue = normalizeStatus(item?.status);
      const imageItems = (item?.media ?? [])
        .filter((media) => media?.type === 'image' && media?.url)
        .slice(0, 2)
        .map((media, mediaIndex) => ({
          id: media?.id ?? `${item?.productId ?? index}-media-${mediaIndex}`,
          src: media?.url ?? undefined,
          alt: item?.productName ?? 'Product image',
        }));

      if (!imageItems.length && item?.productImage) {
        imageItems.push({
          id: `${item?.productId ?? index}-product-image`,
          src: item.productImage,
          alt: item?.productName ?? 'Product image',
        });
      }

      return {
        id: item?.productId ?? `review-${index}`,
        companyName: item?.title || 'Customer Review',
        secondaryText: item?.createdAt
          ? `Posted on ${formatDate(item.createdAt)}`
          : null,
        title: item?.productName ?? 'N/A',
        description: item?.comment ?? null,
        overallRating: item?.rating ?? 0,
        media: imageItems,
        rightRows: getFallbackRows(
          statusValue,
          item?.createdAt,
          item?.updatedAt,
          item?.title
        ),
        reviewStatusValue: statusValue,
        createdAtValue: item?.createdAt,
        onMenuClick: item?.productId
          ? () => router.push(`/app/review/${item.productId}`)
          : undefined,
        menuAriaLabel: 'View review details',
        hideMenu: !item?.productId,
      };
    });
  }, [metaByProductId, productReviewData, router, sellerReviewItems]);

  const filteredReviewList = useMemo(() => {
    const query = debouncedSearchValue.trim().toLowerCase();

    return reviewCardSource.filter((review) => {
      const matchesSearch =
        !query || getSearchableText(review).includes(query);
      const matchesStatus =
        reviewStatus === 'All' || review.reviewStatusValue === reviewStatus;

      return matchesSearch && matchesStatus;
    });
  }, [debouncedSearchValue, reviewCardSource, reviewStatus]);

  useEffect(() => {
    setUpdatedReviewList(filteredReviewList);
  }, [filteredReviewList]);

  useEffect(() => {
    if (updatedReviewList) {
      const indexOfLastItem = (itemOffset + 1) * itemsPerPage;
      const indexOfFirstItem = indexOfLastItem - itemsPerPage;
      setCurrentItems(updatedReviewList.slice(indexOfFirstItem, indexOfLastItem));
    }
  }, [updatedReviewList, itemOffset, itemsPerPage]);

  const stats = useMemo(() => {
    const nowMs = Date.now();
    const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
    const breakdownCounts = [0, 0, 0, 0, 0];
    let last30DaysCount = 0;
    let hasAnyCreatedAt = false;

    updatedReviewList.forEach((review) => {
      const roundedRating = getRoundedRating(review.overallRating);
      if (roundedRating > 0) {
        breakdownCounts[roundedRating - 1] += 1;
      }

      const createdAtMs = getSafeTime(review.createdAtValue);
      if (createdAtMs !== null) {
        hasAnyCreatedAt = true;
        if (nowMs - createdAtMs <= thirtyDaysMs) {
          last30DaysCount += 1;
        }
      }
    });

    return {
      totalCount: updatedReviewList.length,
      averageRating: getAverageRating(updatedReviewList),
      totalReviewsValue: hasAnyCreatedAt
        ? last30DaysCount
        : updatedReviewList.length,
      totalReviewsSubtitle: hasAnyCreatedAt ? 'Last 30 days' : 'All time',
      breakdownCounts,
    };
  }, [updatedReviewList]);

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

  const isLoading = reviewMetaLoading || sellerReviewsLoading;

  return (
    <section>
      <div className={'container p-0 mt-3'}>
        
          <div className="col-xl-12 col-12 mb-5">
            <div className={`card h-100 card-lg  disputes-card ${styles.card}`}>
              <div className={` ${styles.toolbarWrapper}`}>
                <div className={styles.controlsRow}>
                  <div className={styles.searchWrapper}>
                    <Image
                      src={SEARCHBAR_ICON}
                      className={styles.searchIcon}
                      alt="search"
                      width={16}
                      height={16}
                    />
                    <input
                      className={styles.searchInput}
                      type="search"
                      placeholder="Search"
                      aria-label="Search"
                      value={searchValue}
                      onChange={(e) => setSearchValue(e.target.value)}
                    />
                  </div>

                  <div className={styles.filterWrapper}>
                    <select
                        className={styles.filterSelect}
                      onChange={(e: any) => setReviewStatus(e.target.value)}
                      defaultValue="All"
                    >
                      <option value="All">All</option>
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">In Active</option>
                    </select>
                  </div>
                </div>
              </div>

              {loading ? (
                <div
                  className="d-flex justify-content-center align-items-lg-center"
                  style={{ height: '30rem' }}
                >
                  <div className="spinner-border primary" role="status"></div>
                </div>
              ) : (
                <div className="card-body">
                  <div
                    className={`${styles.tableContainer} ${
                      !currentItems || currentItems.length === 0
                        ? styles.tableContainerEmpty
                        : ''
                    }`}
                  >
                    <table className={`table mb-0 ${styles.table}`}>
                      <thead>
                        <tr>
                          <th className={styles.imageCol}>Image</th>
                          <th>Product Name</th>
                          <th className="text-center">Status</th>
                          <th className="text-center">
                            <button
                              className={styles.sortButton}
                              onClick={() => sortTable('rating')}
                              type="button"
                            >
                              <span>Rating</span>
                              <span className={styles.sortIcon}>
                                <i
                                  className={`bi bi-caret-up-fill ${
                                    sortingParam.field === 'rating' &&
                                    sortingParam.direction === 'asc'
                                      ? styles.activeSort
                                      : ''
                                  }`}
                                  aria-hidden
                                />
                                <i
                                  className={`bi bi-caret-down-fill ${
                                    sortingParam.field === 'rating' &&
                                    sortingParam.direction === 'desc'
                                      ? styles.activeSort
                                      : ''
                                  }`}
                                  aria-hidden
                                />
                              </span>
                            </button>
                          </th>
                          <th className="text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentItems && currentItems.length > 0 ? (
                          currentItems.map((item: any, index: number) => (
                            <tr className={styles.tableRow} key={index}>
                              <td className={styles.imageCol} data-label="Image">
                                <img
                                  onError={({ currentTarget }) => {
                                    currentTarget.onerror = null;
                                    currentTarget.src =
                                      'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg';
                                  }}
                                  src={
                                    item?.productImage ||
                                    'https://icon-library.com/images/no-picture-available-icon/no-picture-available-icon-1.jpg'
                                  }
                                  alt="Product thumbnail"
                                  className={styles.productImage}
                                />
                              </td>

                              <td className={styles.productName} data-label="Product Name">
                                {item?.productName || '-'}
                              </td>

                              <td className="text-center" data-label="Status">
                                <span
                                  className={`${styles.statusBadge} ${
                                    item?.status === 'inactive'
                                      ? styles.statusInactive
                                      : styles.statusActive
                                  }`}
                                >
                                  {item?.status === 'inactive' ? 'Inactive' : 'Active'}
                                </span>
                              </td>

                              <td className="text-center" data-label="Rating">
                                <div className={styles.ratingWrap}>
                                  <Star rating={item?.rating} maxRating={5} />
                                  <span className={styles.ratingValue}>
                                    ({item?.rating || 0})
                                  </span>
                                </div>
                              </td>

                              <td className="text-center" data-label="Action">
                                <button
                                  type="button"
                                  className={styles.viewButton}
                                  onClick={() =>
                                    router.push(`/app/review/${item?.productId}`)
                                  }
                                >
                                  View
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr className="text-center py-3">
                            <td colSpan={5}>
                              <h3 className="m-0 text-muted">No Reviews found</h3>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* pagination */}
                  {currentItems && currentItems.length > 0 && (
                    <div className={styles.paginationWrap}>
                      <PaginatedItems
                        itemsPerPage={itemsPerPage}
                        items={updatedReviewList}
                        setItemOffset={setItemOffset}
                        currentPage={itemOffset}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ) : (
          <>
            <ReviewsDashboard
              totalReviewsValue={stats.totalReviewsValue}
              totalReviewsSubtitle={stats.totalReviewsSubtitle}
              averageRating={stats.averageRating}
              breakdownRows={breakdownRows}
              searchValue={searchValue}
              onSearchChange={setSearchValue}
              filterValue={reviewStatus}
              onFilterChange={(value) =>
                setReviewStatus(value as ReviewStatusFilter)
              }
              filterOptions={FILTER_OPTIONS}
              reviews={currentItems}
              renderStars={(rating) => <Star rating={rating} maxRating={5} />}
              searchPlaceholder="Search based on business name, description"
              emptyStateText="No reviews found."
            />

            {updatedReviewList.length > itemsPerPage && (
              <div className={styles.paginationWrap}>
                <PaginatedItems
                  itemsPerPage={itemsPerPage}
                  items={updatedReviewList}
                  setItemOffset={setItemOffset}
                  currentPage={itemOffset}
                />
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default ReviewList;
