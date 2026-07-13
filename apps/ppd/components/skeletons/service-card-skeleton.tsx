import React from 'react';
import { SkeletonBone } from '@wtx/shared/ui';

/**
 * Loading placeholder shaped to match ServiceCard: a 200px image block,
 * a body (title row + menu dot + description lines) and a footer
 * (use-case count + id).
 */
export const ServiceCardSkeleton: React.FC = () => (
  <div
    aria-hidden="true"
    style={{
      background: '#ffffff',
      border: '1px solid #e6e6e8',
      borderRadius: 16,
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
    }}
  >
    <SkeletonBone width="100%" height={200} radius={0} />

    <div
      style={{
        padding: '16px 18px 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        flex: '1 1 auto',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <SkeletonBone width="60%" height={18} />
        <SkeletonBone width={20} height={20} radius={4} />
      </div>
      <SkeletonBone width="95%" height={13} />
      <SkeletonBone width="80%" height={13} />
    </div>

    <div
      style={{
        padding: '12px 18px 16px',
        borderTop: '1px solid #eef2f6',
        display: 'flex',
        justifyContent: 'space-between',
        gap: 12,
      }}
    >
      <SkeletonBone width={80} height={13} />
      <SkeletonBone width={110} height={13} />
    </div>
  </div>
);

export interface ServiceCardSkeletonGridProps {
  count?: number;
  className?: string;
}

/** A grid of ServiceCardSkeletons matching the services cardGrid layout. */
export const ServiceCardSkeletonGrid: React.FC<ServiceCardSkeletonGridProps> = ({
  count = 6,
  className,
}) => (
  <div className={className} aria-hidden="true">
    {Array.from({ length: count }).map((_, i) => (
      <ServiceCardSkeleton key={i} />
    ))}
  </div>
);

export default ServiceCardSkeleton;
