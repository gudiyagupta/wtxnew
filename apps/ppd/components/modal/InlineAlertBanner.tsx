import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

interface InlineAlertBannerProps {
  textLine1: string;
  textLine2?: string;
  onProceed: () => void;
  onClose: () => void;
}

const InlineAlertBanner: React.FC<InlineAlertBannerProps> = ({
  textLine1,
  textLine2,
  onProceed,
  onClose,
}) => {
  // Render through a portal on <body> so the fixed overlay is positioned
  // against the viewport, not a transformed ancestor. This banner is used
  // inside framer-motion sections whose `transform` would otherwise turn
  // `position: fixed` into `position: absolute`, offsetting the overlay and
  // clipping it behind the sidebar. Mount-guard avoids SSR hydration issues.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const overlay = (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100001,
        background: 'rgba(0,0,0,0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        style={{
          width: '95%',
          maxWidth: '900px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#ffffff',
          borderRadius: '12px',
          padding: '14px 18px',
          gap: '12px',
          fontFamily: "'DM Sans', sans-serif",
          boxShadow: '0 4px 24px rgba(0,0,0,0.15)',
        }}
      >
        <div style={{ flex: 1 }}>
          <p style={{ margin: 0, fontSize: '14px', color: '#404040', lineHeight: 1.6 }}>
            {textLine1}
          </p>
          {textLine2 && (
            <p style={{ margin: 0, fontSize: '14px', color: '#404040', lineHeight: 1.6 }}>
              {textLine2}
            </p>
          )}
        </div>
        <div style={{ display: 'flex', gap: '10px', flexShrink: 0 }}>
          <button
            type="button"
            onClick={onClose}
            style={{
              padding: '7px 20px',
              borderRadius: '8px',
              border: '1px solid #d1d5db',
              background: '#ffffff',
              color: '#404040',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            No
          </button>
          <button
            type="button"
            onClick={onProceed}
            style={{
              padding: '7px 20px',
              borderRadius: '8px',
              border: 'none',
              background: '#183B59',
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            Proceed
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(overlay, document.body);
};

export default InlineAlertBanner;
