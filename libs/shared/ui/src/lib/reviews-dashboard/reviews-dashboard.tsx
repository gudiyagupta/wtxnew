'use client';

import React, { useEffect, useState } from 'react';
import styles from './reviews-dashboard.module.css';

export interface ReviewBreakdownItem {
  label: string;
  count: number;
  progress: number;
  countLabel?: string;
}

export interface ReviewCardMediaItem {
  id?: string | number;
  src?: string | null;
  alt?: string;
}

export interface ReviewSideRow {
  id?: string | number;
  label: string;
  rating?: number | null;
  value?: React.ReactNode;
}

export interface ReviewCardItem {
  id: string | number;
  logoSrc?: string | null;
  logoAlt?: string;
  companyName?: string | null;
  secondaryText?: string | null;
  title?: string | null;
  description?: string | null;
  overallRating?: number | null;
  media?: ReviewCardMediaItem[] | null;
  rightRows?: ReviewSideRow[] | null;
  rightEmptyText?: string | null;
  onMenuClick?: () => void;
  menuAriaLabel?: string;
  hideMenu?: boolean;
  hideEmptyMedia?: boolean;
  enableMediaPreview?: boolean;
}

export interface ReviewFilterOption {
  label: string;
  value: string;
}

export interface ReviewFeedCardProps {
  item: ReviewCardItem;
  renderStars: (rating: number) => React.ReactNode;
}

export interface ReviewsDashboardProps {
  totalReviewsValue: number | string;
  totalReviewsSubtitle?: string;
  averageRating: number;
  breakdownRows: ReviewBreakdownItem[];
  searchValue: string;
  onSearchChange: (value: string) => void;
  filterValue: string;
  onFilterChange: (value: string) => void;
  filterOptions: ReviewFilterOption[];
  reviews: ReviewCardItem[];
  renderStars: (rating: number) => React.ReactNode;
  searchPlaceholder?: string;
  emptyStateText?: string;
  className?: string;
   isLoading?: boolean;
}

const formatRatingText = (rating?: number | null) => {
  const numericRating = typeof rating === 'number' && Number.isFinite(rating) ? rating : 0;
  return numericRating.toFixed(1);
};

const clampProgress = (progress: number) => {
  if (!Number.isFinite(progress)) return 0;
  return Math.max(0, Math.min(progress, 100));
};

