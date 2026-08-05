import Cookies from 'js-cookie';

export const DEVICE_ID_COOKIE = 'FcmTokenId';

// one year - the id identifies the browser, not the login session
const DEVICE_ID_EXPIRY_DAYS = 365;

export type DeviceIdPrefix = 'SELLER' | 'BUYER' | 'PPD';

const createUUID = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  // fallback for browsers without crypto.randomUUID
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
};

/**
 * Device id for this browser: the stored one when it belongs to this app,
 * otherwise a fresh candidate. Nothing is written here - callers persist it with
 * persistDeviceId once the record exists, so the cookie keeps meaning "a
 * UserDevice record exists for this id", which is what logout relies on.
 */
export const getDeviceId = (prefix: DeviceIdPrefix): string => {
  const existing = Cookies.get(DEVICE_ID_COOKIE);

  // reuse only when the id belongs to this app, since the apps may share a host
  if (existing && existing.startsWith(`${prefix}:`)) {
    return existing;
  }

  return `${prefix}:${createUUID()}`;
};

/**
 * Keeps the id for later visits, including after logout - a returning user
 * re-registers under the same id instead of leaving an orphaned UserDevice row
 * (and a live FCM token) behind.
 */
export const persistDeviceId = (id: string) => {
  Cookies.set(DEVICE_ID_COOKIE, id, {
    expires: DEVICE_ID_EXPIRY_DAYS,
    path: '/',
    sameSite: 'lax',
    // localhost is served over http, where a Secure cookie is silently dropped
    secure: window.location.protocol === 'https:',
  });
};
