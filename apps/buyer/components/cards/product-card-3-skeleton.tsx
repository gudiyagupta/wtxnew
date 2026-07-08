'use client';

import React from 'react';

const ProductCard3Skeleton = () => {
  return (
    <div
      className="card h-100"
      style={{
        border: '1px solid #e5e7eb',
        padding: 0,
        borderRadius: '16px',
        overflow: 'hidden',
        boxShadow: '0 12px 28px rgba(0,0,0,0.06)',
      }}
    >
      {/* Image area — 190px matches actual card */}
      <div
        className="skeleton-bone"
        style={{
          width: '100%',
          height: '190px',
          borderRadius: '16px 16px 0 0',
          position: 'relative',
        }}
      >
        {/* Rating chip placeholder */}
        <div
          className="skeleton-bone"
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            width: 52,
            height: 26,
            borderRadius: 10,
            background: 'rgba(255,255,255,0.55)',
          }}
        />
      </div>

      {/* Content area */}
      <div style={{ padding: '14px 16px 16px' }}>
        {/* Title — two lines */}
        <div
          className="skeleton-bone"
          style={{ width: '82%', height: 15, borderRadius: 6, marginBottom: 6 }}
        />
        <div
          className="skeleton-bone"
          style={{ width: '60%', height: 15, borderRadius: 6, marginBottom: 8 }}
        />
        {/* Subtitle */}
        <div
          className="skeleton-bone"
          style={{ width: '48%', height: 11, borderRadius: 6, marginBottom: 14 }}
        />

        {/* Divider */}
        <div style={{ height: 1, background: '#e5e7eb', marginBottom: 14 }} />

        {/* Price + flag row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <div
              className="skeleton-bone"
              style={{ width: 88, height: 20, borderRadius: 6, marginBottom: 6 }}
            />
            <div
              className="skeleton-bone"
              style={{ width: 116, height: 11, borderRadius: 6 }}
            />
          </div>
          {/* Country flag placeholder */}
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
