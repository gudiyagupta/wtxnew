'use client';

import React from 'react';

/**
 * Soft shimmer skeleton for the product detail page.
 * Characteristics: low contrast, subtle opacity, horizontal drift animation (1.8s).
 * Uses the global .skeleton-bone class from styles/index.css.
 */
interface ProductDetailLoaderProps {
  productId?: string;
}

export default function ProductDetailLoader({ productId }: ProductDetailLoaderProps = {}) {
  return (
    <div className="container max-width-none mt-16 mt-md-15 px-10">
      {/* Page title */}
      <div
        className="d-flex flex-wrap align-items-center gap-3 mb-5 pb-3"
        style={{ borderBottom: '1px solid #e1e3e6' }}
      >
        <Bone width="60%" height={32} radius={8} />
      </div>

      <div className="row g-4">
        {/* Left column — product info */}
        <div className="col-lg-7 col-md-6 order-lg-1">
          {/* Category badges */}
          <div className="d-flex flex-wrap gap-2 mb-3">
            <Bone width={120} height={28} radius={20} />
            <Bone width={140} height={28} radius={20} />
          </div>

          {/* Product info card */}
          <Bone width="100%" height={150} radius={16} mb={16} />

          {/* Quotation card */}
          <Bone width="100%" height={200} radius={16} mb={16} />

          {/* Harvest timer placeholder */}
          <Bone width="60%" height={48} radius={8} mb={24} />

          {/* Product details card */}
          <div
            style={{
              border: '1px solid #e1e3e6',
              borderRadius: 12,
              padding: 20,
              marginBottom: 24,
            }}
          >
            <Bone width={180} height={22} radius={6} mb={16} />
            <Bone width="90%" height={14} radius={6} mb={8} />
            <Bone width="80%" height={14} radius={6} mb={8} />
            <Bone width="85%" height={14} radius={6} mb={16} />
            <Bone width="100%" height={120} radius={8} />
          </div>

          {/* Farm & Seller info card */}
          <div
            style={{
              border: '1px solid #e1e3e6',
              borderRadius: 12,
              padding: 20,
              marginBottom: 24,
            }}
          >
            <Bone width={200} height={20} radius={6} mb={20} />
            <Bone width="60%" height={14} radius={6} mb={8} />
            <Bone width="85%" height={12} radius={6} mb={8} />
            <Bone width="70%" height={12} radius={6} mb={20} />
            <div style={{ height: 1, background: '#f0f0f0', marginBottom: 20 }} />
            <Bone width="55%" height={14} radius={6} mb={8} />
            <Bone width="80%" height={12} radius={6} mb={8} />
            <Bone width="65%" height={12} radius={6} />
          </div>

          {/* Reviews section */}
          <div style={{ marginBottom: 24 }}>
            <Bone width={220} height={20} radius={6} mb={16} />
            <div className="d-flex gap-2 mb-4">
              <Bone width={60} height={28} radius={20} />
              <Bone width={120} height={28} radius={20} />
              <Bone width={90} height={28} radius={20} />
              <Bone width={90} height={28} radius={20} />
            </div>
            <Bone width="100%" height={140} radius={12} />
          </div>
        </div>

        {/* Right column — image gallery */}
        <div className="col-lg-5 col-md-6 order-lg-2">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 12,
            }}
          >
            <div
              style={{
                gridColumn: 'span 2',
                ...(productId ? ({ viewTransitionName: 'product-hero' } as React.CSSProperties) : {}),
              }}
            >
              <Bone width="100%" height={0} radius={16} style={{ aspectRatio: '4 / 3' }} />
            </div>
            <Bone width="100%" height={0} radius={12} style={{ aspectRatio: '1' }} />
            <Bone width="100%" height={0} radius={12} style={{ aspectRatio: '1' }} />
            <Bone width="100%" height={0} radius={12} style={{ aspectRatio: '1' }} />
            <Bone width="100%" height={0} radius={12} style={{ aspectRatio: '1' }} />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Bone component ─── */

interface BoneProps {
  width: number | string;
  height: number | string;
  radius?: number;
  mb?: number;
  style?: React.CSSProperties;
}

function Bone({ width, height, radius = 6, mb, style }: BoneProps) {
  return (
    <div
      className="skeleton-bone"
      style={{
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? (height === 0 ? undefined : `${height}px`) : height,
        borderRadius: radius,
        marginBottom: mb,
        ...style,
      }}
    />
  );
}
