'use client';

import React from 'react';
import { SkeletonBone } from '@wtx/shared/ui';

const card = (children: React.ReactNode, mb = '20px'): React.ReactElement => (
  <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '24px', marginBottom: mb }}>
    {children}
  </div>
);

export const OngoingRfqViewSkeleton: React.FC = () => (
  <section className="">
    <div className="container">
      <div className="row">
        <div className="col-12 col-md-12 col-lg-12">
          <div className="mt-3 rfq_card">

            {/* PageHeader skeleton */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <SkeletonBone circle width={32} style={{ flexShrink: 0 }} />
                <SkeletonBone width={220} height={28} />
                <div style={{ display: 'flex', gap: 8, marginLeft: 12 }}>
                  <SkeletonBone width={68} height={24} radius={12} />
                  <SkeletonBone width={80} height={24} radius={12} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <SkeletonBone width={100} height={36} />
                <SkeletonBone width={120} height={36} />
              </div>
            </div>

            {/* RFQDetailsCard skeleton */}
            {card(
              <>
                <SkeletonBone width={160} height={20} style={{ marginBottom: 20 }} />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 16 }}>
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i}>
                      <SkeletonBone width={90} height={13} style={{ marginBottom: 8 }} />
                      <SkeletonBone width={140} height={17} />
                    </div>
                  ))}
                </div>
                <div style={{ width: '100%', height: 1, background: '#e5e7eb', marginBottom: 16 }} />
                <SkeletonBone width="100%" height={60} />
              </>
            )}

            {/* QuoteDetailsCard skeleton */}
            {card(
              <>
                <SkeletonBone width={180} height={20} style={{ marginBottom: 20 }} />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 16 }}>
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i}>
                      <SkeletonBone width={100} height={13} style={{ marginBottom: 8 }} />
                      <SkeletonBone width={160} height={17} />
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                  <SkeletonBone width={80} height={80} style={{ flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <SkeletonBone width="60%" height={17} style={{ marginBottom: 10 }} />
                    <SkeletonBone width="40%" height={14} style={{ marginBottom: 8 }} />
                    <SkeletonBone width="50%" height={14} />
                  </div>
                </div>
              </>
            )}

            {/* TransportDetailsCard skeleton */}
            {card(
              <>
                <SkeletonBone width={200} height={20} style={{ marginBottom: 20 }} />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 16 }}>
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i}>
                      <SkeletonBone width={90} height={13} style={{ marginBottom: 8 }} />
                      <SkeletonBone width={130} height={17} />
                    </div>
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i}>
                      <SkeletonBone width={70} height={13} style={{ marginBottom: 8 }} />
                      <SkeletonBone width="100%" height={34} radius={6} />
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* AdditionalNotesSummaryCard skeleton */}
            {card(
              <>
                <SkeletonBone width={160} height={20} style={{ marginBottom: 20 }} />
                <SkeletonBone width="100%" height={70} style={{ marginBottom: 12 }} />
                <SkeletonBone width="40%" height={14} />
              </>,
              '24px'
            )}

            {/* Action buttons skeleton */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingBottom: 24 }}>
              <SkeletonBone width={120} height={40} />
              <SkeletonBone width={140} height={40} />
            </div>

          </div>
        </div>
      </div>
    </div>
  </section>
);

export default OngoingRfqViewSkeleton;
