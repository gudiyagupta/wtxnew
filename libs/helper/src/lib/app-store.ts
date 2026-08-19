/**
 * Store listings for the World TradeX mobile app.
 *
 * These are product facts, not environment config — one listing serves every
 * environment — so they live here rather than in each app's env.js, where the
 * NEXT_PUBLIC_*_STORE_URL vars still hold placeholder values.
 *
 * Shared by buyer, seller and ppd. wtx-transx-web is a separate repo and keeps
 * its own copy at libs/helper/src/lib/app-store.ts; keep the two in sync.
 *
 * Every link built from these must open in a new tab (target="_blank" plus
 * rel="noopener noreferrer") so the store never replaces the web session.
 */
export const MOBILE_APP_ANDROID_PACKAGE = 'com.worldtradex.payx';
export const MOBILE_APP_APPLE_ID = '6738697151';

export const PLAY_STORE_URL = `https://play.google.com/store/apps/details?id=${MOBILE_APP_ANDROID_PACKAGE}`;
export const APP_STORE_URL = `https://apps.apple.com/app/id${MOBILE_APP_APPLE_ID}`;
