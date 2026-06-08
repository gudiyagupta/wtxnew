'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { skeletonShimmerDuration } from 'apps/buyer/utils/motionVariants';

const shimmerVariants = {
  animate: {
    backgroundPosition: ['200% 0', '-200% 0'],
    transition: {
      duration: skeletonShimmerDuration,
      repeat: Infinity,
      ease: 'linear' as const,
    },
  },
};

const shimmerStyle: React.CSSProperties = {
  background: 'linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 37%, #f0f0f0 63%)',
  backgroundSize: '400% 100%',
  borderRadius: '6px',
};

const Shimmer = ({ width = '100%', height = 16, style = {} }: { width?: string | number; height?: number; style?: React.CSSProperties }) => (
  <motion.div
    variants={shimmerVariants}
    animate="animate"
    style={{ width, height, ...shimmerStyle, ...style }}
  />
);

export const SkeletonCard = () => (
  <div
    style={{
      borderRadius: '12px',
      overflow: 'hidden',
      border: '1px solid #f0f0f0',
      backgroundColor: '#fff',
      padding: 0,
    }}
  >
    {/* Image area */}
    <Shimmer width="100%" height={180} style={{ borderRadius: 0 }} />

    {/* Content */}
    <div style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <Shimmer width="75%" height={14} />
      <Shimmer width="50%" height={12} />
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <Shimmer width="30%" height={20} />
        <Shimmer width="20%" height={12} />
      </div>
      <Shimmer width="40%" height={11} />
    </div>
  </div>
);

export const SkeletonGrid = ({ count = 12 }: { count?: number }) => (
  <div className="search-results-grid">
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonCard key={i} />
    ))}
  </div>
);

export const SkeletonVendorCard = () => (
  <div
    style={{
      borderRadius: '16px',
      border: '1px solid #f0f0f0',
      backgroundColor: '#fff',
      padding: '20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '14px',
    }}
  >
    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
      <Shimmer width={56} height={56} style={{ borderRadius: '50%' }} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <Shimmer width="55%" height={16} />
        <Shimmer width="35%" height={12} />
      </div>
    </div>
    <div style={{ display: 'flex', gap: '8px' }}>
      {[1, 2, 3, 4].map((i) => (
        <Shimmer key={i} width={80} height={80} style={{ borderRadius: '8px' }} />
      ))}
    </div>
    <div style={{ display: 'flex', gap: '10px' }}>
      <Shimmer width="48%" height={36} style={{ borderRadius: '8px' }} />
      <Shimmer width="48%" height={36} style={{ borderRadius: '8px' }} />
    </div>
  </div>
);

export const SkeletonVendorList = ({ count = 6 }: { count?: number }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
    {Array.from({ length: count }).map((_, i) => (
      <SkeletonVendorCard key={i} />
    ))}
  </div>
);
