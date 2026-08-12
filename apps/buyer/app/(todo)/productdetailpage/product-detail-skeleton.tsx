'use client';

import {
  ContentCard,
  DetailCardSkeleton,
  PageHeaderSkeleton,
  SkeletonBone,
} from '@wtx/shared/ui';
import styles from './productdetailpage.module.css';

/** Breadcrumb pill widths: Home / Secondary Markets / Product. */
const BREADCRUMB_WIDTHS = [48, 132, 120];

/**
 * Loading placeholder for the secondary-market product detail page.
 *
 * Reuses productdetailpage.module.css so the bones sit on the real grid (the
 * 1fr/390px page layout, the 250px NFT column, the 350px content row) and the
 * shared SkeletonBone so the shimmer is identical to the other skeletons.
 *
 * Shaped to the standard (non-livestock) layout: while this is on screen the
 * product query hasn't resolved, so `isLivestockProduct` isn't known yet.
 */
export default function ProductDetailSkeleton() {
  return (
    <div
      className={`container-fluid mt-14 ${styles.productDetailContainer}`}
      aria-busy="true"
      aria-label="Loading product details"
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

      {/* Page header: title, category/subcategory badges, Download as PDF */}
      <PageHeaderSkeleton showBack={false} badges={2} actions={[164]} />

      <div className={styles.pageLayout}>
        <div className={styles.leftColumn}>
          {/* NFT card + image gallery */}
          <div className={styles.contentGrid}>
            <div className={styles.nftSection}>
              <SkeletonBone width="100%" height={350} radius={14} />
            </div>

            <div className={styles.skeletonGallery}>
              {[0, 1, 2, 3, 4].map((i) => (
                <SkeletonBone
                  key={i}
                  className={styles.skeletonGalleryItem}
                  width="100%"
                  height="100%"
                  radius={8}
                />
              ))}
            </div>
          </div>

          <div className="mt-4">
            <div className={styles.detailsSection}>
              {/* Description */}
              <div className={styles.descriptionSection}>
                <div className={styles.skeletonLines}>
                  <SkeletonBone width="100%" height={14} />
                  <SkeletonBone width="96%" height={14} />
                  <SkeletonBone width="58%" height={14} />
                  <SkeletonBone width={84} height={14} />
                </div>
              </div>

              {/* RFQ details card */}
              <DetailCardSkeleton rows={8} showAddresses />

              {/* Transport details card */}
              <div className="mt-4">
                <DetailCardSkeleton rows={4} showAddresses />
              </div>

              {/* Additional notes by seller */}
              <div className="mt-4">
                <DetailCardSkeleton rows={3} showAddresses={false} />
              </div>
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        <aside className={styles.rightSidebar}>
          <div className={styles.rightSidebarSticky}>
            {/* Purchase card */}
            <div className={styles.purchaseCard}>
              <SkeletonBone width="65%" height={60} radius={10} />
              <SkeletonBone width={168} height={16} />

              <div className={styles.detailsGrid}>
                {[0, 1].map((i) => (
                  <div key={i} className={styles.detailItem}>
                    <SkeletonBone width="80%" height={14} />
                    <SkeletonBone width="55%" height={16} />
                  </div>
                ))}
              </div>

              <SkeletonBone width="100%" height={60} radius={12} />
            </div>

            {/* How it works */}
            <div className={styles.howItWorksSection}>
              <ContentCard title="How it works?">
                <div className={styles.skeletonSteps}>
                  {[0, 1, 2].map((i) => (
                    <div key={i} className={styles.skeletonStep}>
                      <SkeletonBone width="58%" height={15} />
                      <SkeletonBone width="100%" height={13} />
                      <SkeletonBone width="82%" height={13} />
                    </div>
                  ))}
                </div>
              </ContentCard>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
