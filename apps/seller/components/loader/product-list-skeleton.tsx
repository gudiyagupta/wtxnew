'use client';

import React from 'react';

/**
 * Skeleton rows for the seller product grid table (apps/seller/app/app/product/product-list.tsx).
 * Renders inside the existing <tbody>, keeping the real <thead> visible while data loads.
 * Uses the global .skeleton-bone class from styles/index.css.
 */
interface Column {
  key: string;
  width?: string;
}

interface ProductListSkeletonProps {
  columns: Column[];
  rows?: number;
}

export default function ProductListSkeleton({
  columns,
  rows = 8,
}: ProductListSkeletonProps) {
  return (
    <>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <tr key={rowIndex}>
          {columns.map((column) => (
            <td
              key={column.key}
              className="product-grid-cell"
              style={column.width ? { width: column.width } : {}}
            >
              {column.key === 'image' ? (
                <div
                  className="skeleton-bone"
                  style={{ width: 56, height: 56, borderRadius: 8 }}
                />
              ) : column.key === 'action' ? (
                <div
                  className="skeleton-bone"
                  style={{ width: 18, height: 18, borderRadius: 4 }}
                />
              ) : column.key === 'productStatus' ? (
                <div
                  className="skeleton-bone"
                  style={{ width: 64, height: 20, borderRadius: 20 }}
                />
              ) : (
                <div
                  className="skeleton-bone"
                  style={{ width: '80%', height: 14, borderRadius: 6 }}
                />
              )}
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
