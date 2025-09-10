'use client';
import { canShowAfterCooldown, detectDevice, getCooldownRemainingMs, isOpenConfigAvailable, markDismissedNow, openAppOrStore } from 'apps/ppd/utils/appPromotion';
import { useEffect, useRef, useState } from 'react';
// import {
//   detectDevice,
//   openAppOrStore,
//   canShowAfterCooldown,
//   markDismissedNow,
//   isOpenConfigAvailable,
//   getCooldownRemainingMs,
// } from 'apps/buyer/utils/appPromotion';

type Props = {
  // Cooldown in hours; default set to 5 minutes
  cooldownHours?: number;
};

export default function AppEngagementModal({ cooldownHours = 5 / 60 }: Props) {
  const [shouldAsk, setShouldAsk] = useState(false);
  const [visible, setVisible] = useState(false);
  const [forceComingSoon, setForceComingSoon] = useState(false);
  const timeSpentRef = useRef(0);
  const intervalIdRef = useRef<number | null>(null);
  const rearmTimeoutRef = useRef<number | null>(null);

  // Eligibility
  useEffect(() => {
    const device = detectDevice();
    const eligible = device.isMobile && !device.isTablet && !device.isInAppWebView;
    if (!eligible) return;
    // If still in cooldown, arm a timer to re-enable asking after remaining time
    if (!canShowAfterCooldown(cooldownHours)) {
      const remaining = getCooldownRemainingMs(cooldownHours);
      if (remaining > 0) {
        if (rearmTimeoutRef.current) window.clearTimeout(rearmTimeoutRef.current);
        rearmTimeoutRef.current = window.setTimeout(() => setShouldAsk(true), remaining);
      }
      return;
    }
    setShouldAsk(true);
    return () => {
      if (rearmTimeoutRef.current) window.clearTimeout(rearmTimeoutRef.current);
    };
  }, [cooldownHours]);

  // Secondary trigger: time + scroll depth
  useEffect(() => {
    if (!shouldAsk) return;
    const onScroll = () => {
      const scrolled = window.scrollY + window.innerHeight;
      const docHeight = Math.max(
        document.body.scrollHeight,
        document.documentElement.scrollHeight
      );
      const depth = (scrolled / docHeight) * 100;
      if (depth >= 50 && timeSpentRef.current >= 20) {
        showModal();
      }
    };

    const tick = () => {
      timeSpentRef.current += 1;
    };
    intervalIdRef.current = window.setInterval(tick, 1000);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      if (intervalIdRef.current) window.clearInterval(intervalIdRef.current);
      window.removeEventListener('scroll', onScroll);
    };
  }, [shouldAsk]);

  // Primary triggers: significant actions
  useEffect(() => {
    if (!shouldAsk) return;
    const onSignificant = () => showModal();
    window.addEventListener('wtx:productClick', onSignificant as EventListener);
    window.addEventListener('wtx:addToCart', onSignificant as EventListener);
    window.addEventListener('wtx:filterApplied', onSignificant as EventListener);
    return () => {
      window.removeEventListener('wtx:productClick', onSignificant as EventListener);
      window.removeEventListener('wtx:addToCart', onSignificant as EventListener);
      window.removeEventListener('wtx:filterApplied', onSignificant as EventListener);
    };
  }, [shouldAsk]);

  // Global listener: allow AppTopBanner (and others) to show Coming Soon anytime
  useEffect(() => {
    const onComingSoon = () => {
      const device = detectDevice();
      if (!isOpenConfigAvailable(device.os)) {
        setForceComingSoon(true);
        setVisible(true);
      }
    };
    window.addEventListener('wtx:showComingSoon', onComingSoon as EventListener);
    return () => {
      window.removeEventListener('wtx:showComingSoon', onComingSoon as EventListener);
    };
  }, []);

  const showModal = () => {
    // Do not show if not eligible right now or already visible
    if (!shouldAsk || visible) return;
    setForceComingSoon(false);
    setVisible(true);
  };

  const handleClose = () => {
    setVisible(false);
    setForceComingSoon(false);
    markDismissedNow();
    // Disable triggers now and re-arm after cooldown ends
    setShouldAsk(false);
    const remaining = getCooldownRemainingMs(cooldownHours);
    if (rearmTimeoutRef.current) window.clearTimeout(rearmTimeoutRef.current);
    if (remaining === 0) {
      setShouldAsk(true);
    } else {
      rearmTimeoutRef.current = window.setTimeout(() => setShouldAsk(true), remaining);
    }
  };

  const handleOpen = () => {
    const device = detectDevice();
    if (!isOpenConfigAvailable(device.os)) {
      // Show Coming Soon inside engagement modal if no URLs/config are present
      setForceComingSoon(true);
      if (!visible) setVisible(true);
      return;
    }
    openAppOrStore(device.os);
  };

  if (!visible) return null;

  const device = detectDevice();
  // Show Open App UI by default; only switch to Coming Soon after explicit click or event
  const canOpenApp = !forceComingSoon;

  return (
    <div
      role="dialog"
      aria-modal="true"
      id="exampleModalCenter"
      className="d-flex align-items-center justify-content-center modal show d-block"
      style={{
        position: 'fixed',
        inset: 0,
        // background: 'rgba(0,0,0,0.5)',
        // zIndex: 1050,
        animation: 'fadeIn 200ms ease',
      }}
    >
      <div
        className="bg-white p-4"
        style={{
          width: '90%',
          maxWidth: 420,
          borderRadius: 12,
          boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
          animation: 'scaleIn 200ms ease',
        }}
      >
        <div className="d-flex justify-content-end">
          <button
            aria-label="Close"
            className="btn btn-link text-muted"
            onClick={handleClose}
          >
            ×
          </button>
        </div>
        <div className="text-center">
          {canOpenApp ? (
            <>
              <img
                src="https://wtx-cdn.s3.amazonaws.com/img/world-trade-x.png"
                alt="WorldTradeX"
                style={{ width: 120 }}
              />
              <h5 className="mt-3">Use our app for a smoother, faster experience</h5>
              <p className="text-muted" style={{ fontSize: 14 }}>
                Fast, convenient, and designed for you - open our app now.
              </p>
              <button className="btn btn-dark w-100" onClick={handleOpen}>
                Open App
              </button>
              <p className="text-muted mt-3 mb-0" style={{ fontSize: 12 }}>
                Available on iOS and Android
              </p>
            </>
          ) : (
            <>
              <div className="d-flex justify-content-center">
                <div
                  className="d-inline-flex align-items-center justify-content-center"
                  style={{ width: 56, height: 56, borderRadius: 28, background: '#E7F0FF' }}
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="9" stroke="#0d6efd" strokeWidth="2" />
                    <path d="M12 7v5l3 2" stroke="#0d6efd" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </div>
              </div>
              <h5 className="mt-3">Coming Soon</h5>
              <p className="text-muted" style={{ fontSize: 14 }}>
                Our mobile app is currently in development. We'll notify you when it's ready!
              </p>
              <button className="btn btn-dark w-100" onClick={handleClose}>
                Got it
              </button>
            </>
          )}
        </div>
      </div>
      <style>{`
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes scaleIn { from { transform: scale(.96) } to { transform: scale(1) } }
      `}</style>
    </div>
  );
}


