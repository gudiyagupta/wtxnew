'use client';

import React from 'react';
import { SkeletonBone } from '@wtx/shared/ui';

const card = (children: React.ReactNode, mb = '24px'): React.ReactElement => (
  <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '24px', marginBottom: mb }}>
    {children}
  </div>
);

export const ActiveOrderDetailSkeleton: React.FC = () => (
  <div style={{ width: '100%', minHeight: 'calc(100vh - 140px)', padding: '20px', background: '#ffffff' }}>

    <div style={{ margin: '0 auto', maxWidth: '1400px', display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* PageHeader skeleton */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
          <SkeletonBone width={36} height={36} style={{ flexShrink: 0 }} />
          <SkeletonBone width={220} height={28} />
          <div style={{ display: 'flex', gap: '8px', marginLeft: '8px' }}>
            <SkeletonBone width={64} height={28} radius={20} />
            <SkeletonBone width={80} height={28} radius={20} />
            <SkeletonBone width={72} height={28} radius={20} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <SkeletonBone width={36} height={36} />
          <SkeletonBone width={36} height={36} />
          <SkeletonBone width={100} height={36} />
          <SkeletonBone width={90} height={36} />
        </div>
      </div>

      {/* ShipmentTrackingCard skeleton */}
      {card(
        <>
          {/* Card header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <SkeletonBone width={80} height={80} style={{ flexShrink: 0 }} />
              <div>
                <SkeletonBone width={180} height={20} style={{ marginBottom: '8px' }} />
                <SkeletonBone width={120} height={15} style={{ marginBottom: '6px' }} />
                <SkeletonBone width={100} height={15} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <SkeletonBone width={110} height={36} />
              <SkeletonBone width={130} height={36} />
            </div>
          </div>

          {/* Status stepper */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0', marginBottom: '24px', overflowX: 'auto', paddingBottom: '4px' }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <React.Fragment key={i}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', minWidth: '80px' }}>
                  <SkeletonBone circle width={28} style={{ flexShrink: 0 }} />
                  <SkeletonBone width={60} height={12} />
                </div>
                {i < 5 && (
                  <div style={{ flex: 1, height: '2px', background: '#f0f0f0', minWidth: '20px', marginBottom: '20px' }} />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Transport info row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i}>
                <SkeletonBone width={90} height={13} style={{ marginBottom: '8px' }} />
                <SkeletonBone width={140} height={17} />
              </div>
            ))}
          </div>
        </>
      )}

      {/* RFQDetailsCard skeleton */}
      {card(
        <>
          {/* Section title + view profile button */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <SkeletonBone width={160} height={20} />
            <SkeletonBone width={100} height={32} />
          </div>

          {/* Fields grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' }}>
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i}>
                <SkeletonBone width={90} height={13} style={{ marginBottom: '8px' }} />
                <SkeletonBone width={140} height={17} />
              </div>
            ))}
          </div>

          {/* Divider */}
          <div style={{ height: '1px', background: '#e5e7eb', marginBottom: '16px' }} />

          {/* Buyer info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <SkeletonBone circle width={48} style={{ flexShrink: 0 }} />
            <div>
              <SkeletonBone width={140} height={16} style={{ marginBottom: '8px' }} />
              <SkeletonBone width={200} height={13} />
            </div>
          </div>
        </>
      )}

      {/* OrderOverview skeleton */}
      {card(
        <>
          <SkeletonBone width={180} height={20} style={{ marginBottom: '20px' }} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '16px' }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
                <SkeletonBone width={120} height={15} />
                <SkeletonBone width={80} height={15} />
              </div>
            ))}
          </div>
          <div style={{ height: '1px', background: '#e5e7eb', marginBottom: '16px' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <SkeletonBone width={100} height={18} />
            <SkeletonBone width={100} height={20} />
          </div>
        </>
      )}

      {/* TransportDetailsCard skeleton */}
      {card(
        <>
          <SkeletonBone width={200} height={20} style={{ marginBottom: '20px' }} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '16px' }}>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i}>
                <SkeletonBone width={90} height={13} style={{ marginBottom: '8px' }} />
                <SkeletonBone width={130} height={17} />
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '12px' }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i}>
                <SkeletonBone width={70} height={13} style={{ marginBottom: '8px' }} />
                <SkeletonBone width="100%" height={34} radius={6} />
              </div>
            ))}
          </div>
        </>
      )}

      {/* AdditionalNotesSummaryCard skeleton */}
      {card(
        <>
          <SkeletonBone width={160} height={20} style={{ marginBottom: '20px' }} />
          <SkeletonBone width="100%" height={70} style={{ marginBottom: '12px' }} />
          <SkeletonBone width="40%" height={14} />
        </>,
        '0'
      )}

    </div>
  </div>
);

export default ActiveOrderDetailSkeleton;
