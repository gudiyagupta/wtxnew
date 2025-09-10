'use client';
import { detectDevice, isOpenConfigAvailable, openAppOrStore } from 'apps/ppd/utils/appPromotion';
import { useEffect, useState } from 'react';
import { WTX_LOGO } from '../../assets';
// import { detectDevice, openAppOrStore, isOpenConfigAvailable } from 'apps/buyer/utils/appPromotion';
// import { WTX_LOGO } from 'apps/buyer/assets';

type Props = {
  brand?: 'buyer' | 'seller' | 'ppd' | 'gox';
};

export default function AppTopBanner({ brand = 'buyer' }: Props) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const device = detectDevice();
    // Exclude in-app webviews; responsive classes will handle mobile-only display
    setShow(!device.isInAppWebView);
  }, []);

  if (!show) return null;

  const handleOpen = () => {
    const device = detectDevice();
    if (!isOpenConfigAvailable(device.os)) {
      try {
        window.dispatchEvent(new Event('wtx:showComingSoon'));
      } catch {}
      return;
    }
    openAppOrStore(device.os);
  };

  const titleByBrand: Record<string, string> = {
    buyer: 'World TradeX Buyer App',
    seller: 'World TradeX Seller App',
    ppd: 'World TradeX PPD App',
    gox: 'World TradeX GoX App',
  };

  return (
    <div
      className="w-100 d-block d-sm-none"
      style={{
        position: 'relative',
        zIndex: 1040,
        background: '#0d6efd',
        color: '#fff',
      }}
    >
      <div className="container-fluid py-2 d-flex align-items-center justify-content-between">
        <div className="d-flex align-items-center gap-2">
          <img
            src={WTX_LOGO.src}
            alt="WTX"
            style={{ width: 28, height: 28, borderRadius: 6, filter: 'invert(1)' }}
          />
          <div className="d-flex flex-column">
            <span className="fw-semibold" style={{ fontSize: 13 }}>
              {titleByBrand[brand]}
            </span>
            <span className="opacity-75" style={{ fontSize: 11 }}>
              For best experience, use our app!
            </span>
          </div>
        </div>
        <button
          onClick={handleOpen}
          className="btn btn-light btn-sm fw-semibold"
          style={{ fontSize: 12 }}
        >
          Open App
        </button>
      </div>
    </div>
  );
}


