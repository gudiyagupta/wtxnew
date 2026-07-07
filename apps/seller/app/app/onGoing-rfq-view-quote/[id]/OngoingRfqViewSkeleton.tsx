'use client';

import React from 'react';

const shimmer: React.CSSProperties = {
  background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
  backgroundSize: '200% 100%',
  animation: 'ongoingRfqViewShimmer 1.4s ease-in-out infinite',
  borderRadius: '6px',
};

const block = (w: string, h: string, extra?: React.CSSProperties): React.CSSProperties => ({
  ...shimmer,
  width: w,
  height: h,
  ...extra,
});

const card = (children: React.ReactNode, mb = '20px'): React.ReactElement => (
  <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '24px', marginBottom: mb }}>
    {children}
  </div>
);

export const OngoingRfqViewSkeleton: React.FC = () => (
  <section className="">
    <style>{`
      @keyframes ongoingRfqViewShimmer {
        0%   { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
    `}</style>
    <div className="container">
      <div className="row">
        <div className="col-12 col-md-12 col-lg-12">
          <div className="mt-3 rfq_card">

            {/* PageHeader skeleton */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={block('32px', '32px', { borderRadius: '50%', flexShrink: 0 })} />
                <div style={block('220px', '28px')} />
                <div style={{ display: 'flex', gap: 8, marginLeft: 12 }}>
                  <div style={block('68px', '24px', { borderRadius: '12px' })} />
                  <div style={block('80px', '24px', { borderRadius: '12px' })} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <div style={block('100px', '36px', { borderRadius: '8px' })} />
                <div style={block('120px', '36px', { borderRadius: '8px' })} />
              </div>
            </div>

            {/* RFQDetailsCard skeleton */}
            {card(
              <>
                <div style={block('160px', '20px', { marginBottom: 20 })} />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 16 }}>
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i}>
                      <div style={block('90px', '13px', { marginBottom: 8 })} />
                      <div style={block('140px', '17px')} />
                    </div>
                  ))}
                </div>
                <div style={block('100%', '1px', { background: '#e5e7eb', marginBottom: 16 })} />
                <div style={block('100%', '60px', { borderRadius: '8px' })} />
              </>
            )}

            {/* QuoteDetailsCard skeleton */}
            {card(
              <>
                <div style={block('180px', '20px', { marginBottom: 20 })} />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 16 }}>
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i}>
                      <div style={block('100px', '13px', { marginBottom: 8 })} />
                      <div style={block('160px', '17px')} />
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                  <div style={block('80px', '80px', { borderRadius: '8px', flexShrink: 0 })} />
                  <div style={{ flex: 1 }}>
                    <div style={block('60%', '17px', { marginBottom: 10 })} />
                    <div style={block('40%', '14px', { marginBottom: 8 })} />
                    <div style={block('50%', '14px')} />
                  </div>
                </div>
              </>
            )}

            {/* TransportDetailsCard skeleton */}
            {card(
              <>
                <div style={block('200px', '20px', { marginBottom: 20 })} />
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 16 }}>
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i}>
                      <div style={block('90px', '13px', { marginBottom: 8 })} />
                      <div style={block('130px', '17px')} />
                    </div>
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i}>
                      <div style={block('70px', '13px', { marginBottom: 8 })} />
                      <div style={block('100%', '34px', { borderRadius: '6px' })} />
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* AdditionalNotesSummaryCard skeleton */}
            {card(
              <>
                <div style={block('160px', '20px', { marginBottom: 20 })} />
                <div style={block('100%', '70px', { borderRadius: '8px', marginBottom: 12 })} />
                <div style={block('40%', '14px')} />
              </>,
              '24px'
            )}

            {/* Action buttons skeleton */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingBottom: 24 }}>
              <div style={block('120px', '40px', { borderRadius: '8px' })} />
              <div style={block('140px', '40px', { borderRadius: '8px' })} />
            </div>

          </div>
        </div>
      </div>
    </div>
  </section>
);

export default OngoingRfqViewSkeleton;
