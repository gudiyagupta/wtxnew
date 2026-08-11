'use client';

import { PageHeaderSkeleton, SkeletonBone } from '@wtx/shared/ui';
import styles from './checkout.module.css';

/** Breadcrumb pill widths: Home / Secondary Markets / Product / Checkout. */
const BREADCRUMB_WIDTHS = [48, 132, 108, 74];

/** Price-breakdown rows: item subtotal + DSR fee. */
const PRICE_ROWS = [
  { label: 104, value: 62 },
  { label: 128, value: 56 },
];

/**
 * Loading placeholder for the checkout page.
 *
 * Reuses checkout.module.css so the bones sit on the real grid (60/38 columns,
 * same padding and dividers) and the shared SkeletonBone so the shimmer is
 * identical to the other skeletons in the app.
 *
 * Shaped to the standard (non-livestock) layout: while this is on screen the
 * product query hasn't resolved, so `isLivestockProduct` isn't known yet.
 */
export default function CheckoutSkeleton() {
  return (
    <div
      className={`container-fluid mt-14 ${styles.checkoutContainer}`}
      aria-busy="true"
      aria-label="Loading checkout"
    >
      {/* Breadcrumb */}
      <div className={styles.skeletonBreadcrumb}>
        {BREADCRUMB_WIDTHS.map((width, i) => (
          <span key={i} className={styles.skeletonCrumb}>
            <SkeletonBone width={width} height={12} radius={4} />
            {i < BREADCRUMB_WIDTHS.length - 1 && (
              <SkeletonBone width={4} circle />
            )}
          </span>
        ))}
      </div>

      {/* Page header: title + category/subcategory badges */}
      <PageHeaderSkeleton showBack={false} badges={2} />

      <div className={styles.checkoutContent}>
        {/* Left column */}
        <div className={styles.leftColumn}>
          <div className={styles.topSection}>
            <div className={styles.nftCardSection}>
              <SkeletonBone width={165} height={222} radius={14} />
            </div>

            <div className={styles.rightInfoSection}>
              <div className={styles.descriptionSection}>
                <div className={styles.skeletonInfoLines}>
                  <SkeletonBone width="100%" height={14} />
                  <SkeletonBone width="94%" height={14} />
                  <SkeletonBone width="62%" height={14} />
                  <SkeletonBone width={84} height={14} />
                </div>
              </div>

              <div className={styles.timeInfoSection}>
                {[0, 1].map((i) => (
                  <span key={i} className={styles.timeInfoText}>
                    <SkeletonBone width={148} height={16} />
                    <SkeletonBone width={92} height={16} />
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Price breakdown */}
          <div className={styles.bottomSection}>
            <div className={styles.priceBreakdownSection}>
              <div className={styles.sectionTitle}>
                <SkeletonBone width={168} height={20} />
              </div>

              <div className={styles.priceList}>
                {PRICE_ROWS.map((row, i) => (
                  <div key={i} className={styles.priceItem}>
                    <SkeletonBone width={row.label} height={15} />
                    <SkeletonBone width={row.value} height={15} />
                  </div>
                ))}
              </div>

              <hr className={styles.sectionDivider} />

              <div className={styles.subTotalRow}>
                <SkeletonBone width={82} height={15} />
                <SkeletonBone width={96} height={15} />
              </div>
              <div className={styles.totalRow}>
                <SkeletonBone width={56} height={16} />
                <SkeletonBone width={104} height={22} />
              </div>
            </div>
          </div>
        </div>

        {/* Right column: payment mode panel */}
        <div className={styles.rightColumn}>
          <div className={styles.skeletonPaymentPanel}>
            <SkeletonBone width={186} height={19} />

            <div
              className={styles.skeletonPaymentOptions}
              style={{ marginTop: 16 }}
            >
              {[0, 1].map((i) => (
                <span key={i} className={styles.skeletonPaymentOption}>
                  <SkeletonBone width={18} circle />
                  <SkeletonBone width={20} height={20} radius={4} />
                  <SkeletonBone width="55%" height={14} />
                </span>
              ))}
            </div>

            <hr className={styles.skeletonDivider} />

            <div className={styles.skeletonInfoLines}>
              <SkeletonBone width="100%" height={12} />
              <SkeletonBone width="96%" height={12} />
              <SkeletonBone width="70%" height={12} />
            </div>

            <SkeletonBone
              width="100%"
              height={50}
              radius={10}
              style={{ marginTop: 16 }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
