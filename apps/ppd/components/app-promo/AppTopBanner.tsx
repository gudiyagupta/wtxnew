'use client';
import { detectDevice } from 'apps/ppd/utils/appPromotion';
import { APP_STORE_URL, PLAY_STORE_URL } from '@wtx/helper/app-store';
import { FaAndroid, FaApple } from 'react-icons/fa';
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
        <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
          <img
            src={WTX_LOGO.src}
            alt="WTX"
            style={{ width: 28, height: 28, borderRadius: 6, filter: 'invert(1)' }}
          />
          {/* Truncates instead of pushing the store buttons off a narrow screen. */}
          <div className="d-flex flex-column" style={{ minWidth: 0 }}>
            <span className="fw-semibold text-truncate" style={{ fontSize: 13 }}>
              {titleByBrand[brand]}
            </span>
            <span className="opacity-75 text-truncate" style={{ fontSize: 11 }}>
              For best experience, use our app!
            </span>
          </div>
        </div>
        {/* Store links, not an app-open attempt: both must land on the listing
            in a new tab so the web session survives behind it. */}
        <div className="d-flex align-items-center gap-2 flex-shrink-0">
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-light btn-sm fw-semibold d-inline-flex align-items-center gap-1"
            style={{ fontSize: 12, whiteSpace: 'nowrap' }}
          >
            <FaAndroid size={14} aria-hidden="true" />
            Android
          </a>
          <a
            href={APP_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-light btn-sm fw-semibold d-inline-flex align-items-center gap-1"
            style={{ fontSize: 12, whiteSpace: 'nowrap' }}
          >
            <FaApple size={14} aria-hidden="true" />
            iOS
          </a>
        </div>
      </div>
    </div>
  );
}


