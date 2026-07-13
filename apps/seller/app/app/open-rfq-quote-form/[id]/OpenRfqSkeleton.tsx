import React from 'react';
import { SkeletonBone } from '@wtx/shared/ui';

const cardStyle: React.CSSProperties = {
  background: '#fff',
  border: '1px solid #e5e7eb',
  borderRadius: '12px',
  padding: '24px',
  marginBottom: '20px',
};

export const OpenRfqSkeleton: React.FC = () => (
  <section className="mt-12">
    <div className="container">
      <div className="row">
        <div className="col-12 col-md-12 col-lg-12">
          <div className="mt-3 rfq_card">

            {/* Page header skeleton */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
              <SkeletonBone circle width={32} style={{ flexShrink: 0 }} />
              <SkeletonBone width={240} height={28} />
              <div style={{ display: 'flex', gap: 8, marginLeft: 16 }}>
                <SkeletonBone width={68} height={24} radius={12} />
                <SkeletonBone width={80} height={24} radius={12} />
              </div>
            </div>

            {/* RFQ details card skeleton */}
            <div style={cardStyle}>
              <SkeletonBone width={180} height={20} style={{ marginBottom: 20 }} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i}>
                    <SkeletonBone width={90} height={13} style={{ marginBottom: 8 }} />
                    <SkeletonBone width={140} height={17} />
                  </div>
                ))}
              </div>
            </div>

            {/* Quotation form card skeleton */}
            <div style={cardStyle}>
              <SkeletonBone width={200} height={20} style={{ marginBottom: 20 }} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i}>
                    <SkeletonBone width={120} height={13} style={{ marginBottom: 8 }} />
                    <SkeletonBone width="100%" height={40} />
                  </div>
                ))}
              </div>
            </div>

            {/* Address card skeleton */}
            <div style={cardStyle}>
              <SkeletonBone width={180} height={20} style={{ marginBottom: 20 }} />
              <SkeletonBone width="100%" height={40} style={{ marginBottom: 12 }} />
              <SkeletonBone width="60%" height={17} />
            </div>

            {/* Package dimensions skeleton */}
            <div style={cardStyle}>
              <SkeletonBone width={200} height={20} style={{ marginBottom: 20 }} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i}>
                    <SkeletonBone width={80} height={13} style={{ marginBottom: 8 }} />
                    <SkeletonBone width="100%" height={40} />
                  </div>
                ))}
              </div>
            </div>

            {/* Tracker requirement skeleton */}
            <div style={cardStyle}>
              <SkeletonBone width={220} height={20} style={{ marginBottom: 20 }} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i}>
                    <SkeletonBone width={100} height={13} style={{ marginBottom: 8 }} />
                    <SkeletonBone width="100%" height={40} />
                  </div>
                ))}
              </div>
            </div>

            {/* Additional notes skeleton */}
            <div style={{ ...cardStyle, marginBottom: '24px' }}>
              <SkeletonBone width={160} height={20} style={{ marginBottom: 20 }} />
              <SkeletonBone width="100%" height={80} />
            </div>

            {/* Submit buttons skeleton */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingBottom: 24 }}>
              <SkeletonBone width={100} height={40} />
              <SkeletonBone width={130} height={40} />
            </div>

          </div>
        </div>
      </div>
    </div>
  </section>
);

export default OpenRfqSkeleton;
