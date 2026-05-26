'use client';

import { Skeleton, configureBoneyard } from 'boneyard-js/react';

// Configure boneyard globally for soft shimmer style:
// - 1.8s shimmer duration
// - Subtle shimmer highlight color
// - 110° angle for elegant horizontal drift
configureBoneyard({
  speed: '1.8s',
  shimmerColor: 'rgba(0, 0, 0, 0.06)',
  darkShimmerColor: 'rgba(255, 255, 255, 0.06)',
  shimmerAngle: 110,
});

/**
 * Skeleton placeholder for ProductCard3.
 * Uses boneyard-js with soft shimmer style:
 * - Low contrast bone color
 * - 1.8s shimmer duration
 * - Subtle horizontal drift animation
 */
const ProductCard3Skeleton = () => {
  return (
    <Skeleton
      name="product-card-3"
      loading={true}
      animate="shimmer"
      color="rgba(0, 0, 0, 0.04)"
      darkColor="rgba(255, 255, 255, 0.04)"
      fallback={<ProductCard3SkeletonFallback />}
    >
      {/* Empty — skeleton shows bones while loading */}
      <div />
    </Skeleton>
  );
};

/**
 * Manual fallback skeleton matching ProductCard3 layout.
 * Shown if boneyard bones haven't been generated yet.
 */
const ProductCard3SkeletonFallback = () => {
  return (
    <div
      className="card h-100"
      style={{
        border: '1px solid #DFDFDF',
        padding: 0,
        borderRadius: '20px',
        overflow: 'hidden',
      }}
    >
      {/* Image area */}
      <div
        className="skeleton-bone"
        style={{
          width: '100%',
          aspectRatio: '4 / 3',
          borderRadius: '20px 20px 0 0',
        }}
      />

      {/* Content area */}
      <div style={{ padding: '14px 16px 16px' }}>
        {/* Title */}
        <div
          className="skeleton-bone"
          style={{ width: '80%', height: 16, borderRadius: 6, marginBottom: 8 }}
        />
        {/* Subtitle */}
        <div
          className="skeleton-bone"
          style={{ width: '55%', height: 12, borderRadius: 6, marginBottom: 14 }}
        />

        {/* Divider */}
        <div
          style={{
            height: 1,
            background: '#f0f0f0',
            marginBottom: 14,
          }}
        />

        {/* Price row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div
              className="skeleton-bone"
              style={{ width: 90, height: 16, borderRadius: 6, marginBottom: 6 }}
            />
            <div
              className="skeleton-bone"
              style={{ width: 110, height: 12, borderRadius: 6 }}
            />
          </div>
          {/* Flag placeholder */}
          <div
            className="skeleton-bone"
            style={{ width: 34, height: 34, borderRadius: '50%' }}
          />
        </div>
      </div>
    </div>
  );
};

export default ProductCard3Skeleton;