const getInitials = (value?: string | null) =>
  (value ?? '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'NA';

const getMediaSlots = (
  media?: ReviewCardMediaItem[] | null,
  hideEmptyMedia?: boolean
) => {
  const items = (media ?? []).filter((item) => item?.src).slice(0, 2);

  if (hideEmptyMedia) {
    return items;
  }

  const placeholders = Array.from(
    { length: Math.max(0, 2 - items.length) },
    () => ({}) as ReviewCardMediaItem
  );

  return [...items, ...placeholders];
};

export function ReviewFeedCard({ item, renderStars }: ReviewFeedCardProps) {
  const hasRightPanel = Boolean((item.rightRows?.length ?? 0) > 0 || item.rightEmptyText);
  const mediaSlots = getMediaSlots(item.media, item.hideEmptyMedia);
  const [previewMedia, setPreviewMedia] = useState<ReviewCardMediaItem | null>(null);

  useEffect(() => {
    if (!previewMedia) {
      return undefined;
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPreviewMedia(null);
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [previewMedia]);

  return (
    <>
      <article className={styles.reviewCard}>
        <div className={styles.reviewHeader}>
          <div className={styles.companyBlock}>
            <div className={styles.logoBadge}>
              {item.logoSrc ? (
                <img
                  src={item.logoSrc}
                  alt={item.logoAlt ?? item.companyName ?? 'Review company'}
                  className={styles.logoImage}
                  loading="lazy"
                />
              ) : (
                <span>{getInitials(item.companyName)}</span>
              )}
            </div>

            <div className={styles.companyMeta}>
              <div className={styles.companyTopRow}>
                <h3 className={styles.companyName}>{item.companyName ?? 'N/A'}</h3>
                <div className={styles.starWrap}>{renderStars(item.overallRating ?? 0)}</div>
              </div>

              {item.secondaryText ? (
                <div className={styles.companySecondary}>{item.secondaryText}</div>
              ) : null}
            </div>
          </div>

          {!item.hideMenu ? (
            <button
              type="button"
              className={styles.menuButton}
              onClick={item.onMenuClick}
              aria-label={item.menuAriaLabel ?? 'Open review options'}
            >
              <i className="bi bi-three-dots-vertical" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className={`${styles.reviewBody} ${!hasRightPanel ? styles.reviewBodySingle : ''}`}>
          <div className={styles.reviewLeft}>
            {mediaSlots.length ? (
              <div className={styles.mediaRow}>
                {mediaSlots.map((media, index) =>
                  media.src && item.enableMediaPreview ? (
                    <button
                      key={`${item.id}-media-${media.id ?? index}`}
                      type="button"
                      className={`${styles.mediaThumb} ${styles.mediaThumbButton}`}
                      onClick={() => setPreviewMedia(media)}
                      aria-label={`Preview image ${index + 1}`}
                    >
                      <img
                        src={media.src}
                        alt={media.alt ?? ''}
                        className={styles.mediaImage}
                        loading="lazy"
                      />
                    </button>
                  ) : media.src ? (
                    <div
                      key={`${item.id}-media-${media.id ?? index}`}
                      className={styles.mediaThumb}
                    >
                      <img
                        src={media.src}
                        alt={media.alt ?? ''}
                        className={styles.mediaImage}
                        loading="lazy"
                      />
                    </div>
                  ) : (
                    <div
                      key={`${item.id}-media-${media.id ?? index}`}
                      className={styles.mediaThumb}
                    >
                      <i className="bi bi-image" aria-hidden="true" />
                    </div>
                  )
                )}
              </div>
            ) : null}

            {item.title ? <div className={styles.reviewTitle}>{item.title}</div> : null}

            {item.description ? <p className={styles.reviewDescription}>{item.description}</p> : null}

            <div className={styles.reviewScoreRow}>
              <div className={styles.starWrap}>{renderStars(item.overallRating ?? 0)}</div>
              <span className={styles.reviewScoreText}>{formatRatingText(item.overallRating)}</span>
            </div>
          </div>

          {hasRightPanel ? (
            <div className={styles.reviewRight}>
              {item.rightRows?.length ? (
                item.rightRows.map((row, index) => {
                  const hasRating = typeof row.rating === 'number' && Number.isFinite(row.rating);
                  const valueText =
                    row.value ?? (hasRating ? formatRatingText(row.rating ?? 0) : undefined);
                  const isPlainValue =
                    typeof valueText === 'string' || typeof valueText === 'number';

                  return (
                    <div key={`${item.id}-row-${row.id ?? index}`} className={styles.reviewRow}>
                      <span className={styles.reviewRowLabel}>{row.label}</span>

                      <div className={styles.reviewRowValue}>
                        {hasRating ? (
                          <div className={styles.starWrap}>{renderStars(row.rating ?? 0)}</div>
                        ) : null}

                        {valueText !== undefined && valueText !== null && valueText !== '' ? (
                          isPlainValue ? (
                            <span className={styles.reviewRowText}>{valueText}</span>
                          ) : (
                            valueText
                          )
                        ) : null}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className={styles.reviewRightEmpty}>{item.rightEmptyText}</div>
              )}
            </div>
          ) : null}
        </div>
      </article>

      {item.enableMediaPreview && previewMedia?.src ? (
        <div
          className={styles.previewOverlay}
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
          onClick={() => setPreviewMedia(null)}
        >
          <div
            className={styles.previewDialog}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className={styles.previewCloseButton}
              onClick={() => setPreviewMedia(null)}
              aria-label="Close image preview"
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
            </button>

            <img
              src={previewMedia.src}
              alt={previewMedia.alt ?? 'Review image preview'}
              className={styles.previewImage}
            />
          </div>
        </div>
      ) : null}
    </>
  );
}

export function ReviewsDashboard({
  totalReviewsValue,
  totalReviewsSubtitle = 'Last 30 days',
  averageRating,
  breakdownRows,
  searchValue,
  onSearchChange,
  filterValue,
  onFilterChange,
  filterOptions,
  reviews,
  renderStars,
  searchPlaceholder = 'Search based on business name, description',
  emptyStateText = 'No reviews found.',
  className,
  isLoading = false,
}: ReviewsDashboardProps) {
  return (
    <div className={[styles.dashboard, className].filter(Boolean).join(' ')}>
      <div className={styles.summaryGrid}>
        <section className={styles.summaryCard}>
          <div className={styles.summaryCardHeader}>Total Reviews</div>

          <div className={styles.summaryCardBody}>
            <div className={styles.summaryValue}>{totalReviewsValue}</div>
            <div className={styles.summarySubtext}>{totalReviewsSubtitle}</div>
          </div>
        </section>

        <section className={styles.summaryCard}>
          <div className={styles.summaryCardHeader}>Average Rating</div>

          <div className={`${styles.summaryCardBody} ${styles.summaryCardBodyCompact}`}>
            <div className={styles.summaryValue}>{formatRatingText(averageRating)}</div>
            <div className={styles.starWrap}>{renderStars(averageRating)}</div>
          </div>
        </section>

        <section className={`${styles.summaryCard} ${styles.breakdownCard}`}>
          <div className={styles.breakdownList}>
            {breakdownRows.map((row, index) => (
              <div key={`${row.label}-${index}`} className={styles.breakdownRow}>
                <span className={styles.breakdownLabel}>{row.label}</span>

                <div className={styles.breakdownTrack} aria-hidden="true">
                  <div
                    className={styles.breakdownFill}
                    style={{ width: `${clampProgress(row.progress)}%` }}
                  />
                </div>

                <span className={styles.breakdownCount}>{row.countLabel ?? row.count}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className={styles.toolbar}>
        <label className={styles.searchField}>
          <i className="bi bi-search" aria-hidden="true" />
          <input
            type="text"
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label="Search reviews"
             disabled={isLoading}
          />
        </label>

        <div className={styles.filterField}>
          <select
            value={filterValue}
            onChange={(event) => onFilterChange(event.target.value)}
            aria-label="Filter reviews"
             disabled={isLoading}
          >
            {filterOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <i className="bi bi-chevron-down" aria-hidden="true" />
        </div>
      </div>

      <div className={styles.reviewList}>
             {isLoading ? (
          <div className={styles.loadingCard}>
            <div className={styles.spinner} />
            <span>Searching...</span>
          </div>
        ) : reviews.length ? (
          reviews.map((review) => (
            <ReviewFeedCard key={review.id} item={review} renderStars={renderStars} />
          ))
        ) : (
          <div className={styles.emptyCard}>{emptyStateText}</div>
        )}
      </div>
    </div>
  );
}
