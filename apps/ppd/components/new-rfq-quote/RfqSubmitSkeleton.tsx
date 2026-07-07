import React from 'react';
import styles from './rfq-quote.module.css';

const shimmer = {
  background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
  backgroundSize: '200% 100%',
  animation: 'rfqSkeletonShimmer 1.4s ease-in-out infinite',
  borderRadius: '6px',
} as React.CSSProperties;

const block = (w: string, h: string, extra?: React.CSSProperties): React.CSSProperties => ({
  ...shimmer,
  width: w,
  height: h,
  ...extra,
});

export const RfqSubmitSkeleton: React.FC = () => (
  <div className={styles.pageWrapper}>
    <style>{`
      @keyframes rfqSkeletonShimmer {
        0%   { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
    `}</style>
    <div className={styles.inner}>

      {/* Page header skeleton */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <div style={block('32px', '32px', { borderRadius: '50%', flexShrink: 0 })} />
        <div style={block('220px', '28px')} />
        <div style={{ display: 'flex', gap: 8, marginLeft: 16 }}>
          <div style={block('72px', '24px', { borderRadius: '12px' })} />
          <div style={block('80px', '24px', { borderRadius: '12px' })} />
          <div style={block('76px', '24px', { borderRadius: '12px' })} />
        </div>
      </div>

      {/* RFQ Details card skeleton */}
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

      {/* Materials table skeleton */}
      <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '24px', marginBottom: '20px' }}>
        <div style={block('200px', '20px', { marginBottom: 20 })} />
        <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} style={block('25%', '13px')} />
          ))}
        </div>
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 10 }}>
            {Array.from({ length: 4 }).map((_, j) => (
              <div key={j} style={block('25%', '36px', { borderRadius: '8px' })} />
            ))}
          </div>
        ))}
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

      {/* Submit button skeleton */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
        <div style={block('100px', '40px', { borderRadius: '8px' })} />
        <div style={block('140px', '40px', { borderRadius: '8px' })} />
      </div>

    </div>
  </div>
);

export default RfqSubmitSkeleton;
