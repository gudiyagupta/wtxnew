import React from 'react';
import { SkeletonBone } from '@wtx/shared/ui';

const card: React.CSSProperties = {
  background: '#ffffff',
  border: '1px solid #e5e7eb',
  borderRadius: 16,
  padding: 24,
};

/**
 * Loading placeholder for the service public/detail view: a back link + hero
 * image, a title/provider row, two content panels and a related-services grid.
 */
export const ServiceDetailSkeleton: React.FC = () => (
  <div
    aria-hidden="true"
    style={{
      maxWidth: 1120,
      margin: '0 auto',
      padding: '16px 24px 40px',
      display: 'flex',
      flexDirection: 'column',
      gap: 20,
    }}
  >
    {/* Back link */}
    <SkeletonBone width={140} height={16} />

    {/* Hero image */}
    <SkeletonBone width="100%" height={280} radius={16} />

    {/* Title + provider row */}
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: '1 1 320px' }}>
        <SkeletonBone width="55%" height={28} />
        <SkeletonBone width="35%" height={16} />
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <SkeletonBone width={120} height={40} radius={8} />
        <SkeletonBone width={44} height={40} radius={8} />
      </div>
    </div>

    {/* Content panels */}
    {[0, 1].map((i) => (
      <div key={i} style={card}>
        <SkeletonBone width={180} height={20} style={{ marginBottom: 16 }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <SkeletonBone width="100%" height={13} />
          <SkeletonBone width="92%" height={13} />
          <SkeletonBone width="80%" height={13} />
        </div>
      </div>
    ))}

    {/* Related services */}
    <SkeletonBone width={200} height={20} />
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
        gap: 16,
      }}
    >
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ ...card, padding: 0, overflow: 'hidden' }}>
          <SkeletonBone width="100%" height={140} radius={0} />
          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <SkeletonBone width="70%" height={16} />
            <SkeletonBone width="90%" height={13} />
          </div>
        </div>
      ))}
    </div>
  </div>
);

export default ServiceDetailSkeleton;
