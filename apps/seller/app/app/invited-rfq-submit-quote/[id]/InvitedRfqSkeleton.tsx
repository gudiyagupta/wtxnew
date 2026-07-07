import React from 'react';

const shimmer: React.CSSProperties = {
  background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
  backgroundSize: '200% 100%',
  animation: 'invitedRfqSkeletonShimmer 1.4s ease-in-out infinite',
  borderRadius: '6px',
};

const block = (w: string, h: string, extra?: React.CSSProperties): React.CSSProperties => ({
  ...shimmer,
  width: w,
  height: h,
  ...extra,
});

export const InvitedRfqSkeleton: React.FC = () => (
  <section className="mt-12">
    <style>{`
      @keyframes invitedRfqSkeletonShimmer {
        0%   { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
    `}</style>
    <div className="container">
      <div className="row">
        <div className="col-12 col-md-12 col-lg-12">
          <div className="mt-3 rfq_card">

            {/* Page header skeleton */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
              <div style={block('32px', '32px', { borderRadius: '50%', flexShrink: 0 })} />
              <div style={block('240px', '28px')} />
              <div style={{ display: 'flex', gap: 8, marginLeft: 16 }}>
                <div style={block('68px', '24px', { borderRadius: '12px' })} />
                <div style={block('88px', '24px', { borderRadius: '12px' })} />
              </div>
            </div>

            {/* RFQ details card skeleton */}
            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '24px', marginBottom: '20px' }}>
              <div style={block('180px', '20px', { marginBottom: 20 })} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i}>
                    <div style={block('90px', '13px', { marginBottom: 8 })} />
                    <div style={block('140px', '17px')} />
                  </div>
                ))}
              </div>
            </div>

            {/* Quotation form card skeleton */}
            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '24px', marginBottom: '20px' }}>
              <div style={block('200px', '20px', { marginBottom: 20 })} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i}>
                    <div style={block('120px', '13px', { marginBottom: 8 })} />
                    <div style={block('100%', '40px', { borderRadius: '8px' })} />
                  </div>
                ))}
              </div>
            </div>

            {/* Address card skeleton */}
            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '24px', marginBottom: '20px' }}>
              <div style={block('180px', '20px', { marginBottom: 20 })} />
              <div style={block('100%', '40px', { borderRadius: '8px', marginBottom: 12 })} />
              <div style={block('60%', '17px')} />
            </div>

            {/* Package dimensions skeleton */}
            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '24px', marginBottom: '20px' }}>
              <div style={block('200px', '20px', { marginBottom: 20 })} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i}>
                    <div style={block('80px', '13px', { marginBottom: 8 })} />
                    <div style={block('100%', '40px', { borderRadius: '8px' })} />
                  </div>
                ))}
              </div>
            </div>

            {/* Tracker requirement skeleton */}
            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '24px', marginBottom: '20px' }}>
              <div style={block('220px', '20px', { marginBottom: 20 })} />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i}>
                    <div style={block('100px', '13px', { marginBottom: 8 })} />
                    <div style={block('100%', '40px', { borderRadius: '8px' })} />
                  </div>
                ))}
              </div>
            </div>

            {/* Additional notes skeleton */}
            <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '24px', marginBottom: '24px' }}>
              <div style={block('160px', '20px', { marginBottom: 20 })} />
              <div style={block('100%', '80px', { borderRadius: '8px' })} />
            </div>

            {/* Submit buttons skeleton */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingBottom: 24 }}>
              <div style={block('100px', '40px', { borderRadius: '8px' })} />
              <div style={block('130px', '40px', { borderRadius: '8px' })} />
            </div>

          </div>
        </div>
      </div>
    </div>
  </section>
);

export default InvitedRfqSkeleton;
