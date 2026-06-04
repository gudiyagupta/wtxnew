'use client';

import React from 'react';

const shimmer: React.CSSProperties = {
  background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
  backgroundSize: '200% 100%',
  animation: 'activeOrderDetailShimmer 1.4s ease-in-out infinite',
  borderRadius: '6px',
};

const block = (w: string, h: string, extra?: React.CSSProperties): React.CSSProperties => ({
  ...shimmer,
  width: w,
  height: h,
  ...extra,
});

const card = (children: React.ReactNode, mb = '24px'): React.ReactElement => (
  <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '24px', marginBottom: mb }}>
    {children}
  </div>
);

const row = (children: React.ReactNode, mb = '16px'): React.ReactElement => (
  <div style={{ display: 'flex', gap: '12px', marginBottom: mb, flexWrap: 'wrap' as const }}>
    {children}
  </div>
);

export const ActiveOrderDetailSkeleton: React.FC = () => (
  <div style={{ width: '100%', minHeight: 'calc(100vh - 140px)', padding: '20px', background: '#ffffff' }}>
    <style>{`
      @keyframes activeOrderDetailShimmer {
        0%   { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
    `}</style>

    <div style={{ margin: '0 auto', maxWidth: '1400px', display: 'flex', flexDirection: 'column', gap: '24px' }}>

      {/* PageHeader skeleton */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
          <div style={block('36px', '36px', { borderRadius: '8px', flexShrink: 0 })} />
          <div style={block('220px', '28px')} />
          <div style={{ display: 'flex', gap: '8px', marginLeft: '8px' }}>
            <div style={block('64px', '28px', { borderRadius: '20px' })} />
            <div style={block('80px', '28px', { borderRadius: '20px' })} />
            <div style={block('72px', '28px', { borderRadius: '20px' })} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <div style={block('36px', '36px', { borderRadius: '8px' })} />
          <div style={block('36px', '36px', { borderRadius: '8px' })} />
          <div style={block('100px', '36px', { borderRadius: '8px' })} />
          <div style={block('90px', '36px', { borderRadius: '8px' })} />
        </div>
      </div>

      {/* ShipmentTrackingCard skeleton */}
      {card(
        <>
          {/* Card header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={block('80px', '80px', { borderRadius: '8px', flexShrink: 0 })} />
              <div>
                <div style={block('180px', '20px', { marginBottom: '8px' })} />
                <div style={block('120px', '15px', { marginBottom: '6px' })} />
                <div style={block('100px', '15px')} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <div style={block('110px', '36px', { borderRadius: '8px' })} />
              <div style={block('130px', '36px', { borderRadius: '8px' })} />
            </div>
          </div>

          {/* Status stepper */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0', marginBottom: '24px', overflowX: 'auto', paddingBottom: '4px' }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <React.Fragment key={i}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', minWidth: '80px' }}>
                  <div style={block('28px', '28px', { borderRadius: '50%', flexShrink: 0 })} />
                  <div style={block('60px', '12px')} />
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
                <div style={block('90px', '13px', { marginBottom: '8px' })} />
                <div style={block('140px', '17px')} />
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
            <div style={block('160px', '20px')} />
            <div style={block('100px', '32px', { borderRadius: '8px' })} />
          </div>

          {/* Fields grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '20px' }}>
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i}>
                <div style={block('90px', '13px', { marginBottom: '8px' })} />
                <div style={block('140px', '17px')} />
              </div>
            ))}
          </div>

          {/* Divider */}
          <div style={{ height: '1px', background: '#e5e7eb', marginBottom: '16px' }} />

          {/* Buyer info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={block('48px', '48px', { borderRadius: '50%', flexShrink: 0 })} />
            <div>
              <div style={block('140px', '16px', { marginBottom: '8px' })} />
              <div style={block('200px', '13px')} />
            </div>
          </div>
        </>
      )}

      {/* OrderOverview skeleton */}
      {card(
        <>
          <div style={block('180px', '20px', { marginBottom: '20px' })} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px', marginBottom: '16px' }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #f3f4f6' }}>
                <div style={block('120px', '15px')} />
                <div style={block('80px', '15px')} />
              </div>
            ))}
          </div>
          <div style={{ height: '1px', background: '#e5e7eb', marginBottom: '16px' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={block('100px', '18px')} />
            <div style={block('100px', '20px')} />
          </div>
        </>
      )}

      {/* TransportDetailsCard skeleton */}
      {card(
        <>
          <div style={block('200px', '20px', { marginBottom: '20px' })} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '16px' }}>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i}>
                <div style={block('90px', '13px', { marginBottom: '8px' })} />
                <div style={block('130px', '17px')} />
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '12px' }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i}>
                <div style={block('70px', '13px', { marginBottom: '8px' })} />
                <div style={block('100%', '34px', { borderRadius: '6px' })} />
              </div>
            ))}
          </div>
        </>
      )}

      {/* AdditionalNotesSummaryCard skeleton */}
      {card(
        <>
          <div style={block('160px', '20px', { marginBottom: '20px' })} />
          <div style={block('100%', '70px', { borderRadius: '8px', marginBottom: '12px' })} />
          <div style={block('40%', '14px')} />
        </>,
        '0'
      )}

    </div>
  </div>
);

export default ActiveOrderDetailSkeleton;
