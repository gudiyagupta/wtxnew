'use client';

import React from 'react';

/**
 * Soft shimmer skeleton for the seller product detail page.
 * Mirrors the buyer PDP skeleton treatment (see apps/buyer/components/loader/product-detail-loader.tsx).
 * Uses the global .skeleton-bone class from styles/index.css.
 */
export default function ProductDetailLoader() {
  return (
    <>
      <div className="product-detail-header-container pt-4">
        <div className="product-detail-header d-flex align-items-center justify-content-between">
          <div className="d-flex align-items-center gap-3">
            <Bone width={24} height={24} radius={6} />
            <Bone width={180} height={28} radius={8} />
          </div>
        </div>
      </div>

      <div className="product-detail-body px-5 pb-5">
        {/* Summary card */}
        <div className="product-summary-card mt-4">
          <div className="d-flex flex-column flex-lg-row align-items-center gap-4">
            <div className="product-summary-image-wrapper">
              <Bone width="100%" height={0} radius={12} style={{ aspectRatio: '4 / 3', display: 'block' }} />
            </div>
            <div className="flex-grow-1" style={{ width: '100%' }}>
              <Bone width="45%" height={26} radius={6} mb={16} />
              <Bone width="30%" height={18} radius={6} mb={16} />
              <Bone width="60%" height={14} radius={6} mb={8} />
              <Bone width="50%" height={14} radius={6} />
            </div>
            <div className="summary-card-actions d-flex flex-column align-items-end gap-2">
              <Bone width={170} height={41} radius={10} />
            </div>
          </div>
        </div>

        {/* Tabs + details card */}
        <div className="card-details product_details mt-4">
          <div className="details-tab-wrapper">
            <div className="d-flex gap-4 mt-1 pb-3">
              <Bone width={140} height={20} radius={6} />
              <Bone width={140} height={20} radius={6} />
            </div>
          </div>

          <div className="details-content">
            <div className="description-block mt-4">
              <Bone width={200} height={20} radius={6} mb={12} />
              <Bone width="90%" height={14} radius={6} mb={8} />
              <Bone width="75%" height={14} radius={6} />
            </div>

            <div className="details-table mt-4">
              <div className="details-table-header">
                <Bone width={180} height={20} radius={6} />
              </div>
              <div className="details-table-columns mt-3 d-flex flex-wrap gap-4">
                <div className="details-column" style={{ flex: 1, minWidth: 260 }}>
                  <Bone width={160} height={16} radius={6} mb={12} />
                  <Bone width="100%" height={14} radius={6} mb={8} />
                  <Bone width="85%" height={14} radius={6} mb={8} />
                  <Bone width="70%" height={14} radius={6} />
                </div>
                <div className="details-column" style={{ flex: 1, minWidth: 260 }}>
                  <Bone width={200} height={16} radius={6} mb={12} />
                  <Bone width="100%" height={14} radius={6} mb={8} />
                  <Bone width="80%" height={14} radius={6} />
                </div>
              </div>
            </div>

            <div className="reviews-panel mt-4">
              <Bone width={100} height={20} radius={6} mb={12} />
              <Bone width="60%" height={14} radius={6} mb={8} />
              <Bone width={140} height={16} radius={6} />
            </div>
          </div>
        </div>
      </div>
    </>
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
