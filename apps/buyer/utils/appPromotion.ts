/* eslint-disable no-undef */
import Cookies from 'js-cookie';
import { APPLE_STORE_URL, GOOGLE_PLAY_STORE_URL} from 'apps/buyer/constants/env';
import { IOS_SCHEME, ANDROID_INTENT_URL } from 'apps/buyer/constants/env';

export type DeviceInfo = {
  isMobile: boolean;
  isTablet: boolean;
  isInAppWebView: boolean;
  os: 'iOS' | 'Android' | 'Other';
};

export function detectDevice(userAgent?: string): DeviceInfo {
  const ua = (userAgent || (typeof navigator !== 'undefined' ? navigator.userAgent : '')).toLowerCase();

  const isAndroid = /android/.test(ua);
  const isIOS = /iphone|ipod|ipad/.test(ua);
  const isMobile = /iphone|ipod|android.+mobile/.test(ua) || (typeof window !== 'undefined' && window.innerWidth <= 767);
  const isTabletUA = /ipad|android(?!.*mobile)|tablet/.test(ua);
  const isTabletSize = typeof window !== 'undefined' ? (window.innerWidth >= 768 && window.innerWidth <= 1024) : false;
  const isTablet = isTabletUA || (!isMobile && isTabletSize);

  // In-app webview detection (avoid false positives for iOS Safari)
  const inAppMarkers = [
    'fb_iab',
    'fbav',
    'instagram',
    'line',
    'twitter',
    'snapchat',
    'micromessenger',
    'okhttp',
    'gsa',
    'telegram',
  ];
  const isAndroidWebView = /; wv\)/.test(ua);
  // iOS Safari UAs include 'safari'. Many in-app webviews omit it (except some browsers like Chrome iOS: crios, Firefox iOS: fxios)
  const isiOSWebView = isIOS && !ua.includes('safari') && !ua.includes('crios') && !ua.includes('fxios');
  const isInAppWebView = isAndroidWebView || isiOSWebView || inAppMarkers.some((m) => ua.includes(m));

  let os: DeviceInfo['os'] = 'Other';
  if (isAndroid) os = 'Android';
  else if (isIOS) os = 'iOS';

  return { isMobile, isTablet, isInAppWebView, os };
}

export function getStoreByOS(os: DeviceInfo['os']): { storeUrl: string } {
  const apple = APPLE_STORE_URL || 'https://apps.apple.com/';
  const google = GOOGLE_PLAY_STORE_URL || 'https://play.google.com/store/apps';
  if (os === 'iOS') {
    return { storeUrl: apple };
  }
  if (os === 'Android') {
    return { storeUrl: google };
  }
  return { storeUrl: google };
}

// Returns true if we have any realistic config to open the app or fallback to a store for the given OS.
export function isOpenConfigAvailable(os: DeviceInfo['os']): boolean {
  if (os === 'iOS') return Boolean(IOS_SCHEME || APPLE_STORE_URL);
  if (os === 'Android') return Boolean(ANDROID_INTENT_URL);
  // For other OS, we generally cannot open an app; return false to avoid showing the modal
  return false;
}

export function openAppOrStore(os: DeviceInfo['os']) {
  if (typeof window === 'undefined') return;

  // Android: redirect via explicit intent URL only (intent handles its own fallback)
  if (os === 'Android') {
    if (ANDROID_INTENT_URL && typeof window !== 'undefined') {
      try {
        window.location.href = ANDROID_INTENT_URL;
      } catch (err) {
        console.error("Failed to open Android intent:", err);
      }
    } else {
      console.warn("ANDROID_INTENT_URL not set or window missing");
    }
    return;
  }

  // iOS: try scheme (if provided), else go to App Store
  if (os === 'iOS') {
    const { storeUrl } = getStoreByOS('iOS');
    const start = Date.now();
    if (IOS_SCHEME) {
      // Use direct navigation; iframe often blocked by iOS
      try {
        window.location.href = IOS_SCHEME;
      } catch {}
      const onHide = () => {
        clearTimeout(check);
        document.removeEventListener('visibilitychange', onHide);
        window.removeEventListener('pagehide', onHide as any);
      };
      const check = window.setTimeout(() => {
        let appStoreTarget = storeUrl;
        try {
          if (/^https?:\/\/apps\.apple\.com\//.test(storeUrl)) {
            appStoreTarget = storeUrl.replace(/^https?:\/\//, 'itms-apps://');
          }
        } catch {}
        if (Date.now() - start < 2200) window.location.href = appStoreTarget;
      }, 1400);
      document.addEventListener('visibilitychange', onHide, { once: true });
      window.addEventListener('pagehide', onHide as any, { once: true });
      return;
    }

    // No scheme configured: go straight to App Store app if possible
    let target = storeUrl;
    try {
      if (/^https?:\/\/apps\.apple\.com\//.test(storeUrl)) {
        target = storeUrl.replace(/^https?:\/\//, 'itms-apps://');
      }
    } catch {}
    window.location.href = target;
    return;
  }

  // Others: do nothing (no-op)
}

// Session/cooldown helpers
const SESSION_KEY = 'appPromoModalShown';
const LAST_DISMISSED_AT = 'appPromoModalDismissedAt';

export function sessionModalShown(): boolean {
  return sessionStorage.getItem(SESSION_KEY) === '1';
}

export function markSessionModalShown(): void {
  sessionStorage.setItem(SESSION_KEY, '1');
}

export function canShowAfterCooldown(hours = 5 / 60): boolean {
  const ts = Cookies.get(LAST_DISMISSED_AT);
  if (!ts) return true;
  const last = parseInt(ts, 10);
  if (Number.isNaN(last)) return true;
  const diffHours = (Date.now() - last) / (1000 * 60 * 60);
  return diffHours >= hours;
}

export function markDismissedNow(): void {
  Cookies.set(LAST_DISMISSED_AT, String(Date.now()), { expires: 7 });
}

// Remaining time until cooldown ends (ms). Returns 0 if eligible now.
export function getCooldownRemainingMs(hours = 5 / 60): number {
  try {
    const ts = Cookies.get(LAST_DISMISSED_AT);
    if (!ts) return 0;
    const last = parseInt(ts, 10);
    if (Number.isNaN(last)) return 0;
    const cooldownMs = hours * 60 * 60 * 1000;
    const remaining = last + cooldownMs - Date.now();
    return remaining > 0 ? remaining : 0;
  } catch {
    return 0;
  }
}


