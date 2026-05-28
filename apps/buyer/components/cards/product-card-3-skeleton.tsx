'use client';

import React from 'react';

/**
 * Skeleton placeholder for ProductCard3.
 * Soft shimmer, low contrast, 1.8s horizontal drift animation.
 * Uses the global .skeleton-bone class from styles/index.css.
 */
const ProductCard3Skeleton = () => {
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
